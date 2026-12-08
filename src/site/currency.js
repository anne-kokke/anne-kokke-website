(() => {
  const currencies = {
    THB: ['🇹🇭', 'Thai Baht'],
    SGD: ['🇸🇬', 'Singapore Dollar'],
    USD: ['🇺🇸', 'US Dollar'],
    EUR: ['🇪🇺', 'Euro'],
  };
  const preference = 'ak-currency';
  const ratesKey = 'ak-currency-rates-v1';
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  let selected = Object.hasOwn(currencies, read(preference)) ? read(preference) : 'THB';
  let active = 'THB';
  let status = '';
  let quote, request;
  const controls = [];
  const notes = [];
  const priceSelector = [
    '.akCardPrice', '.price', '.moodProductPrice', '.promotionPrice',
    '.catalogGrid > a > b', '.collectionCard > b', '.recommendTrack a > b',
    '.cartItem > b', '.summaryRow > b', '[data-delivery-price]', '.storeProduct > b',
  ].join(',');
  const bahtPattern = /^\s*([−-]?)\s*(?:฿\s*([\d,]+(?:\.\d{1,2})?)|([\d,]+(?:\.\d{1,2})?)\s*(?:THB|บาท))\s*$/i;
  const locale = () => document.documentElement.lang === 'en' ? 'en' : 'th';
  const validQuote = data => data?.result === 'success' && data.base_code === 'THB' &&
    Number.isFinite(data.time_last_update_unix) && data.time_next_update_unix > Date.now() / 1000 &&
    Object.keys(currencies).every(code => Number.isFinite(data.rates?.[code]) && data.rates[code] > 0);

  async function getQuote() {
    if (validQuote(quote)) return quote;
    try { quote = JSON.parse(read(ratesKey)); } catch {}
    if (validQuote(quote)) return quote;
    if (!request) {
      request = fetch('https://open.er-api.com/v6/latest/THB', {signal: AbortSignal.timeout(8000), referrerPolicy: 'no-referrer'})
        .then(response => {
          if (!response.ok) throw new Error('Exchange rates unavailable');
          return response.json();
        })
        .then(data => {
          if (!validQuote(data)) throw new Error('Invalid exchange rates');
          quote = data;
          write(ratesKey, JSON.stringify(data));
          return data;
        })
        .finally(() => { request = undefined; });
    }
    return request;
  }

  function renderPrices() {
    if (active === 'THB') return;
    const formatter = new Intl.NumberFormat(locale(), {
      style: 'currency', currency: active, currencyDisplay: 'code',
    });
    for (const parent of document.querySelectorAll(priceSelector)) {
      const walker = document.createTreeWalker(parent, NodeFilter.SHOW_TEXT);
      const candidates = [];
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (bahtPattern.test(node.data)) candidates.push(node);
      }
      for (const node of candidates) {
        const [, sign, prefixed, suffixed] = node.data.match(bahtPattern);
        const baht = Number((prefixed || suffixed).replaceAll(',', '')) * (sign ? -1 : 1);
        const converted = formatter.format(baht * quote.rates[active]);
        let wrapper = node.parentElement.closest('.akCurrencyValue');
        if (!wrapper) {
          wrapper = document.createElement('span');
          wrapper.className = 'akCurrencyValue';
          const original = document.createElement('span');
          original.className = 'akCurrencyOriginal';
          const display = document.createElement('span');
          display.className = 'akCurrencyConverted';
          display.setAttribute('role', 'img');
          node.replaceWith(wrapper);
          wrapper.append(original, display);
          original.append(node);
        }
        const display = wrapper.lastElementChild;
        if (display.dataset.value !== converted) {
          display.dataset.value = converted;
          display.setAttribute('aria-label', converted);
        }
      }
    }
  }

  function render() {
    const thai = locale() === 'th';
    document.documentElement.dataset.akCurrency = active;
    renderPrices();
    const note = status === 'loading' ? (thai ? 'กำลังโหลดอัตราแลกเปลี่ยน…' : 'Loading exchange rates…')
      : status === 'error' ? (thai ? 'โหลดอัตราแลกเปลี่ยนไม่ได้ แสดงราคาเป็น THB' : 'Rates unavailable. Prices are shown in THB.')
      : active === 'THB' ? '' : thai
        ? 'ราคาแปลงโดยประมาณ · ยอดเรียกเก็บเป็น THB'
        : 'Estimated conversion · Payment in THB';
    for (const element of notes) {
      if (element.textContent !== note) element.textContent = note;
      element.hidden = !note;
    }
    for (const { menu, button, code, options, date } of controls) {
      const label = thai ? 'สกุลเงิน' : 'Currency';
      button.setAttribute('aria-label', label + ': ' + active);
      if (code.textContent !== active) code.textContent = active;
      for (const option of options) {
        const value = option.dataset.currency;
        option.setAttribute('aria-pressed', String(value === active));
      }
      const updated = active !== 'THB' && quote ? new Intl.DateTimeFormat(thai ? 'th-TH' : 'en-GB', {
        dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Bangkok',
      }).format(new Date(quote.time_last_update_unix * 1000)) : '';
      const caption = updated ? (thai ? 'อัตราอัปเดต ' : 'Rates updated ') + updated : '';
      if (date.textContent !== caption) date.textContent = caption;
      date.hidden = !caption;
    }
  }

  async function choose(code) {
    selected = code;
    write(preference, code);
    if (code === 'THB') {
      active = 'THB';
      status = '';
      render();
      return;
    }
    status = 'loading';
    render();
    try {
      await getQuote();
      if (selected !== code) return;
      active = code;
      status = '';
    } catch {
      if (selected !== code) return;
      active = 'THB';
      status = 'error';
    }
    render();
  }

  const tools = document.querySelector('header .tools');
  if (tools) {
    const menu = document.createElement('details');
    menu.className = 'akCurrency';
    menu.innerHTML = '<summary aria-label="Currency: THB"><span>THB</span></summary><div class="akCurrencyPanel"><p class="akCurrencyHeading">Currency</p></div>';
    const panel = menu.lastElementChild;
    for (const value of Object.keys(currencies)) {
      const option = document.createElement('button');
      option.type = 'button';
      option.dataset.currency = value;
      const [flag, name] = currencies[value];
      const icon = document.createElement('span');
      icon.className = 'akCurrencyFlag';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = flag;
      const label = document.createElement('span');
      label.textContent = name;
      const code = document.createElement('span');
      code.className = 'akCurrencyCode';
      code.textContent = value;
      const check = document.createElement('span');
      check.className = 'akCurrencyCheck';
      check.setAttribute('aria-hidden', 'true');
      option.append(icon, label, code, check);
      option.addEventListener('click', () => choose(value));
      panel.append(option);
    }
    const note = document.createElement('p');
    note.setAttribute('role', 'status');
    const date = document.createElement('p');
    const attribution = document.createElement('a');
    attribution.href = 'https://www.exchangerate-api.com';
    attribution.textContent = 'Rates by ExchangeRate-API';
    panel.append(note, date);
    attribution.className = 'akCurrencyAttribution';
    const footer = document.querySelector('footer');
    if (footer) footer.after(attribution);
    else document.body.append(attribution);
    notes.push(note);
    const button = menu.querySelector('summary');
    controls.push({menu, button, code: button.querySelector('span'), options: panel.querySelectorAll('button'), date});
    tools.prepend(menu);
    document.addEventListener('click', event => { if (!menu.contains(event.target)) menu.open = false; });
    menu.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        button.focus();
      }
    });
  }
  const summary = document.querySelector('.summary');
  if (summary) {
    const note = document.createElement('p');
    note.className = 'akCurrencyCheckoutNote';
    note.setAttribute('role', 'status');
    summary.prepend(note);
    notes.push(note);
  }

  let scheduled = false;
  const observer = new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      render();
    });
  });
  for (const element of [...document.querySelectorAll('main'), ...notes.map(note => note.parentElement)]) {
    observer.observe(element, {subtree: true, childList: true, characterData: true});
  }
  observer.observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
  window.addEventListener('pageshow', () => {
    const saved = read(preference);
    if (Object.hasOwn(currencies, saved) && (saved !== selected || (saved !== 'THB' && !validQuote(quote)))) choose(saved);
  });
  const refresh = () => {
    if (selected !== 'THB' && !validQuote(quote)) choose(selected);
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  window.setInterval(refresh, 60 * 60 * 1000);
  choose(selected);
})();
