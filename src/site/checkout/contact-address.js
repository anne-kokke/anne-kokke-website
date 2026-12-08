(() => {
  const form = document.querySelector('[data-checkout-form]');
  const fields = form.elements;
  const {country, province, district, subdistrict, city, postcode, postalStreet, phoneCountry, localPhone, phone} = fields;
  const thaiProvinces = Array.from(province.options).slice(1).map(({value, text}) => [value, text]);
  const phoneLib = window.libphonenumber;
  const isEnglish = () => document.documentElement.lang === 'en';
  const copy = (th, en) => isEnglish() ? en : th;
  const codeLabels = new Intl.DisplayNames(['th'], {type:'region'});
  const phoneCountries = phoneLib.getCountries().sort((a, b) => codeLabels.of(a).localeCompare(codeLabels.of(b), 'th'));
  const postcodeMessage = form.querySelector('[data-postcode-message]');
  const list = name => document.getElementById('checkout-' + name);
  const fillList = (name, values) => list(name).replaceChildren(...values.map(value => new Option(value, value)));
  const normalize = value => value.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();

  let activeCountry, countryData, addressData, selectedPhoneManually = false, areaKey = '';
  let autoPostcode = '', candidateCount = 0;
  const loaded = new Map();
  function dataFor(name) {
    if (!loaded.has(name)) {
      loaded.set(name, fetch('/checkout/data/' + name + '.json')
        .then(response => {
          if (!response.ok) throw Error('Checkout address data unavailable');
          return response.json();
        }).catch(error => { loaded.delete(name); throw error; }));
    }
    return loaded.get(name);
  }

  function renderPhoneOptions() {
    const names = new Intl.DisplayNames([isEnglish() ? 'en' : 'th'], {type:'region'});
    const selected = phoneCountry.value || country.value;
    phoneCountry.replaceChildren(...phoneCountries.map(code =>
      new Option(names.of(code) + ' (+' + phoneLib.getCountryCallingCode(code) + ')', code)));
    phoneCountry.value = selected;
  }

  function updatePhone() {
    const region = phoneCountry.value;
    const value = localPhone.value.trim();
    const parsed = region && phoneLib.parsePhoneNumberFromString(value, {defaultCountry:region, extract:false});
    const valid = parsed?.isValid() && parsed.countryCallingCode === phoneLib.getCountryCallingCode(region);
    phone.value = valid ? parsed.number : '';
    localPhone.setCustomValidity(value && !valid
      ? copy('กรุณากรอกเบอร์โทรศัพท์ให้ตรงกับรหัสประเทศที่เลือก', 'Enter a valid phone number for the selected calling code.') : '');
  }

  function setVisible(input, visible, required = false) {
    input.closest('label').hidden = !visible;
    input.disabled = !visible;
    input.required = visible && required;
  }

  function renderRegions() {
    const current = province.value;
    const choices = activeCountry === 'TH' ? thaiProvinces : (countryData?.regions || []).map(region => [region, region]);
    province.replaceChildren(new Option(copy('เลือกจังหวัด / รัฐ', 'Select a province or state'), ''),
      ...choices.map(([value, label]) => new Option(label, value)));
    province.value = choices.some(([value]) => value === current) ? current : '';
    if (choices.length === 1) province.value = choices[0][0];
    setVisible(province, choices.length > 0, true);
  }

  function configureAddress() {
    const domestic = activeCountry === 'TH';
    const singapore = activeCountry === 'SG';
    const postal = countryData?.postal ?? !['HK', 'MO', 'AE'].includes(activeCountry);
    setVisible(district, domestic, true);
    setVisible(subdistrict, domestic, true);
    setVisible(city, !domestic && !singapore, true);
    setVisible(postalStreet, singapore);
    setVisible(postcode, postal, countryData?.required ?? postal);
    const pattern = domestic || activeCountry === 'MY' ? '\\d{5}' : singapore ? '\\d{6}' : '';
    if (pattern) postcode.pattern = pattern;
    else postcode.removeAttribute('pattern');
    postcode.maxLength = domestic || activeCountry === 'MY' ? 5 : singapore ? 6 : 16;
    postcode.inputMode = domestic || activeCountry === 'MY' || singapore ? 'numeric' : 'text';
  }

  function renderPostcodeMessage() {
    postcodeMessage.textContent = candidateCount > 1
      ? copy('มีหลายรหัส กรุณาเลือกหรือกรอกรหัสตามที่อยู่', 'Several postcodes match. Choose or enter the one for your address.')
      : '';
  }

  function updateLocalities() {
    const domestic = activeCountry === 'TH';
    const singapore = activeCountry === 'SG';
    const locality = domestic ? district : singapore ? postalStreet : city;
    const region = province.value;
    const rows = domestic ? addressData?.[region] || [] : addressData?.[singapore ? '' : region] || [];
    const typed = normalize(locality.value);
    const localMatches = rows.filter(row => normalize(row[0]).includes(typed) ||
      (domestic && normalize(row[1]).includes(typed)));
    const labels = records => records.slice(0, 150).map(row => domestic && isEnglish() ? row[1] : row[0]);
    fillList('localities', labels(localMatches));
    const exact = rows.filter(row => normalize(row[0]) === typed ||
      (domestic && normalize(row[1]) === typed));
    const subRows = domestic ? exact.flatMap(row => row[2]) : [];
    const sub = normalize(subdistrict.value);
    fillList('subdistricts', labels(subRows.filter(row => normalize(row[0]).includes(sub) || normalize(row[1]).includes(sub))));
    const matchedSub = subRows.filter(row => normalize(row[0]) === sub || normalize(row[1]) === sub);
    const codes = domestic
      ? (sub ? matchedSub : typed ? subRows : rows.flatMap(row => row[2])).map(row => row[2])
      : (typed ? exact : singapore ? [] : rows).flatMap(row => row[1]);
    const postalFormat = countryData?.pattern ? new RegExp('^(?:' + countryData.pattern + ')$', 'i') : null;
    const candidates = [...new Set(codes.filter(code => code && (!postalFormat || postalFormat.test(code))))].sort();
    candidateCount = postcode.disabled ? 0 : candidates.length;
    fillList('postcodes', postcode.disabled ? [] : candidates.slice(0, 150));
    renderPostcodeMessage();

    const nextKey = JSON.stringify([activeCountry, region, typed, domestic ? sub : '']);
    if (areaKey !== nextKey && postcode.value === autoPostcode) postcode.value = '';
    if (areaKey !== nextKey) autoPostcode = '';
    areaKey = nextKey;
    if (!postcode.disabled && !postcode.value && candidates.length === 1) {
      autoPostcode = candidates[0];
      postcode.value = autoPostcode;
    }
  }

  async function changeCountry(reset) {
    const next = country.value;
    activeCountry = next;
    countryData = addressData = undefined;
    if (reset) {
      for (const control of [province, district, subdistrict, city, postalStreet, postcode]) control.value = '';
      autoPostcode = '';
    }
    if (!selectedPhoneManually && phoneCountries.includes(next)) phoneCountry.value = next;
    updatePhone();
    configureAddress();
    if (reset) renderRegions();
    updateLocalities();
    try {
      const metadata = next === 'TH' ? null : (await dataFor('countries'))[next];
      if (activeCountry !== next) return;
      countryData = metadata;
      configureAddress();
      renderRegions();
      if (next === 'TH' || metadata?.lookup) {
        const data = await dataFor(next);
        if (activeCountry !== next) return;
        addressData = data;
      }
      updateLocalities();
      postcode.dispatchEvent(new Event('change', {bubbles:true}));
    } catch {
      // The address inputs still accept a manually entered locality and postcode.
    }
  }

  window.akRestoreCheckoutAddress = async address => {
    if (![...country.options].some(option => option.value === address.country)) return;
    country.value = address.country;
    await changeCountry(true);
    province.value = address.province;
    district.value = address.district;
    subdistrict.value = address.subdistrict;
    city.value = address.city;
    postcode.value = address.postcode;
    if (address.phone) {
      const parsed = phoneLib.parsePhoneNumberFromString(address.phone);
      if (parsed?.country && phoneCountries.includes(parsed.country)) {
        phoneCountry.value = parsed.country;
        localPhone.value = parsed.nationalNumber;
        updatePhone();
      }
    }
    updateLocalities();
    postcode.dispatchEvent(new Event('change', { bubbles: true }));
  };

  renderPhoneOptions();
  changeCountry(false);
  form.addEventListener('input', ({target}) => {
    if (target === localPhone) updatePhone();
    if ([district, subdistrict, city, postalStreet].includes(target)) updateLocalities();
  });
  form.addEventListener('change', ({target}) => {
    if (target === country) changeCountry(true);
    if (target === phoneCountry) {
      selectedPhoneManually = true;
      updatePhone();
    }
    if (target === province) {
      for (const control of [district, subdistrict, city, postalStreet, postcode]) control.value = '';
      updateLocalities();
    }
    if (target === district && subdistrict.value) {
      subdistrict.value = '';
      postcode.value = '';
      updateLocalities();
    }

  });
  new MutationObserver(() => {
    renderPhoneOptions();
    renderRegions();
    updateLocalities();
    updatePhone();
  }).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  window.addEventListener('pageshow', () => {
    if (country.value !== activeCountry) changeCountry(false);
    updatePhone();
  });
})();
