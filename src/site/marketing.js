(() => {
  const pixelId = document.currentScript?.dataset.metaPixelId;
  if (!/^\d{8,24}$/.test(pixelId ?? "")) return;

  const settingKey = "ak-meta-marketing-consent-v1";
  const readChoice = () => {
    try { return localStorage.getItem(settingKey); } catch { return null; }
  };
  const permitsMarketing = () => navigator.globalPrivacyControl !== true && readChoice() === "granted";
  const productIds = new Set(["mary", "kyle", "jane", "daisy", "suede-q"]);
  const supported = new Set(["PageView", "ViewContent", "AddToCart", "InitiateCheckout"]);
  let active = false;
  let pageTracked = false;
  let productTracked = false;
  let checkoutTracked = false;

  function product(item) {
    const id = /^\/shop\/([a-z-]+)\/?$/.exec(item?.path)?.[1];
    const price = Number(String(item?.price ?? "").replace(/^฿\s*|,/g, ""));
    const quantity = Number(item?.quantity);
    if (!productIds.has(id) || !Number.isFinite(price) || price <= 0 ||
        !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99) return null;
    return { id, quantity, item_price: price };
  }

  function track(name, items) {
    if (!active || !permitsMarketing() || !supported.has(name)) return;
    if (name === "PageView") { window.fbq("trackSingle", pixelId, name); return; }
    if (!Array.isArray(items)) return;
    const contents = items.map(product).filter(Boolean);
    if (!contents.length) return;
    const num_items = contents.reduce((total, row) => total + row.quantity, 0);
    const value = contents.reduce((total, row) => total + row.quantity * row.item_price, 0);
    window.fbq("trackSingle", pixelId, name, {
      content_type: "product", content_ids: [...new Set(contents.map(row => row.id))],
      contents, value, currency: "THB", num_items,
    });
  }

  function enable() {
    if (active || !permitsMarketing()) return;
    if (!window.fbq) {
      const fbq = function () {
        if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments);
        else fbq.queue.push(arguments);
      };
      window.fbq = window._fbq = fbq;
      fbq.push = fbq;
      fbq.loaded = true;
      fbq.version = "2.0";
      fbq.queue = [];
      const script = document.createElement("script");
      script.async = true;
      script.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.append(script);
    }
    window.fbq("consent", "grant");
    window.fbq("set", "autoConfig", false, pixelId);
    window.fbq("init", pixelId);
    active = true;
    if (pageTracked) return;
    pageTracked = true;
    track("PageView");
    const price = document.body.dataset.akTrackingPrice;
    if (price) viewProduct([{ path: location.pathname, price, quantity: 1 }]);
  }

  function viewProduct(items) {
    if (!active || !permitsMarketing() || productTracked) return;
    productTracked = true;
    track("ViewContent", items);
  }

  const path = location.pathname.replace(/\/index\.html$/, "/").replace(/\/?$/, "/");
  if (path === "/privacy-policy/") {
    const container = document.querySelector("[data-marketing-settings]");
    if (!container) return;
    container.hidden = false;
    const status = container.querySelector("[data-marketing-status]");
    const show = () => {
      const english = document.documentElement.lang === "en";
      status.textContent = permitsMarketing() ? (english ? "Advertising measurement is on." : "เปิดการวัดผลโฆษณาแล้ว")
        : (english ? "Advertising measurement is off." : "ปิดการวัดผลโฆษณา");
    };
    container.addEventListener("click", event => {
      const choice = event.target.closest("[data-marketing-choice]")?.dataset.marketingChoice;
      if (!choice) return;
      try { localStorage.setItem(settingKey, choice); } catch {}
      show();
    });
    new MutationObserver(show).observe(document.documentElement, {
      attributes: true, attributeFilter: ["lang"],
    });
    show();
    return;
  }

  // Only recognized attribution query keys are accepted by the server.
  if (location.hash) return;
  window.addEventListener("storage", event => {
    if (event.key !== settingKey && event.key !== null) return;
    if (permitsMarketing()) {
      if (active) window.fbq("consent", "grant");
      else enable();
    } else if (active) window.fbq("consent", "revoke");
  });
  window.addEventListener("ak-marketing", event => {
    const { name, items } = event.detail ?? {};
    if (/^\/shop\/[a-z-]+\/$/.test(path)) {
      if (name === "ViewContent") viewProduct(items);
      if (name === "AddToCart") track(name, items);
    }
    if (name === "InitiateCheckout" && path === "/checkout/" && !checkoutTracked && permitsMarketing()) {
      checkoutTracked = true;
      track(name, items);
    }
  });
  enable();
})();
