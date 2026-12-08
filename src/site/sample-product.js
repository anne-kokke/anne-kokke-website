(()=>{const data={
'women-hat':{name:'Everyday Cap',price:'สอบถามราคา',color:'ครีม / Soft Cream',image:'/sample-women-hat.webp',material:'Cotton twill',description:'หมวกทรงคลาสสิกสำหรับลุคสบาย ๆ ใช้เป็นตัวอย่างการจัดวางหน้าสินค้าก่อนเพิ่มสินค้าจริง'},
'women-wallet':{name:'Mini Zip Wallet',price:'สอบถามราคา',color:'แดง / Anne Red',image:'/sample-women-wallet.webp',material:'PU leather',description:'กระเป๋าสตางค์ขนาดกะทัดรัด ใช้เป็นตัวอย่างการจัดวางหน้าสินค้าก่อนเพิ่มสินค้าจริง'},
'men-bag':{name:'Metro Crossbody',price:'สอบถามราคา',color:'ดำ / Black',image:'/sample-men-bag.webp',material:'Nylon',description:'กระเป๋าสะพายข้างทรงเรียบสำหรับผู้ชาย ใช้เป็นตัวอย่างการจัดวางหน้าสินค้าก่อนเพิ่มสินค้าจริง'},
'men-hat':{name:'Essential Cap',price:'สอบถามราคา',color:'ดำ / Black',image:'/sample-men-hat.webp',material:'Cotton twill',description:'หมวกแก๊ปสีดำทรงคลาสสิก ใช้เป็นตัวอย่างการจัดวางหน้าสินค้าก่อนเพิ่มสินค้าจริง'},
'men-wallet':{name:'Slim Bifold Wallet',price:'สอบถามราคา',color:'น้ำตาลเข้ม / Dark Brown',image:'/sample-men-wallet.webp',material:'PU leather',description:'กระเป๋าสตางค์ทรงบางสำหรับผู้ชาย ใช้เป็นตัวอย่างการจัดวางหน้าสินค้าก่อนเพิ่มสินค้าจริง'}
};
for (const [id, product] of Object.entries(window.akBeltProducts)) {
  data[id] = { ...product, material: "PU leather", description: "สินค้าตัวอย่างสำหรับทดลองเลือกไซซ์" };
}
const id=new URLSearchParams(location.search).get('id')||'men-bag',item=data[id]||data['men-bag'];document.body.dataset.product='Sample';document.body.dataset.reviewProductId=Object.hasOwn(data,id)?id:'men-bag';document.title=`${item.name} — Anne Kokke`;document.querySelectorAll('[data-sample-image]').forEach(image=>{image.src=item.image;image.alt=item.name});document.querySelector('[data-sample-name]').textContent=item.name;document.querySelector('[data-sample-price]').textContent=item.price;document.querySelector('[data-sample-color]').textContent=item.color;document.querySelector('[data-sample-description]').textContent=item.description;document.querySelector('[data-sample-material]').innerHTML=`วัสดุ ${item.material}<br>ข้อมูลนี้เป็นตัวอย่างสำหรับจัดเลย์เอาต์`;document.querySelector('[data-sample-breadcrumb]').textContent=item.name.toUpperCase()})();

// Belt variants carry their selected size into the shopping bag.
(() => {
  const productId = document.body.dataset.reviewProductId;
  const product = window.akBeltProducts[productId];
  if (!product) return;
  const sizes = window.akBeltSizes[product.group + "-belt"];

  const picker = document.querySelector("#belt-size-template").content.firstElementChild.cloneNode(true);
  picker.querySelector(".productBeltSizeOptions").innerHTML = Object.entries(sizes)
    .map(([size, label]) => `<label><input type="radio" name="belt-size" value="${size}" ${product.availableSizes.includes(size) ? "" : "disabled"}><span>${label}</span></label>`)
    .join("");
  document.querySelector(".colorBlock").after(picker);
  if (product.availableSizes.length < Object.keys(sizes).length) {
    picker.querySelector(".productBeltSizeOptions").insertAdjacentHTML(
      "afterend", '<p class="beltUnavailableNote">ไซซ์สีเทาไม่สามารถเลือกได้</p>'
    );
  }
  const message = picker.querySelector("#belt-size-message");
  picker.addEventListener("change", () => { message.textContent = ""; });

  const quantity = document.querySelector(".quantity span");
  quantity.parentElement.addEventListener("click", ({ target }) => {
    const button = target.closest("button");
    if (!button) return;
    const step = button === quantity.nextElementSibling ? 1 : -1;
    quantity.textContent = Math.max(1, Number(quantity.textContent) + step);
  });

  const addBelt = () => {
    const size = picker.querySelector('input[name="belt-size"]:checked')?.value;
    if (!product.availableSizes.includes(size)) {
      message.textContent = document.documentElement.lang === "en"
        ? "Select a belt size before adding it to your bag."
        : "กรุณาเลือกไซซ์เข็มขัดก่อนเพิ่มลงตะกร้า";
      picker.querySelector("input:not(:disabled)")?.focus();
      return;
    }

    let cart = [];
    try { cart = JSON.parse(localStorage.getItem("ak-cart") || "[]"); } catch {}
    const item = {
      productId,
      size,
      name: document.querySelector("[data-sample-name]").textContent,
      color: document.querySelector("[data-sample-color]").textContent,
      price: document.querySelector("[data-sample-price]").textContent,
      image: document.querySelector("#mainProductImage").getAttribute("src"),
      quantity: Number(quantity.textContent),
      path: location.pathname,
    };
    const existing = cart.find(entry => entry.productId === productId && entry.size === size);
    if (existing) existing.quantity += item.quantity;
    else cart.push(item);
    localStorage.setItem("ak-cart", JSON.stringify(cart));
    location.href = "/cart/";
  };

  document.querySelector(".addBag").addEventListener("click", addBelt);
  document.querySelector(".buyNow").addEventListener("click", addBelt);
})();
