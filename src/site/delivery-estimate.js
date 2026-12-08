(() => {
  const freeDeliveryMinimum = 1500;
  const numberFromPrice = price => Number(String(price).replace(/[^0-9]/g, "")) || 0;
  const subtotal = items => items.reduce(
    (sum, item) => sum + numberFromPrice(item.price) * (Number(item.quantity) || 0),
    0,
  );
  const bangkokDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bangkok", year: "numeric", month: "numeric", day: "numeric",
  });

  function addBusinessDays(date, days) {
    const result = new Date(date);
    while (days > 0) {
      result.setUTCDate(result.getUTCDate() + 1);
      if (result.getUTCDay() !== 0 && result.getUTCDay() !== 6) days--;
    }
    return result;
  }

  function arrivalRange(minDays, maxDays, language, orderTime = new Date()) {
    const parts = Object.fromEntries(bangkokDate.formatToParts(orderTime).map(({type, value}) => [type, value]));
    const today = new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)));
    const formatter = new Intl.DateTimeFormat(language === "en" ? "en-GB" : "th-TH", {
      timeZone: "UTC", day: "numeric", month: "short",
    });
    const first = addBusinessDays(today, minDays);
    const last = addBusinessDays(today, maxDays);
    return formatter.formatRange?.(first, last) ??
      `${formatter.format(first)} – ${formatter.format(last)}`;
  }

  function render(element, orderSubtotal) {
    element.hidden = orderSubtotal <= 0;
    if (element.hidden) return;

    const thai = document.documentElement.lang !== "en";
    const range = arrivalRange(2, 5, document.documentElement.lang);
    const free = orderSubtotal >= freeDeliveryMinimum;
    const prefix = thai
      ? (free ? "จัดส่งฟรี · คาดว่าจะได้รับ " : "คาดว่าจะได้รับ ")
      : (free ? "Free delivery · Estimated arrival " : "Estimated arrival ");
    if (element.textContent === prefix + range) return;
    const date = document.createElement("strong");
    date.textContent = range;
    element.replaceChildren(prefix, date);
  }

  window.akDelivery = { freeDeliveryMinimum, numberFromPrice, subtotal, render, arrivalRange };
})();
