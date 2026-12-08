import { paymentLabel } from "./checkout-payment.js";
import {orderDate, warrantyUntil} from "./member-benefits.js";

export function receiptWarranty(row) {
  const months = row.customer_type === "member" ? 4 : 3;
  const until = JSON.parse(row.details).warranty_until ?? warrantyUntil(orderDate(new Date(row.created_at)), months);
  return {months, until};
}

const ownerEmail = "sales2.akleather@gmail.com";
const amount = n => (n / 100).toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " บาท";

export function receiptInsert(db, order, memberId) {
  const sql = `INSERT INTO order_receipts(id, customer_type, request_key, email, created_at, details)
    SELECT ?, ?, ?, ?, ?, ? ` + (memberId ? "WHERE EXISTS (SELECT 1 FROM member_orders WHERE id = ? AND member_id = ?) " : "") +
    "ON CONFLICT(request_key) DO NOTHING";
  const args = [order.id, memberId ? "member" : "guest", order.key, order.email, order.created, JSON.stringify(order.details)];
  return db.prepare(sql).bind(...(memberId ? [...args, order.id, memberId] : args));
}

export function receiptText(row) {
  const d = JSON.parse(row.details);
  const a = d.address;
  const warranty = receiptWarranty(row);
  return [
    "ANNE KOKKE", "ใบรับคำสั่งซื้อ " + row.id,
    new Date(row.created_at).toLocaleString("th-TH", { timeZone: "Asia/Bangkok" }) + " (เวลาไทย)",
    [a.firstName, a.lastName].join(" "), row.email, a.phone,
    [a.street, a.subdistrict, a.district, a.city, a.province, a.postcode, a.country].filter(Boolean).join(" "),
    "", ...d.items.map(i => [i.name, i.color, i.size].filter(Boolean).join(" · ") + " × " + i.quantity + " @ " + amount(i.unitPrice) + " = " + amount(i.quantity * i.unitPrice)),
    "", "ยอดสินค้า " + amount(d.subtotal), "ส่วนลด " + amount(d.discount), "ค่าจัดส่ง " + amount(d.shipping),
    ...(d.codFee ? ["ค่าธรรมเนียมเก็บเงินปลายทาง (3%) " + amount(d.codFee)] : []),
    "ยอดรวม " + amount(d.subtotal + d.shipping - d.discount + (d.codFee || 0)), "วิธีชำระเงิน " + paymentLabel(d.payment),
    "รับประกัน " + warranty.months + " เดือน ถึงวันที่ " + warranty.until,
    "สถานะการชำระเงิน: ยังไม่ได้ยืนยัน", "สอบถามเกี่ยวกับคำสั่งซื้อ " + ownerEmail
  ].join("\n");
}

export async function sendPendingOrderReceipts(env) {
  if (!env.RESEND_API_KEY || !env.RECEIPT_FROM_EMAIL) return;
  const now = Math.floor(Date.now() / 1000);
  // Online preview records stay in CRM. Live online receipts need a verified charge.
  const { results } = await env.DB.prepare(`SELECT * FROM order_receipts
    WHERE sent_id IS NULL AND retry_after <= ?
      AND CASE WHEN json_valid(details) THEN json_extract(details, '$.payment') IN ('cod_3pct', 'cod') END
    ORDER BY created_at LIMIT 4`).bind(now).all();
  for (const row of results) {
    const claimed = await env.DB.prepare("UPDATE order_receipts SET retry_after = ? WHERE id = ? AND sent_id IS NULL AND retry_after <= ?").bind(now + 300, row.id, now).run();
    if (!claimed.meta.changes) continue;
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST", headers: {Authorization: "Bearer " + env.RESEND_API_KEY, "Content-Type":"application/json", "Idempotency-Key":"receipt/" + row.id},
        body: JSON.stringify({from: env.RECEIPT_FROM_EMAIL, to: [row.email],
          ...(row.email === ownerEmail ? {} : {bcc:[ownerEmail]}), reply_to:ownerEmail,
          subject:"ANNE KOKKE · ใบรับคำสั่งซื้อ " + row.id, text:receiptText(row)})
      });
      if (!response.ok) continue;
      const data = await response.json();
      if (data.id) await env.DB.prepare("UPDATE order_receipts SET sent_id = ? WHERE id = ?").bind(data.id,row.id).run();
    } catch { /* The persisted receipt stays eligible for retry after the lease. */ }
  }
}
