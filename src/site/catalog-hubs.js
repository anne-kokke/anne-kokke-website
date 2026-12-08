(()=>{
const categories={
women:[
{slug:'bags',title:'Bags',thai:'กระเป๋า',image:'/signature-red.png'},
{slug:'hats',title:'Hats',thai:'หมวก',image:'/sample-women-hat.webp'},
{slug:'belts',title:'Belts',thai:'เข็มขัด',image:'/sample-women-belt.webp'},
{slug:'wallets',title:'Wallets',thai:'กระเป๋าสตางค์',image:'/sample-women-wallet.webp'}],
men:[
{slug:'bags',title:'Bags',thai:'กระเป๋า',image:'/sample-men-bag.webp'},
{slug:'hats',title:'Hats',thai:'หมวก',image:'/sample-men-hat.webp'},
{slug:'belts',title:'Belts',thai:'เข็มขัด',image:'/sample-men-belt.webp'},
{slug:'wallets',title:'Wallets',thai:'กระเป๋าสตางค์',image:'/sample-men-wallet.webp'}]
};
const products={
'women-bags':[
{name:'Suede Q',meta:'Red · Brown · Dark Brown · Black',price:'฿780',image:'/suede-q/product-red.webp',href:'/shop/suede-q/'},
{name:'Mary Bag',meta:'3 Colors',price:'฿2,990',image:'/signature-red.png',href:'/shop/mary/'},
{name:'Daisy Shoulder Bag',meta:'Black · 5 Colors',price:'฿2,480',image:'/daisy-black.jpg',href:'/shop/daisy/'},
{name:'Jane Shoulder Bag',meta:'D / Brown',price:'฿1,480',image:'/signature-brown.png',href:'/shop/jane/'},
{name:'Kyle Shoulder Bag',meta:'Midnight Black',price:'฿3,290',image:'/kyle-black-front.jpg',href:'/shop/kyle/'}],
'men-bags':[
{name:'Kyle Shoulder Bag',meta:'Midnight Black',price:'฿3,290',image:'/kyle-black-front.jpg',href:'/shop/kyle/'}]
};
const headingSize=document.createElement('style');
headingSize.textContent='.collectionHub .hubIntro h1{font-size:clamp(24px,2.1vw,28px);line-height:1.1;letter-spacing:-.025em}@media(max-width:560px){.collectionHub .hubIntro h1{font-size:24px}}';
document.head.appendChild(headingSize);
const hub=document.body.dataset.catalogHub;if(hub){const title=hub==='women'?'Women':'Men',intro=document.querySelector('.hubIntro');intro.querySelector('h1').textContent=`Shop ${title}`;document.querySelector('[data-hub-grid]').innerHTML=categories[hub].map(item=>`<a class="categoryCard" href="/${hub}/${item.slug}/"><img src="${item.image}" alt="${title} ${item.title}"><div><h2>${item.title}<small> · ${item.thai}</small></h2><b>›</b></div></a>`).join('')}
const key = document.body.dataset.collection;
if (key) {
  const [audience, category] = key.split('-');
  const categoryInfo = categories[audience].find(item => item.slug === category);
  const list = category === 'belts'
    ? Object.entries(window.akBeltProducts).filter(([, item]) => item.group === audience)
      .map(([id, item]) => ({ ...item, meta: item.color, href: `/shop/sample/?id=${id}` }))
    : products[key] || [];
  const backLink = document.querySelector('[data-back-audience]');
  const grid = document.querySelector('[data-collection-grid]');
  document.querySelector('[data-collection-title]').textContent = categoryInfo.title;
  backLink.href = `/${audience}/`;
  backLink.textContent = `BACK TO ${audience.toUpperCase()} ›`;
  if (category === 'belts') grid.insertAdjacentHTML('beforebegin', '<p class="collectionNote">สินค้าตัวอย่าง · ไซซ์ที่แสดงใช้สำหรับทดลองเลือก</p>');
  if (list.length) {
    grid.innerHTML = list.map(item => `<a class="collectionCard" href="${item.href}"><figure><img src="${item.image}" alt="${item.name}"></figure><h2>${item.name}</h2><p>${item.meta}</p><b>${item.price}</b></a>`).join('');
  } else {
    grid.insertAdjacentHTML('afterend', '<p class="collectionNote">ยังไม่มีสินค้าในหมวดนี้</p>');
  }
}
})();
