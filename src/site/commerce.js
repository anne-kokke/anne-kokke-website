(() => {
  const readCart = () => { try { return JSON.parse(localStorage.getItem("ak-cart") || "[]"); } catch { return []; } };
  const writeCart = (cart) => localStorage.setItem("ak-cart", JSON.stringify(cart));
  const beltProduct = (item) => {
    const products = window.akBeltProducts;
    if (!products) return;
    if (Object.hasOwn(products, item.productId)) return products[item.productId];
    if (item.path !== "/shop/sample/") return;
    const legacyId = /^\/sample-(women-belt|men-belt)\.webp$/.exec(item.image)?.[1];
    return products[legacyId];
  };
  const beltSize = (item) => {
    const product = beltProduct(item);
    return product?.availableSizes.includes(item.size)
      ? window.akBeltSizes[product.group + "-belt"][item.size] : "";
  };
  const needsBeltSize = (item) => Boolean(beltProduct(item)) && !beltSize(item);
  const delivery = window.akDelivery;
  const epacket = window.akEpacket;
  const numberFromPrice = delivery?.numberFromPrice ??
    (price => Number(String(price).replace(/[^0-9]/g, "")) || 0);
  const money = (value) => `฿${value.toLocaleString("th-TH",{maximumFractionDigits:2})}`;
  const promoRate = () => localStorage.getItem("ak-promo") === "ANNE10" ? .1 : 0;
  const checkoutForm = document.querySelector("[data-checkout-form]");
  const members = window.akMembers;
  const memberCheckout = () => localStorage.getItem("ak-checkout-mode") === "member";
  let memberProfile, memberQuote, memberQuoteKey, requestingQuote, orderAttempt;
  const memberNotice = document.querySelector("[data-member-checkout-message]");
  const orderHistory = () => {
    try {
      const orders = JSON.parse(localStorage.getItem("ak-preview-orders") || "[]");
      return Array.isArray(orders) ? orders : [];
    } catch { return []; }
  };
  const shippingMethods = { "bangkok-express": 120, grab: 0 };
  const expressProvinces = new Set([
    "bangkok", "nakhon-pathom", "nonthaburi", "pathum-thani", "samut-prakan", "samut-sakhon",
  ]);
  const selectedDelivery = () => checkoutForm
    ? checkoutForm.querySelector('input[name="delivery"]:checked:not(:disabled)')?.value
    : "standard";

  // Catalogue measurements in centimetres and kilograms. Stack items by their shortest side.
  const parcelSpecs = {
    "mary":[27,14,9,.3], "kyle":[27,14,9,.3], "jane":[27,14,9,.3],
    "suede-q":[30,13,10,.3], "daisy":[33,21,12,.25]
  };
  function parcelFor(items) {
    if (!items.length) return null;
    const box = {kg:0,l:0,w:0,h:0};
    for (const item of items) {
      const slug = String(item.path || '').split('/').filter(Boolean).pop();
      const spec = parcelSpecs[slug];
      if (!Array.isArray(spec) || !Number.isSafeInteger(item.quantity) || item.quantity < 1) return null;
      const [l,w,h,kg] = spec;
      box.kg += kg * item.quantity;
      box.l = Math.max(box.l,l);
      box.w = Math.max(box.w,w);
      box.h += h * item.quantity;
    }
    return box;
  }
  let rateKey = '', quotedFee = null, rateMessage = '', busy = false, revision = 0;
  const rateBox = document.querySelector('#international-rate');
  const epacketOption = checkoutForm?.querySelector('[data-epacket-option]');
  const epacketLabel = epacketOption?.querySelector("b");
  const epacketArrival = epacketOption?.querySelector("small");

  function epacketQuote(cart) {
    const option = checkoutForm.elements.country.selectedOptions[0];
    if (!option?.closest("[data-epacket-destinations]") || !cart.length) return null;
    return epacket.quote(option.value, parcelFor(cart));
  }

  function renderEpacket(cart) {
    const quote = epacketQuote(cart);
    if (!quote) return;
    const language = document.documentElement.lang;
    const english = language === "en";
    const copy = (th, en) => english ? en : th;
    epacketLabel.textContent = copy("จัดส่งประหยัดต่างประเทศ", "International economy delivery")
      + (quote.ddp ? " (ePacket DDP)" : " (ePacket)");
    const messages = {
      postage: copy(`ค่าขนส่งรวมค่าบริการเพิ่ม ${money(quote.surcharge ?? 0)} · ยอดชำระรวมรอยืนยันภาษีและอากร`,
        `Postage includes a ${money(quote.surcharge ?? 0)} surcharge · order total awaits duties and taxes`),
      missingRate: copy("ยังไม่มีอัตราค่าส่งที่ยืนยันแล้วสำหรับปลายทางนี้",
        "A confirmed rate is unavailable for this destination."),
      missingParcel: copy("ยังขาดข้อมูลน้ำหนักหรือขนาดของสินค้าในตะกร้า",
        "Weight or dimensions are missing for an item in your cart."),
      oversized: copy("น้ำหนักหรือขนาดพัสดุเกินข้อกำหนด ePacket",
        "The parcel exceeds the ePacket weight or size limits."),
    };
    const hasEstimate = quote.status !== "oversized";
    epacketArrival.textContent = hasEstimate
      ? copy("คาดว่าจะได้รับ ", "Estimated arrival ")
        + epacket.arrival(checkoutForm.elements.country.value, language)
      : copy("พัสดุเกินพิกัดบริการ", "Parcel exceeds service limits");
    if (selectedDelivery() !== "epacket") return;
    const details = quote.dimensions && copy(
      `พัสดุประมาณ ${quote.grams.toLocaleString("th-TH")} กรัม · ${quote.dimensions.join(" × ")} ซม.`,
      `Estimated parcel: ${quote.grams.toLocaleString("en-GB")} g · ${quote.dimensions.join(" × ")} cm`);
    rateBox.querySelector("p").textContent = [details, messages[quote.status]].filter(Boolean).join(" · ");
  }
  function rateInput() {
    const f = checkoutForm.elements;
    const field = a => checkoutForm.querySelector('[autocomplete="'+a+'"]').value.trim();
    const items = readCart();
    const city = f.country.value === 'SG' ? 'Singapore' : (f.country.value === 'TH' ? f.district.value : f.city.value);
    return {country:f.country.value, city:city.trim().replace(/\s+/g,' '), region:f.province.value,
      postcode:f.postcode.disabled?'':f.postcode.value.trim(), address:field('street-address'),
      name:[field('given-name'),field('family-name')].join(' ').trim(), email:field('email'),phone:f.phone.value,
      subtotal:items.reduce((sum,i)=>sum+numberFromPrice(i.price)*i.quantity,0),parcel:parcelFor(items)};
  }
  function intlFee(input) {
    if (!input.parcel) return null;
    const {kg,l,w,h} = input.parcel;
    // The approved 1 kg checkout example uses a 25 × 20 × 10 cm parcel.
    if (kg <= 1 && l*w*h <= 25*20*10) return 250;
    return rateKey === JSON.stringify(input) ? quotedFee : null;
  }
  let autoTimer, attemptedKey = '';
  function addressReady(i) {
    return i.city && i.address && i.name && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.email) && /^\+[1-9]\d{6,14}$/.test(i.phone) &&
      (i.country === 'HK' || (i.country === 'SG' ? /^\d{6}$/ : /^\d{5}$/).test(i.postcode));
  }
  function refreshRate() {
    clearTimeout(autoTimer);
    const method = selectedDelivery();
    const international = checkoutForm.elements.country.value !== 'TH';
    rateBox.hidden = !international;
    const note = rateBox.querySelector('p'), button = rateBox.querySelector('button');
    const input = rateInput(), key = JSON.stringify(input);
    if (key !== rateKey) { revision++; attemptedKey=''; rateKey=key; quotedFee=null; rateMessage=''; busy=false; }
    button.hidden=true;
    if (!international) return;
    if (method === "epacket") {
      const cart = readCart();
      if (!cart.length) note.textContent = document.documentElement.lang === "en"
        ? "Add items to see ePacket shipping details." : "เพิ่มสินค้าในตะกร้าเพื่อดูข้อมูลการจัดส่ง ePacket";
      else renderEpacket(cart);
      return;
    }
    if (method !== "international-express") { rateBox.hidden = true; return; }
    const fee = intlFee(input);
    if (fee !== null) {
      note.textContent = quotedFee === null ? 'ค่าจัดส่ง 250 บาท' :
        'ค่าส่งเริ่มต้น 250 บาท + ส่วนเพิ่ม '+money(fee-250)+' รวม '+money(fee); return;
    }
    if (!input.parcel) {note.textContent='เริ่มต้น 250 บาท · รอยืนยันน้ำหนักและขนาดพัสดุ'; return;}
    note.textContent=rateMessage || 'เริ่มต้น 250 บาท · กรุณากรอกที่อยู่และข้อมูลติดต่อเพื่อตรวจสอบค่าส่งตามขนาดและน้ำหนัก';
    button.hidden=false; button.disabled=busy;
    if (!busy && attemptedKey !== key && addressReady(input)) autoTimer=setTimeout(requestRate,800);
  }
  async function requestRate() {
    const input=rateInput();
    if (!addressReady(input)) {
      rateMessage='กรุณากรอกที่อยู่จัดส่ง รหัสไปรษณีย์ที่ใช้ในพื้นที่ และข้อมูลติดต่อให้ครบ'; refreshRate(); return;
    }
    attemptedKey=rateKey;
    const current=++revision;
    busy=true; rateMessage='กำลังตรวจสอบค่าส่งกับ Teleport…'; refreshRate();
    try {
      const res=await fetch('/api/shipping/teleport',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input)});
      if (!res.ok) throw Error();
      const data=await res.json();
      if (data.currency !== 'THB' || !Number.isFinite(data.fee) || data.fee<250) throw Error();
      if (current===revision) quotedFee=data.fee;
    } catch {
      if (current===revision) rateMessage='รอยืนยันค่าจัดส่ง · ยังไม่ได้ราคาจาก Teleport กรุณาลองอีกครั้ง';
    } finally {
      if (current===revision) {busy=false; refreshRate(); renderSummary(readCart());}
    }
  }

  function updateDeliveryOptions() {
    const { country, province } = checkoutForm.elements;
    const domestic = country.value === "TH";
    const bangkok = domestic && province.value === "bangkok";
    const malaysia = country.value === "MY";
    const internationalExpress = malaysia || country.value === "SG" || country.value === "HK";
    const methods = {
      standard: domestic,
      "bangkok-express": domestic && expressProvinces.has(province.value),
      "international-express": internationalExpress,
      epacket: Boolean(country.selectedOptions[0]?.closest("[data-epacket-destinations]")),
      grab: bangkok,
    };
    checkoutForm.querySelectorAll('input[name="delivery"]').forEach(radio => {
      radio.disabled = !methods[radio.value];
    });
    if (!checkoutForm.querySelector('input[name="delivery"]:checked:not(:disabled)')) {
      const fallback = domestic ? "standard" : internationalExpress ? "international-express" : "epacket";
      if (methods[fallback]) checkoutForm.elements.delivery.value = fallback;
      else {
        const checked = checkoutForm.querySelector('input[name="delivery"]:checked');
        if (checked) checked.checked = false;
      }
    }
  }

  function shippingPrice(subtotal, method) {
    if (method === "international-express") return intlFee(rateInput());
    if (method === "epacket") return null;
    if (Object.hasOwn(shippingMethods, method)) return shippingMethods[method];
    if (subtotal >= (delivery?.freeDeliveryMinimum ?? 1500) || subtotal === 0) return 0;
    const province = checkoutForm?.elements.province.value;
    if (!province) return null;
    return province === "bangkok" ? 50 : 70;
  }

  function memberInput(cart, method) {
    const fields = checkoutForm.elements;
    return {
      items: cart.map(({ path, color, quantity }) => ({ path, color, quantity })),
      method, payment: fields.payment.value, address: { country: fields.country.value, province: fields.province.value },
      shipping: method === "international-express" ? Math.round(shippingPrice(1, method) * 100) : null,
      promo: Boolean(promoRate()),
    };
  }

  function refreshMemberQuote(cart, method, force = false) {
    if (!memberProfile?.member) return;
    if (!cart.length) {
      memberQuote = memberQuoteKey = requestingQuote = null;
      return;
    }
    const input = memberInput(cart, method);
    const key = JSON.stringify(input);
    if (!force && key === memberQuoteKey) return;
    memberQuoteKey = key;
    memberQuote = null;
    const request = members.api("/api/member/quote", input);
    requestingQuote = request;
    request.then(quote => {
      if (request !== requestingQuote) return;
      memberQuote = quote;
      memberNotice.textContent = "";
      renderSummary(readCart());
    }).catch(error => {
      if (request === requestingQuote) memberNotice.textContent = members.message(error);
    });
  }

  const totals = (cart, method) => {
    const subtotal = cart.reduce((sum, item) => sum + numberFromPrice(item.price) * item.quantity, 0);
    const discount = memberCheckout() && checkoutForm ? (memberQuote?.discount ?? 0) / 100 : Math.round(subtotal * promoRate() * 100) / 100;
    const shipping = subtotal > 0 && method ? shippingPrice(subtotal, method) : 0;
    const verifiedSubtotal = memberQuote ? memberQuote.subtotal / 100 : subtotal;
    const codFee = checkoutForm?.elements.payment.value === "cod_3pct" ? Math.round(Math.round((verifiedSubtotal - discount) * 100) * 3 / 100) / 100 : 0;
    return { codFee, subtotal: verifiedSubtotal, discount, memberDiscount: memberQuote?.type,
      shipping: memberQuote ? (memberQuote.shipping === null ? null : memberQuote.shipping / 100) : shipping,
      total: memberQuote?.total != null ? memberQuote.total / 100 : verifiedSubtotal - discount + (shipping ?? 0) + codFee };
  };
  const updateBag = (cart) => {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (window.akRenderCartIcon) window.akRenderCartIcon();
  };
  const renderSummary = (cart) => {
    const method = selectedDelivery();
    if (checkoutForm && memberCheckout()) refreshMemberQuote(cart, method);
    const t = totals(cart, method);
    const economyQuote = checkoutForm && epacketQuote(cart);
    if (memberQuote) {
      document.querySelectorAll(".checkoutItem > b").forEach((element, index) => {
        const item = memberQuote.items[index];
        if (item) element.textContent = money(item.unitPrice * item.quantity / 100);
      });
    }
    const codRow = document.querySelector("[data-cod-row]");
    if (codRow) {
      const cod = checkoutForm.elements.payment.value === "cod_3pct";
      codRow.hidden = !cod;
      codRow.querySelector("[data-cod-fee]").textContent = memberCheckout() && !memberQuote ? "—" : money(t.codFee);
      document.querySelector("[data-total-title]").textContent = cod ? "ยอดชำระเมื่อรับสินค้า" : "ยอดชำระรวม";
    }
    const estimate = document.querySelector("[data-delivery-estimate]");
    if (estimate) delivery?.render(estimate, method === "standard" ? t.subtotal : 0);
    document.querySelectorAll("[data-subtotal]").forEach((el) => (el.textContent = money(t.subtotal)));
    const pendingShipping = method === "standard"
      ? checkoutForm ? "เลือกจังหวัด" : "คำนวณในหน้าชำระเงิน"
      : "—";
    document.querySelectorAll("[data-shipping]").forEach(el => {
      el.textContent = method === "epacket" && economyQuote?.fee
        ? money(economyQuote.fee)
        : !method || t.shipping === null ? pendingShipping : t.shipping ? money(t.shipping) : "ฟรี";
    });
    document.querySelectorAll("[data-total]").forEach(el => {
      el.textContent = method && (!checkoutForm || (t.shipping !== null && (!memberCheckout() || memberQuote))) ? money(t.total) : "—";
    });
    document.querySelectorAll("[data-discount]").forEach((el) => (el.textContent = `−${money(t.discount)}`));
    document.querySelectorAll("[data-discount-row]").forEach(el => {
      el.hidden = !t.discount;
      el.classList.toggle("memberDiscountRow", ["birthday", "first"].includes(t.memberDiscount));
      el.querySelector("span").textContent = t.memberDiscount === "birthday" ? "ส่วนลดเดือนเกิด 50%" : t.memberDiscount === "first" ? "ส่วนลดสมาชิก 10%" : "ส่วนลด";
    });
    const offer = document.querySelector("[data-member-offer]");
    const applied = document.querySelector("[data-member-applied]");
    if (offer) {
      offer.hidden = memberCheckout();
      document.querySelector("[data-member-state]").textContent = memberCheckout() ? "หลังสมัครสมาชิก" : "ก่อนสมัครสมาชิก";
    }
    if (applied) {
      applied.hidden = t.memberDiscount !== "first";
      applied.querySelector("[data-member-saving]").textContent = money(t.discount);
    }
    document.querySelectorAll("[data-delivery-price]").forEach(el => {
      const method = el.closest("label").querySelector('input[name="delivery"]').value;
      const price = shippingPrice(t.subtotal, method);
      el.textContent = method === "epacket" ? economyQuote?.fee ? money(economyQuote.fee) : "—"
        : method === "international-express" ? "เริ่มต้น ฿250"
        : price === null ? "เลือกจังหวัด" : price ? money(price) : "ฟรี";
    });
  };

  if (checkoutForm) { updateDeliveryOptions(); refreshRate(); }
  let cart = readCart(); updateBag(cart); renderSummary(cart);
  if (checkoutForm) {
    const refreshDelivery = () => {
      updateDeliveryOptions();
      refreshRate();
      renderSummary(readCart());
    };
    checkoutForm.addEventListener("change", ({target}) => {
      if (target.name === 'delivery' || (target.closest('.formGrid') && !target.closest('[data-payment-panel]'))) {
        refreshDelivery();
      }
    });
    rateBox.querySelector('button').addEventListener('click',requestRate);
    checkoutForm.addEventListener('input', ({target}) => {if (target.closest('.formGrid') && !target.closest('[data-payment-panel]')) refreshDelivery();});
    window.addEventListener("pageshow", refreshDelivery);
    window.addEventListener("storage", event => {
      if (event.key === "ak-cart") refreshDelivery();
    });
    new MutationObserver(() => renderEpacket(readCart())).observe(document.documentElement, {
      attributes: true, attributeFilter: ["lang"],
    });
  }
  const estimate = document.querySelector("[data-delivery-estimate]");
  if (estimate && delivery) {
    const renderEstimate = () => delivery.render(estimate,
      selectedDelivery() === "standard" ? totals(readCart()).subtotal : 0);
    new MutationObserver(renderEstimate).observe(document.documentElement, {
      attributes: true, attributeFilter: ["lang"],
    });
    window.addEventListener("pageshow", renderEstimate);
  }
  const list = document.querySelector("[data-cart-list]");
  if (list) {
    const sizePicker = (item, index) => {
      const product = beltProduct(item);
      if (!product) return "";
      const sizes = window.akBeltSizes[product.group + "-belt"];
      return `
      <fieldset class="cartBeltSizes">
        <legend>Size</legend>
        <div class="cartBeltSizeOptions">
          ${Object.entries(sizes).map(([size, label]) => `
            <label>
              <input type="radio" name="belt-size-${index}" data-belt-size="${index}"
                value="${size}" ${!product.availableSizes.includes(size) ? "disabled" : item.size === size ? "checked" : ""}>
              <span>${label}</span>
            </label>`).join("")}
        </div>
      </fieldset>`;
    };
    const sizeMessage = document.querySelector("[data-belt-size-message]");
    const render = () => {
      cart = readCart(); updateBag(cart); renderSummary(cart);
      list.innerHTML = cart.length ? cart.map((item, index) => `<article class="cartItem"><img src="${item.image}" alt="${item.name}"><div><h2>${item.name}</h2><p>${item.color}</p>${sizePicker(item, index)}<label>จำนวน <input data-qty="${index}" type="number" min="1" value="${item.quantity}"></label><button class="removeItem" data-remove="${index}" type="button">ลบสินค้า</button></div><b>${item.price}</b></article>`).join("") : '<div class="emptyCart"><h2>ตะกร้าของคุณยังว่าง</h2><p>เลือกสินค้าที่ชอบ แล้วกลับมาดำเนินการสั่งซื้อได้ที่นี่</p><a class="primaryButton" href="/shop/">เลือกซื้อสินค้า</a></div>';
    };
    list.addEventListener("change", ({ target }) => {
      if (!target.matches("[data-belt-size]") || !target.checked) return;
      const item = cart[target.dataset.beltSize];
      if (!item || !beltProduct(item)?.availableSizes.includes(target.value)) return;
      item.size = target.value;
      writeCart(cart);
      if (!cart.some(needsBeltSize)) sizeMessage.hidden = true;
    });
    document.querySelector("[data-cart-checkout]").addEventListener("click", (event) => {
      const index = readCart().findIndex(needsBeltSize);
      if (index < 0) return;
      event.preventDefault();
      sizeMessage.hidden = false;
      list.querySelector(`[data-belt-size="${index}"]:not(:disabled)`)?.focus();
    });
    list.addEventListener("change", (event) => { if (!event.target.matches("[data-qty]")) return; cart[event.target.dataset.qty].quantity = Math.max(1, Number(event.target.value)); writeCart(cart); render(); });
    list.addEventListener("click", (event) => { const button = event.target.closest("[data-remove]"); if (!button) return; cart.splice(Number(button.dataset.remove), 1); writeCart(cart); render(); });
    render();
  }

  document.querySelector("[data-promo-form]")?.addEventListener("submit", (event) => {
    event.preventDefault(); const code = new FormData(event.currentTarget).get("promo").trim().toUpperCase(); const message = document.querySelector("[data-promo-message]");
    if (code === "ANNE10") { localStorage.setItem("ak-promo", code); message.textContent = "ใช้ส่วนลด 10% แล้ว"; } else { localStorage.removeItem("ak-promo"); message.textContent = "ไม่พบโค้ดนี้ — สำหรับหน้าตัวอย่างใช้ ANNE10"; }
    renderSummary(readCart());
  });

  document.querySelector("[data-guest-checkout]")?.addEventListener("click", () => {
    localStorage.setItem("ak-checkout-mode", "guest");
    location.href = "/checkout/";
  });
  if (checkoutForm && memberCheckout()) {
    members.api("/api/member").then(profile => {
      if (!profile.member) { location.replace("/register/?checkout=1"); return; }
      memberProfile = profile;
      const fill = (field, value) => {
        const input = checkoutForm.querySelector('[autocomplete="' + field + '"]');
        if (!input.value) input.value = value;
      };
      fill("given-name", profile.member.first_name);
      fill("family-name", profile.member.last_name);
      fill("email", profile.email);
      const restore = document.querySelector("[data-use-saved-address]");
      restore.hidden = !profile.address;
      restore.addEventListener("click", async () => {
        const address = profile.address;
        checkoutForm.querySelector('[autocomplete="given-name"]').value = address.firstName;
        checkoutForm.querySelector('[autocomplete="family-name"]').value = address.lastName;
        checkoutForm.querySelector('[autocomplete="street-address"]').value = address.street;
        await window.akRestoreCheckoutAddress(address);
      });
      renderSummary(readCart());
    }).catch(error => {
      if (error.status === 401) location.replace("/member/?checkout=1");
      else memberNotice.textContent = members.message(error);
    });
  }
  const modeLabel = document.querySelector("[data-checkout-mode]"); if (modeLabel) modeLabel.textContent = memberCheckout() ? "ชำระเงินในฐานะสมาชิก" : "ชำระเงินแบบไม่เป็นสมาชิก";

  const checkoutItems = document.querySelector("[data-checkout-items]");
  if (checkoutItems) {
    for (const item of cart) {
      const row = document.createElement("div");
      row.className = "summaryRow checkoutItem";
      const description = document.createElement("div");
      const name = document.createElement("strong");
      const size = beltSize(item);
      name.textContent = item.name + (size ? " · " + size : "");
      const quantity = document.createElement("small");
      quantity.textContent = "จำนวน " + item.quantity + " ชิ้น";
      const price = document.createElement("b");
      price.textContent = money(numberFromPrice(item.price) * item.quantity);
      description.append(name, quantity);
      row.append(description, price);
      checkoutItems.append(row);
    }
    if (!cart.length) {
      checkoutItems.textContent = "ยังไม่มีสินค้าในคำสั่งซื้อ";
      const next = document.querySelector("[data-open-details]");
      next.textContent = "เลือกซื้อสินค้า";
      next.addEventListener("click", event => {
        event.stopImmediatePropagation();
        location.href = "/shop/";
      });
    }
    renderSummary(cart);
  }
  if (checkoutForm) {
    const next = document.querySelector("[data-open-details]");
    const finish = document.querySelector("[data-finish-order]");
    const openDetails = () => {
      document.body.classList.remove("checkoutOverview");
      next.hidden = true;
      finish.hidden = false;
    };
    document.body.classList.add("checkoutOverview");
    next.addEventListener("click", () => {
      const items = readCart();
      if (!items.length) { location.href = "/cart/"; return; }
      openDetails();
      window.dispatchEvent(new CustomEvent("ak-marketing", { detail: { name: "InitiateCheckout", items } }));
      checkoutForm.querySelector('[autocomplete="given-name"]').focus();
    });
    checkoutForm.addEventListener("invalid", openDetails, true);
  }


  checkoutForm?.addEventListener("change", ({target}) => {
    if (target.name === "payment") renderSummary(readCart());
  });
  checkoutForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    cart = readCart();
    if (!cart.length || cart.some(needsBeltSize)) { location.href = "/cart/"; return; }
    updateDeliveryOptions();
    if (!checkoutForm.reportValidity()) return;
    const method = selectedDelivery();
    if (!method) {
      checkoutForm.elements.city.focus();
      return;
    }

    if (method === "epacket" || (method === "international-express" && intlFee(rateInput()) === null)) {
      refreshRate(); rateBox.scrollIntoView({block:'center'}); return;
    }
    const selected = checkoutForm.querySelector('input[name="payment"]:checked');
    const paymentNames = {omise_mobile:"Mobile Banking ผ่าน Omise",cod_3pct:"เก็บเงินปลายทาง",card:"บัตรเครดิต / เดบิต",omise_card:"บัตรเครดิต / เดบิต ผ่าน Omise",omise_alipay:"Alipay ผ่าน Omise",promptpay:"QR PromptPay",bank:"Mobile / Internet Banking",cod:"เก็บเงินปลายทาง"};
    const confirmedTotals = totals(cart, method);
    let id, warrantyUntil;
    {
      if ((memberCheckout() && !memberQuote) || orderAttempt?.busy) return;
      const field = key => checkoutForm.querySelector('[autocomplete="' + key + '"]').value.trim();
      const fields = checkoutForm.elements;
      const payload = memberInput(cart, method);
      const checkedQuote = memberCheckout() ? memberQuote : { total: Math.round(totals(cart, method).total * 100) };
      Object.assign(payload.address, {
        firstName: field("given-name"), lastName: field("family-name"), street: field("street-address"),
        phone: fields.phone.value, district: fields.district.value, subdistrict: fields.subdistrict.value,
        city: fields.city.value, postcode: fields.postcode.value,
      });
      Object.assign(payload, { email: field("email"), payment: selected?.value, expectedTotal: checkedQuote.total, expectedDiscountType: checkedQuote.type });
      const key = JSON.stringify(payload);
      if (key !== orderAttempt?.key) {
        const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify([memberCheckout(), key])));
        const fingerprint = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, "0")).join("");
        const stored = sessionStorage.getItem("ak-receipt-attempt")?.split(":");
        if (orderAttempt?.busy) return;
        orderAttempt = { key, id: stored?.[0] === fingerprint ? stored[1] : crypto.randomUUID(), busy: false };
        sessionStorage.setItem("ak-receipt-attempt", fingerprint + ":" + orderAttempt.id);
      }
      orderAttempt.busy = true;
      const finish = document.querySelector("[data-finish-order]");
      finish.disabled = true;
      try {
        const { order } = await members.api(memberCheckout() ? "/api/member/orders" : "/api/guest/orders", { ...payload, requestId: orderAttempt.id });
        id = order.id;
        warrantyUntil = order.warranty_until;
      } catch (error) {
        if (error.status === 409) {
          refreshMemberQuote(readCart(), selectedDelivery(), true);
          renderSummary(readCart());
        }
        memberNotice.textContent = members.message(error);
        return;
      } finally {
        orderAttempt.busy = false;
        finish.disabled = false;
      }
    }
    if (!memberCheckout()) {
      const { shipping, total, discount } = confirmedTotals;
      const email = checkoutForm.querySelector('input[type="email"]')?.value.trim().toLowerCase() || "";
      const history = orderHistory();
      history.push({
        id, email, warrantyUntil, created: new Date().toISOString(),
        items: cart.map(item => ({ name: item.name, quantity: item.quantity, ...(beltSize(item) && { size: beltSize(item) }) })),
        delivery: { method, country: checkoutForm.elements.country.value, fee: shipping },
        total, discount,
      });
      localStorage.setItem("ak-preview-orders", JSON.stringify(history.slice(-20)));
    }

    sessionStorage.removeItem("ak-receipt-attempt");
    localStorage.setItem("ak-last-order", id);
    sessionStorage.setItem("ak-confirmation", JSON.stringify({
      id, warrantyUntil, member: memberCheckout(), cod: selected.value === "cod_3pct",
      fee: confirmedTotals.codFee, total: confirmedTotals.total
    }));
    localStorage.setItem("ak-last-payment", paymentNames[selected?.value] || "ออนไลน์");
    localStorage.removeItem("ak-cart");
    localStorage.removeItem("ak-promo");
    location.href = "/order-confirmation/";
  });
  const orderNumber = document.querySelector("[data-order-number]"); if (orderNumber) orderNumber.textContent = localStorage.getItem("ak-last-order") || "AK-PREVIEW";
  const recap = document.querySelector("[data-confirmation-recap]");
  if (recap) {
    let record;
    try { record = JSON.parse(sessionStorage.getItem("ak-confirmation")); } catch {}
    if (record?.id === localStorage.getItem("ak-last-order") && Number.isFinite(record?.total)) {
      recap.hidden = false;
      if (record.warrantyUntil) {
        recap.querySelector("[data-warranty-row]").hidden = false;
        recap.querySelector("[data-warranty-end]").textContent = record.warrantyUntil;
      }
      recap.querySelector("[data-confirmation-fee-row]").hidden = !record.cod;
      recap.querySelector("[data-confirmation-fee]").textContent = money(record.fee);
      recap.querySelector("[data-confirmation-total]").textContent = money(record.total);
      if (record.cod) recap.querySelector("[data-confirmation-label]").textContent = "ยอดชำระเมื่อรับสินค้า";
      if (record.member) document.querySelector("[data-track-order]").href = "/member/";
    }
  }
  const paymentLabel = document.querySelector("[data-order-payment]"); if (paymentLabel) paymentLabel.textContent = localStorage.getItem("ak-last-payment") || "ช่องทางออนไลน์";
})();
