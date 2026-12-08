import { checkoutPaymentMethods, codFee } from "./checkout-payment.js";
import { receiptInsert, receiptWarranty } from "./receipts.js";
import { birthdayRemaining, orderDate, orderDiscount, warrantyUntil } from "./member-benefits.js";

const crmOwner = "marketing.annekokke@gmail.com";
const catalogue = {
  "/shop/mary/": ["Mary", 299000],
  "/shop/jane/": ["Jane", 118400],
  "/shop/daisy/": ["Daisy", 248000],
  "/shop/kyle/": ["Kyle", 329000],
  "/shop/suede-q/": ["Suede Q", 78000],
};
const reply = (data, status = 200) => Response.json(data, {
  status, headers: { "Cache-Control": "private, no-store" },
});
const failure = (error, status) => reply({ error }, status);
const clean = (value, length) => typeof value === "string" ? value.trim().slice(0, length) : "";
const usageSql = `SELECT
  COALESCE(SUM(CASE WHEN calendar_year = ? THEN birthday_units ELSE 0 END), 0) AS used,
  COALESCE(MAX(CASE WHEN discount_type = 'first' THEN 1 ELSE 0 END), 0) AS first_used
  FROM member_orders WHERE member_id = ?`;
const orderColumns = `id, created_at, items, delivery_method, payment_method, subtotal_satang,
  shipping_satang, discount_satang, discount_type, birthday_units, warranty_until`;

function validBirthday(value, now) {
  if (value === "") return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00Z");
  return Number.isFinite(+parsed) && parsed.toISOString().slice(0, 10) === value && +parsed <= +now;
}

function cartItems(items, offers) {
  if (!Array.isArray(items) || !items.length || items.length > 80) return null;
  const result = [];
  for (const item of items) {
    const product = Object.hasOwn(catalogue, item?.path) && catalogue[item.path];
    if (!product || !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) return null;
    result.push({ path: item.path, name: product[0], unitPrice: offers.find(offer => offer.path === item.path)?.price ?? product[1],
      color: clean(item.color, 90), quantity: item.quantity });
  }
  return result;
}

async function readJson(request) {
  if (!(request.headers.get("Content-Type") || "").startsWith("application/json")) return null;
  const bytes = await request.arrayBuffer();
  if (bytes.byteLength > 32768) return null;
  const input = JSON.parse(new TextDecoder().decode(bytes));
  return input && typeof input === "object" ? input : null;
}

function shipping(input, subtotal) {
  const { address, method } = input;
  if (!address || !/^[A-Z]{2}$/.test(address.country)) return null;
  if (address.country === "TH") {
    if (!address.province) return null;
    if (method === "standard") return subtotal >= 150000 ? 0 : address.province === "bangkok" ? 5000 : 7000;
    if (method === "grab" && address.province === "bangkok") return 0;
    if (method === "bangkok-express" && ["bangkok", "nakhon-pathom", "nonthaburi", "pathum-thani", "samut-prakan", "samut-sakhon"].includes(address.province)) return 12000;
  } else if (method === "international-express" && ["SG", "MY", "HK"].includes(address.country)) {
    // The existing checkout supplies its courier quote. These orders are preview records.
    if (Number.isSafeInteger(input.shipping) && input.shipping >= 25000 && input.shipping <= 10000000) return input.shipping;
  }
  return null;
}

function cleanAddress(raw) {
  const spec = { firstName: 90, lastName: 90, phone: 35, street: 400, country: 2,
    province: 120, district: 120, subdistrict: 120, city: 120, postcode: 25 };
  return Object.fromEntries(Object.entries(spec).map(([key, max]) => [key, clean(raw?.[key], max)]));
}

function presentOrder(row) {
  return { ...row, items: JSON.parse(row.items),
    total_satang: row.subtotal_satang + row.shipping_satang - row.discount_satang + codFee(row.payment_method, row.subtotal_satang, row.discount_satang),
    status: "preview" };
}

async function offersFor(db, day) {
  const { results } = await db.prepare(`SELECT product_path AS path, price_satang AS price, starts_on, ends_on
    FROM member_offers WHERE (? IS NULL OR starts_on <= ? AND ends_on >= ?) ORDER BY starts_on, product_path`)
    .bind(day, day, day).all();
  return results.filter(offer => Object.hasOwn(catalogue, offer.path))
    .map(offer => ({ ...offer, name: catalogue[offer.path][0] }));
}

async function history(db, memberId, page) {
  const { results } = await db.prepare(`SELECT ${orderColumns} FROM member_orders
    WHERE member_id = ? ORDER BY created_at DESC, id DESC LIMIT 51 OFFSET ?`)
    .bind(memberId, page * 50).all();
  return { orders: results.slice(0, 50).map(presentOrder), more: results.length > 50 };
}

export async function memberRequest(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;
  const db = env.DB;
  const id = request.headers.get("oai-authenticated-user-id");
  const email = request.headers.get("oai-authenticated-user-email")?.toLowerCase();
  const guest = path === "/api/guest/orders";
  if (!guest && (!id || !email)) return failure("signIn", 401);
  if (!db) return failure("unavailable", 503);
  const page = Number(url.searchParams.get("page") || 0);
  if (!Number.isSafeInteger(page) || page < 0 || page > 1000000) return failure("invalid", 400);

  try {
    if (path === "/api/crm/offers") {
      if (email !== crmOwner) return failure("forbidden", 403);
      if (request.method === "GET") return reply({ offers: await offersFor(db, null),
        products: Object.entries(catalogue).map(([path, [name]]) => ({ path, name })) });
      if (request.method !== "POST") return failure("method", 405);
      if (request.headers.get("Origin") !== url.origin) return failure("origin", 403);
      const input = await readJson(request);
      const path = input?.path;
      if (!Object.hasOwn(catalogue, path)) return failure("unknownProduct", 422);
      if (input.remove === true) {
        await db.prepare("DELETE FROM member_offers WHERE product_path = ?").bind(path).run();
        return reply({ saved: true });
      }
      const limit = new Date("9999-12-31T00:00:00Z");
      if (!Number.isSafeInteger(input.price) || input.price <= 0 || input.price >= catalogue[path][1] ||
          !input.starts || !input.ends || !validBirthday(input.starts, limit) ||
          !validBirthday(input.ends, limit) || input.starts > input.ends) return failure("invalidOffer", 422);
      await db.prepare(`INSERT INTO member_offers (product_path, price_satang, starts_on, ends_on) VALUES (?, ?, ?, ?)
        ON CONFLICT(product_path) DO UPDATE SET price_satang = excluded.price_satang,
          starts_on = excluded.starts_on, ends_on = excluded.ends_on`)
        .bind(path, input.price, input.starts, input.ends).run();
      return reply({ saved: true });
    }

    if (path === "/api/crm/members") {
      if (email !== crmOwner) return failure("forbidden", 403);
      if (request.method !== "GET") return failure("method", 405);
      const memberId = url.searchParams.get("member");
      if (memberId) {
        const member = await db.prepare("SELECT * FROM members WHERE id = ?").bind(memberId).first();
        if (!member) return failure("missingMember", 404);
        const last = await db.prepare("SELECT shipping_address FROM member_orders WHERE member_id = ? ORDER BY created_at DESC, id DESC LIMIT 1")
          .bind(memberId).first();
        const date = orderDate(new Date());
        const usage = await db.prepare(usageSql).bind(date.year, memberId).first();
        const birthday = { used: usage.used, available: birthdayRemaining(member, date, usage.used) };
        return reply({ member, birthday, address: last && JSON.parse(last.shipping_address), ...await history(db, memberId, page) });
      }
      const { results } = await db.prepare(`SELECT m.*, (SELECT COUNT(*) FROM member_orders WHERE member_id = m.id) AS order_count
        FROM members m ORDER BY enrolled_at DESC, id DESC LIMIT 51 OFFSET ?`).bind(page * 50).all();
      return reply({ members: results.slice(0, 50), more: results.length > 50 });
    }

    if (path === "/api/crm/orders") {
      if (email !== crmOwner) return failure("forbidden", 403);
      if (request.method !== "GET") return failure("method", 405);
      const {results} = await db.prepare(`SELECT id, customer_type, created_at, email, details, sent_id IS NOT NULL AS sent
        FROM order_receipts ORDER BY created_at DESC, id DESC LIMIT 51 OFFSET ?`).bind(page * 50).all();
      return reply({orders: results.slice(0, 50).map(row => ({...row, warranty: receiptWarranty(row)})), more: results.length > 50});
    }

    const now = new Date();
    const date = orderDate(now);
    const day = [date.year, date.month, date.day].map(value => String(value).padStart(2, "0")).join("-");
    const member = guest ? null : await db.prepare("SELECT * FROM members WHERE id = ?").bind(id).first();
    if (request.method === "GET") {
      if (path === "/api/member") {
        if (!member) return reply({ member: null, email });
        const usage = await db.prepare(usageSql).bind(date.year, id).first();
        const last = await db.prepare("SELECT shipping_address FROM member_orders WHERE member_id = ? ORDER BY created_at DESC, id DESC LIMIT 1")
          .bind(id).first();
        return reply({ member, email, address: last && JSON.parse(last.shipping_address), offers: await offersFor(db, day), benefits: {
          birthdayFromYear: member.enrolled_year + 1,
          birthdayRemaining: birthdayRemaining(member, date, usage.used),
          firstOrder: !usage.first_used, warrantyMonths: 4,
        }});
      }
      if (path === "/api/member/orders" && member) return reply(await history(db, id, page));
      return failure("missingMember", 404);
    }

    if (request.method !== "POST") return failure("method", 405);
    if (request.headers.get("Origin") !== url.origin) return failure("origin", 403);
    const input = await readJson(request);
    if (!input) return failure("invalid", 400);

    if (path === "/api/member") {
      if (member) return reply({ enrolled: true });
      const first = clean(input.firstName, 90);
      const last = clean(input.lastName, 90);
      const phone = clean(input.phone, 35);
      const birthday = clean(input.birthday, 10);
      if (!first || !last || !/^\+?[\d() -]{7,35}$/.test(phone) || !validBirthday(birthday, now) || input.terms !== true) {
        return failure("invalidProfile", 422);
      }
      await db.prepare(`INSERT INTO members (id, email, first_name, last_name, phone, birth_month, enrolled_at, enrolled_year, marketing_consent)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING`)
        .bind(id, email, first, last, phone, birthday ? Number(birthday.slice(5, 7)) : null,
          now.toISOString(), date.year, input.marketing === true ? 1 : 0).run();
      return reply({ enrolled: true }, 201);
    }

    if (!guest && !member) return failure("missingMember", 404);
    const items = cartItems(input.items, guest ? [] : await offersFor(db, day));
    if (!items) return failure("unknownProduct", 422);
    const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const address = cleanAddress(input.address);
    const freight = shipping({ ...input, address }, subtotal);
    const usage = guest ? null : await db.prepare(usageSql).bind(date.year, id).first();
    const discount = guest ? {type: input.promo === true ? "promo" : "none", units: 0, discount: input.promo === true ? Math.round(subtotal / 10) : 0} : orderDiscount(member, date, usage, items, subtotal, input.promo === true);
    const fee = codFee(input.payment, subtotal, discount.discount);
    const quote = { codFee: fee, ...discount, items, subtotal, shipping: freight, total: freight === null ? null : subtotal + freight - discount.discount + fee };
    if (path === "/api/member/quote") return reply(quote);
    if (freight === null) return failure("missingShipping", 422);

    const requestId = clean(input.requestId, 36);
    if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(requestId) ||
      !address.firstName || !address.lastName || !address.street || !address.phone ||
      !checkoutPaymentMethods.has(input.payment)) return failure("invalidOrder", 422);
    const receiptEmail = clean(input.email ?? email, 254).toLowerCase();
    if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(receiptEmail)) return failure("invalidEmail", 422);
    const order = { id: "AK-" + crypto.randomUUID().toUpperCase(), created: now.toISOString(), email: receiptEmail,
      key: JSON.stringify([guest ? "guest" : "member", guest ? receiptEmail : id, requestId]),
      details: {warranty_until: warrantyUntil(date, guest ? 3 : 4), items, subtotal, codFee: fee, shipping: freight, discount: discount.discount, address, method: input.method, payment: input.payment} };
    if (guest) {
      const lookup = async () => {
        const row = await db.prepare("SELECT id, created_at, customer_type, details FROM order_receipts WHERE request_key = ?").bind(order.key).first();
        return row && {id: row.id, warranty_until: receiptWarranty(row).until};
      };
      const prior = await lookup();
      if (prior) return reply({order:prior});
      if (input.expectedTotal !== quote.total) return failure("quoteChanged", 409);
      await receiptInsert(db, order, null).run();
      return reply({order:await lookup()}, 201);
    }
    const existing = () => db.prepare(`SELECT ${orderColumns} FROM member_orders WHERE member_id = ? AND request_id = ?`)
      .bind(id, requestId).first();
    const previous = await existing();
    if (previous) return reply({ order: presentOrder(previous) });
    if (input.expectedTotal !== quote.total || input.expectedDiscountType !== quote.type) return failure("quoteChanged", 409);

    // Check the benefit counters in the same SQL statement as the insert.
    const writeMember = db.prepare(`INSERT INTO member_orders
      (id, member_id, request_id, created_at, calendar_year, items, shipping_address, delivery_method, payment_method,
       subtotal_satang, shipping_satang, discount_satang, discount_type, birthday_units, warranty_until)
      SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
      FROM (${usageSql}) AS usage WHERE usage.used = ? AND usage.first_used = ?
      ON CONFLICT(member_id, request_id) DO NOTHING`)
      .bind(order.id, id, requestId, order.created, date.year,
        JSON.stringify(items), JSON.stringify(address), input.method, input.payment, subtotal, freight,
        discount.discount, discount.type, discount.units, warrantyUntil(date), date.year, id, usage.used, usage.first_used);
    const [insert] = await db.batch([writeMember, receiptInsert(db, order, id)]);
    const recorded = await existing();
    if (!recorded) return failure("quoteChanged", 409);
    return reply({ order: presentOrder(recorded) }, insert.meta.changes ? 201 : 200);
  } catch (error) {
    if (error instanceof SyntaxError) return failure("invalid", 400);
    console.error("Membership storage error", error?.name);
    return failure("unavailable", 503);
  }
}
