/* Shared TH/EN presentation layer. Text and accessibility copy only; no layout changes. */
(() => {
  'use strict';
  const dictionaries = window.AK_TRANSLATIONS;
  if (!dictionaries) return;
  const normalize = value => String(value).replace(/\s+/g, ' ').trim();
  const valid = value => value === 'en' ? 'en' : 'th';
  let language = valid(new URL(location.href).searchParams.get('lang') || localStorage.getItem('ak-language'));
  const originals = new WeakMap();
  const attributes = new WeakMap();
  const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const expressions = {};
  for (const lang of ['th', 'en']) {
    const keys = Object.keys(dictionaries[lang]).filter(key => key.length > 1 && !key.includes(' — Anne Kokke')).sort((a,b) => b.length-a.length);
    expressions[lang] = new RegExp(keys.map(key => {
      const latin = /^[A-Za-zก-๙]/.test(key), tail = /[A-Za-zก-๙]$/.test(key);
      return (latin ? '(?<![A-Za-zก-๙])' : '') + escape(key) + (tail ? '(?![A-Za-zก-๙])' : '');
    }).join('|'), 'g');
  }
  function translate(value, lang = language) {
    const raw = String(value), text = normalize(raw);
    if (!text || /^[\d\s.,%+−×↑↓←→‹›★☆()\-\/]+$/.test(text)) return raw;
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text) || /^https?:\/\//.test(text)) return raw;
    const dictionary = dictionaries[lang];
    let result = dictionary[text];
    if (result === undefined) result = text.replace(expressions[lang], match => dictionary[match]);
    if (lang === 'en') {
      result = result.replace(/(\d+)\s*สี/g,(_,n)=>n+' '+(n==='1'?'Color':'Colors')).replace(/เซนติเมตร/g,'cm').replace(/กรัม/g,'g').replace(/บาท/g,'THB');
    } else {
      result = result.replace(/\b(\d+)\s*Colors?\b/gi,'$1 สี').replace(/\bTHB\b/g,'บาท');
    }
    // Brand spelling is shared across every page, including dynamic and accessible copy.
    result = result.replace(/\bAnne\s+Kokke\b|แอน(?:น์|เน่|น)[ \t]*(?:ค็อกเก้|ค็อคเค่|คอกเก้|ค็อกเค่|คอคเค่)/gi,
      lang === 'en' ? 'Anne Kokke' : 'แอนเน่ ค็อคเค่');
    result = result.replace(/([^/]+)\s*\/\s*\1$/,'$1');
    return raw.match(/^\s*/)[0] + result + raw.match(/\s*$/)[0];
  }
  window.akTranslate = translate;
  function textNode(node) {
    if (!node.parentElement || node.parentElement.closest('script,style,svg,textarea,.googleReviews,.reviewEntry,[data-review-category],[data-review-view-title],[data-review-back],[data-review-attachments],[data-review-list],.akSiteSearch,.akCurrency,[data-delivery-estimate],.akCurrencyCheckoutNote,[contenteditable="true"],[data-language-button],.languageDivider')) return;
    const current = node.nodeValue;
    const old = originals.get(node);
    const source = old && old.output === current ? old.source : current;
    const output = translate(source);
    originals.set(node,{source,output});
    if (current !== output) node.nodeValue = output;
  }
  function element(el) {
    if (el.closest('svg,script,style,.googleReviews,.akSiteSearch,.akCurrency,.akCurrencyValue,[data-language-button]')) return;
    let record = attributes.get(el);
    if (!record) {record={}; attributes.set(el,record);}
    for (const attr of ['placeholder','aria-label','title','alt']) {
      if (!el.hasAttribute(attr)) continue;
      const current=el.getAttribute(attr),old=record[attr];
      const source=old && old.output===current ? old.source : current;
      const output=translate(source);record[attr]={source,output};
      if(output!==current) el.setAttribute(attr,output);
    }
  }
  let queued = false;
  const observer = new MutationObserver(() => {
    if (queued) return;
    queued=true;queueMicrotask(() => {queued=false;render();});
  });
  function render() {
    observer.disconnect();
    if (document.documentElement.lang !== language) document.documentElement.lang = language;
    document.documentElement.dataset.language=language;
    // Bilingual category subtitles repeat the primary category label; keep just one label.
    document.querySelectorAll('.categoryCard h2 small').forEach(el => {
      if (!el.dataset.languageDuplicate) {el.dataset.languageDuplicate='true';el.textContent='';}
    });
    document.querySelectorAll('option:not([value])').forEach(el=>el.setAttribute('value',el.textContent));
    const walker=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()) textNode(walker.currentNode);
    document.querySelectorAll('[placeholder],[aria-label],[title],[alt]').forEach(element);
    document.querySelectorAll('[data-language-button]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.languageButton===language)));
    observer.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['placeholder','aria-label','title','alt']});
  }
  function setLanguage(value, updateUrl = false) {
    language=valid(value);localStorage.setItem('ak-language',language);
    if(updateUrl){const url=new URL(location.href);url.searchParams.set('lang',language);history.replaceState(history.state,'',url);}
    render();
  }
  window.akSetLanguage=setLanguage;
  window.addEventListener('ak-language-change',event=>setLanguage(event.detail));
  document.addEventListener('click',event=>{const button=event.target.closest('[data-language-button]');if(button)setLanguage(button.dataset.languageButton,true);});
  window.addEventListener('storage',event=>{if(event.key==='ak-language')setLanguage(event.newValue);});
  window.addEventListener('pageshow',()=>setLanguage(new URL(location.href).searchParams.get('lang') || localStorage.getItem('ak-language')));
  setLanguage(language);
})();
