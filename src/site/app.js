const css = document.createElement("link");
css.rel = "stylesheet";
css.href = "/refinements.css";
document.head.append(css);
const categoryNavStyle = document.createElement("style");
categoryNavStyle.textContent =
  '.primary{height:58px!important;display:flex!important;align-items:stretch!important;justify-content:center!important;gap:48px!important;padding:0!important;border-bottom:1px solid var(--line)!important;background:#fff}.primary a{position:relative;display:flex!important;min-width:150px;align-items:center;justify-content:center;padding:0 28px;color:var(--red)!important;font-size:18px!important;font-weight:700!important;letter-spacing:.08em;cursor:pointer;transition:color .2s ease,background-color .2s ease}.primary a::after{content:"";position:absolute;right:28px;bottom:10px;left:28px;height:2px;transform:scaleX(0);transform-origin:center;background:var(--red);transition:transform .2s ease}.primary a:hover,.primary a:focus-visible{background:#fff4f4;color:#951923!important;outline:0}.primary a:hover::after,.primary a:focus-visible::after{transform:scaleX(1)}@media(max-width:720px){.primary{height:52px!important;gap:0!important}.primary a{min-width:0;flex:1;padding:0 18px;font-size:15px!important}.primary a::after{right:18px;bottom:8px;left:18px}}';
document.head.append(categoryNavStyle);
const cardCss = document.createElement("link");
cardCss.rel = "stylesheet";
cardCss.href = "/product-cards.css";
document.head.append(cardCss);
const cardScript = document.createElement("script");
cardScript.src = "/product-cards.js";
cardScript.defer = true;
document.head.append(cardScript);
if (!document.querySelector('link[href="/home-sections.css"]')) {
  const footerCss = document.createElement("link");
  footerCss.rel = "stylesheet";
  footerCss.href = "/home-sections.css";
  document.head.append(footerCss);
}
const shellStyle = document.createElement("style");
shellStyle.textContent =
  '.announcement{height:32px;background:#b22028;color:#fff;display:block!important;padding:0!important;overflow:hidden;text-align:center}.announcementTrack{height:96px;animation:announcement-rise 10s cubic-bezier(.55,0,.25,1) infinite}.announcement:hover .announcementTrack,.announcement:focus-within .announcementTrack{animation-play-state:paused}.announcementItem{height:32px;display:flex;align-items:center;justify-content:center;color:#fff!important;font:400 10px/1.2 Arial,"Noto Sans Thai",sans-serif;letter-spacing:.06em;text-decoration:none}.announcementItem strong{font-weight:700}a.announcementItem:hover,a.announcementItem:focus-visible{text-decoration:underline;text-underline-offset:3px}a.announcementItem:focus-visible{outline:1px solid #fff;outline-offset:-3px}@keyframes announcement-rise{0%,40%{transform:translateY(0)}50%,90%{transform:translateY(-32px)}100%{transform:translateY(-64px)}}.tools label{height:auto!important;min-width:82px;border:0!important;border-bottom:1px solid #d8d2cb!important;border-radius:0!important;padding:7px 18px 7px 2px!important;position:relative;background:transparent}.tools label>span{display:none!important}.tools label:after{content:"⌄";position:absolute;right:2px;top:50%;transform:translateY(-58%);color:#777;font-size:12px;pointer-events:none}.tools select{width:100%;max-width:none!important;padding:0!important;border:0;background:transparent;color:#262321;font:500 12px/1.2 Arial,"Noto Sans Thai",sans-serif;letter-spacing:.02em;appearance:none;-webkit-appearance:none;cursor:pointer}.tools select:focus-visible{outline:1px solid #b22028;outline-offset:5px}@media(prefers-reduced-motion:reduce){.announcementTrack{animation:none}}@media(max-width:720px){.announcementItem{padding:0 10px;font-size:9px;letter-spacing:.02em}.tools label{min-width:68px;padding-right:15px!important}.tools select{font-size:11px}}';
document.head.append(shellStyle);
const announcementSizeStyle = document.createElement("style");
announcementSizeStyle.textContent =
  '.announcement{height:35.2px;position:relative}.announcementTrack{height:105.6px}.announcementItem{height:35.2px;padding:0 150px}@keyframes announcement-rise{0%,40%{transform:translateY(0)}50%,90%{transform:translateY(-35.2px)}100%{transform:translateY(-70.4px)}}.announcementLanguage{position:absolute;z-index:2;left:18px;top:50%;transform:translateY(-50%);display:flex;align-items:center}.announcementLanguage select{width:112px;border:0;border-bottom:1px solid rgba(255,255,255,.55);border-radius:0;padding:4px 18px 4px 2px;background:transparent;color:#fff;font:500 11px/1.2 Arial,"Noto Sans Thai",sans-serif;appearance:none;-webkit-appearance:none;cursor:pointer}.announcementLanguage:after{content:"⌄";position:absolute;right:2px;color:#fff;font-size:11px;pointer-events:none}.announcementLanguage option{background:#fff;color:#171512}.tools>label{display:none!important}@media(max-width:720px){.announcementLanguage{left:8px}.announcementLanguage select{width:84px;font-size:9px}.announcementItem{padding:0 92px;font-size:8px}.announcementItem span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}}';
document.head.append(announcementSizeStyle);
const languageOptions = [
  ["th", "TH"],
  ["en", "EN"],
];
const availableLanguage = (lang) =>
  languageOptions.some(([code]) => code === lang) ? lang : "th";
const compactLanguageStyle = document.createElement("style");
compactLanguageStyle.textContent = '.announcementLanguage{gap:5px}.announcementLanguage:after{content:none!important}.announcementLanguage button{border:0;padding:6px 1px;background:transparent;color:rgba(255,255,255,.72);font:600 11px/1 Arial,sans-serif;letter-spacing:.06em;cursor:pointer}.announcementLanguage button[aria-pressed="true"]{color:#fff;text-decoration:underline;text-underline-offset:4px}.announcementLanguage button:focus-visible{outline:1px solid #fff;outline-offset:2px}.announcementLanguage .languageDivider{display:inline!important;color:rgba(255,255,255,.6);font:400 11px Arial,sans-serif}@media(max-width:720px){.announcementLanguage{left:9px}.announcementLanguage button{font-size:10px}.announcementItem{padding-left:70px!important;padding-right:8px!important}.announcementItem span{display:block!important}}';
document.head.append(compactLanguageStyle);
const translations = {
  th: {
    member: "รับส่วนลด 10% ทันที",
    memberTail: "เมื่อสมัครสมาชิก",
    shipping: "จัดส่งฟรีทั่วประเทศ",
    shippingTail: "เมื่อซื้อครบ 1,500 บาท",
    women: "ผู้หญิง",
    men: "ผู้ชาย",
    all: "สินค้าทั้งหมด",
    stores: "สาขาของเรา",
    promotions: "โปรโมชั่น",
    home: "หน้าแรก",
    delivery: "การจัดส่งและคืนสินค้า",
    care: "การดูแลสินค้า",
    privacy: "นโยบายความเป็นส่วนตัว",
    explore: "เลือกชม",
    visit: "เยี่ยมชมสาขา",
    connected: "ติดตามข่าวสาร",
    shopWomen: "ช้อปสินค้าผู้หญิง",
    shopMen: "ช้อปสินค้าผู้ชาย",
    shopMood: "เลือกตามมู้ด",
    newItems: "สินค้าใหม่",
    hotItems: "สินค้ายอดนิยม",
    ourStores: "สาขาของเรา",
  },
  en: {
    member: "GET 10% OFF NOW",
    memberTail: "when you become a member",
    shipping: "FREE NATIONWIDE DELIVERY",
    shippingTail: "on orders over THB 1,500",
    women: "Women",
    men: "Men",
    all: "All Products",
    stores: "Our Stores",
    promotions: "Promotions",
    home: "Home",
    delivery: "Delivery & Returns",
    care: "Product Care",
    privacy: "Privacy Policy",
    explore: "EXPLORE",
    visit: "VISIT US",
    connected: "STAY CONNECTED",
    shopWomen: "Shop Women",
    shopMen: "Shop Men",
    shopMood: "Shop by Mood",
    newItems: "New Arrivals",
    hotItems: "Hot Items",
    ourStores: "Our Stores",
  },
  ru: {
    member: "СКИДКА 10% СРАЗУ",
    memberTail: "при регистрации",
    shipping: "БЕСПЛАТНАЯ ДОСТАВКА ПО ТАИЛАНДУ",
    shippingTail: "при заказе от 1 500 бат",
    women: "Женщинам",
    men: "Мужчинам",
    all: "Все товары",
    stores: "Наши магазины",
    promotions: "Акции",
    home: "Главная",
    delivery: "Доставка и возврат",
    care: "Уход за изделием",
    explore: "КАТАЛОГ",
    visit: "МАГАЗИНЫ",
    connected: "БУДЬТЕ В КУРСЕ",
    shopWomen: "Для женщин",
    shopMen: "Для мужчин",
    shopMood: "Выберите настроение",
    newItems: "Новинки",
    hotItems: "Популярное",
    ourStores: "Наши магазины",
  },
  ja: {
    member: "今すぐ10%OFF",
    memberTail: "会員登録で",
    shipping: "タイ国内送料無料",
    shippingTail: "1,500バーツ以上のご購入で",
    women: "レディース",
    men: "メンズ",
    all: "すべての商品",
    stores: "店舗一覧",
    promotions: "キャンペーン",
    home: "ホーム",
    delivery: "配送・返品",
    care: "お手入れ方法",
    explore: "見る",
    visit: "店舗",
    connected: "最新情報",
    shopWomen: "レディース",
    shopMen: "メンズ",
    shopMood: "ムードで選ぶ",
    newItems: "新着商品",
    hotItems: "人気商品",
    ourStores: "店舗一覧",
  },
  zh: {
    member: "立即享受九折优惠",
    memberTail: "注册成为会员",
    shipping: "泰国境内免费配送",
    shippingTail: "订单满1,500泰铢",
    women: "女士",
    men: "男士",
    all: "全部商品",
    stores: "门店",
    promotions: "优惠活动",
    home: "首页",
    delivery: "配送与退换",
    care: "产品护理",
    explore: "探索",
    visit: "到店选购",
    connected: "获取最新资讯",
    shopWomen: "女士专区",
    shopMen: "男士专区",
    shopMood: "按心情选购",
    newItems: "新品",
    hotItems: "热门商品",
    ourStores: "门店",
  },
};
const preferredLanguage = availableLanguage(new URLSearchParams(location.search).get("lang") || localStorage.getItem("ak-language"));
const announcementTrack = (lang) =>
  `<div class="announcementTrack"><a class="announcementItem" href="/register/"><span><strong>${translations[lang].member}</strong> ${translations[lang].memberTail}</span></a><div class="announcementItem"><span><strong>${translations[lang].shipping}</strong> ${translations[lang].shippingTail}</span></div><a class="announcementItem" href="/register/" aria-hidden="true" tabindex="-1"><span><strong>${translations[lang].member}</strong> ${translations[lang].memberTail}</span></a></div>`;
const announcementMarkup = (lang) =>
  `<div class="announcementLanguage" role="group" aria-label="เลือกภาษา">${languageOptions.map(([code, label], index) => `${index ? '<span class="languageDivider" aria-hidden="true">/</span>' : ""}<button type="button" data-language-button="${code}" aria-label="${code === "th" ? "ภาษาไทย" : "English"}" aria-pressed="${code === lang}">${label}</button>`).join("")}</div>${announcementTrack(lang)}`;
const siteHeader = document.querySelector("header");
if (siteHeader && !document.querySelector(".announcement")) {
  const announcement = document.createElement("div");
  announcement.className = "announcement";
  announcement.setAttribute("aria-label", "ข้อเสนอพิเศษ");
  announcement.innerHTML = announcementMarkup(preferredLanguage);
  siteHeader.before(announcement);
}
document.querySelectorAll(".tools select").forEach((select) => {
  select.innerHTML = languageOptions
    .map(([code, label]) => `<option value="${code}">${label}</option>`)
    .join("");
  select.value = preferredLanguage;
});
const drawer = document.querySelector("[data-drawer]"),
  shade = document.querySelector("[data-shade]"),
  open = document.querySelector("[data-open-menu]"),
  close = document.querySelector("[data-close-menu]");
function setMenu(value) {
  if (!drawer) return;
  drawer.classList.toggle("open", value);
  shade?.classList.toggle("open", value);
  drawer.setAttribute("aria-hidden", String(!value));
  open?.setAttribute("aria-expanded", String(value));
  document.body.style.overflow = value ? "hidden" : "";
}
open?.addEventListener("click", () => setMenu(true));
close?.addEventListener("click", () => setMenu(false));
shade?.addEventListener("click", () => setMenu(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});
document.querySelectorAll(".swatches button").forEach((button) =>
  button.addEventListener("click", () => {
    document
      .querySelectorAll(".swatches button")
      .forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    if (button.dataset.image)
      document
        .querySelector("#mainProductImage")
        ?.setAttribute("src", button.dataset.image);
    if (button.dataset.color)
      document.querySelector("#colorName").textContent = button.dataset.color;
  }),
);
document
  .querySelectorAll(".thumbs button[data-gallery-image]")
  .forEach((button) =>
    button.addEventListener("click", () => {
      document
        .querySelectorAll(".thumbs button")
        .forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      const image = document.querySelector("#mainProductImage");
      if (image) {
        image.src = button.dataset.galleryImage;
        image.alt = button.querySelector("img")?.alt || image.alt;
      }
    }),
  );
const statement = document.querySelector(".statement");
if (statement) {
  statement.querySelector("h2").textContent = "She knows she looks good.";
  const link = statement.querySelector("a");
  link.textContent = "DISCOVER MORE →";
}
const newTitle = document.querySelector("#new h2");
if (newTitle) newTitle.textContent = "New Arrival";
const hotTitle = document.querySelector("#best-seller h2");
if (hotTitle) hotTitle.textContent = "Hot Item";
document.querySelectorAll(".drawerBody a").forEach((a) => {
  if (a.textContent.includes("สินค้าใหม่"))
    a.childNodes[0].textContent = "New Arrival ";
  if (a.textContent.includes("สินค้าขายดี"))
    a.childNodes[0].textContent = "Hot Item ";
  if (a.textContent.includes("รายการโปรด")) a.remove();
});
document.querySelectorAll(".drawerBody a b").forEach((arrow) => {
  arrow.textContent = ">";
});
document
  .querySelectorAll(".homeProductGrid a>div>span")
  .forEach((badge) => badge.remove());
document.querySelectorAll(".homeProducts .sectionTitle>a").forEach((link) => {
  link.textContent = "SHOP ›";
});
const newProducts = document.querySelector("#new"),
  hotProducts = document.querySelector("#best-seller"),
  moodSection = document.querySelector(".mood");
if (newProducts && hotProducts && moodSection) {
  moodSection.before(newProducts, hotProducts);
}
document.querySelectorAll(".wish").forEach((button) => button.remove());
const allProductsGrid = document.querySelector("[data-catalog-grid]");
if (allProductsGrid && location.pathname.replace(/\/+$/, "") === "/shop") {
  const head = document.querySelector(".catalogHead");
  if (head) {
    head.querySelector("h1").textContent = "All Products";
  }
  const categoryRow = document.querySelector("[data-filter-panel]>div");
  if (
    categoryRow &&
    !categoryRow.querySelector('[data-category="accessories"]')
  )
    categoryRow.insertAdjacentHTML(
      "beforeend",
      '<button data-category="accessories">ACCESSORIES</button>',
    );
}
const grid = document.querySelector("[data-catalog-grid]"),
  products = [
    ...document.querySelectorAll("[data-catalog-grid] [data-product]"),
  ];
let category = "all",
  query = "";
function matchesCatalogSearch(product) {
  if (!query) return true;
  const title = product.querySelector("h2")?.textContent || "";
  const translated = ["th", "en"].map(lang => window.akTranslate?.(title, lang));
  return [title, ...translated].some(text => text?.toLowerCase().includes(query));
}
function refresh() {
  products.forEach((product) => {
    product.hidden = !(
      (category === "all" || product.dataset.category.includes(category)) &&
      matchesCatalogSearch(product)
    );
  });
  document
    .querySelector("[data-no-results]")
    ?.classList.toggle("show", !products.some((p) => !p.hidden));
}
document
  .querySelector("[data-filter-toggle]")
  ?.addEventListener("click", (e) => {
    const panel = document.querySelector("[data-filter-panel]");
    panel?.classList.toggle("open");
    e.currentTarget.textContent = panel?.classList.contains("open")
      ? "FILTER −"
      : "FILTER +";
  });
document.querySelectorAll("[data-category]").forEach((b) =>
  b.addEventListener("click", () => {
    document
      .querySelectorAll("[data-category]")
      .forEach((x) => x.classList.remove("active"));
    b.classList.add("active");
    category = b.dataset.category;
    refresh();
  }),
);
const catalogSearch = document.querySelector("[data-catalog-search]");
if (catalogSearch) {
  const searchInput = catalogSearch.querySelector("[data-product-search]");
  function searchCatalog() {
    query = searchInput.value.trim().toLowerCase();
    refresh();
  }
  searchInput.addEventListener("input", searchCatalog);
  catalogSearch.addEventListener("submit", (event) => {
    event.preventDefault();
    searchCatalog();
  });
}

const viewButtons = [...document.querySelectorAll("[data-cols]")];
if (viewButtons.length && grid) {
  const narrowView = matchMedia("(max-width: 700px)");
  function setCatalogColumns(columns) {
    for (const button of viewButtons) {
      const selected = button.dataset.cols === columns;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    }
    grid.style.setProperty("--catalog-view-columns", columns);
  }
  function setDefaultColumns() {
    setCatalogColumns(narrowView.matches ? "2" : "4");
  }
  setDefaultColumns();
  narrowView.addEventListener("change", setDefaultColumns);
  for (const button of viewButtons) {
    button.addEventListener("click", () => setCatalogColumns(button.dataset.cols));
  }
}

const sort = document.querySelector("[data-sort]");
if (sort) {
  sort.innerHTML =
    '<option value="popular">BEST SELLING</option><option value="new">NEWEST</option><option value="low">PRICE: LOW – HIGH</option><option value="high">PRICE: HIGH – LOW</option>';
  sort.addEventListener("change", (e) => {
    const popular = [
        "Mary Bag Classic Black",
        "Jane Shoulder Bag Brown",
        "Kyle Shoulder Bag Midnight Black",
        "Daisy Shoulder Bag Black",
      ],
      rank = (item) => {
        const index = popular.indexOf(item.dataset.name);
        return index < 0 ? 999 : index;
      };
    [...products]
      .sort((a, b) =>
        e.target.value === "low"
          ? +a.dataset.price - +b.dataset.price
          : e.target.value === "high"
            ? +b.dataset.price - +a.dataset.price
            : e.target.value === "popular"
              ? rank(a) - rank(b)
              : products.indexOf(a) - products.indexOf(b),
      )
      .forEach((p) => grid?.append(p));
  });
}
let footer = document.querySelector("footer");
if (!footer) {
  footer = document.createElement("footer");
  const footerAnchor = document.querySelector(
    ".shade, [data-shade], aside[data-drawer]",
  );
  footerAnchor ? footerAnchor.before(footer) : document.body.append(footer);
}
if (footer) {
  footer.className = "siteFooter";
  footer.innerHTML = `<section class="footerBrand"><img src="/ak-logo.png" alt="Anne Kokke"><p>Designed for everyday confidence.</p><div class="footerContact"><a href="mailto:marketing.annekokke@gmail.com" aria-label="เขียนอีเมลถึง marketing.annekokke@gmail.com" title="ส่งอีเมลถึง Anne Kokke"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v14H3zM3 7l9 7 9-7"/></svg><span>marketing.annekokke@gmail.com</span></a><a href="https://lin.ee/VsaD5J8" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-5l-5 4v-4H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z"/></svg><span>Customer Care</span></a></div></section><nav class="footerNav" aria-label="Footer shop links"><h2>EXPLORE</h2><a href="/">Home</a><a href="/shop/">Women’s Bags</a><a href="/shop/men/">Men’s Bags</a><a href="/promotions/">Promotions</a><a href="/returns/">Delivery &amp; Returns</a><a href="/product-care/">Product Care</a></nav><section class="footerStores"><h2>VISIT US</h2><div><h3>BANGKOK &amp; CENTRAL</h3><p>Terminal 21 Asok · 2F<br>Central Bangna · 4F</p></div><div><h3>EAST &amp; NORTHEAST</h3><p>Again Pattaya · North Pattaya<br>Robinson Sriracha · 1F<br>Central Ubon · 1F &amp; 2F</p></div><a href="/stores/">VIEW ALL STORES →</a></section><section class="footerConnect"><h2>STAY CONNECTED</h2><p>New drops, special edits and quiet notes.</p><a class="emailLink" href="mailto:marketing.annekokke@gmail.com"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v14H3zM3 7l9 7 9-7"/></svg><span>EMAIL US</span></a><div class="footerSocials"><a href="#" aria-label="Facebook">f</a><a href="#" aria-label="YouTube">▶</a><a href="#" aria-label="X">X</a><a href="#" aria-label="TikTok">♪</a></div><div class="footerChatCodes"><a class="footerChatCode" href="https://lin.ee/KJiET5E" target="_blank" rel="noopener noreferrer" aria-label="เปิด LINE Official ของ Anne Kokke (หน้าต่างใหม่)"><span class="chatChannel"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#06c755" d="M12 2C5.9 2 1 6 1 11c0 4.4 3.9 8.1 9.1 8.8l-.4 2.1c-.1.5.3.7.7.4C16.7 18.5 23 15.4 23 11c0-5-4.9-9-11-9Z"/><text x="12" y="13" text-anchor="middle" fill="white" font-family="Arial,sans-serif" font-weight="bold" font-size="6">LINE</text></svg><span>LINE Official</span></span><img class="chatQrImage" src="/social-icons/line-qr.png" alt="QR Code LINE Official ของ Anne Kokke" width="128" height="128" loading="lazy"><span class="chatAction">สแกนหรือคลิก ↗</span></a><a class="footerChatCode" href="https://chat.whatsapp.com/EVgHferpBlA1JJ3qs0QpAc" target="_blank" rel="noopener noreferrer" aria-label="เปิด WhatsApp ของ Anne Kokke (หน้าต่างใหม่)"><span class="chatChannel"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="#25d366" stroke-width="1.7" d="M3 21l1.4-5A9 9 0 1 1 8 20Z"/><path fill="#25d366" d="M8 6c-2 1-1 5 2 8s6 3 7 1l-3-2-1 1c-2-1-3-2-3-4l1-1Z"/></svg><span>WhatsApp</span></span><img class="chatQrImage" src="/social-icons/whatsapp-qr.png" alt="QR Code WhatsApp ของ Anne Kokke" width="128" height="128" loading="lazy"><span class="chatAction">สแกนหรือคลิก ↗</span></a></div></section><small>© 2026 ANNE KOKKE · BANGKOK, THAILAND</small>`;
}
if (footer) {
  const footerNav = footer.querySelector(".footerNav");
  if (footerNav)
    footerNav.innerHTML =
      '<h2>EXPLORE</h2><a href="/">Home</a><a href="/women/">Women</a><a href="/men/">Men</a><a href="/shop/">All Products</a><a href="/promotions/">Promotions</a><a href="/returns/">Delivery &amp; Returns</a><a href="/product-care/">Product Care</a><a href="/privacy-policy/">นโยบายความเป็นส่วนตัว</a>';
}
document.querySelectorAll(".primary").forEach((nav) => {
  nav.innerHTML = '<a href="/women/">ผู้หญิง</a><a href="/men/">ผู้ชาย</a>';
});
document.querySelectorAll(".drawerBody").forEach((body) => {
  body.innerHTML = `
    <section>
      <a href="/#new">New Arrival <b>›</b></a>
      <a href="/promotions/" data-fixed-menu-label>Promotion <b>›</b></a>
      <a href="/#best-seller">Hot Items <b>›</b></a>
      <a href="/shop/">สินค้าทั้งหมด <b>›</b></a>
    </section>
    <section class="secondary">
      <a href="/order-status/">ตรวจสอบสถานะคำสั่งซื้อ <b>›</b></a>
      <a href="/stores/">สาขาของเรา <b>›</b></a>
      <a href="/about/">เกี่ยวกับเรา <b>›</b></a>
      <a href="/contact/">ติดต่อเรา <b>›</b></a>
      <a href="/checkout-login/">บัญชีของฉัน <b>›</b></a>
    </section>`;
  body.querySelectorAll("a").forEach((link) => {
    const label = link.textContent.trim();
    if (label.includes("กระเป๋าผู้หญิง") || label === "ผู้หญิง >")
      link.href = "/women/";
    if (label.includes("กระเป๋าผู้ชาย") || label === "ผู้ชาย >")
      link.href = "/men/";
    if (label.includes("สาขาของเรา")) link.href = "/stores/";
  });
  if (!body.querySelector('a[href="/shop/"]')) {
    const section =
      body.querySelector("section") ||
      body.appendChild(document.createElement("section"));
    const link = document.createElement("a");
    link.href = "/shop/";
    link.innerHTML = "สินค้าทั้งหมด <b>&gt;</b>";
    section.append(link);
  }
  if (!body.querySelector('a[href="/stores/"]')) {
    const section =
      body.querySelector("section") ||
      body.appendChild(document.createElement("section"));
    const link = document.createElement("a");
    link.href = "/stores/";
    link.innerHTML = "สาขาของเรา <b>&gt;</b>";
    section.append(link);
  }
});
document.querySelectorAll("aside[data-drawer] .drawerHead").forEach((head) => {
  const title = head.querySelector("span");
  if (title) title.outerHTML = '<a class="drawerLogo" href="/" aria-label="Anne Kokke หน้าแรก"><img src="/ak-logo.png" alt="Anne Kokke"></a>';
});
if (footer) {
  const updateCopy = footer.querySelector(".footerConnect>p");
  if (updateCopy)
    updateCopy.textContent = "Stay updated on our news & special promotions.";
  const channels = footer.querySelector(".footerSocials");
  if (channels)
    channels.innerHTML =
      '<a class="appIcon facebook" href="https://www.facebook.com/share/1M6phb2fci/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" aria-label="Facebook — Anne Kokke (เปิดหน้าต่างใหม่)" title="Facebook"><span class="socialLogo"><img src="/social-icons/facebook.png" alt="" loading="lazy"></span></a><a class="appIcon instagram" href="https://www.instagram.com/annekokke?cplk=MXIzYWIyc3p6cmRzZQ%3D%3D&amp;utm_source=qr" target="_blank" rel="noopener noreferrer" aria-label="Instagram — Anne Kokke (เปิดหน้าต่างใหม่)" title="Instagram"><span class="socialLogo"><img src="/social-icons/instagram.png" alt="" loading="lazy"></span></a><a class="appIcon shopee" href="https://s.shopee.co.th/5fpfSnHEHa" target="_blank" rel="noopener noreferrer" aria-label="Shopee — Anne Kokke (เปิดหน้าต่างใหม่)" title="Shopee"><span class="socialLogo"><img src="/social-icons/shopee.png" alt="" loading="lazy"></span></a><a class="appIcon lazada" href="https://s.lazada.co.th/s.Z9iMAu" target="_blank" rel="noopener noreferrer" aria-label="Lazada — Anne Kokke (เปิดหน้าต่างใหม่)" title="Lazada"><span class="socialLogo"><img src="/social-icons/lazada.png" alt="" loading="lazy"></span></a><a class="appIcon tiktok" href="https://www.tiktok.com/@annekokke?_r=1&amp;_t=ZS-9AhvdRMmcJY" target="_blank" rel="noopener noreferrer" aria-label="TikTok — Anne Kokke (เปิดหน้าต่างใหม่)" title="TikTok"><span class="socialLogo"><img src="/social-icons/tiktok.png" alt="" loading="lazy"></span></a>';
}
document.querySelectorAll(".announcement").forEach((bar) => {
  bar.setAttribute("aria-label", "ข้อเสนอพิเศษ");
  bar.innerHTML = announcementMarkup(preferredLanguage);
});
document
  .querySelectorAll(".services-reference article")
  .forEach((item, index) => {
    if (index === 0)
      item.querySelector("p").textContent = "ส่งฟรีเมื่อช็อปครบ 1,500 บาท";
  });
if (statement) {
  statement.querySelector("a").href = "/content/";
}
if (newTitle) newTitle.textContent = "New Arrivals";
if (hotTitle) hotTitle.textContent = "Hot Items";
if (document.body.matches("[data-product]")) {
  const pdpCss = document.createElement("link");
  pdpCss.rel = "stylesheet";
  pdpCss.href = "/pdp-enhancements.css";
  document.head.append(pdpCss);
  const pdpScript = document.createElement("script");
  pdpScript.src = "/pdp-enhancements.js?v=marketing-1";
  pdpScript.defer = true;
  document.head.append(pdpScript);
}
const regionalLabels = {
  th: ["ทั้งหมด", "กรุงเทพฯ", "ภาคตะวันออก", "ภาคตะวันออกเฉียงเหนือ"],
  en: ["All", "Bangkok", "East", "Northeast"],
  ru: ["Все", "Бангкок", "Восток", "Северо-восток"],
  ja: ["すべて", "バンコク", "東部", "東北部"],
  zh: ["全部", "曼谷", "东部", "东北部"],
};
function setLinkLabel(link, label) {
  if (!link) return;
  const arrow = link.querySelector("b");
  link.textContent = `${label} `;
  if (arrow) link.append(arrow);
}
function applyLanguage(lang) {
  lang = availableLanguage(lang);
  localStorage.setItem("ak-language", lang);
  document.documentElement.lang = lang === "zh" ? "zh-Hans" : lang;
  const t = translations[lang];
  document.querySelectorAll(".announcement").forEach((bar) => {
    bar.setAttribute("aria-label", "Language selector and special offers");
    bar.innerHTML = announcementMarkup(lang);
  });
  document
    .querySelectorAll("[data-language-select],.tools select")
    .forEach((select) => (select.value = lang));
  document.querySelectorAll(".primary").forEach((nav) => {
    const links = nav.querySelectorAll("a");
    if (links[0]) links[0].textContent = t.women;
    if (links[1]) links[1].textContent = t.men;
  });
  document.querySelectorAll(".drawerBody a").forEach((link) => {
    if (link.getAttribute("href") === "/women/") setLinkLabel(link, t.women);
    if (link.getAttribute("href") === "/men/") setLinkLabel(link, t.men);
    if (link.getAttribute("href") === "/shop/") setLinkLabel(link, t.all);
    if (link.getAttribute("href") === "/stores/") setLinkLabel(link, t.stores);
    if (link.getAttribute("href") === "/promotions/" && !link.hasAttribute("data-fixed-menu-label"))
      setLinkLabel(link, t.promotions);
  });
  if (footer) {
    const navTitle = footer.querySelector(".footerNav h2"),
      storeTitle = footer.querySelector(".footerStores h2"),
      connectTitle = footer.querySelector(".footerConnect h2");
    if (navTitle) navTitle.textContent = t.explore;
    if (storeTitle) storeTitle.textContent = t.visit;
    if (connectTitle) connectTitle.textContent = t.connected;
    footer.querySelectorAll(".footerNav a").forEach((link) => {
      const href = link.getAttribute("href");
      if (href === "/") link.textContent = t.home;
      if (href === "/women/") link.textContent = t.women;
      if (href === "/men/") link.textContent = t.men;
      if (href === "/shop/") link.textContent = t.all;
      if (href === "/promotions/") link.textContent = t.promotions;
      if (href === "/returns/") link.textContent = t.delivery;
      if (href === "/product-care/") link.textContent = t.care;
      if (href === "/privacy-policy/") link.textContent = t.privacy || "Privacy Policy";
    });
    const allStores = footer.querySelector(".footerStores>a");
    if (allStores) allStores.textContent = `${t.stores} →`;
  }
  const moodTitle = document.querySelector("#mood-title");
  if (moodTitle) moodTitle.textContent = t.shopMood;
  const newHeading = document.querySelector("#new .sectionTitle h2");
  if (newHeading) newHeading.textContent = t.newItems;
  const hotHeading = document.querySelector("#best-seller .sectionTitle h2");
  if (hotHeading) hotHeading.textContent = t.hotItems;
  const hub = document.body.dataset.catalogHub,
    hubTitle = document.querySelector(".hubIntro h1");
  if (hubTitle && hub)
    hubTitle.textContent = hub === "women" ? t.shopWomen : t.shopMen;
  const catalogTitle = document.querySelector(".catalogHead h1");
  if (catalogTitle) catalogTitle.textContent = t.all;
  const storesTitle = document.querySelector(".storesIntro h1");
  if (storesTitle) storesTitle.textContent = t.ourStores;
  document
    .querySelectorAll("[data-store-filter]")
    .forEach(
      (button, index) =>
        (button.textContent =
          regionalLabels[lang][index] || button.textContent),
    );
  const buyNow = document.querySelector(".buyNow");
  if (buyNow)
    buyNow.textContent =
      lang === "th"
        ? "ซื้อเลย"
        : lang === "en"
          ? "BUY NOW"
          : lang === "ru"
            ? "КУПИТЬ"
            : lang === "ja"
              ? "今すぐ購入"
              : "立即购买";
  const findStore = document.querySelector(".storeFinder");
  if (findStore)
    findStore.lastChild.textContent =
      lang === "th"
        ? " ค้นหาที่สาขา"
        : lang === "en"
          ? " FIND IN STORE"
          : lang === "ru"
            ? " НАЙТИ В МАГАЗИНЕ"
            : lang === "ja"
              ? " 店舗在庫を探す"
              : " 查询门店库存";
  window.dispatchEvent(new CustomEvent("ak-language-change", { detail: lang }));
}
document.addEventListener("change", (event) => {
  if (event.target.matches("[data-language-select],.tools select"))
    applyLanguage(event.target.value);
});
document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-language-button]");
  if (button) applyLanguage(button.dataset.languageButton);
});
setTimeout(() => applyLanguage(preferredLanguage), 0);
window.addEventListener("load", () =>
  applyLanguage(localStorage.getItem("ak-language") || preferredLanguage),
);
