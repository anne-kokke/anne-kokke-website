(() => {
const icon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3h2l2.3 12h11.4L21 7H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>';
const style = document.createElement('link');style.rel='stylesheet';style.href='/cart-icon.css';document.head.append(style);
function render(){
let count=0;try{count=JSON.parse(localStorage.getItem('ak-cart')||'[]').reduce((s,i)=>s+Number(i.quantity||0),0)}catch{}
document.querySelectorAll('[data-bag-count], .productHeader .bagLink, header a[href="/cart/"]').forEach(el=>{
if(el.tagName!=='A'){const a=document.createElement('a');a.setAttribute('data-bag-count','');el.replaceWith(a);el=a;}
el.href='/cart/';el.classList.add('akCartIcon');el.setAttribute('aria-label',`ตะกร้าสินค้า ${count} ชิ้น`);el.title='ตะกร้าสินค้า';el.innerHTML=icon+'<span class="bagCount" aria-hidden="true">'+count+'</span>';
});
}
window.akRenderCartIcon=render;render();window.addEventListener('pageshow',render);window.addEventListener('storage',render);
})();