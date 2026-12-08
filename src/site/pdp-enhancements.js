(() => {
  const product = document.body.dataset.product || "";
  const productPrices = {
    Mary: { current: "฿2,990" },
    Jane: { original: "฿1,480", current: "฿1,184" },
    Daisy: { current: "฿2,480" },
    Kyle: { current: "฿3,290" },
    "Suede Q": { current: "฿780" },
  };
  const price = document.querySelector(".productPanel>.price");
  if (price && productPrices[product]) {
    const value = productPrices[product];
    price.classList.toggle("is-promotional", Boolean(value.original));
    price.innerHTML = value.original
      ? `<del>${value.original}</del><strong>${value.current}</strong>`
      : `<strong>${value.current}</strong>`;
  }
  const panel = document.querySelector(".productPanel");
  if (panel) {
    panel.setAttribute(
      "aria-label",
      `${product || "Product"} product information`,
    );
    const heading = panel.querySelector(":scope>h1");
    if (heading) {
      const identity = document.createElement("header");
      identity.className = "productIdentity";
      heading.before(identity);
      identity.append(heading);
      if (price) identity.append(price);
    }
    const descriptionBlock = panel.querySelector(":scope>.description");
    const nativeDetails = [...panel.querySelectorAll(":scope>details")];
    if (descriptionBlock || nativeDetails.length) {
      const information = document.createElement("section");
      information.className = "productInformation";
      information.setAttribute("aria-label", "Product information");
      const label = document.createElement("p");
      label.className = "sectionEyebrow";
      label.textContent = "PRODUCT INFORMATION";
      information.append(label);
      if (descriptionBlock) information.append(descriptionBlock);
      nativeDetails.forEach((item) => information.append(item));
      panel.append(information);
    }
  }
  const straps = {
    Mary: "มาพร้อมสายสะพายยาวที่ปรับระดับได้",
    Daisy: "มาพร้อมสายสะพายที่ปรับระดับได้",
    Jane: "มาพร้อมสายสะพายยาวที่ปรับระดับได้",
    Kyle: "ความยาวสายจากขอบกระเป๋าถึงกึ่งกลางสายประมาณ 26 เซนติเมตร",
  };
  const description = document.querySelector(".description");
  if (
    description &&
    straps[product] &&
    !description.textContent.includes("สาย")
  )
    description.textContent += ` ${straps[product]}`;
  const add = document.querySelector(".addBag");
  if (add) {
    add.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.3 10.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 1.9-1.4L21 8H7"/><circle cx="10" cy="20" r="1.2"/><circle cx="18" cy="20" r="1.2"/></svg>';
    add.setAttribute("aria-label", "เพิ่มสินค้าใส่ตะกร้า");
    add.setAttribute("title", "เพิ่มสินค้าใส่ตะกร้า");
  }
  const buy = document.querySelector(".buyNow");
  const quantityValue = () =>
    Number(document.querySelector(".quantity span")?.textContent || 1);
  const quantity = document.querySelector(".quantity");
  quantity?.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    const value = quantity.querySelector("span");
    if (!button || !value) return;
    const current = Number(value.textContent || 1);
    value.textContent = button === quantity.querySelector("button:last-child")
      ? current + 1
      : Math.max(1, current - 1);
  });
  const selectedProduct = () => ({
    name: document.querySelector(".productPanel h1")?.textContent.trim() || product,
    color: document.querySelector("#colorName")?.textContent.trim() || "",
    price: document.querySelector(".price strong")?.textContent.trim() || document.querySelector(".price")?.textContent.trim() || "",
    image: document.querySelector("#mainProductImage")?.getAttribute("src") || "",
    quantity: quantityValue(),
    path: location.pathname,
  });
  const reportProduct = (name, item) => {
    const price = productPrices[product]?.current;
    if (!price) return;
    window.dispatchEvent(new CustomEvent("ak-marketing", {
      detail: { name, items: [{ path: item.path, quantity: item.quantity, price }] },
    }));
  };
  if (productPrices[product]) {
    document.body.dataset.akTrackingPrice = productPrices[product].current;
    reportProduct("ViewContent", { path: location.pathname, quantity: 1 });
  }
  const saveProduct = () => {
    const item = selectedProduct();
    const cart = JSON.parse(localStorage.getItem("ak-cart") || "[]");
    const existing = cart.find(
      (entry) => entry.name === item.name && entry.color === item.color,
    );
    if (existing) existing.quantity += item.quantity;
    else cart.push(item);
    localStorage.setItem("ak-cart", JSON.stringify(cart));
    reportProduct("AddToCart", item);
    return cart;
  };
  if (buy) {
    const promo = document.createElement("section");
    promo.className = "promoBox";
    promo.innerHTML =
      '<span>PROMOTION</span><div class="promoEntry"><input type="text" aria-label="Promotion code" placeholder="ใส่โค้ดส่วนลด"><button type="button">APPLY</button></div><p class="promoMessage">สมาชิกใหม่รับส่วนลด 10% สำหรับคำสั่งซื้อแรก</p>';
    buy.after(promo);
    const delivery = window.akDelivery;
    if (delivery) {
      const estimate = document.createElement("p");
      estimate.className = "deliveryEstimate";
      estimate.dataset.deliveryEstimate = "";
      estimate.setAttribute("aria-live", "polite");
      promo.after(estimate);
      const renderEstimate = () => {
        const item = selectedProduct();
        let cart = [];
        try {
          const stored = JSON.parse(localStorage.getItem("ak-cart") || "[]");
          if (Array.isArray(stored)) cart = stored;
        } catch {}
        const subtotal = delivery.numberFromPrice(item.price) > 0
          ? delivery.subtotal([...cart, item]) : 0;
        delivery.render(estimate, subtotal);
      };
      quantity?.addEventListener("click", renderEstimate);
      new MutationObserver(renderEstimate).observe(document.documentElement, {
        attributes: true, attributeFilter: ["lang"],
      });
      window.addEventListener("pageshow", renderEstimate);
      window.addEventListener("storage", event => {
        if (event.key === "ak-cart") renderEstimate();
      });
      renderEstimate();
    }
    promo
      .querySelector("button")
      .addEventListener(
        "click",
        () =>
          (promo.querySelector(".promoMessage").textContent = promo
            .querySelector("input")
            .value.trim()
            ? "บันทึกโค้ดแล้ว ระบบจะตรวจสอบส่วนลดในขั้นตอนชำระเงิน"
            : "กรุณาใส่โค้ดส่วนลด"),
      );
  }
  add?.addEventListener("click", () => {
    const cart = saveProduct();
    updateBagCount(cart);
    location.href = "/cart/";
  });
  buy?.addEventListener("click", () => {
    saveProduct();
    location.href = "/checkout-login/";
  });
  function updateBagCount(cart) {
    const count = cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    const bag = document.querySelector(".productHeader .bagLink");
    if (bag) {
      bag.querySelector(".bagCount").textContent = count;
      bag.setAttribute("aria-label", `ตะกร้าสินค้า ${count} ชิ้น`);
    }
  }
  const bagLabel = document.querySelector(".productHeader > span");
  if (bagLabel) {
    const bagLink = document.createElement("a");
    bagLink.className = "bagLink";
    bagLink.href = "/cart/";
    bagLink.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h16l-1.2 12H5.2L4 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg><span class="bagCount" aria-hidden="true">0</span>';
    bagLabel.replaceWith(bagLink);
    try { updateBagCount(JSON.parse(localStorage.getItem("ak-cart") || "[]")); }
    catch { updateBagCount([]); }
  }
  if (buy) {
    const storeLink = document.createElement("button");
    storeLink.type = "button";
    storeLink.className = "storeFinderTrigger";
    storeLink.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg><span>ค้นหาที่สาขา</span><b>›</b>';
    document.querySelector(".buyRow")?.append(storeLink);
    const modal = document.createElement("div");
    modal.className = "storeFinderModal";
    modal.hidden = true;
    modal.innerHTML =
      '<div class="storeFinderDialog" role="dialog" aria-modal="true" aria-labelledby="store-finder-title"><button class="storeFinderClose" type="button" aria-label="ปิด">×</button><button class="storeFinderBack" type="button">‹ <span>กลับ</span></button><aside class="storeProduct"><img alt=""><small>SELECTED ITEM</small><h3></h3><p class="storeSku"></p><b class="storePrice"></b><strong class="storeColor"></strong></aside><section class="storeResults"><h2 id="store-finder-title">ค้นหาที่สาขา</h2><p>จำนวนสินค้าอาจเปลี่ยนแปลงระหว่างวัน กรุณาติดต่อสาขาสำหรับข้อมูลเพิ่มเติม</p><label class="stockOnly"><input type="checkbox" checked><span>แสดงรายชื่อสาขาที่มีสินค้าเท่านั้น</span></label><label class="provinceSelect"><span class="sr-only">เลือกจังหวัด</span><select><option value="all">จังหวัดทั้งหมด</option><option value="กรุงเทพฯ">กรุงเทพฯ</option><option value="ชลบุรี">ชลบุรี</option><option value="อุบลราชธานี">อุบลราชธานี</option></select></label><div class="storeList"><article data-province="กรุงเทพฯ"><span>›</span><h3>Terminal 21 Asok</h3><b><i></i>มีสินค้า</b></article><article data-province="กรุงเทพฯ"><span>›</span><h3>Central Bangna</h3><b><i></i>มีสินค้า</b></article><article data-province="ชลบุรี"><span>›</span><h3>Again Pattaya</h3><b><i></i>มีสินค้า</b></article><article data-province="ชลบุรี"><span>›</span><h3>Robinson Sriracha</h3><b><i></i>มีสินค้า</b></article><article data-province="อุบลราชธานี"><span>›</span><h3>Central Ubon</h3><b><i></i>มีสินค้า</b></article></div></section></div>';
    document.body.append(modal);
    const closeModal = () => {
      modal.hidden = true;
      document.body.classList.remove("storeFinderOpen");
    };
    const openModal = () => {
      modal.querySelector(".storeProduct img").src =
        document.querySelector("#mainProductImage")?.src || "";
      modal.querySelector(".storeProduct h3").textContent =
      document.querySelector(".productPanel h1")?.textContent || product;
      modal.querySelector(".storePrice").textContent =
        document.querySelector(".price")?.textContent || "";
      modal.querySelector(".storeColor").textContent =
        document.querySelector("#colorName")?.textContent || "";
      modal.hidden = false;
      document.body.classList.add("storeFinderOpen");
      modal.querySelector(".storeFinderClose").focus();
    };
    storeLink.addEventListener("click", openModal);
    modal
      .querySelector(".storeFinderClose")
      .addEventListener("click", closeModal);
    modal
      .querySelector(".storeFinderBack")
      .addEventListener("click", closeModal);
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal();
    });
    modal
      .querySelector("select")
      .addEventListener("change", (event) =>
        modal
          .querySelectorAll(".storeList article")
          .forEach(
            (row) =>
              (row.hidden =
                event.target.value !== "all" &&
                row.dataset.province !== event.target.value),
          ),
      );
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !modal.hidden) closeModal();
    });
  }
  const productPanel = document.querySelector(".productPanel");
  if (productPanel) {
    const completeLook = document.createElement("details");
    completeLook.className = "completeLook";
    completeLook.open = true;
    completeLook.innerHTML =
      '<summary>Complete the Look</summary><div class="completeLookGrid"><article><img src="/complete-look-tassel.webp" alt="Brown leather tassel bag charm"><span>Tassel Charm</span></article><article><img src="/complete-look-acorn.webp" alt="Brown acorn mini pouch charm"><span>Acorn Charm</span></article><article><img src="/complete-look-star.webp" alt="Brown star bag charm"><span>Star Charm</span></article><article><img src="/complete-look-shell.webp" alt="Ivory shell mini pouch charm"><span>Shell Mini Pouch</span></article></div>';
    productPanel.append(completeLook);
  }
  const pdp = document.querySelector(".pdp");
  if (pdp) {
    const benefits = document.createElement("section");
    benefits.className = "pdpBenefits";
    benefits.setAttribute("aria-label", "สิทธิประโยชน์ของสินค้า");
    benefits.innerHTML =
      '<article class="pdpBenefit"><span class="pdpBenefitIcon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 10h16v10H4z"/><path d="M12 10v10M3 7h18v3H3z"/><path d="M12 7H8.7a2.2 2.2 0 1 1 2.2-2.2C10.9 6 12 7 12 7zM12 7h3.3a2.2 2.2 0 1 0-2.2-2.2C13.1 6 12 7 12 7z"/></svg></span><div class="pdpBenefitText"><h3>สิทธิพิเศษสำหรับสมาชิก</h3><p>ลดทันที 10% สำหรับคำสั่งซื้อครั้งแรก</p><p>ส่วนลดพิเศษในเดือนเกิด</p><p>รับโปรโมชันและสิทธิ์ซื้อคอลเล็กชันใหม่ในราคาพิเศษก่อนใคร</p></div></article><article class="pdpBenefit"><span class="pdpBenefitIcon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20 7v5h-5"/><path d="M19.1 12A7.5 7.5 0 1 1 17 6.8L20 9"/><path d="M9 8h6v7H9z"/><path d="M9 11H7.5"/></svg></span><div class="pdpBenefitText"><h3>คืนและแลกเปลี่ยนสินค้า</h3><p>ภายใน 7 วันหลังได้รับสินค้า</p></div></article><article class="pdpBenefit"><span class="pdpBenefitIcon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z"/><circle cx="7" cy="19" r="2"/><circle cx="18" cy="19" r="2"/><path d="M5 10h5M5 13h4"/></svg></span><div class="pdpBenefitText"><h3>จัดส่งฟรี</h3><p>เมื่อช็อปครบ 1,500 บาท</p></div></article>';
    pdp.after(benefits);
    const links = document.createElement("nav");
    links.className = "pdpLinks";
    links.setAttribute("aria-label", "ข้อมูลเพิ่มเติม");
    links.innerHTML =
      '<a href="/product-care/">การดูแลสินค้า <span>›</span></a><a href="/returns/">นโยบายการคืนและการเปลี่ยนสินค้า <span>›</span></a>';
    benefits.after(links);
  }
  document.querySelector(".useCases")?.remove();
  const recommend = document.querySelector(".recommend");
  if (recommend) {
    recommend.querySelector(":scope > p")?.remove();
    recommend.querySelector(":scope > h2").textContent = "MORE TO CARRY.";
    const track = recommend.querySelector(":scope > div");
    if (track) {
      track.innerHTML =
        '<a href="/shop/mary/"><img src="/signature-red.png" alt="Mary Bag Anne Red"><h3>Mary Bag</h3><span>Anne Red</span><b>฿2,990</b></a><a href="/shop/mary/"><img src="/signature-black.png" alt="Mary Bag Classic Black"><h3>Mary Bag</h3><span>Classic Black</span><b>฿2,990</b></a><a href="/shop/mary/"><img src="/signature-brown.png" alt="Mary Bag Caramel Brown"><h3>Mary Bag</h3><span>Caramel Brown</span><b>฿2,990</b></a><a href="/shop/jane/"><img src="/signature-brown.png" alt="Jane Shoulder Bag"><h3>Jane Shoulder Bag</h3><span>D / Brown</span><b>฿1,480</b></a><a href="/shop/kyle/"><img src="/kyle-black-front.jpg" alt="Kyle Shoulder Bag"><h3>Kyle Shoulder Bag</h3><span>Midnight Black</span><b>฿3,290</b></a><a href="/shop/daisy/"><img src="/daisy-black.jpg" alt="Daisy Shoulder Bag"><h3>Daisy Shoulder Bag</h3><span>Black · 5 Colors</span><b>฿2,480</b></a>';
      track.classList.add("recommendTrack");
      const galleries = {
        "Mary Bag": [
          { src: "/signature-red.png", label: "Anne Red" },
          { src: "/signature-black.png", label: "Classic Black" },
          { src: "/signature-brown.png", label: "Caramel Brown" },
        ],
        "Kyle Shoulder Bag": [
          { src: "/kyle-black-front.jpg", label: "Midnight Black · Front" },
          { src: "/kyle-black-angle.jpg", label: "Midnight Black · Angle" },
        ],
      };
      track.querySelectorAll(":scope > a").forEach((card) => {
        const gallery = galleries[card.querySelector("h3")?.textContent];
        if (!gallery || gallery.length < 2) return;
        const img = card.querySelector("img"),
          media = document.createElement("div");
        media.className = "quickMedia";
        img.before(media);
        media.append(img);
        let imageIndex = Math.max(
          0,
          gallery.findIndex((item) => item.src === img.getAttribute("src")),
        );
        const showImage = () => {
          img.src = gallery[imageIndex].src;
          img.alt = `${card.querySelector("h3").textContent} ${gallery[imageIndex].label}`;
        };
        ["prev", "next"].forEach((name, index) => {
          const arrow = document.createElement("button");
          arrow.type = "button";
          arrow.className = `quickImageArrow ${name}`;
          arrow.textContent = name === "prev" ? "‹" : "›";
          arrow.setAttribute(
            "aria-label",
            name === "prev" ? "ดูรูปสินค้าก่อนหน้า" : "ดูรูปสินค้าถัดไป",
          );
          arrow.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            imageIndex =
              (imageIndex + (index ? 1 : -1) + gallery.length) % gallery.length;
            showImage();
          });
          media.append(arrow);
        });
      });
      const viewport = document.createElement("div");
      viewport.className = "recommendViewport";
      track.before(viewport);
      viewport.append(track);
      document.dispatchEvent(new Event("ak-product-cards-ready"));
      let offset = 0;
      const visibleCount = () =>
        innerWidth < 760 ? 1 : innerWidth < 1100 ? 3 : 5;
      const move = (direction) => {
        const max = Math.max(0, track.children.length - visibleCount());
        offset = Math.max(0, Math.min(max, offset + direction));
        track.style.transform = `translateX(-${offset * (track.firstElementChild.offsetWidth + 16)}px)`;
      };
      ["prev", "next"].forEach((name, index) => {
        const button = document.createElement("button");
        button.className = `carouselArrow ${name}`;
        button.type = "button";
        button.setAttribute(
          "aria-label",
          name === "prev" ? "ดูก่อนหน้า" : "ดูถัดไป",
        );
        button.textContent = name === "prev" ? "‹" : "›";
        button.addEventListener("click", () => move(index ? 1 : -1));
        recommend.append(button);
      });
    }
  }
  if (recommend) {
    const benefits = document.querySelector(".pdpBenefits"),
      links = document.querySelector(".pdpLinks");
    if (benefits && links) recommend.after(benefits, links);

    const reviews = document.createElement("section");
    reviews.className = "googleReviews";
    reviews.dataset.reviews = "product";
    const reviewPath = window.location.pathname.replace(/\/$/, "");
    const sampleId = document.body.dataset.reviewProductId || "men-bag";
    reviews.dataset.reviewProduct = reviewPath === "/shop/sample"
      ? reviewPath + "?id=" + encodeURIComponent(sampleId)
      : reviewPath;
    reviews.setAttribute("aria-labelledby", "googleReviewsTitle");
    reviews.innerHTML = `
      <div class="googleReviewsHeader">
        <div>
          <h2 id="googleReviewsTitle">Loved by Our Customers</h2>
          <p class="googleReviewsEyebrow" data-review-category hidden></p>
        </div>
      </div>
      <div class="googleReviewsLayout">
        <div data-review-list></div>
        <div class="googleReviewsActions">
          <a href="/reviews/"><span data-review-action="read">Read All Reviews</span><span aria-hidden="true">›</span></a>
          <button type="button" data-review-action="write" hidden><span>Write a Review</span><span aria-hidden="true">›</span></button>
        </div>
      </div>`;
    recommend.before(reviews);
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = "/reviews.css";
    document.head.append(stylesheet);
    const script = document.createElement("script");
    script.src = "/reviews.js";
    document.head.append(script);
  }
})();
