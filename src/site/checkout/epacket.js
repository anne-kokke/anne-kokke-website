(() => {
  const euRates = window.akEpacketEuRates;
  const surcharge = 200;
  const standardDimensions = { length: 60, width: 30, sum: 90 };
  const euDimensions = { length: 55, width: 55, sum: 100 };
  const territoriesWithUsService = new Set(["US", "AS", "GU", "MP", "PR", "VI"]);
  // Thailand Post's ePacket regional delivery standards, in working days from posting.
  const transit = [
    [7, 10, "AM AZ BD BN BT CN GE HK ID IL IN JO JP KG KH KR KZ LA LK MM MN MO MV MY NP OM PH PK SA SG TR TW UZ VN AE"],
    [10, 15, "AL BA BY CH GB IS MD NO RS RU"],
    [12, 13, "CI DJ DZ EG ET GH KE MA MG MU MZ NG RW SN TN TZ ZA ZM"],
    [8, 14, "AU FM MH NZ PW"],
    [12, 14, "AR BR CA CO MX PA"],
  ].map(([first, last, codes]) => ({ first, last, countries: new Set(codes.split(" ")) }));

  function quote(country, box) {
    const rates = euRates[country];
    const us = territoriesWithUsService.has(country);
    const ddp = Boolean(rates) || us;
    if (!box) return { status: "missingParcel", ddp };

    // Allow 2 cm for the outer packaging and 100 g for the box and filling.
    const [l, w, h] = [box.l + 2, box.w + 2, box.h + 2].sort((a, b) => b - a);
    const dimensions = [Math.max(14, l), Math.max(9, w), h];
    const grams = Math.round(box.kg * 1000) + 100;
    const limits = rates ? euDimensions : standardDimensions;
    const maxGrams = ddp || country === "GB" ? 5000 : 2000;
    const fits = dimensions[0] <= limits.length && dimensions[1] <= limits.width
      && dimensions.reduce((sum, side) => sum + side, 0) <= limits.sum
      && grams <= maxGrams;
    const parcel = { grams, dimensions, ddp };
    if (!fits) return { ...parcel, status: "oversized" };
    if (!rates) return { ...parcel, status: "missingRate" };
    const index = grams <= 2000 ? Math.ceil(grams / 100) - 1 : 19 + Math.ceil((grams - 2000) / 500);
    return { ...parcel, status: "postage", fee: rates[index] + surcharge, surcharge };
  }

  function arrival(country, language, orderTime) {
    const regional = transit.find(region => region.countries.has(country));
    const range = territoriesWithUsService.has(country) ? [10, 14]
      : euRates[country] ? [10, 15] : regional ? [regional.first, regional.last] : [7, 15];
    // Estimate one Bangkok working day to pack and post the order.
    return window.akDelivery.arrivalRange(range[0] + 1, range[1] + 1, language, orderTime);
  }

  window.akEpacket = { quote, arrival };
})();
