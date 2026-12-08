const onlinePaymentLabels = Object.freeze({
  omise_card: "บัตรเครดิต / เดบิต ผ่าน Omise",
  omise_mobile: "Mobile Banking ผ่าน Omise",
  omise_alipay: "Alipay ผ่าน Omise",
});

export const checkoutPaymentMethods = new Set([...Object.keys(onlinePaymentLabels), "cod_3pct"]);

const offlineAndLegacyPaymentLabels = Object.freeze({
  cod_3pct: "เก็บเงินปลายทาง",
  cod: "เก็บเงินปลายทาง",
  card: "บัตรเครดิต / เดบิต",
  promptpay: "QR PromptPay",
  bank: "โอนผ่านธนาคาร",
});

export function paymentLabel(method) {
  if (Object.hasOwn(onlinePaymentLabels, method)) return onlinePaymentLabels[method];
  if (Object.hasOwn(offlineAndLegacyPaymentLabels, method)) return offlineAndLegacyPaymentLabels[method];
  return "ไม่ระบุ";
}

export function codFee(method, subtotal, discount) {
  if (method !== "cod_3pct") return 0;
  return Math.round((subtotal - discount) * 3 / 100);
}
