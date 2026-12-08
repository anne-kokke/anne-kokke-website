const MiB = 1024 * 1024;
const limits = { photo: 5 * MiB, video: 20 * MiB };
const uuidPattern = '[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}';
export const reviewMediaRoute = new RegExp('^/api/reviews/media/(' + uuidPattern + ')/(photo|video)$', 'i');
export const mediaUrl = (id, kind) => '/api/reviews/media/' + id + '/' + kind;

const ascii = (bytes, a, b) => String.fromCharCode(...bytes.slice(a, b));
async function mediaType(file, kind) {
  const bytes = new Uint8Array(await file.slice(0, 128).arrayBuffer());
  if (kind === 'photo') {
    if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'image/jpeg';
    if (bytes[0] === 137 && ascii(bytes, 1, 8) === 'PNG\r\n\x1a\n') return 'image/png';
    if (ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 12) === 'WEBP') return 'image/webp';
    return null;
  }
  if (ascii(bytes, 4, 8) === 'ftyp' && /^(isom|iso[2-9]|mp4[12]|avc1|M4V |MSNV|dash)$/.test(ascii(bytes, 8, 12))) return 'video/mp4';
  if (ascii(bytes, 4, 12) === 'ftypqt  ') return 'video/quicktime';
  if (bytes[0] === 26 && bytes[1] === 69 && bytes[2] === 223 && bytes[3] === 163 && ascii(bytes, 4, 128).includes('webm')) return 'video/webm';
  return null;
}

export async function multipartReview(request) {
  const maxBytes = limits.photo + limits.video + 8192;
  if (Number(request.headers.get('Content-Length')) > maxBytes) return { error: 413 };
  let size = 0;
  let oversized = false;
  let fields;
  try {
    const stream = request.body.pipeThrough(new TransformStream({
      transform(chunk, controller) {
        size += chunk.byteLength;
        if (size > maxBytes) {
          oversized = true;
          controller.error(new Error('Upload exceeds body limit'));
        } else {
          controller.enqueue(chunk);
        }
      },
    }));
    fields = await new Response(stream, { headers: request.headers }).formData();
  } catch {
    return { error: oversized ? 413 : 400 };
  }

  const attachments = {};
  for (const kind of Object.keys(limits)) {
    const files = fields.getAll(kind);
    if (!files.length) continue;
    if (files.length !== 1 || !(files[0] instanceof File) || !files[0].size) return { error: 400 };
    const [file] = files;
    if (file.size > limits[kind]) return { error: 413 };
    const type = await mediaType(file, kind);
    if (!type) return { error: 415 };
    attachments[kind] = { file, type };
  }
  return {
    input: {
      id: fields.get('id'), name: fields.get('name'), body: fields.get('body'), rating: Number(fields.get('rating')),
      productPath: fields.get('productPath'), color: fields.get('color'),
    },
    attachments,
  };
}

export async function saveReview(env, {id, name, rating, body, productPath, color}, attachments) {
  const keys = {};
  const token = crypto.randomUUID();
  let insertStarted = false;
  try {
    for (const [kind, {file, type}] of Object.entries(attachments)) {
      const key = 'review-media/' + token + '/' + kind;
      keys[kind] = key;
      await env.BUCKET.put(key, file, { httpMetadata: { contentType: type } });
    }
    insertStarted = true;
    const result = await env.DB.prepare(
      'INSERT OR IGNORE INTO reviews (id, name, rating, body, photo_key, video_key, product_path, purchased_color) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    ).bind(id, name, rating, body, keys.photo ?? null, keys.video ?? null, productPath, color).run();
    if (!result.meta.changes && Object.keys(keys).length) await env.BUCKET.delete(Object.values(keys));
  } catch (error) {
    if (Object.keys(keys).length) {
      // If a write result was lost, keep the objects referenced by the committed review.
      const committed = insertStarted
        ? await env.DB.prepare('SELECT photo_key, video_key FROM reviews WHERE id = ?').bind(id).first().catch(() => undefined)
        : null;
      if (committed !== undefined) {
        const abandoned = Object.values(keys).filter(key => key !== committed?.photo_key && key !== committed?.video_key);
        if (abandoned.length) await env.BUCKET.delete(abandoned).catch(() => {});
      }
    }
    throw error;
  }
}

function byteRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header);
  if (!match || (!match[1] && !match[2])) return null;
  const offset = match[1] ? Number(match[1]) : Math.max(size - Number(match[2]), 0);
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return offset < size && end >= offset ? { offset, length: end - offset + 1 } : null;
}

export async function serveReviewMedia(request, env, id, kind) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  const review = await env.DB.prepare('SELECT photo_key, video_key FROM reviews WHERE id = ?').bind(id).first();
  const key = kind === 'photo' ? review?.photo_key : review?.video_key;
  if (!key) return new Response(null, { status: 404 });
  const metadata = await env.BUCKET.head(key);
  if (!metadata) return new Response(null, { status: 404 });

  const headers = new Headers({
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'private, max-age=300',
    'Content-Type': metadata.httpMetadata.contentType,
    'Content-Length': String(metadata.size),
    'Content-Security-Policy': "default-src 'none'; sandbox",
    'X-Content-Type-Options': 'nosniff',
    ETag: metadata.httpEtag,
  });
  if (request.method === 'HEAD') return new Response(null, { headers });

  let range;
  const wantedRange = request.headers.get('Range');
  const ifRange = request.headers.get('If-Range');
  if (wantedRange && (!ifRange || ifRange === metadata.httpEtag)) {
    range = byteRange(wantedRange, metadata.size);
    if (!range) {
      headers.set('Content-Range', 'bytes */' + metadata.size);
      headers.delete('Content-Length');
      return new Response(null, { status: 416, headers });
    }
    headers.set('Content-Length', String(range.length));
    headers.set('Content-Range', 'bytes ' + range.offset + '-' + (range.offset + range.length - 1) + '/' + metadata.size);
  }
  const object = await env.BUCKET.get(key, range ? { range } : undefined);
  if (!object) return new Response(null, { status: 404 });
  return new Response(object.body, { status: range ? 206 : 200, headers });
}
