(()=>{
const products={mary:{match:/mary/i,price:2990},daisy:{match:/daisy/i,price:2480},jane:{match:/jane/i,price:1480,sale:1184,discount:20},kyle:{match:/kyle/i,price:3290},cap:{match:/cap/i,price:1290},belt:{match:/belt/i,price:1590},wallet:{match:/wallet/i,price:1890},metro:{match:/metro|city compact/i,price:2490}};
const money=value=>`${Number(value).toLocaleString('en-US')}\u00A0THB`;
const cardSelectors='.homeProductGrid>a,[data-catalog-grid]>[data-product],.collectionGrid>.collectionCard,.recommend>div>a';
function cardName(card){return (card.querySelector('h2,h3')?.textContent||card.dataset.name||'').trim()}
function dataFor(name,card){const explicitPrice=Number(card.dataset.price),explicitSale=Number(card.dataset.sale);if(explicitPrice)return {price:explicitPrice,sale:explicitSale||null};const found=Object.values(products).find(item=>item.match.test(name));if(found)return found;const raw=Number(String(card.querySelector('b')?.textContent||'').replace(/\D/g,''));return {price:raw||null}}

const palette = {
  black: ['#171717', 'Black'],
  grey: ['#747474', 'Grey'],
  silver: ['#ddd', 'Silver'],
  pink: ['#efbdd8', 'Pink'],
  red: ['#8d1f28', 'Red'],
  brown: ['#9b642a', 'Brown'],
  darkBrown: ['#4b3026', 'Dark brown'],
  tan: ['#bc7b31', 'Tan'],
  cream: ['#f1e4d0', 'Cream'],
  ivory: ['#f6f5ed', 'Ivory'],
  white: ['#fff', 'White'],
  blue: ['#d7e0e5', 'Blue'],
};
const modelColors = {
  gloria: ['black', 'grey'],
  kyle: ['black'],
  lyla: ['pink', 'silver', 'black'],
  'suede q': ['red', 'brown', 'darkBrown', 'black'],
  mary: ['black', 'red', 'brown'],
  daisy: ['black', 'brown', 'cream', 'white', 'pink'],
  jane: ['darkBrown'],
  stella: ['blue', 'cream'],
  's1 moro': ['red', 'black'],
  'suede 1': ['darkBrown', 'tan', 'black'],
};
const colorNames = [
  [/dark brown|d\s*\/\s*brown|chocolate|น้ำตาลเข้ม|ช็อกโกแลต/i, 'darkBrown'],
  [/ivory|งาช้าง/i, 'ivory'],
  [/brown|น้ำตาล/i, 'brown'],
  [/black|ดำ/i, 'black'],
  [/silver|เงิน/i, 'silver'],
  [/red|แดง/i, 'red'],
  [/pink|ชมพู/i, 'pink'],
  [/cream|ครีม/i, 'cream'],
  [/white|ขาว/i, 'white'],
  [/grey|gray|เทา/i, 'grey'],
  [/blue|ฟ้า/i, 'blue'],
];

function renderSwatches(card) {
  if (card.querySelector('.akCardSwatches')) return;
  const heading = card.querySelector('h2,h3');
  if (!heading) return;

  const related = Boolean(card.closest('.recommend'));
  const meta = card.querySelector(related ? ':scope > p, :scope > span' : ':scope > p');
  const name = cardName(card).toLowerCase();
  const model = Object.keys(modelColors).find(key => name === key || name.startsWith(key + ' '));
  const originalColors = meta?.textContent.trim() || '';
  const namedColors = originalColors.split(/[·,]/).map(part =>
    colorNames.find(([pattern]) => pattern.test(part))?.[1],
  ).filter(Boolean);
  const colors = model ? modelColors[model] : [...new Set(namedColors)];
  if (!colors.length) return;

  const row = document.createElement('div');
  row.className = 'akCardSwatches';
  if (card.parentElement.classList.contains('homeProductGrid')) row.classList.add('homeCardSwatches');
  for (const key of colors) {
    const [hex, english] = palette[key];
    const dot = document.createElement('span');
    dot.className = 'akCardSwatch';
    dot.style.setProperty('--card-swatch', hex);
    dot.setAttribute('role', 'img');
    dot.setAttribute('aria-label', english);
    dot.title = english;
    row.append(dot);
  }
  heading.after(row);
  meta?.remove();
}

function enhance(card){if(card.dataset.productCardReady)return;const name=cardName(card);if(!name)return;const item=dataFor(name,card);card.dataset.productCardReady='true';card.classList.add('akProductCard');const heading=card.querySelector('h2,h3');if(heading)heading.classList.add('akCardName');renderSwatches(card);const meta=card.querySelector(':scope>p');if(meta)meta.classList.add('akCardMeta');const oldPrice=[...card.querySelectorAll(':scope>b')].pop();if(oldPrice)oldPrice.remove();const price=document.createElement('div');price.className=`akCardPrice${item.sale?' is-sale':''}`;price.innerHTML=item.price?(item.sale?`<del>${money(item.price)}</del><strong>${money(item.sale)}</strong>`:`<strong>${money(item.price)}</strong>`):'<strong>PRICE ON REQUEST</strong>';card.append(price);if(card.parentElement?.classList.contains('homeProductGrid')&&heading){const info=document.createElement('div');info.className='homeCardInfo';heading.before(info);info.append(heading);const swatches=card.querySelector(':scope>.homeCardSwatches');if(swatches)info.append(swatches);info.append(price)}const media=card.querySelector(':scope>div:first-child,:scope>figure');if(media)media.dataset.cardMedia='';if(item.discount&&media){const badge=document.createElement('span');badge.className='akDiscountBadge';badge.textContent=`-${item.discount}%`;media.append(badge)}}
function enhanceAll() {
  document.querySelectorAll(cardSelectors).forEach(enhance);
  document.querySelectorAll('.moodProduct, .promotionInfo, .recommendTrack > a').forEach(renderSwatches);
}
document.addEventListener("ak-product-cards-ready", enhanceAll);
enhanceAll();const observer=new MutationObserver(enhanceAll);observer.observe(document.body,{childList:true,subtree:true});window.setTimeout(()=>{enhanceAll();observer.disconnect()},1600);
})();
