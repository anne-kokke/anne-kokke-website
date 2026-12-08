const bangkok = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Bangkok", year: "numeric", month: "2-digit", day: "2-digit",
});

export function orderDate(now) {
  const parts = Object.fromEntries(bangkok.formatToParts(now).map(({type, value}) => [type, value]));
  return { year: Number(parts.year), month: Number(parts.month), day: Number(parts.day) };
}

export function warrantyUntil({year, month, day}, months = 4) {
  const lastDay = new Date(Date.UTC(year, month + months, 0)).getUTCDate();
  return new Date(Date.UTC(year, month + months - 1, Math.min(day, lastDay))).toISOString().slice(0, 10);
}

export function birthdayRemaining(member, date, used) {
  return date.year > member.enrolled_year && date.month === member.birth_month
    ? Math.max(0, 2 - used) : 0;
}

export function orderDiscount(member, date, usage, items, subtotal, promo) {
  let remaining = birthdayRemaining(member, date, usage.used);
  let units = 0;
  let discount = 0;
  for (const item of [...items].sort((a, b) => b.unitPrice - a.unitPrice)) {
    if (!remaining) break;
    const count = Math.min(remaining, item.quantity);
    discount += Math.round(item.unitPrice / 2) * count;
    units += count;
    remaining -= count;
  }
  if (units) return { type: "birthday", units, discount };
  if (!usage.first_used) return { type: "first", units: 0, discount: Math.round(subtotal / 10) };
  return promo
    ? { type: "promo", units: 0, discount: Math.round(subtotal / 10) }
    : { type: "none", units: 0, discount: 0 };
}
