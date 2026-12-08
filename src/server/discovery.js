const brand = "Anne Kokke";
const logo = "/ak-logo.png";
const defaultImage = "/home-hero-wide.png";
const pages = {
  "/": ["กระเป๋าและเครื่องหนัง Anne Kokke", "เลือกดูกระเป๋า กระเป๋าสตางค์ เข็มขัด และแอ็กเซสซอรีของ Anne Kokke พร้อมข้อมูลสินค้าและสาขาในประเทศไทย"],
  "/content/": ["ไอเดียแต่งตัวกับ Anne Kokke", "แรงบันดาลใจในการแต่งตัวและเลือกกระเป๋าสำหรับสไตล์ของคุณจาก Anne Kokke"],
  "/about/": ["เรื่องราวของ Anne Kokke", "รู้จัก Anne Kokke และที่มาของแบรนด์กระเป๋าและเครื่องหนัง จากงานฝีมือไทยสู่การเติบโตในระดับสากล"],
  "/shop/": ["เลือกซื้อสินค้า Anne Kokke", "สำรวจกระเป๋า กระเป๋าสตางค์ เข็มขัด และแอ็กเซสซอรี เลือกดูตามประเภทและสไตล์"],
  "/women/": ["สินค้าผู้หญิง", "เลือกดูกระเป๋า กระเป๋าสตางค์ เข็มขัด และแอ็กเซสซอรีสำหรับผู้หญิงจาก Anne Kokke"],
  "/men/": ["สินค้าผู้ชาย", "เลือกดูกระเป๋า กระเป๋าสตางค์ เข็มขัด และแอ็กเซสซอรีสำหรับผู้ชายจาก Anne Kokke"],
  "/stores/": ["สาขาและแผนที่ร้าน", "ค้นหาสาขา Anne Kokke ที่ Terminal 21 Asok, Central Bangna, Again Pattaya, Robinson Sriracha และ Central Ubon พร้อมชั้นและลิงก์แผนที่"],
  "/contact/": ["ติดต่อ Anne Kokke", "ช่องทางติดต่อ Anne Kokke สำหรับสอบถามสินค้า การสั่งซื้อ และบริการหลังการขาย"],
  "/product-care/": ["วิธีดูแลกระเป๋าและเครื่องหนัง", "วิธีดูแลกระเป๋า กระเป๋าสตางค์ และเข็มขัด แยกตามหนังนัปป้า หนังออย หนังซูเอด หนังนูบัค ไนลอน โพลีเอสเตอร์ คอตตอน และ PU"],
  "/returns/": ["การจัดส่งและคืนสินค้า", "รายละเอียดการจัดส่ง การคืนและเปลี่ยนสินค้า และเงื่อนไขบริการของ Anne Kokke"],
  "/promotions/": ["โปรโมชัน Anne Kokke", "ดูรายการโปรโมชันและสิทธิพิเศษของ Anne Kokke"],
};
const products = {
  "/shop/mary/": ["Mary", "กระเป๋า Mary รุ่นซิกเนเจอร์ มาพร้อมสายสะพายยาวที่ปรับระดับได้", "/signature-black.png"],
  "/shop/kyle/": ["Kyle", "กระเป๋าสะพายไหล่ Kyle ระยะตกของสายประมาณ 26 เซนติเมตร", "/kyle-black-front.jpg"],
  "/shop/jane/": ["Jane", "กระเป๋า Jane มาพร้อมสายสะพายยาวที่ปรับระดับได้", "/signature-brown.png"],
  "/shop/daisy/": ["Daisy", "กระเป๋าสะพายไหล่ Daisy น้ำหนักเบา มีพื้นที่สำหรับของใช้ประจำวัน", "/daisy-black.jpg"],
  "/shop/suede-q/": ["Suede Q", "กระเป๋าสะพายไหล่ทรงยาวแนวนอน วัสดุ PU Suede เปิดปิดช่องหลักด้วยซิป", "/suede-q/gallery-all.webp"],
};
const excluded = [
  "/api/", "/cart/", "/checkout/", "/checkout-login/", "/checkout/data/", "/register/",
  "/order-status/", "/order-confirmation/", "/member/", "/crm/", "/shop/sample/", "/review-photos/",
  "/signin-with-chatgpt", "/signout-with-chatgpt", "/callback",
];
const robotsNoIndex = "noindex, nofollow";
const escape = value => String(value).replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[c]);
const jsonLd = data => JSON.stringify(data).replaceAll("<", "\\u003c");

export function cleanPath(path) {
  if (path.endsWith("/index.html")) return path.slice(0, -"index.html".length);
  return path.endsWith("/") ? path : path + "/";
}

function publicOrigin(url, env) {
  if (env.SEO_PUBLIC_ORIGIN) {
    try {
      const configured = new URL(env.SEO_PUBLIC_ORIGIN);
      if (configured.protocol === "https:" && !configured.username && !configured.password) return configured.origin;
    } catch {}
  }
  return url.origin;
}

const xml = value => escape(value);

export function discoveryDocument(url, env) {
  if (url.pathname !== "/robots.txt" && url.pathname !== "/sitemap.xml") return null;
  const origin = publicOrigin(url, env);
  if (url.pathname === "/robots.txt") {
    const text = ["User-agent: *", ...excluded.map(path => "Disallow: " + path),
      "", "Sitemap: " + origin + "/sitemap.xml", ""].join("\n");
    return new Response(text, {headers: {"Content-Type":"text/plain; charset=UTF-8"}});
  }
  const entries = [...Object.keys(pages), ...Object.keys(products)].sort()
    .map(path => `  <url><loc>${xml(origin + path)}</loc></url>`);
  return new Response(['<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...entries, '</urlset>'].join("\n"),
    {headers: {"Content-Type":"application/xml; charset=UTF-8"}});
}

export function pageMetadata(url, env) {
  const path = cleanPath(url.pathname);
  const product = Object.hasOwn(products, path) ? products[path] : null;
  const page = Object.hasOwn(pages, path) ? pages[path] : product;
  const origin = publicOrigin(url, env);
  const pixel = /^\d{8,24}$/.test(env.META_PIXEL_ID ?? "") ? env.META_PIXEL_ID : null;
  const canTrack = pixel && (page || ["/cart/", "/checkout/", "/privacy-policy/"].includes(path))
    && !url.hash && [...url.searchParams.keys()].every(key => key === "lang" || key === "fbclid"
      || /^utm_(source|medium|campaign|content|term|id)$/.test(key));
  let head = "";
  if (page) {
    const canonical = origin + path;
    const title = page[0] + (path === "/" || path === "/about/" || path === "/promotions/" || path === "/contact/" ? "" : " — " + brand);
    const image = origin + (product?.[2] ?? defaultImage);
    const organization = { "@type": "Organization", "@id": origin + "/#organization",
      name: brand, url: origin + "/", logo: origin + logo,
      sameAs: ["https://www.instagram.com/annekokke/", "https://www.tiktok.com/@annekokke"] };
    const graph = [{
      "@type": "WebSite", "@id": origin + "/#website", url: origin + "/", name: brand,
      inLanguage: ["th", "en"], publisher: { "@id": organization["@id"] },
    }, organization, {
      "@type": "WebPage", "@id": canonical + "#webpage", url: canonical, name: title,
      description: page[1], isPartOf: { "@id": origin + "/#website" }, inLanguage: "th",
    }];
    if (product) {
      graph.push({
        "@type": "Product", "@id": canonical + "#product", url: canonical, name: product[0],
        image: [image], description: product[1], brand: { "@type": "Brand", name: brand },
      }, {
        "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: brand, item: origin + "/" },
          { "@type": "ListItem", position: 2, name: "สินค้า", item: origin + "/shop/" },
          { "@type": "ListItem", position: 3, name: product[0], item: canonical },
        ],
      });
      graph[2].mainEntity = { "@id": canonical + "#product" };
    }
    head = `<link rel="canonical" href="${escape(canonical)}"><meta name="description" content="${escape(page[1])}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${brand}">
<meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(page[1])}">
<meta property="og:url" content="${escape(canonical)}"><meta property="og:image" content="${escape(image)}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${jsonLd({ "@context": "https://schema.org", "@graph": graph })}</script>`;
  }
  if (canTrack) head += `<script defer src="/marketing.js?v=1" data-meta-pixel-id="${pixel}"></script>`;
  const noindex = excluded.some(prefix => path === prefix || path.startsWith(prefix));
  return { head, noindex, title: path === "/" ? "Anne Kokke | กระเป๋าและเครื่องหนัง" : null };
}

export function decoratePage(response, url, env) {
  const { head, noindex, title } = pageMetadata(url, env);
  const type = response.headers.get("Content-Type") || "";
  if (!response.ok || !type.includes("text/html") || (!head && !noindex)) return response;
  const headers = new Headers(response.headers);
  if (noindex) headers.set("X-Robots-Tag", robotsNoIndex);
  const output = new Response(response.body, {status:response.status, statusText:response.statusText, headers});
  if (!head) return output;
  const rewriter = new HTMLRewriter().on("head", { element(element) { element.append(head, { html: true }); } });
  if (title) rewriter.on("head > title", { element(element) { element.setInnerContent(title); } });
  return rewriter.transform(output);
}
