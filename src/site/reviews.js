(() => {
  const root = document.querySelector('[data-reviews]');
  if (!root) return;
  const container = root.querySelector('[data-review-list]');
  const category = root.querySelector('[data-review-category]');
  const heading = root.querySelector('[data-review-view-title]');
  const back = root.querySelector('[data-review-back]');
  const isProduct = root.dataset.reviews === 'product';
  const locale = () => document.documentElement.lang === 'en' ? 'en' : 'th';
  const copy = (th, en) => locale() === 'th' ? th : en;
  const element = (tag, text, className) => {
    const item = document.createElement(tag);
    if (text) item.textContent = text;
    if (className) item.className = className;
    return item;
  };

  const topics = [
    { id: 'design', th: 'ดีไซน์สินค้า', en: 'Product design' },
    { id: 'quality', th: 'คุณภาพ', en: 'Quality' },
    { id: 'use', th: 'การใช้งาน', en: 'Usability' },
    { id: 'service', th: 'บริการ', en: 'Service' },
    { id: 'satisfaction', th: 'ความพึงพอใจ', en: 'Satisfaction' },
  ];
  const activeTopic = topics.find(topic => topic.id === new URLSearchParams(location.search).get('topic'));
  const topicName = topic => copy(topic.th, topic.en);
  const topicAnchor = topic => 'review-topic-' + topic.id;
  const hasRating = review => Number.isFinite(review.rating) && review.rating >= 1 && review.rating <= 5;
  const reviewTimestamp = review => review.created_at?.replace(/ (\d{2}:\d{2}:\d{2})$/, 'T$1Z');
  const priority = review => Number(Boolean(review.photo) && hasRating(review) && review.rating >= 4);
  const rank = (a, b) =>
    priority(b) - priority(a) ||
    (hasRating(b) ? b.rating : 0) - (hasRating(a) ? a.rating : 0) ||
    (Date.parse(reviewTimestamp(b)) || 0) - (Date.parse(reviewTimestamp(a)) || 0);

  const rankByPhoto = (a, b) => Number(Boolean(b.photo)) - Number(Boolean(a.photo)) || rank(a, b);

  function score(rating, label, precision) {
    const item = element('div', '', 'reviewScore');
    const display = precision === undefined ? String(rating) : rating.toFixed(precision);
    item.setAttribute('role', 'img');
    item.setAttribute('aria-label', label + ' ' + display + ' / 5');
    const stars = element('span', '★★★★★', 'reviewScoreStars');
    const filled = element('span', '★★★★★');
    filled.style.width = (rating / 5 * 100) + '%';
    stars.append(filled);
    item.append(stars, element('span', display + ' / 5'));
    return item;
  }

  function reviewEntry(review) {
    const item = element('article', '', 'reviewEntry');
    const name = review.name || copy('ผู้รีวิว', 'Reviewer');
    const author = element('div', '', 'reviewAuthor');
    const avatar = element('span', '', 'reviewAvatar');
    avatar.setAttribute('aria-hidden', 'true');
    const authorName = element(review.source ? 'a' : 'strong', name, 'reviewAuthorName');
    if (review.source) {
      authorName.href = review.source.url;
      authorName.target = '_blank';
      authorName.rel = 'noopener noreferrer';
      authorName.setAttribute('aria-label', name + ' · ' + review.source.platform);
    }
    author.append(avatar, authorName);
    item.append(author);

    if (hasRating(review)) item.append(score(review.rating, copy('คะแนนรีวิว', 'Review rating')));
    if (review.body) item.append(element('p', review.body));

    const photos = review.photos || (review.photo ? [review.photo] : []);
    if (photos.length || review.video) {
      const media = element('div', '', 'reviewEntryMedia');
      photos.forEach((src, index) => {
        const tile = element('button', '', 'reviewEntryPhoto');
        tile.type = 'button';
        tile.setAttribute('aria-label', copy('เปิดรูปรีวิว ', 'Open review photo ') + (index + 1) + ' / ' + photos.length);
        const photo = element('img', '', 'reviewPhoto');
        photo.alt = '';
        photo.src = src;
        photo.loading = 'lazy';
        photo.addEventListener('error', () => tile.remove(), { once: true });
        tile.append(photo);
        tile.addEventListener('click', () => openPhoto(photos, index));
        media.append(tile);
      });
      if (review.video) {
        const video = element('video', '', 'reviewPhoto reviewVideo');
        video.controls = true;
        video.playsInline = true;
        video.preload = 'none';
        video.src = review.video;
        video.setAttribute('aria-label', copy('วิดีโอรีวิวของลูกค้า', 'Customer review video'));
        media.append(video);
      }
      item.append(media);
    }
    return item;
  }

  function productCard(review, categoryLabel, matched) {
    const article = element('article', '', 'googleReviewCard');
    const meta = element('div', '', 'googleReviewMeta');
    if (hasRating(review)) meta.append(score(review.rating, categoryLabel));
    if (matched && review.color) {
      meta.append(element('span', copy('สีที่ซื้อ · ', 'Color purchased · ') + localizedColor(review.color)));
    }
    if (meta.childElementCount) article.append(meta);
    if (review.body) {
      const body = element('p', review.body);
      body.dataset.reviewBody = '';
      article.append(body);
    }
    if (review.video) {
      const video = element('video', '', 'reviewPhoto reviewVideo');
      video.controls = true;
      video.playsInline = true;
      video.preload = 'none';
      video.src = review.video;
      video.setAttribute('aria-label', copy('วิดีโอรีวิวของลูกค้า', 'Customer review video'));
      article.append(video);
    }
    return article;
  }

  function topicSection(topic, items, full) {
    const section = element('section', '', 'reviewTopic');
    section.id = topicAnchor(topic);
    if (!full) {
      const title = element('h2', topicName(topic));
      title.id = section.id + '-title';
      section.setAttribute('aria-labelledby', title.id);
      section.append(title);
    }

    const shown = full ? items : items.slice(0, 2);
    if (shown.length) {
      const cards = element('div', '', 'reviewCards');
      cards.append(...shown.map(reviewEntry));
      section.append(cards);
    } else {
      section.append(element('p', copy('ยังไม่มีรีวิวในหัวข้อนี้', 'No reviews for this topic yet.'), 'reviewStatus'));
    }
    if (!full && items.length > 2) {
      const more = element('a', copy('ดูรีวิวทั้งหมด', 'View all reviews'), 'reviewTopicMore');
      more.href = '/reviews/?topic=' + topic.id;
      more.setAttribute('aria-label', copy('ดูรีวิวทั้งหมด · ', 'View all reviews · ') + topicName(topic));
      section.append(more);
    }
    return section;
  }

  function createDialog(className, id) {
    const dialog = element('dialog', '', 'reviewProductDialog ' + className);
    dialog.setAttribute('aria-labelledby', id);
    const header = element('header');
    const title = element('h2');
    title.id = id;
    const close = element('button', '×', 'reviewDialogClose');
    close.type = 'button';
    close.setAttribute('aria-label', copy('ปิด', 'Close'));
    close.addEventListener('click', () => dialog.close());
    header.append(title, close);
    dialog.append(header);
    root.append(dialog);
    return { dialog, title, close };
  }

  let photoViewer;
  function openPhoto(photos, position, isGalleryPhoto = false) {
    if (!photoViewer) {
      const { dialog, title, close } = createDialog('reviewPhotoDialog', 'product-review-photo-title');
      const image = element('img');
      const nav = element('nav');
      const previous = element('button');
      const next = element('button');
      previous.type = next.type = 'button';
      nav.append(previous, next);
      dialog.append(image, nav);
      let show;
      previous.addEventListener('click', () => show(-1));
      next.addEventListener('click', () => show(1));
      dialog.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          show(event.key === 'ArrowLeft' ? -1 : 1);
        }
      });
      photoViewer = (items, selected, gradePhoto) => {
        image.classList.toggle('reviewGalleryPhoto', gradePhoto);
        show = step => {
          selected = Math.min(items.length - 1, Math.max(0, selected + step));
          title.textContent = copy('รูปจากรีวิว', 'Review photos') + ' · ' + (selected + 1) + ' / ' + items.length;
          image.alt = copy('ภาพประกอบรีวิวของลูกค้า', 'Customer review photo');
          image.src = items[selected];
          previous.disabled = selected === 0;
          next.disabled = selected === items.length - 1;
        };
        previous.textContent = copy('‹ ภาพก่อนหน้า', '‹ Previous');
        next.textContent = copy('ภาพถัดไป ›', 'Next ›');
        close.setAttribute('aria-label', copy('ปิด', 'Close'));
        show(0);
        dialog.showModal();
      };
    }
    photoViewer(photos, position, isGalleryPhoto);
  }

  function initMediaGallery() {
    const gallery = root.querySelector('[data-review-gallery]');
    if (!gallery || !gallery.hasAttribute("data-media-available")) return;

    const mediaPath = '/reviews/media/';
    // Frame sizes and vertical offsets from the approved collage.
    const photoRows = [
      [
        ['IMG_8570.jpeg', 768, 576, 0, '50% 50%'],
        ['IMG_8935.jpeg', 376, 576, 0, '56% 47%'],
      ],
      [
        ['IMG_1223.jpeg', 314, 416, 1, '48% 50%'],
        ['IMG_2963.jpeg', 514, 386, 28, '51% 50%'],
        ['IMG_1591.jpeg', 300, 399, 0, '50% 48%'],
      ],
      [
        ['IMG_1582.jpeg', 206, 340, 18, '50% 45%'],
        ['IMG_0476.jpeg', 300, 377, 18, '50% 46%'],
        ['IMG_0180.jpeg', 212, 286, 18, '52% 45%'],
        ['IMG_2832.jpeg', 394, 394, 0, '50% 45%'],
      ],
      [
        ['IMG_9658.jpeg', 457, 340],
        ['IMG_9025.jpeg', 200, 340],
        ['IMG_7976.jpeg', 257, 340],
        ['IMG_1567.jpeg', 198, 340],
      ],
      [
        ['IMG_9541.jpeg', 174, 237],
        ['IMG_9540.jpeg', 193, 237],
        ['IMG_0035.jpeg', 181, 237],
        ['IMG_1064.jpeg', 166, 237],
        ['IMG_9741.jpeg', 193, 237],
        ['IMG_0221.jpeg', 173, 237],
      ],
      [
        ['IMG_0843.jpeg', 185, 320],
        ['IMG_9670.jpeg', 376, 320],
        ['IMG_1229.jpeg', 188, 320],
        ['IMG_7458.jpeg', 175, 320],
        ['IMG_9733.jpeg', 172, 320],
      ],
      [
        ['IMG_9862.jpeg', 279, 355],
        ['IMG_3291.jpeg', 349, 355],
        ['customer-26.jpeg', 246, 355],
        ['IMG_0089.jpeg', 238, 355],
      ],
      [
        ['IMG_9737.jpeg', 182, 237],
        ['IMG_7456.jpeg', 172, 237],
        ['IMG_9856.jpeg', 182, 237],
        ['IMG_8790.jpeg', 182, 237],
        ['IMG_9785.jpeg', 182, 237],
        ['IMG_1540.jpeg', 180, 237],
      ],
      [
        ['IMG_0191.jpeg', 212, 275],
        ['IMG_0033.jpeg', 203, 275],
        ['IMG_9782.jpeg', 203, 275],
        ['IMG_9905.jpeg', 268, 275],
        ['IMG_7457.jpeg', 210, 275],
      ],
    ];
    const photos = photoRows.flat().map(([file]) => mediaPath + file);
    const videos = ['video-1', 'video-2', 'video-3', 'video-4', 'video-5', 'video-6'];
    const grid = gallery.querySelector('.reviewMediaGrid');
    const title = gallery.querySelector('h2');

    const photoTiles = [];
    for (const row of photoRows) {
      const strip = element('div', '', 'reviewGalleryRow');
      strip.style.gridTemplateColumns = row.map(([, width]) => 'minmax(0, ' + width + 'fr)').join(' ');
      for (const [file, width, height, offset = 0, position = '50% 44%'] of row) {
        const index = photoTiles.length;
        const button = element('button', '', 'reviewMediaTile');
        button.type = 'button';
        button.style.setProperty('--photo-ratio', width + ' / ' + height);
        button.style.setProperty('--photo-offset', (offset / width * 100) + '%');
        if (width > height * 1.2 && width > 400) button.classList.add('reviewMediaTileWide');
        const image = element('img', '', 'reviewGalleryPhoto');
        image.src = mediaPath + file;
        image.alt = '';
        image.loading = 'lazy';
        image.style.objectPosition = position;
        button.append(image);
        button.addEventListener('click', () => openPhoto(photos, index, true));
        strip.append(button);
        photoTiles.push(button);
      }
      grid.append(strip);
    }
    const videoTiles = videos.map(file => {
      const video = element('video', '', 'reviewMediaVideo');
      video.controls = true;
      video.playsInline = true;
      video.preload = 'none';
      video.poster = mediaPath + file + '.webp';
      video.src = mediaPath + file + '.mp4';
      video.addEventListener('play', () => {
        videoTiles.forEach(other => {
          if (other !== video) other.pause();
        });
      });
      return video;
    });

    const videoGrid = element('div', '', 'reviewGalleryVideos');
    videoGrid.append(...videoTiles);
    grid.append(videoGrid);
    gallery.hidden = false;
    return () => {
      title.textContent = copy('ลูกค้าที่น่ารักของเรา^^', 'Our Lovely Customers ^^');
      photoTiles.forEach((button, index) => {
        button.setAttribute('aria-label', copy('เปิดภาพหน้าร้าน ', 'Open store photo ') + (index + 1));
      });
      videoTiles.forEach((video, index) => {
        video.setAttribute('aria-label', copy('วิดีโอจากหน้าร้าน ', 'Store video ') + (index + 1));
      });
    };
  }

  function productSummary(items, label, matched) {
    const count = element('span', String(items.length) + copy(' รีวิว', items.length === 1 ? ' review' : ' reviews'));
    const summary = element('div', '', 'reviewProductSummary');
    const rated = items.filter(hasRating);
    if (rated.length) {
      const average = rated.reduce((sum, item) => sum + item.rating, 0) / rated.length;
      summary.append(score(average, label, 1), element('span', '·'));
    }
    summary.append(count);
    const parts = [summary];
    const mentioned = topics
      .map(topic => ({ topic, count: items.filter(review => review.topics?.includes(topic.id)).length }))
      .filter(entry => entry.count)
      .sort((a, b) => b.count - a.count)
      .slice(0, 2)
      .map(entry => topicName(entry.topic));
    if (mentioned.length) {
      parts.push(element('p', copy('ประเด็นที่ลูกค้าพูดถึง', 'What customers mention') + ' · ' + mentioned.join(' · '), 'reviewProductTopics'));
    }
    const photos = [...new Set(items.map(review => review.photo).filter(Boolean))];
    if (photos.length) {
      const strip = element('div', '', 'reviewProductThumbnails');
      strip.append(...photos.slice(0, 3).map((src, index) => {
        const button = element('button');
        button.type = 'button';
        button.setAttribute('aria-label', copy('เปิดรูปรีวิว ', 'Open review photo ') + (index + 1) + ' / ' + photos.length);
        const img = element('img');
        img.src = src;
        img.alt = '';
        img.loading = 'lazy';
        button.append(img);
        if (index === 2 && photos.length > 3) button.append(element('span', '+' + (photos.length - 3)));
        button.addEventListener('click', () => openPhoto(photos, index));
        return button;
      }));
      parts.push(strip);
    }
    const cards = element('div', '', 'reviewProductCards');
    cards.append(...items.slice(0, 2).map(review => productCard(review, label, matched)));
    parts.push(cards);
    return parts;
  }

  const productName = () => document.querySelector('.productPanel h1')?.textContent.trim() || document.body.dataset.product;
  const localizedColor = value => {
    const parts = value.split(' / ');
    return parts[locale() === 'en' ? 1 : 0] || parts[0];
  };

  function initProductForm() {
    const button = root.querySelector('[data-review-action="write"]');
    const { dialog, title, close } = createDialog('reviewWriteDialog', 'product-review-form-title');
    const identity = element('div', '', 'reviewFormProduct');
    const image = element('img');
    image.alt = '';
    const name = element('strong');
    identity.append(image, name);
    const panel = element('div');
    dialog.append(identity, panel);
    button.hidden = false;

    let form;
    let success = false;
    let loading;
    let updateFormLabels;
    const updateDialogLabels = () => {
      title.textContent = success ? copy('ได้รับรีวิวแล้ว', 'Review received') : copy('เขียนรีวิวสินค้า', 'Write a product review');
      close.setAttribute('aria-label', copy('ปิด', 'Close'));
      button.querySelector('span').textContent = copy('เขียนรีวิว', 'Write a Review');
      root.querySelector('[data-review-action="read"]').textContent = copy('อ่านรีวิวทั้งหมด', 'Read All Reviews');
      root.querySelector('#googleReviewsTitle').textContent = copy('เสียงจากลูกค้าของเรา', 'Loved by Our Customers');
      updateFormLabels?.();
    };
    const showSuccess = () => {
      success = true;
      form.hidden = true;
      updateDialogLabels();
      const thanks = element('p', copy('ขอบคุณที่แบ่งปันประสบการณ์ของคุณ', 'Thank you for sharing your experience.'));
      const done = element('button', copy('กลับหน้าสินค้า', 'Back to product'), 'reviewFormPrimary');
      done.type = 'button';
      done.addEventListener('click', () => dialog.close());
      const confirmation = element('div', '', 'reviewFormConfirmation');
      confirmation.append(thanks, done);
      panel.append(confirmation);
      done.focus();
    };

    async function prepareForm() {
      const response = await fetch('/reviews/');
      if (!response.ok) throw new Error('Review form unavailable');
      const content = new DOMParser().parseFromString(await response.text(), 'text/html');
      const attachments = content.querySelector('[data-review-attachments]');
      if (!attachments) throw new Error('Review attachments unavailable');
      form = element('form');
      form.noValidate = true;
      form.innerHTML = `
        <fieldset class="reviewFormRating">
          <legend data-review-label="rating"></legend>
          <div data-review-stars></div>
        </fieldset>
        <label><span data-review-label="body"></span><textarea name="body" required maxlength="800" rows="3"></textarea></label>
        <label data-review-color><span data-review-label="color"></span><select name="color"></select></label>
        <p class="reviewFormError" role="alert" hidden></p>
        <button class="reviewFormPrimary" type="submit"></button><p role="status"></p>`;
      const fieldset = form.querySelector('.reviewFormRating');
      const stars = form.querySelector('[data-review-stars]');
      const body = form.elements.body;
      const colors = form.elements.color;
      const error = form.querySelector('[role="alert"]');
      const swatches = [...document.querySelectorAll('.productPanel [data-color]')];
      const currentColor = document.querySelector('.productPanel #colorName')?.textContent.trim();
      const swatchColors = swatches.map(swatch => swatch.dataset.color).filter(Boolean);
      const options = [...new Set(swatchColors.length ? swatchColors : [currentColor].filter(Boolean))];
      colors.append(new Option('', ''), ...options.map(value => new Option(localizedColor(value), value)));
      if (!options.length) colors.closest('label').hidden = true;
      for (let n = 1; n <= 5; n++) {
        const label = element('label');
        const radio = element('input');
        radio.type = 'radio';
        radio.name = 'rating';
        radio.value = n;
        radio.required = true;
        const star = element('span', '☆');
        star.setAttribute('aria-hidden', 'true');
        label.append(radio, star);
        stars.append(label);
      }
      function paintStars() {
        const rating = Number(form.elements.rating.value);
        [...stars.children].forEach((label, index) => {
          label.lastElementChild.textContent = index < rating ? '★' : '☆';
        });
      }
      function resetError() {
        error.hidden = true;
        fieldset.removeAttribute('aria-invalid');
        body.removeAttribute('aria-invalid');
      }
      updateFormLabels = () => {
        form.querySelector('[data-review-label="rating"]').textContent = copy('คะแนน', 'Rating');
        form.querySelector('[data-review-label="body"]').textContent = copy('ข้อความรีวิว', 'Your review');
        form.querySelector('[data-review-label="color"]').textContent = copy('สีที่ซื้อ · ไม่บังคับ', 'Color purchased · optional');
        body.placeholder = copy('แชร์ประสบการณ์ของคุณกับสินค้ารุ่นนี้', 'Share your experience with this product');
        colors.options[0].textContent = copy('เลือกสี', 'Select a color');
        for (const option of [...colors.options].slice(1)) option.textContent = localizedColor(option.value);
        [...stars.children].forEach((label, index) => label.firstElementChild.setAttribute(
          'aria-label', copy((index + 1) + ' ดาว', (index + 1) + (index === 0 ? ' star' : ' stars')),
        ));
        form.querySelector('[type="submit"]').textContent = copy('ส่งรีวิว', 'Submit review');
      };
      stars.addEventListener('change', () => { paintStars(); resetError(); });
      body.addEventListener('input', resetError);
      form.addEventListener('reset', () => queueMicrotask(() => { paintStars(); resetError(); }));
      form.insertBefore(attachments, form.querySelector('[type="submit"]'));
      initReviewForm(form, {
        fillFields(fields) {
          fields.set('productPath', root.dataset.reviewProduct);
          fields.set('name', copy('ลูกค้า Anne Kokke', 'Anne Kokke customer'));
        },
        validate() {
          const hasStars = Boolean(form.elements.rating.value);
          const hasBody = Boolean(body.value.trim());
          if (hasStars && hasBody) return true;
          fieldset.setAttribute('aria-invalid', String(!hasStars));
          body.setAttribute('aria-invalid', String(!hasBody));
          error.textContent = !hasStars && !hasBody
            ? copy('กรุณาเลือกดาวและเขียนข้อความรีวิว', 'Select a rating and write your review.')
            : !hasStars ? copy('กรุณาเลือกดาว', 'Select a rating.') : copy('กรุณาเขียนข้อความรีวิว', 'Write your review.');
          error.hidden = false;
          (hasStars ? body : stars.querySelector('input')).focus();
          return false;
        },
        onSuccess: showSuccess,
      });
      panel.replaceChildren(form);
      updateDialogLabels();
    }

    button.addEventListener('click', async () => {
      name.textContent = productName();
      const productImage = document.querySelector('#mainProductImage, .productGallery img');
      image.hidden = !productImage;
      if (productImage) image.src = productImage.currentSrc || productImage.src;
      if (success) {
        panel.querySelector('.reviewFormConfirmation')?.remove();
        form.hidden = false;
        success = false;
      }
      updateDialogLabels();
      dialog.showModal();
      if (form || loading) return;
      const status = element('p', copy('กำลังโหลดแบบฟอร์ม…', 'Loading the review form…'));
      status.setAttribute('role', 'status');
      panel.replaceChildren(status);
      loading = prepareForm();
      try {
        await loading;
      } catch {
        status.textContent = copy('เปิดแบบฟอร์มไม่ได้ กรุณาปิดแล้วลองใหม่', 'Could not open the form. Close it and try again.');
        form = undefined;
      } finally {
        loading = undefined;
      }
    });
    updateDialogLabels();
    return updateDialogLabels;
  }

  let reviews;
  let failed = false;
  function render() {
    if (isProduct) {
      container.setAttribute('aria-busy', String(!failed && !reviews));
      const productReviews = (reviews || []).filter(review => !review.source);
      const matched = productReviews.filter(review => review.productPath === root.dataset.reviewProduct);
      const visible = matched.length ? matched : productReviews.filter(review => !review.productPath);
      const label = matched.length
        ? copy('รีวิวรุ่นนี้', 'Reviews for this product')
        : copy('รีวิวแบรนด์และบริการ Anne Kokke', 'Anne Kokke brand and service reviews');
      category.hidden = !visible.length;
      category.textContent = visible.length ? label : '';
      container.setAttribute('aria-label', category.textContent);
      if (visible.length) {
        container.replaceChildren(...productSummary(visible.sort(rank), label, Boolean(matched.length)));
      } else if (!reviews || failed) {
        const status = element('p', failed
          ? copy('โหลดรีวิวไม่ได้ในขณะนี้', 'Reviews are temporarily unavailable.')
          : copy('กำลังโหลดรีวิว…', 'Loading reviews…'), 'reviewProductTopics');
        status.setAttribute('role', 'status');
        container.replaceChildren(status);
      } else {
        container.replaceChildren(
          element('p', copy('ยังไม่มีรีวิวตรงรุ่นนี้', 'No reviews for this product yet.'), 'reviewProductEmpty'),
          element('p', copy('แบ่งปันประสบการณ์ของคุณกับ ', 'Share your experience with ') + productName(), 'reviewProductTopics'),
        );
      }
      return;
    }

    heading.textContent = activeTopic ? topicName(activeTopic) : copy('รีวิวทั้งหมด', 'Read All Reviews');
    if (activeTopic) {
      back.hidden = false;
      back.textContent = copy('กลับไปที่ ', 'Back to ') + topicName(activeTopic);
      back.href = '/reviews/#' + topicAnchor(activeTopic);
    }
    container.setAttribute('aria-busy', String(!failed && !reviews));
    const status = element('p', '', 'reviewStatus');
    status.setAttribute('role', 'status');
    if (!reviews && !failed) {
      status.textContent = copy('กำลังโหลดรีวิว…', 'Loading reviews…');
      container.replaceChildren(status);
      return;
    }

    if (failed) {
      status.textContent = copy('โหลดรีวิวไม่ได้ในขณะนี้', 'Reviews are temporarily unavailable.');
      container.replaceChildren(status);
      return;
    }

    const ordered = reviews
      .filter(review => !activeTopic || review.topics?.includes(activeTopic.id))
      .sort(rankByPhoto);
    const content = (activeTopic ? [activeTopic] : topics).map(topic =>
      topicSection(topic, ordered.filter(review => review.topics?.includes(topic.id)), Boolean(activeTopic)),
    );
    const platforms = [...new Set(ordered.map(review => review.source?.platform).filter(Boolean))];
    if (platforms.length) {
      content.push(element('p', copy('รีวิวและภาพจาก ', 'Reviews and photos from ') + platforms.join(' · '), 'reviewCollectionNote'));
    }
    container.replaceChildren(...content);
  }

  let restoreTopic = !isProduct && !activeTopic && location.hash.startsWith('#review-topic-');
  async function loadReviews() {
    failed = false;
    render();
    try {
      const result = await fetch('/api/reviews');
      if (!result.ok) throw new Error('Reviews unavailable');
      reviews = await result.json();
    } catch {
      failed = true;
      reviews = undefined;
    }
    render();
    if (restoreTopic) {
      restoreTopic = false;
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
  }

  const updateProductLabels = isProduct ? initProductForm() : null;
  const updateMediaLabels = initMediaGallery();
  updateMediaLabels?.();
  let renderedLanguage = locale();
  new MutationObserver(() => {
    if (renderedLanguage === locale()) return;
    renderedLanguage = locale();
    updateProductLabels?.();
    updateMediaLabels?.();
    render();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  loadReviews();

  function initReviewForm(form, options = {}) {
    const message = form.querySelector('button[type="submit"] + [role="status"]');
    const submit = form.querySelector('button[type="submit"]');
    const media = form.querySelector('[data-review-attachments]');
    const fileList = media.querySelector('[data-review-files]');
    const fileStatus = media.querySelector('[data-attachment-status]');
    const selected = {};
    const chooser = {
      photo: { max: 5, extension: /\.(jpe?g|png|webp)$/i },
      video: { max: 20, extension: /\.(mp4|mov|webm)$/i },
    };
    const typeLabel = kind => kind === 'photo' ? copy('รูปภาพ', 'Photo') : copy('วิดีโอ', 'Video');
    let submissionId = crypto.randomUUID();
    let attachmentError = null;

    function renderAttachments() {
      media.querySelector('[data-attachment-label]').textContent = copy('แนบรูปภาพและวิดีโอ (ไม่บังคับ)', 'Attach a photo and video (optional)');
      media.querySelector('[data-attachment-limits]').textContent = copy(
        'รูป JPG, PNG, WebP สูงสุด 5 MB · วิดีโอ MP4, MOV, WebM สูงสุด 20 MB',
        'JPG, PNG or WebP up to 5 MB · MP4, MOV or WebM up to 20 MB',
      );
      const rows = [];
      for (const kind of Object.keys(chooser)) {
        const button = media.querySelector('[data-choose-media="' + kind + '"]');
        button.querySelector('span').textContent = kind === 'photo' ? copy('เพิ่มรูปภาพ', 'Add photo') : copy('เพิ่มวิดีโอ', 'Add video');
        button.disabled = Boolean(selected[kind]);
        if (!selected[kind]) continue;

        const row = element('div', '', 'reviewAttachmentFile');
        const icon = button.querySelector('svg').cloneNode(true);
        const thumb = element('span', '', 'reviewAttachmentThumb');
        thumb.append(icon);
        const caption = element('div', '', 'reviewAttachmentCaption');
        caption.append(element('strong', selected[kind].name), element('span', typeLabel(kind)));
        const remove = element('button', '×', 'reviewAttachmentRemove');
        remove.type = 'button';
        remove.setAttribute('aria-label', kind === 'photo' ? copy('ลบรูปภาพ', 'Remove photo') : copy('ลบวิดีโอ', 'Remove video'));
        remove.addEventListener('click', () => {
          delete selected[kind];
          attachmentError = null;
          renderAttachments();
          button.focus();
        });
        row.append(thumb, caption, remove);
        rows.push(row);
      }
      fileList.replaceChildren(...rows);
      fileList.hidden = !rows.length;
      fileStatus.hidden = !attachmentError;
      fileStatus.textContent = attachmentError === 'size'
        ? copy('ไฟล์ใหญ่เกินขนาดที่กำหนด', 'The file is too large.')
        : attachmentError ? copy('กรุณาเลือกไฟล์ตามชนิดที่รองรับ', 'Choose a supported file type.') : '';
    }

    for (const [kind, limits] of Object.entries(chooser)) {
      const input = media.querySelector('[data-review-file="' + kind + '"]');
      media.querySelector('[data-choose-media="' + kind + '"]').addEventListener('click', () => input.click());
      input.addEventListener('change', () => {
        const file = input.files[0];
        input.value = '';
        if (!file) return;
        if (file.size > limits.max * 1024 * 1024) attachmentError = 'size';
        else if (!file.size || !limits.extension.test(file.name)) attachmentError = 'type';
        else {
          selected[kind] = file;
          attachmentError = null;
        }
        renderAttachments();
      });
    }
    let attachmentLanguage = locale();
    new MutationObserver(() => {
      if (attachmentLanguage === locale()) return;
      attachmentLanguage = locale();
      renderAttachments();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    renderAttachments();

    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (options.validate && !options.validate()) return;
      submit.disabled = true;
      media.disabled = true;
      message.textContent = copy('กำลังส่งรีวิว…', 'Submitting your review…');
      const fields = new FormData(form);
      fields.set('id', submissionId);
      options.fillFields?.(fields);
      for (const [kind, file] of Object.entries(selected)) fields.set(kind, file);
      try {
        const result = await fetch('/api/reviews', { method: 'POST', body: fields });
        if (result.status === 413 || result.status === 415) {
          attachmentError = result.status === 413 ? 'size' : 'type';
          renderAttachments();
          message.textContent = '';
          return;
        }
        if (!result.ok) throw new Error('Review submission failed');
        submissionId = crypto.randomUUID();
        for (const kind of Object.keys(selected)) delete selected[kind];
        attachmentError = null;
        form.reset();
        renderAttachments();
        if (options.onSuccess) {
          message.textContent = '';
          options.onSuccess();
        }
        else message.textContent = copy('เผยแพร่รีวิวของคุณแล้ว ขอบคุณค่ะ', 'Your review was published. Thank you.');
        loadReviews();
      } catch {
        message.textContent = copy('ส่งรีวิวไม่สำเร็จ กรุณาลองอีกครั้ง', 'Could not submit your review. Please try again.');
      } finally {
        submit.disabled = false;
        media.disabled = false;
      }
    });
  }
  const form = !isProduct && root.querySelector('form');
  if (form) initReviewForm(form);
})();
