const panel = document.querySelector("#receipt-orders");
const rows = panel.querySelector("[data-receipts]");
const more = panel.querySelector("button");
let page = 0, loading = false;
async function loadOrders() {
  if (loading) return;
  loading = true;
  more.disabled = true;
  try {
    const {orders, more: hasMore} = await window.akMembers.api("/api/crm/orders?page=" + page);
    if (!page) rows.replaceChildren();
    for (const order of orders) {
      const d = JSON.parse(order.details);
      const a = d.address;
      const section = document.createElement("details");
      const title = document.createElement("summary");
      let emailStatus = "พรีวิวออนไลน์ · รอตรวจยืนยันการชำระเงิน";
      if (order.sent) emailStatus = "ส่งให้ผู้ให้บริการอีเมลแล้ว";
      else if (["cod_3pct", "cod"].includes(d.payment)) emailStatus = "รอส่งอีเมล";
      title.textContent = [order.id, order.customer_type === "guest" ? "ลูกค้าทั่วไป" : "สมาชิก",
        order.email, emailStatus].join(" · ");
      section.append(title);
      for (const line of [new Date(order.created_at).toLocaleString("th-TH", {timeZone:"Asia/Bangkok"}),
        [a.firstName,a.lastName,a.phone,a.street,a.subdistrict,a.district,a.city,a.province,a.postcode,a.country].filter(Boolean).join(" "),
        "รับประกัน " + order.warranty.months + " เดือน ถึงวันที่ " + order.warranty.until,
        ...d.items.map(i => [i.name,i.color,i.size].filter(Boolean).join(" · ") + " × " + i.quantity),
        ...(d.codFee ? ["ค่าธรรมเนียมเก็บเงินปลายทาง (3%) ฿" + (d.codFee / 100).toLocaleString("th-TH")] : []),
        "ยอดรวม ฿" + ((d.subtotal + d.shipping - d.discount + (d.codFee || 0))/100).toLocaleString("th-TH")]) {
        const p = document.createElement("p");
        p.textContent = line;
        section.append(p);
      }
      rows.append(section);
    }
    if (!orders.length && !page) rows.textContent = "ยังไม่มีคำสั่งซื้อใหม่";
    page++;
    more.hidden = !hasMore;
  } catch {
    if (!page) rows.textContent = "ไม่สามารถโหลดคำสั่งซื้อได้ กรุณาเข้าสู่ระบบด้วยบัญชีเจ้าของร้าน";
    more.hidden = false;
  } finally {loading = false; more.disabled = false;}
}
panel.addEventListener("toggle", () => { if (panel.open && !page) loadOrders(); });
more.addEventListener("click", loadOrders);
