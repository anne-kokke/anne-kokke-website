(() => {
  const triggers = [...document.querySelectorAll('header a.search')];
  const page = document.querySelector('[data-site-search-page]');
  if (!triggers.length && !page) return;

  const dialog = page ? null : document.createElement('dialog');
  const shell = page || dialog;
  shell.classList.add('akSiteSearch');
  shell.innerHTML = `
    <section class="akSearchBody">
      <div class="akSearchHeading"><h2 id="ak-search-title"></h2>${dialog ? '<button type="button">×</button>' : ''}</div>
      <form role="search" action="/search/"><input type="search" name="q" autocomplete="off" maxlength="120"></form>
      <p role="status"></p>
      <ul></ul>
    </section>`;
  if (dialog) {
    dialog.setAttribute('aria-labelledby', 'ak-search-title');
    document.body.append(dialog);
  }
  const heading = shell.querySelector('h2');
  const close = shell.querySelector('button');
  const field = shell.querySelector('input');
  const status = shell.querySelector('[role="status"]');
  const results = shell.querySelector('ul');
  const thai = () => document.documentElement.lang !== 'en';
  const t = (th, en) => thai() ? th : en;
  const localize = value => window.akTranslate?.(value, thai() ? 'th' : 'en') || value;
  const normalize = value => String(value).normalize('NFKC').toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
  let index, pending, opener, unavailable;

  function buildIndex(data) {
    return data.filter(([path]) => /^\/(?!\/)/.test(path)).map(([path, title, headings, content, fullText]) => ({
      path, title, headings, content,
      titles: normalize([title, path.split('/').pop() || path.split('/').at(-2)].join(' ')),
      topics: normalize(headings.join(' ')),
      body: normalize([...content, fullText].join(' ')),
    }));
  }

  function find(query) {
    const terms = [...new Set(query.split(' '))];
    return index.flatMap(item => {
      const { titles, topics, body } = item;
      const entire = [titles, topics, body].join(' ');
      if (!terms.every(term => entire.includes(term))) return [];
      const score = (titles === query || normalize(item.title) === query ? 100 : 0)
        + (titles.includes(query) ? 40 : 0) + (topics.includes(query) ? 18 : 0)
        + (body.includes(query) ? 4 : 0)
        + terms.reduce((sum, term) => sum + (titles.includes(term) ? 8 : topics.includes(term) ? 4 : 0), 0);
      return [{item, score}];
    }).sort((a, b) => b.score - a.score);
  }

  function render() {
    heading.textContent = t('ค้นหาบนเว็บไซต์', 'Search the website');
    close?.setAttribute('aria-label', t('ปิดการค้นหา', 'Close search'));
    const placeholder = t('ค้นหาชื่อรุ่น สาขา หรือข้อมูลบนเว็บไซต์', 'Search for a product, store, or topic');
    field.placeholder = placeholder;
    field.setAttribute('aria-label', placeholder);
    const query = normalize(field.value);
    results.replaceChildren();
    if (!query || !index) {
      status.textContent = unavailable ? t('โหลดการค้นหาไม่ได้ กรุณาลองใหม่', 'Search is unavailable. Please try again.')
        : pending ? t('กำลังโหลดการค้นหา…', 'Loading search…')
        : t('ลองค้น Jane, บางนา หรือคืนสินค้า', 'Try Jane, Bangna, or returns');
      return;
    }
    const matches = find(query);
    status.textContent = matches.length
      ? t('ผลการค้นหา ' + matches.length + ' รายการ', matches.length + ' results')
      : t('ไม่พบผลการค้นหา ลองใช้คำอื่น', 'No results. Try another search.');
    for (const {item} of matches) {
      const li = document.createElement('li');
      const link = document.createElement('a');
      const url = new URL(item.path, location.origin);
      url.searchParams.set('lang', thai() ? 'th' : 'en');
      link.href = url.href;
      const title = document.createElement('strong');
      title.textContent = localize(item.title);
      link.append(title);
      const snippet = item.content.find(line => line.length <= 220 && normalize(line).includes(query))
        || item.headings.find(line => normalize(line).includes(query) && normalize(line) !== normalize(item.title));
      if (snippet && normalize(snippet) !== normalize(item.title)) {
        const summary = document.createElement('span');
        summary.textContent = localize(snippet);
        link.append(summary);
      }
      li.append(link);
      results.append(li);
    }
  }

  function load() {
    if (index || pending) return;
    unavailable = false;
    pending = fetch('/site-search-index.json?v=2').then(response => {
      if (!response.ok) throw new Error('Search index unavailable');
      return response.json();
    }).then(data => { index = buildIndex(data); }).catch(() => { unavailable = true; })
      .finally(() => { pending = undefined; if (page || dialog.open) render(); });
  }

  for (const trigger of triggers) {
    if (!dialog || typeof dialog.showModal !== 'function') continue;
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      try { dialog.showModal(); } catch { return; }
      event.preventDefault();
      opener = trigger;
      load();
      render();
      field.focus();
    });
  }
  if (page) {
    field.value = new URLSearchParams(location.search).get('q')?.slice(0, 120) || '';
    load();
    render();
    field.focus();
  } else {
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => opener?.focus());
  }
  field.addEventListener('input', event => { if (!event.isComposing) render(); });
  field.addEventListener('compositionend', render);
  shell.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    if (page) {
      const url = new URL(location.href);
      if (field.value.trim()) url.searchParams.set('q', field.value.trim());
      else url.searchParams.delete('q');
      history.replaceState(null, '', url);
    }
    load();
    render();
  });
  let displayedLanguage = thai();
  new MutationObserver(() => {
    const currentLanguage = thai();
    if (displayedLanguage === currentLanguage) return;
    displayedLanguage = currentLanguage;
    if (page || dialog.open) render();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
