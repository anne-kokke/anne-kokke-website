(() => {
  async function api(path, input) {
    const response = await fetch(path, input === undefined ? undefined : {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input),
    });
    const data = await response.json();
    if (!response.ok) throw Object.assign(new Error(data.error), { status: response.status });
    return data;
  }

  const english = () => document.documentElement.lang === "en";
  const copy = (th, en) => english() ? en : th;
  const message = error => {
    switch (error?.message) {
      case "invalidOffer": return copy("กรุณาตรวจวันเริ่ม วันสิ้นสุด และราคาที่ต่ำกว่าราคาปัจจุบัน", "Check the dates and enter a price below the current price.");
      case "invalidProfile": return copy("กรุณาตรวจสอบชื่อ เบอร์โทรศัพท์ และวันเกิด", "Check your name, phone and birthday.");
      case "unknownProduct": return copy("มีสินค้าในตะกร้าที่ยังไม่มีราคาที่สั่งซื้อได้", "An item in your bag does not have an orderable price.");
      case "quoteChanged": return copy("ยอดหรือสิทธิ์ของคุณเปลี่ยนแล้ว กรุณาตรวจสอบยอดใหม่ก่อนยืนยัน", "Your total or benefits changed. Check the new total before confirming.");
      case "missingMember": return copy("กรุณาสมัครสมาชิกก่อนใช้สิทธิ์", "Register to use member benefits.");
      default: return copy("ทำรายการไม่สำเร็จ กรุณาลองอีกครั้ง", "Could not complete the request. Please try again.");
    }
  };

  const signIn = path => "/signin-with-chatgpt?return_to=" + encodeURIComponent(path);
  const registration = document.querySelector("[data-register-form]");
  if (registration) {
    const notice = registration.querySelector("[data-register-message]");
    const button = registration.querySelector("button[type=submit]");
    button.disabled = true;
    api("/api/member").then(({ member, email }) => {
      if (member) { location.replace("/member/"); return; }
      registration.elements.email.value = email;
      button.disabled = false;
    }).catch(error => {
      if (error.status === 401) location.replace(signIn("/register/"));
      else notice.textContent = message(error);
    });
    registration.addEventListener("submit", async event => {
      event.preventDefault();
      button.disabled = true;
      const fields = registration.elements;
      try {
        await api("/api/member", { firstName: fields.firstName.value, lastName: fields.lastName.value,
          phone: fields.phone.value, birthday: fields.birthday.value, terms: fields.terms.checked,
          marketing: fields.marketing.checked });
        localStorage.setItem("ak-checkout-mode", "member");
        location.replace("/member/" + location.search);
      } catch (error) {
        notice.textContent = message(error);
        button.disabled = false;
      }
    });
  }

  document.querySelector("[data-start-member-checkout]")?.addEventListener("click", () => {
    localStorage.setItem("ak-checkout-mode", "member");
  });

  function node(tag, text, className) {
    const element = document.createElement(tag);
    if (text != null) element.textContent = text;
    if (className) element.className = className;
    return element;
  }

  const amount = satang => new Intl.NumberFormat(english() ? "en-GB" : "th-TH", {
    style: "currency", currency: "THB", maximumFractionDigits: 2,
  }).format(satang / 100);
  const date = value => new Intl.DateTimeFormat(english() ? "en-GB" : "th-TH", {
    dateStyle: "medium", timeZone: "Asia/Bangkok",
  }).format(new Date(value));

  function renderOrders(target, orders) {
    for (const order of orders) {
      const card = node("article", null, "formSection");
      card.append(node("h3", order.id), node("p", date(order.created_at) + " · " + amount(order.total_satang)),
        node("p", copy("สถานะ: คำสั่งซื้อตัวอย่าง", "Status: Preview order")));
      const items = node("ul");
      for (const item of order.items) items.append(node("li", item.name + (item.color ? " · " + item.color : "") + " × " + item.quantity));
      card.append(items);
      if (order.discount_satang) {
        const labels = { birthday: copy("ส่วนลดเดือนเกิด", "Birthday discount"),
          first: copy("ส่วนลดคำสั่งซื้อแรก", "First-order discount"), promo: copy("ส่วนลดโปรโมชัน", "Promotion discount") };
        card.append(node("p", labels[order.discount_type] + " " + amount(order.discount_satang)));
      }
      card.append(node("p", copy("รับประกันถึง ", "Warranty until ") + date(order.warranty_until)));
      target.append(card);
    }
  }

  function paginated(button, target, load, render, empty) {
    let page = 0;
    const next = async () => {
      button.disabled = true;
      try {
        const { results, more } = await load(page);
        if (page === 0 && !results.length) target.append(node("p", empty));
        else render(target, results);
        page++;
        button.hidden = !more;
      } catch (error) {
        target.nextElementSibling.textContent = message(error);
        button.hidden = false;
      } finally { button.disabled = false; }
    };
    button.onclick = next;
    return next();
  }

  const account = document.querySelector("[data-member-account]");
  if (account) {
    const next = new URLSearchParams(location.search).get("checkout") === "1";
    api("/api/member").then(async ({ member, benefits, offers }) => {
      if (!member) { location.replace("/register/" + location.search); return; }
      if (next) {
        localStorage.setItem("ak-checkout-mode", "member");
        location.replace("/checkout/");
        return;
      }
      account.querySelector("[data-account-name]").textContent = member.first_name + " " + member.last_name;
      account.querySelector("[data-birthday-start]").textContent =
        copy("สิทธิ์เดือนเกิดเริ่มปีปฏิทิน ", "Birthday benefit starts in calendar year ") + benefits.birthdayFromYear;
      account.querySelector("[data-birthday-left]").textContent =
        copy("สิทธิ์เดือนเกิดที่ใช้ได้ตอนนี้ ", "Birthday items available now: ") + benefits.birthdayRemaining + copy(" ชิ้น", "");
      account.querySelector("[data-first-order]").hidden = !benefits.firstOrder;
      account.querySelector("[data-account-ready]").hidden = false;
      const section = account.querySelector("[data-member-offers]");
      section.hidden = !offers.length;
      for (const offer of offers) {
        const item = node("li");
        const link = node("a", offer.name);
        link.href = offer.path;
        item.append(link, " · " + amount(offer.price) + " · " + date(offer.ends_on));
        section.querySelector("ul").append(item);
      }
      await paginated(account.querySelector("[data-load-more]"), account.querySelector("[data-history]"), async page => {
        const data = await api("/api/member/orders?page=" + page);
        return { results: data.orders, more: data.more };
      }, renderOrders, copy("ยังไม่มีคำสั่งซื้อ", "No orders yet."));
    }).catch(error => {
      if (error.status === 401) location.replace(signIn("/member/" + location.search));
      else account.querySelector("[data-account-message]").textContent = message(error);
    });
  }

  const crm = document.querySelector("[data-member-crm]");
  if (crm) {
    const target = crm.querySelector("[data-crm-results]");
    const more = crm.querySelector("[data-load-more]");
    const detail = new URLSearchParams(location.search).get("member");
    const base = "/api/crm/members?";
    const notice = crm.querySelector("[data-crm-message]");
    const contact = crm.querySelector("[data-crm-contact]");
    const showMember = (member, address, birthday) => {
      contact.replaceChildren(node("h2", member.first_name + " " + member.last_name),
        node("p", member.email + " · " + member.phone),
        node("p", copy("สมัครเมื่อ ", "Joined ") + date(member.enrolled_at)),
        node("p", copy("เดือนเกิด: ", "Birthday month: ") + (member.birth_month ?? "—")),
        node("p", copy("รับข่าวสาร: ", "Marketing consent: ") + (member.marketing_consent ? copy("ยินยอม", "Yes") : copy("ไม่ยินยอม", "No"))));
      contact.append(node("p", copy("ส่วนลดเดือนเกิด 50% · ปีนี้ใช้ไป ", "50% birthday discount · Used this year: ")
        + birthday.used + copy(" ชิ้น · ใช้ได้ตอนนี้ ", " items · Available now: ") + birthday.available + copy(" ชิ้น", " items")));
      if (address) contact.append(node("p", copy("ที่อยู่จัดส่งล่าสุด: ", "Latest shipping address: ")
        + [address.street, address.subdistrict, address.district, address.city, address.province, address.postcode, address.country].filter(Boolean).join(", ")));
      crm.querySelector("[data-crm-back]").hidden = false;
    };
    const render = (container, members) => {
      for (const member of members) {
        const row = node("p", null, "formSection");
        const link = node("a", member.first_name + " " + member.last_name);
        link.href = "?member=" + encodeURIComponent(member.id);
        row.append(link, node("span", " · " + member.email + " · " + member.order_count + copy(" คำสั่งซื้อ", " orders")));
        container.append(row);
      }
    };
    api(base + (detail ? "member=" + encodeURIComponent(detail) : "")).then(async initial => {
      if (detail) showMember(initial.member, initial.address, initial.birthday);
      else setUpOffers(crm);
      return paginated(more, target, async page => {
        const payload = page === 0 ? initial : await api(base + new URLSearchParams({ page, ...(detail && { member: detail }) }));
        return { results: detail ? payload.orders : payload.members, more: payload.more };
      }, detail ? renderOrders : render, detail ? copy("ยังไม่มีคำสั่งซื้อ", "No orders yet.") : copy("ยังไม่มีสมาชิก", "No members yet."));
    }).catch(error => {
      if (error.status === 401) location.replace(signIn("/crm/" + location.search));
      else notice.textContent = error.status === 403 ? copy("หน้านี้สำหรับเจ้าของเว็บไซต์", "Site owner access only.") : message(error);
    });
  }

  async function setUpOffers(crm) {
    const panel = crm.querySelector("[data-crm-offers]");
    const form = panel.querySelector("form");
    const fields = form.elements;
    const list = panel.querySelector("[data-offer-list]");
    const notice = panel.querySelector("[data-offer-message]");
    const setDisabled = value => form.querySelector("button").disabled = value;
    const endpoint = "/api/crm/offers";
    panel.hidden = false;

    async function load() {
      const { products, offers } = await api(endpoint);
      if (!fields.product.options.length) {
        for (const product of products) fields.product.add(new Option(product.name, product.path));
      }
      list.replaceChildren();
      for (const offer of offers) {
        const row = node("li", offer.name + " · " + amount(offer.price) + " · " + date(offer.starts_on) + " – " + date(offer.ends_on));
        const edit = node("button", copy("แก้ไข", "Edit"), "editBag");
        edit.type = "button";
        edit.onclick = () => {
          fields.product.value = offer.path;
          fields.price.value = offer.price / 100;
          fields.starts.value = offer.starts_on;
          fields.ends.value = offer.ends_on;
          fields.price.focus();
        };
        const remove = node("button", copy("ยกเลิกราคาพิเศษ", "End offer"), "editBag");
        remove.type = "button";
        remove.onclick = async () => {
          remove.disabled = true;
          await save({ path: offer.path, remove: true });
          remove.disabled = false;
        };
        row.append(" ", edit, " ", remove);
        list.append(row);
      }
    }

    async function save(input) {
      setDisabled(true);
      try {
        await api(endpoint, input);
        await load();
        notice.textContent = copy("บันทึกแล้ว", "Saved.");
      } catch (error) { notice.textContent = message(error); }
      finally { setDisabled(false); }
    }

    form.addEventListener("submit", event => {
      event.preventDefault();
      save({ path: fields.product.value, price: Math.round(Number(fields.price.value) * 100),
        starts: fields.starts.value, ends: fields.ends.value });
    });
    setDisabled(true);
    try { await load(); }
    catch (error) { notice.textContent = message(error); }
    finally { setDisabled(false); }
  }

  window.akMembers = { api, message, copy };
})();
