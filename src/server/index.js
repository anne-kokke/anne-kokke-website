import { discoveryDocument, decoratePage } from "./discovery.js";
import { sendPendingOrderReceipts } from "./receipts.js";
import { memberRequest } from "./members.js";
import { teleportQuote } from "./teleport.js";
import { approvedReviews } from './approved-reviews.js';
import { mediaUrl, multipartReview, reviewMediaRoute, saveReview, serveReviewMedia } from './review-media.js';

const productPaths = new Set([
  '/shop/daisy', '/shop/jane', '/shop/kyle', '/shop/mary', '/shop/suede-q',
  ...['women-hat', 'women-belt', 'women-wallet', 'men-bag', 'men-hat', 'men-belt', 'men-wallet']
    .map(id => '/shop/sample?id=' + id),
]);

const topicPatterns = {
  design: /ดีไซน์|ออกแบบ|ทรง|สีตรง|สีสวย|สีจริง|สวย|มินิมอล|แฟชั่น|\b(design|stylish|style|colour|color|shape|look|looks|beautiful|pretty|cute|elegant|minimal)\b/i,
  quality: /คุณภาพ|งานเย็บ|ตะเข็บ|หนังนุ่ม|เนื้อหนัง|วัสดุ|เนื้อผ้า|แข็งแรง|ทนทาน|ด้าย|ซิป|อะไหล่|\b(quality|material|leather|fabric|stitching|seams?|durable|zipper|zip|hardware|craftsmanship)\b/i,
  use: /ใช้งาน|ใช้ได้|ใช้ทุกวัน|ใส่ของ|ช่อง|หยิบง่าย|สะพาย|พกง่าย|จุของ|ความจุ|น้ำหนัก|น้ำหนักเบา|\b(use|useful|everyday|practical|fits?|capacity|roomy|pockets?|compartments?|carry|carrying|lightweight|comfortable|spacious)\b/i,
  service: /บริการ|พนักงาน|แอดมิน|จัดส่ง|ส่งไว|ส่งเร็ว|ส่งช้า|แพ็ก|แพ็ค|บรรจุ|ตอบเร็ว|ตอบคำถาม|ตอบแชท|เปลี่ยนสินค้า|\b(service|staff|shipping|delivery|shipped|packaging|packed|support|customer care|responsive|refund|exchange)\b/i,
  satisfaction: /พึงพอใจ|ประทับใจ|ถูกใจ|ชอบ|รักเลย|คุ้ม|ตรงใจ|ตรงที่ต้องการ|ตรงปก|ดีมาก|แนะนำ|ซื้ออีก|ซื้อซ้ำ|ผิดหวัง|ไม่โอเค|\b(satisfied|satisfaction|happy|unhappy|love|like|worth|recommend|disappointed|buy again|buy it again|purchase again)\b/i,
};

function reviewTopics(body) {
  const text = (body || '').normalize('NFC').replace(/\s+/g, ' ');
  return Object.keys(topicPatterns).filter(topic => topicPatterns[topic].test(text));
}

function publicReviews(websiteReviews) {
  const external = approvedReviews.filter(review =>
    review.approved === true && review.sourceId && review.platform &&
    review.sourceUrl?.startsWith('https://') && (review.body || review.rating) &&
    Boolean(review.modelCode) === Boolean(review.productPath),
  );
  const records = [
    ...external.filter(review => review.modelCode && review.productPath),
    ...external.filter(review => !review.modelCode || !review.productPath),
    ...websiteReviews,
  ];
  const seenSources = new Set();
  const seenContent = new Set();
  const reviews = [];
  for (const review of records) {
    const source = review.sourceId && JSON.stringify([review.platform, review.sourceId]);
    const productPath = review.product_path || (review.modelCode && review.productPath) || null;
    const content = review.body && JSON.stringify([
      review.name?.trim().toLowerCase(), review.rating, productPath,
      review.body.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase(),
    ]);
    if ((source && seenSources.has(source)) || (content && seenContent.has(content))) continue;
    if (source) seenSources.add(source);
    if (content) seenContent.add(content);
    const { name, body, rating, created_at } = review;
    const photos = review.photo_key
      ? [mediaUrl(review.id, 'photo')]
      : (review.photos || [review.photo]).filter(photo =>
          typeof photo === 'string' && /^\/review-photos\/(?:[\w-]+\/)*[\w.-]+\.(?:avif|jpe?g|png|webp)$/i.test(photo),
        );
    const curatedTopics = review.topics?.filter(topic => Object.hasOwn(topicPatterns, topic));
    const topics = curatedTopics?.length ? curatedTopics : reviewTopics(body);
    if (!topics.length) topics.push('satisfaction');
    reviews.push({
      name, body, rating, created_at, productPath,
      color: review.purchased_color || review.color || null,
      imported: Boolean(source),
      source: source && review.hideSource !== true
        ? { platform: review.platform, url: review.sourceUrl }
        : undefined,
      photo: photos[0] || null,
      photos,
      video: review.video_key ? mediaUrl(review.id, 'video') : null,
      topics,
    });
  }
  return reviews.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
}

const response = (body, status = 200) => Response.json(body, {
  status, headers: { 'Cache-Control': 'no-store' },
});

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (request.method === "GET") {
      const discovery = discoveryDocument(url, env);
      if (discovery) return discovery;
    }
    if (["/api/member", "/api/member/orders", "/api/member/quote", "/api/crm/members", "/api/crm/offers", "/api/guest/orders", "/api/crm/orders"].includes(url.pathname)) {
      const result = await memberRequest(request, env);
      if (result.ok && request.method === "POST" &&
          ["/api/member/orders", "/api/guest/orders"].includes(url.pathname)) {
        ctx.waitUntil(sendPendingOrderReceipts(env));
      }
      return result;
    }
    if (url.pathname === "/api/shipping/teleport") return teleportQuote(request, env);
    const media = reviewMediaRoute.exec(url.pathname);
    if (url.pathname !== '/api/reviews' && !media) {
      return env.ASSETS
        ? decoratePage(await env.ASSETS.fetch(request), url, env)
        : new Response('Not found', { status: 404 });
    }

    try {
      if (media) return await serveReviewMedia(request, env, media[1], media[2].toLowerCase());
      if (request.method === 'GET') {
        const { results } = await env.DB.prepare(
          'SELECT id, name, rating, body, created_at, photo_key, video_key, product_path, purchased_color FROM reviews ORDER BY created_at DESC, id DESC',
        ).all();
        return response(publicReviews(results));
      }

      if (request.method !== 'POST') return response({ error: 'Method not allowed' }, 405);
      if (request.headers.get('Origin') !== url.origin) return response({ error: 'Invalid origin' }, 403);
      const contentType = request.headers.get('Content-Type') || '';
      let input;
      let attachments = {};
      if (contentType.startsWith('multipart/form-data;')) {
        const parsed = await multipartReview(request);
        if (parsed.error) return response({ error: 'Invalid attachment' }, parsed.error);
        ({ input, attachments } = parsed);
      } else if (contentType.startsWith('application/json')) {
        if (Number(request.headers.get('Content-Length')) > 4096) return response({ error: 'Review is too long' }, 413);
        const raw = await request.text();
        if (raw.length > 4096) return response({ error: 'Review is too long' }, 413);
        try { input = JSON.parse(raw); } catch { return response({ error: 'Invalid JSON' }, 400); }
      } else {
        return response({ error: 'Unsupported request format' }, 415);
      }
      const name = typeof input?.name === 'string' ? input.name.trim() : '';
      const body = typeof input?.body === 'string' ? input.body.trim() : '';
      const { rating, id, productPath } = input || {};
      const color = typeof input?.color === 'string' ? input.color.trim() : '';
      if ((productPath != null && !productPaths.has(productPath)) || color.length > 60 || (color && !productPath)) {
        return response({ error: 'Invalid product' }, 400);
      }
      if (!name || name.length > 60 || !body || body.length > 800 ||
          !Number.isInteger(rating) || rating < 1 || rating > 5 ||
          typeof id !== 'string' || !/^[0-9a-f-]{36}$/i.test(id)) {
        return response({ error: 'Invalid review' }, 400);
      }
      if (Object.keys(attachments).length && !reviewMediaRoute.test(mediaUrl(id, 'photo'))) return response({ error: 'Invalid review ID' }, 400);
      await saveReview(env, { id, name, rating, body, productPath: productPath ?? null, color: color || null }, attachments);
      return response({ saved: true }, 201);
    } catch {
      return response({ error: 'Reviews temporarily unavailable' }, 503);
    }
  },
};
