let tr = language;
const t = (a, b) => (tr ? b : a);
const ui = (id) => document.getElementById(id);
let points = new Map();
function load(rows) {
  if (!Array.isArray(rows) || !rows.length || rows.length > 20000)
    throw Error();
  const options = new Map();
  const ids = new Set();
  const list = document.createDocumentFragment();
  for (const x of rows) {
    if (
      typeof x.id !== "string" || !/^[A-HJ-NP-Z2-9]{5}$/.test(x.id) || !/[A-Z]/.test(x.id) ||
      typeof x.city !== "string" ||
      !x.city.trim() ||
      typeof x.timezone !== "string" ||
      !x.timezone.trim() ||
      !Number.isFinite(x.latitude) ||
      Math.abs(x.latitude) > 90 ||
      !Number.isFinite(x.longitude) ||
      Math.abs(x.longitude) > 180
    )
      throw Error();
    const label = x.city + " · " + x.id;
    if (ids.has(x.id)) throw Error();
    ids.add(x.id);
    options.set(label, x);
    list.append(new Option(label, label));
  }
  points = options;
  ui("cities").replaceChildren(list);
}
function choose(label) {
  const row = points.get(label);
  if (!row) return;
  ui("city").value = label;
  ui("lat").value = row.latitude;
  ui("lon").value = row.longitude;
  ui("zone").value = row.timezone;
  const country = row.city.split(" · ").at(-1);
  ui("country").value = row.countryCode ?? (Object.hasOwn(catalogCountryCodes, country)
    ? catalogCountryCodes[country] : "");
}
function select(id, entries) {
  const prior = ui(id).value;
  ui(id).replaceChildren(
    ...entries.map(([key, label]) => new Option(label, key)),
  );
  if (entries.some(([key]) => key === prior)) ui(id).value = prior;
}
const moonProfiles = new Map([
  ["moonsighting-general-standard", {key:"general-standard", twilight:["General", "genel"]}],
  ["moonsighting-0", {key:"method-0", number:0, twilight:["General", "genel"], hanafi:true}],
  ["moonsighting-1", {key:"method-1", number:1, twilight:["white", "beyaz"], hanafi:true}],
  ["moonsighting-white-standard", {key:"white-standard", number:1, twilight:["white", "beyaz"]}],
  ["moonsighting-red-hanafi", {key:"red-hanafi", number:2, twilight:["red", "kırmızı"], hanafi:true}],
  ["moonsighting-red-hanafi-local-asr", {key:"red-hanafi-local-asr", number:2, twilight:["red", "kırmızı"], hanafi:true, trial:["local Asr ≥55° N", "yerel ikindi ≥55° K"]}],
  ["moonsighting-2", {key:"method-2", number:2, twilight:["red", "kırmızı"]}],
  ["moonsighting-2-previous-night", {key:"method-2-previous-night", number:2, twilight:["red", "kırmızı"], trial:["previous night ≥55° N", "önceki gece ≥55° K"]}],
  ["moonsighting-2-local-asr", {key:"method-2-local-asr", number:2, twilight:["red", "kırmızı"], trial:["local Asr ≥55° N", "yerel ikindi ≥55° K"]}],
]);
function moonLabel(profile) {
  const title = "Moonsighting" + (profile.number === undefined ? "" : " " + profile.number);
  const trial = profile.trial ? " · " + t(...profile.trial) : "";
  const asr = profile.hanafi ? t("Hanafi Asr","Hanefî ikindi") : t("standard Asr","standart ikindi");
  return title + trial + " · " + t(...profile.twilight) + t(" twilight, ", " şafak, ") + asr +
    t(", +5/+3 (preview)", ", +5/+3 (önizleme)");
}
function translate() {
  navigation(tr);
  for (const [value,name,delay] of [["algeria-3",t("Algeria","Cezayir"),3],["tunisia-2",t("Tunisia","Tunus"),2]]) {
    const item = Array.from(ui("method").options).find(o => o.value === value);
    if (item) item.textContent = name + t(" · Maghrib +"," · Akşam +") + delay + t(" min (preview)"," dk (önizleme)");
  }
  const sunset = Array.from(ui("method").options).find(o => o.value === "algeria-sunset");
  if (sunset) sunset.textContent = t("Algeria · sunset without margin","Cezayir · paysız gün batımı");
  const solar = Array.from(ui("method").options).find(o => o.value === "tunisia-solar");
  if (solar) solar.textContent = t("Tunisia · no margins","Tunus · paysız");
  for (const [site,[en,local]] of inmSites) {
    const opt = Array.from(ui("method").options).find(o=>o.value==="inm-"+site);
    if (opt) opt.textContent = t(en+" · INM point trial",local+" · INM noktası denemesi");
  }
  const qch = Array.from(ui("method").options).find(o => o.value === "qatar-qch");
  if (qch) qch.textContent = t("Doha · calendar trial","Doha · takvim denemesi");
  const amman = Array.from(ui("method").options).find(o => o.value === "amman-local");
  const ammanRise = Array.from(ui("method").options).find(o => o.value === "amman-rise");
  if (ammanRise) ammanRise.textContent = t("Amman · sunrise only · 2025–27","Amman · yalnız doğuş · 2025–27");
  if (amman) amman.textContent = t("Amman and Zarqa · trial","Amman ve Zerka · deneme");
  const munich = Array.from(ui("method").options).find(o => o.value === "munich-local");
  if (munich) munich.textContent = t("Munich · Al-Ummah trial","Münih · Al-Ummah denemesi");
  const london = Array.from(ui("method").options).find(o => o.value === "london-local");
  if (london) london.textContent = t("London M25 · trial","Londra M25 · deneme");
  const moscow = Array.from(ui("method").options).find(o => o.value === "moscow-local");
  if (moscow) moscow.textContent = t("Moscow · historical comparison","Moskova · tarihsel karşılaştırma");
  const calibratedOption = Array.from(ui("method").options).find(o => o.value === "morocco-calibrated");
  if (calibratedOption) calibratedOption.textContent = t("Morocco · Calibrated sunrise","Fas · Takvimle ayarlanmış doğuş");
  const ma = Array.from(ui("method").options).find(o => o.value === "morocco-elevation");
  if (ma) ma.textContent = t("Morocco · Sunrise by elevation","Fas · Rakıma göre doğuş");
  const my = Array.from(ui("method").options).find(o => o.value === "jakim-catalog");
  if (my) my.textContent = t("JAKIM · Catalog zones by year","JAKIM · Yıla göre katalog bölgeleri");
  const history = Array.from(ui("method").options).find(o => o.value === "jakim-history");
  if (history) history.textContent = t("JAKIM · select zone (2014–27)","JAKIM · bölge seç (2014–27)");
  const labuan = ui("historyZone").querySelector('option[value="WLY02"]');
  if (labuan) labuan.textContent = "WLY02 · " + historyYears.WLY02 + t(" except Aug 2018"," (Ağustos 2018 hariç)");
  const my27 = Array.from(ui("method").options).find(o => o.value === "jakim-2027");
  if (my27) my27.textContent = t("Malaysia · 2027 catalog areas","Malezya · 2027 katalog bölgeleri");
  const tunis = Array.from(ui("method").options).find(o => o.value === "tunisia-tunis");
  if (tunis) tunis.textContent = t("Tunisia · Tunis city (preview)", "Tunus · Tunus şehri (önizleme)");
  const doha = Array.from(ui("method").options).find(o => o.value === "qatar-doha");
  const evening = ui("method").querySelector('option[value="qatar-doha-evening"]');
  if (evening) evening.textContent = t("Doha · Maghrib and Isha only (preview)", "Doha · Yalnız akşam ve yatsı (önizleme)");
  if (doha) doha.textContent = t("Qatar · Doha (preview)", "Katar · Doha (önizleme)");
  const sgIftar = Array.from(ui("method").options).find(o => o.value === "singapore-iftar");
  if (sgIftar) sgIftar.textContent = t("Singapore · Ramadan fasting day only (preview)", "Singapur · yalnız Ramazan oruç günleri (önizleme)");
  const sgOption = Array.from(ui("method").options).find(o => o.value === "singapore-upward");
  if (sgOption) sgOption.textContent = t("Singapore · round up (preview)", "Singapur · yukarı yuvarla (önizleme)");
  for (const option of ui("method").options) {
    const zone = ishaChoices.get(option.value);
    if (zone) option.textContent = "JAKIM · " + zone + t(" Isha only", " yalnız yatsı");
    const profile = moonProfiles.get(option.value);
    if (profile) option.textContent = moonLabel(profile);
  }
  ui("method").options[ui("method").options.length-1].textContent =
    t("Diyanet · Experimental", "Diyanet · Deneysel");
  const text = {
    title: t("Prayer time calculator", "Namaz vakitlerini hesapla"),
    lead: t(
      "Choose a city, date and method. Calculations and files stay in your browser. Calculator version 0.7.0.",
      "Şehir, tarih ve yöntem seçin. Hesaplamalar ve dosyalarınız tarayıcınızda kalır. Hesaplayıcı sürümü 0.7.0.",
    ),
    advancedLabel: t("Advanced settings and coordinates", "Gelişmiş ayarlar ve koordinatlar"),
    zoneHint: t("For a custom location, enter coordinates and an IANA time zone such as Europe/Istanbul.", "Farklı bir konum için koordinatları ve IANA saat dilimini girin. İstanbul için Europe/Istanbul yazın."),
    codeLabel: t("TypeScript example", "TypeScript örneği"),
    cityLabel: t("Find a city", "Şehir ara"),
    dateLabel: t("Local date", "Yerel tarih"),
    countryLabel: t("Country code (optional)", "Ülke kodu (isteğe bağlı)"),
    zoneLabel: t("Time zone", "Saat dilimi"),
    latLabel: t("Latitude", "Enlem"),
    lonLabel: t("Longitude", "Boylam"),
    profileLabel: t("Experimental profile", "Deneysel profil"),
    historyZoneLabel: t("Malaysian zone","Malezya bölgesi"),
    methodLabel: t("Method", "Yöntem"),
    ruleLabel: t("Asr", "İkindi"),
    polarLabel: t("Polar policy", "Kutup kuralı"),
    limitLabel: t("Twilight limit", "Gece sınırı"),
    ramadanLabel: t("Ramadan evening · 120 min", "Ramazan gecesi · 120 dk"),
    importLabel: t("Open a local catalog", "Yerel katalog aç"),
    format:
      t(
        "JSON array with five-character AzanAir IDs, up to 20,000 rows. Required fields",
        "Beş karakterli AzanAir kimlikleriyle en fazla 20.000 konum içeren JSON dizisi. Gerekli alanlar",
      ) + " · id, city, latitude, longitude, timezone",
    run: t("Calculate", "Hesapla"),
    traceLabel: t("Calculation details", "Hesaplama ayrıntıları"),
    units: t(
      "The times above use your selected time zone. The table starts with UTC after twilight and polar adjustments. Add the offset in minutes and the rounding in seconds to get the final UTC time.",
      "Yukarıdaki vakitler seçtiğiniz saat dilimine göredir. Tablodaki temel UTC saati alacakaranlık ve kutup düzeltmelerini içerir. Son UTC saatini bulmak için dakika farkını ve yuvarlama süresini (saniye) ekleyin.",
    ),
    copy: t("Copy code", "Kodu kopyala"),
  };
  for (const [id, value] of Object.entries(text)) ui(id).textContent = value;
  document.title = text.title + " · AzanAir";
  select("worldPolicy", [
    ["", t("Default", "Varsayılan")],
    ...["seasonal","nearest-latitude","unresolved"].map(key=>[key,"world · "+key]),
    ["southern-last-dawn",t("world · southern summer trial","world · güney yazı denemesi")],
    ["moving-sun",t("world · moving Sun trial","world · hareketli Güneş deneyi")],
    ["moving-sun-first",t("world · moving Sun first, then pre-midnight","world · önce hareketli Güneş, sonra gece yarısı kontrolü")],
    ["autumn-retain-close",t("world · preserve close autumn estimates","world · yakın sonbahar tahminlerini koru")],
    ["autumn-dawn",t("world · polar autumn dawn trial","world · kutup sonbahar imsak deneyi")],
    ["pre-midnight",t("world · seasonal · pre-midnight trial","world · seasonal · gece yarısı öncesi denemesi")],
  ]);
  ui("catalogProfileLabel").textContent = t("Calculation basis", "Hesaplama temeli");
  select("catalogProfile", [
    ["local", t("Local catalog rule", "Yerel katalog kuralı")],
    ["standard", t("Coordinates only", "Yalnız koordinat")],
  ]);
  select("rule", [
    ["standard", t("Standard · 1×", "Standart · 1×")],
    ["hanafi", t("Hanafi · 2×", "Hanefî · 2×")],
  ]);
  select("polar", [
    ["nearest-latitude", t("Nearest latitude", "En yakın enlem")],
    ["nearest-day", t("Nearest day", "En yakın gün")],
    ["unresolved", t("No substitution", "Tahmin yapma")],
    ["civil-day", t("Civil day", "Aynı takvim günü")],
  ]);
  select("limit", [
    ["angle", t("Angle / 60", "Açı / 60")],
    ["seventh", "1/7"],
    ["half", "1/2"],
  ]);
}
const inmSites = new Map([
  ["gafsa",["Gafsa","Kafsa","34.421, 8.787"]],
  ["bizerte",["Bizerte","Bizerte","37.276, 9.873"]],
  ["kairouan",["Kairouan","Kayrevan","35.677, 10.097"]],
]);
function draw() {
  ui("answer").hidden = true;
  ui("error").textContent = "";
  ui("ramadanField").hidden = ui("method").value !== "umm-al-qura";
  ui("catalogProfile").closest("label").hidden = true;
  const moscow = ui("method").value === "moscow-local";
  const calibrated = ui("method").value === "morocco-calibrated";
  const elevation = calibrated || ui("method").value === "morocco-elevation";
  const malaysia27 = ui("method").value === "jakim-2027";
  const london = ui("method").value === "london-local";
  const munich = ui("method").value === "munich-local";
  const station = ui("method").value.replace(/^inm-/,"");
  const inm = inmSites.get(station);
  const ammanRise = ui("method").value === "amman-rise";
  const amman = ammanRise || ui("method").value === "amman-local";
  const qch = ui("method").value === "qatar-qch";
  const fixedCity = qch || amman || london || munich || !!inm;
  const history = ui("method").value === "jakim-history";
  const ishaZone = ishaChoices.get(ui("method").value);
  ui("historyZone").closest("label").hidden = !history;
  ui("city").closest("label").hidden = history || fixedCity;
  ui("advanced").hidden = history || fixedCity;
  ui("catalog").closest("details").hidden = history || fixedCity;
  for (const id of ["lat","lon","zone","city"]) ui(id).disabled = history || fixedCity;
  const malaysia = history || malaysia27 || ui("method").value === "jakim-catalog";
  const experimental = ui("method").value === "diyanet-experimental";
  ui("worldPolicy").closest("label").hidden = !experimental;
  ui("countryLabel").textContent = ui("worldPolicy").value || ishaZone ? t("Country code","Ülke kodu") : t("Country code (optional)", "Ülke kodu (isteğe bağlı)");
  ui("country").disabled = !experimental && !ishaZone;
  ui("country").closest("label").hidden = !experimental && !ishaZone;
  for (const id of ["rule","polar","limit"]) ui(id).closest("label").hidden = elevation || experimental || malaysia;
  ui("traceLabel").closest("details").hidden = elevation || experimental || malaysia;
  const moonProfile = moonProfiles.get(ui("method").value);
  const moon = ui("method").value === "moonsighting" || !!moonProfile;
  if (moscow || fixedCity) {
    for (const id of ["limit","polar"]) ui(id).closest("label").hidden = true;
    ui("traceLabel").closest("details").hidden = true;
  }
  if (moon) ui("limit").closest("label").hidden = true;
  ui("rule").closest("label").hidden = elevation || experimental || malaysia || !!moonProfile || ["qatar-doha","tunisia-tunis"].includes(ui("method").value);
  if (!ui("settings").checkValidity()) return;
  if (!history && !fixedCity && ui("city").value && !points.has(ui("city").value)) {
    ui("error").textContent = t(
      "Select a city from the list or clear the search and enter coordinates in advanced settings.",
      "Listeden bir şehir seçin veya aramayı temizleyip gelişmiş ayarlarda koordinatları girin.",
    );
    return;
  }
  ui("copy").textContent = t("Copy code", "Kodu kopyala");
  const options = {
    date: ui("date").value,
    latitude: ui("lat").valueAsNumber,
    longitude: ui("lon").valueAsNumber,
    timezone: ui("zone").value.trim(),
    method: ui("method").value,
    madhab: ui("rule").value,
    polar: ui("polar").value,
    ...(!moon && { highLatitude: ui("limit").value }),
  };
  if (options.method === "tunisia-tunis") {
    if (options.timezone !== "Africa/Tunis") {
      ui("error").textContent = t("The Tunis preview needs a location in Africa/Tunis.",
        "Tunus şehri önizlemesi için Africa/Tunis saat diliminde bir konum seçin.");
      return;
    }
    options.method = "tunisia";
    options.regionalProfile = "tunis";
    options.madhab = "standard";
  }
  if (options.method === "qatar-doha-evening") {
    if (options.timezone !== "Asia/Qatar") {
      ui("error").textContent = t("The Doha evening preview requires Asia/Qatar.", "Doha akşam önizlemesi için Asia/Qatar saat dilimini seçin.");
      return;
    }
    options.method = "qatar";
    options.regionalProfile = "doha-evening";
  }
  if (options.method === "qatar-doha") {
    options.method = "qatar";
    options.regionalProfile = "doha";
    options.madhab = "standard";
  }
  if (options.method === "algeria-3" || options.method === "algeria-sunset" || options.method === "tunisia-solar" || options.method === "tunisia-2") {
    options.regionalProfile = options.method;
    options.method = options.method.split("-")[0];
  }
  if (options.method === "singapore-upward" || options.method === "singapore-iftar") {
    options.method = "singapore";
    options.singaporeProfile = ui("method").value === "singapore-iftar" ? "upward-iftar" : "upward";
  }
  if (moonProfile) {
    options.method = "moonsighting";
    options.moonsightingProfile = moonProfile.key;
    options.madhab = moonProfile.hanafi ? "hanafi" : "standard";
  }
  if (ishaZone) {
    options.method = "jakim";
    options.countryCode = ui("country").value.trim().toUpperCase();
    options.jakimIshaZone = ishaZone;
  }
  if (options.method === "jakim-kelantan") {
    options.method = "jakim";
    options.jakimRegion = "kelantan";
  }
  if (!ui("ramadanField").hidden) options.ramadanNight = ui("ramadan").checked;
  try {
    if (experimental) {
      delete options.madhab;
      delete options.highLatitude;
      delete options.polar;
      if (ui("worldPolicy").value) {
        options.diyanetProfile = "world";
        options.polar = ui("worldPolicy").value;
        if (options.polar === "southern-last-dawn") {
          options.polar = "seasonal";
          options.diyanetSouthernTwilight = "last-dawn";
        }
        if (["moving-sun","pre-midnight","moving-sun-first","autumn-dawn","autumn-retain-close"].includes(options.polar)) {
          options.diyanetDawnTransition = options.polar;
          options.polar = "seasonal";
        }
      }
      const code = ui("country").value.trim().toUpperCase();
      if (code) options.countryCode = code;
    }
    const location = points.get(ui("city").value);
    const zone = ui("historyZone").value;
    const explicit2027 = history && options.date.startsWith("2027-");
    const zoneTrial = explicit2027 ? { zone, events: AzanAir.calculateJakim2027Trial({date:options.date, area:zone}) }
      : history ? { zone, events: AzanAir.calculateJakimHistoricalZone({date:options.date, zone}) }
      : malaysia27 ? AzanAir.calculateJakim2027CatalogTrial({date: options.date, location})
      : malaysia ? AzanAir.calculateJakimCatalogTrial({date: options.date, location}) : null;
    const moscowTrial = moscow ? {date:options.date,mode:"retain-close",madhab:options.madhab} : null;
    if (moscow && (location?.id !== "629V5" || location.countryCode !== "RU" ||
        options.timezone !== "Europe/Moscow" || options.latitude !== 55.741469 ||
        options.longitude !== 37.615561)) throw new RangeError("Moscow point required");
    const moroccoTrial = elevation ? {date:options.date,location,model:calibrated?"calibrated-sunrise":"elevation-sunrise"} : null;
    const fixedTrial = fixedCity ? {date:options.date,madhab:options.madhab,...(inm && {site:station}),...(ammanRise && {mode:"sunrise-only"})} : null;
    let { events, details } = inm
      ? {events:AzanAir.calculateTunisiaTimetableTrial(fixedTrial),details:{}}
      : qch
      ? {events:AzanAir.calculateDohaTimetableTrial(fixedTrial),details:{}}
      : amman
      ? {events:AzanAir.calculateAmmanTimetableTrial(fixedTrial),details:{}}
      : munich
      ? {events:AzanAir.calculateMunichTimetableTrial(fixedTrial),details:{}}
      : london
      ? {events:AzanAir.calculateLondonTimetableTrial(fixedTrial),details:{}}
      : moscow
      ? {events:AzanAir.calculateMoscowTimetableTrial(moscowTrial),details:{}}
      : elevation
      ? {events:AzanAir.calculateMoroccoCatalogTrial(moroccoTrial),details:{}}
      : zoneTrial ? { events: zoneTrial.events, details: {} } : experimental
      ? { events: AzanAir.calculatePrayerEvents(options), details: {} }
      : AzanAir.explainPrayerEvents(options);
    const labels = t(
      ["Imsak", "Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"],
      ["İmsak", "Sabah", "Güneş", "Öğle", "İkindi", "Akşam", "Yatsı"],
    );
    if (zoneTrial?.area==="PLS01" || zoneTrial?.zone==="PLS01")
      labels[0]=t("Reminder","Hatırlatma");
    // Delegate eligibility and date limits to the library. Never infer an ID
    // from a nearby coordinate or replace an explicit regional preview.
    let catalogCode, comparison;
    if (location && ["qatar","tunisia","jakim","morocco","moonsighting"].includes(ui("method").value)
        && location.latitude === options.latitude && location.longitude === options.longitude
        && location.timezone === options.timezone && /^[A-Z]{2}$/.test(location.countryCode ?? "")) {
      const {id, countryCode} = location;
      const {latitude, longitude, timezone, ...settings} = options;
      const point = {id, countryCode, latitude, longitude, timezone};
      const local = AzanAir.createCatalogCalculator([point])(id, settings);
      const differences = Object.keys(events).flatMap((key, i) =>
        events[key].utcMinute === local[key].utcMinute ? [] :
        [labels[i] + " " + events[key].time + " → " + local[key].time]);
      if (differences.length) {
        ui("catalogProfile").closest("label").hidden = false;
        comparison = id + t(" · Coordinates → local rule · ", " · Koordinat → yerel kural · ") + differences.join(", ");
        if (ui("catalogProfile").value === "local") {
          events = local;
          details = {};
          ui("traceLabel").closest("details").hidden = true;
          catalogCode = 'import { createCatalogCalculator } from "@azanair/prayer-times";\n\n' +
            "const calculate = createCatalogCalculator(" + JSON.stringify([point], null, 2) + ");\n" +
            "const events = calculate(" + JSON.stringify(id) + ", " + JSON.stringify(settings, null, 2) + ");\nconsole.log(events);";
        }
      }
    }
    const ordered = Object.values(events);
    if (experimental) {
      labels.splice(0, 2, t("Dawn", "İmsak"));
      ordered.shift();
    }
    if (ordered.some((e, i) => i && e.utcMinute <= ordered[i - 1].utcMinute))
      throw Error("order");
    ui("caption").textContent =
      (points.get(ui("city").value)?.city ||
        [options.latitude, options.longitude].join(", ")) +
      " · " +
      options.date;
    ui("caption").textContent += " · " + options.timezone;
    if (history) ui("caption").textContent = zone + " · " + options.date + " · UTC+08:00";
    const preview = options.regionalProfile || options.singaporeProfile ||
      ["jakim","kemenag","dubai","morocco","algeria"].includes(options.method);
    const methodLabel = moonProfile ? moonLabel(moonProfile) :
      ui("method").value.toUpperCase() + (preview ? t(" · Preview"," · Önizleme") : "");
    ui("status").textContent = methodLabel + " · " + t("Local times", "Yerel saatler");
    if (comparison) ui("status").textContent += " · " + comparison;
    ui("times").innerHTML = ordered
      .map(
        (e, i) =>
          `<div>${labels[i]}<b>${e.time}</b>${e.dayOffset ? (e.dayOffset > 0 ? "+" : "") + e.dayOffset + t(" day", " gün") : ""}${e.estimated ? "¹" : ""}</div>`,
      )
      .join("");
    ui("warning").textContent =
      (ordered.some((e) => e.estimated)
        ? t("¹ Estimated times. ", "¹ Tahmini vakitler. ")
        : "") +
      t(
        "Imsak is a reminder 10 minutes before Fajr. When an event crosses midnight, check the following day before scheduling alerts.",
        "İmsak alanı sabah vaktinden 10 dakika önceki hatırlatmadır. Gece yarısını aşan vakitler için alarm kurmadan önce ertesi günü de kontrol edin.",
      );
    if (options.method === "gulf") {
      ui("warning").textContent += t(
        " Gulf uses 19.5° for Fajr and 90 minutes after sunset for Isha. Local calendars in the six Gulf states differ. Check the local authority’s timetable.",
        " Körfez seçeneği sabah için 19,5° kullanır ve yatsıyı gün batımından 90 dakika sonra verir. Altı Körfez ülkesinin yerel takvimleri farklıdır. Yerel kurumun takvimini kontrol edin.",
      );
    }
    if (options.method === "moonsighting") {
      const localTwilight = details?.sunrise?.polarSubstitution &&
        details?.fajr?.solarDepressionDegrees === 18 && !events.fajr.estimated && !events.isha.estimated;
      const localDawn = details?.sunrise?.polarSubstitution && !events.fajr.estimated && details.fajr.solarDepressionDegrees === 18;
      const localDusk = details?.maghrib?.polarSubstitution && !events.isha.estimated && details.isha.solarDepressionDegrees === 18;
      ui("warning").textContent += localTwilight ? t(
        " Polar night. Fajr and Isha use local 18° crossings. Sunrise and Maghrib remain estimates.",
        " Kutup gecesi. Sabah ve yatsı yerel 18° geçişlerini kullanır. Doğuş ve akşam tahminidir."
      ) : localDawn ? t(
        " Polar transition. Fajr uses the local 18° crossing. Isha remains estimated.",
        " Kutup geçişi. Sabah yerel 18° geçişine dayanıyor. Yatsı tahmini kaldı."
      ) : localDusk ? t(
        " Polar transition. Isha uses the local 18° crossing. Fajr remains estimated.",
        " Kutup geçişi. Yatsı yerel 18° geçişine dayanıyor. Sabah tahmini kaldı."
      ) : t(
        " Moonsighting applies seasonal twilight limits. From 55° N it uses one seventh of the night subject to these limits.",
        " Moonsighting mevsimsel şafak sınırları uygular. 55° kuzeyden itibaren bu sınırlar içinde gecenin yedide birini kullanır.",
      );
      if (details?.asr?.polarSubstitution && !details.sunrise.polarSubstitution && !details.maghrib.polarSubstitution) ui("warning").textContent += t(
        " Asr uses a substitute latitude. Sunrise and sunset use the local coordinates.",
        " İkindi için takdir enlemi, doğuş ve batış için yerel koordinatlar kullanıldı.");
      if (details?.fajr?.localSunriseUtcMinute !== undefined) ui("warning").textContent += t(
        " Estimated Fajr reaches or passes local sunrise. Consult the local authority before relying on this time.",
        " Takdir edilen sabah vakti yerel güneş doğuşuna denk geliyor veya sonrasına kalıyor. Bu vakti kullanmadan önce yerel kuruma danışın.");
      if (details?.isha?.minimumTwilightMinutes || details?.fajr?.minimumTwilightMinutes) ui("warning").textContent += t(
        " A seventh of this night is under five minutes. AzanAir uses a five-minute minimum from the horizon. Check the estimate locally.",
        " Gecenin yedide biri beş dakikadan kısa. AzanAir doğuş veya batıştan en az beş dakika ayırır. Takdiri yerel kurumdan doğrulayın.");
      if (details?.isha?.followingNightMinutes) ui("warning").textContent += t(
        " Isha is five minutes after sunset and two after Maghrib. Check this short interval locally.",
        " Yatsı batıştan beş, akşamdan iki dakika sonra. Bu kısa aralığı yerel kurumdan doğrulayın.");
      if (details?.sunrise?.restoredLocalSunrise) ui("warning").textContent += t(
        " Sunrise uses the local horizon. Fajr is estimated from the preceding night. The evening still uses a substitute latitude. Check locally.",
        " Doğuş yerel ufka göre hesaplandı. Sabah için önceki geceden takdir yapıldı. Akşam için başka bir enlem kullanılıyor. Yerel kurumdan doğrulayın.");
      else if (details?.fajr?.precedingNightMinutes) ui("warning").textContent += t(
        " Fajr uses the preceding night (" + details.fajr.precedingNightMinutes + " min), with the seasonal limit.",
        " Sabah hesabında önceki gece (" + details.fajr.precedingNightMinutes + " dk) ve mevsimsel sınır kullanıldı.");
      if (moonProfile || catalogCode) ui("warning").textContent += t(
        " This profile adds 5 minutes to Dhuhr and 3 to Maghrib.",
        " Bu profil öğleye 5, akşama 3 dakika ekler.",
      );
      // Check the actual clocks on display, without substituting a different policy.
      const adjacent = direction => {
        const date = new Date(Date.parse(options.date) + direction * 86400000).toISOString().slice(0,10);
        return AzanAir.calculatePrayerEvents({...options,date});
      };
      for (const direction of [-1,1]) {
        try {
          const other = adjacent(direction);
          const evening = direction < 0 ? other : events;
          const morning = direction < 0 ? events : other;
          if (evening.isha.utcMinute >= morning.fajr.utcMinute) {
            ui("warning").textContent += " " + (direction < 0
              ? t("Previous Isha overlaps today’s Fajr.", "Önceki yatsı bugünkü sabahla çakışıyor.")
              : t("Isha overlaps tomorrow’s Fajr.", "Yatsı yarınki sabahla çakışıyor.")) +
              t(" Check the local calendar before using these times.", " Bu vakitleri kullanmadan önce yerel takvimi kontrol edin.");
          }
        } catch {
          ui("warning").textContent += t(" Could not check the adjacent night.", " Komşu gece kontrol edilemedi.");
        }
      }
    }
    if (inm) {
      ui("caption").textContent = t(inm[0],inm[1]) + " · " + inm[2] + " · " + options.date + " · Africa/Tunis";
      ui("status").textContent = t("INM reference point · trial","INM referans noktası · deneme");
      ui("warning").textContent += t(" The horizon correction is an estimate. INM has not confirmed the formula. Check the local timetable.",
        " Ufuk düzeltmesi tahminidir. INM formülü doğrulamadı. Yerel takvimi kontrol edin.");
    } else if (qch) {
      ui("caption").textContent = "Doha · NPZJS · " + options.date + " · Asia/Qatar";
      ui("status").textContent = t("Qatar Calendar House comparison","Katar Takvim Evi karşılaştırması");
      ui("warning").textContent += t(
        " At the fixed Doha point we keep catalog times and add one minute to Dhuhr from 26 June 2025. We inferred the margin from printed times. Scores use standard Asr.",
        " Sabit Doha noktasında katalog saatlerini kullanıp 26 Haziran 2025’ten itibaren öğleye bir dakika ekliyoruz. Payı basılı saatlerden çıkardık. Puanlar standart ikindiye ait.");
    } else if (ammanRise) {
      ui("caption").textContent = "Amman · D4TZU · " + options.date + " · Asia/Amman";
      ui("status").textContent = t("Amman · sunrise trial","Amman · doğuş denemesi");
      ui("warning").textContent += t(
        " Only the timetable sunrise changes. It is six minutes before calculated sunrise at Marka. This margin is inferred. The other times use Amman city coordinates.",
        " Yalnız takvimdeki doğuş değişir. Marka’daki hesaplanmış doğuştan altı dakika çıkarılır. Bu payı takvimlerden çıkardık. Diğer vakitler Amman şehir noktasını kullanır.");
    } else if (amman) {
      ui("caption").textContent = t("Amman and Zarqa","Amman ve Zerka") + " · " + options.date + " · Asia/Amman";
      ui("status").textContent = t("Two-point timetable · trial","İki noktalı takvim · deneme");
      ui("warning").textContent += t(
        " This trial uses Marka for dawn and sunrise and Sweileh for later events. Sunrise is six minutes earlier and Maghrib one minute later than the respective point results. The margins are inferred from recent calendars. Check the local timetable.",
        " Deneme imsak ve doğuş için Marka’yı, sonraki vakitler için Süveylah’ı kullanır. İlgili nokta hesabına göre doğuş altı dakika erken, akşam bir dakika geçtir. Bu payları yakın dönem takvimlerinden çıkardık. Yerel takvimi kontrol edin.");
      if (options.madhab === "hanafi") ui("warning").textContent += t(" Your Hanafi Asr is preserved. The study used standard Asr.", " Hanefî ikindi seçiminiz korundu. Araştırmada standart ikindi kullanıldı.");
    } else if (munich) {
      ui("caption").textContent = t("Munich","Münih") + " · 3MXLP · " + options.date + " · Europe/Berlin";
      ui("status").textContent = t("Al-Ummah timetable · trial","Al-Ummah takvimi · deneme");
      ui("warning").textContent += t(
        " Fixed Munich point. The mosque confirms MWL 18°/17°. We inferred the one-seventh night limit, +3 minutes at noon and +2 at sunset. The printed Asr matches Hanafi.",
        " Sabit Münih noktası kullanılır. Cami MWL 18°/17° açılarını belirtiyor. Gecenin yedide biri sınırını, öğlede +3 ve akşamda +2 dakikayı takvimden çıkardık. İkindi Hanefî hesabıyla uyumlu.");
      if (options.madhab !== "hanafi") ui("warning").textContent += t(
        " Your standard Asr choice is preserved.", " Standart ikindi seçiminiz korundu.");
    } else if (london) {
      ui("caption").textContent = t("London M25","Londra M25") + " · " + options.date + " · Europe/London";
      ui("status").textContent = t("Unified London timetable · trial","Londra ortak takvimi · deneme");
      ui("warning").textContent += t(
        " This comparison uses central London for the M25 area and ignores the selected city. Check your mosque’s timetable. The Asr margin changes in 2027.",
        " Bu karşılaştırma M25 içi için Londra merkezini kullanır. Seçili şehir hesaba katılmaz. Caminizin takvimini kontrol edin. İkindi payı 2027’de değişir.");
    } else if (moscow) {
      ui("status").textContent = t("Moscow · historical comparison","Moskova · tarihsel karşılaştırma");
      ui("warning").textContent += t(
        " The original Russia time is kept when the estimates differ by at most one minute. The study used standard Asr. Do not extrapolate to other dates.",
        " İki hesap en fazla bir dakika farklıysa Rusya yönteminin saati korunur. Araştırmada standart ikindi kullanıldı. Diğer tarihlere genellemeyin.");
    } else if (elevation) {
      ui("status").textContent = t("Morocco · Sunrise trial","Fas · Doğuş denemesi");
      ui("warning").textContent += calibrated ? t(" Only sunrise can change. We retain the elevation estimate within 60 seconds of the estimate fitted to 1–7 October 2026. Check the local calendar."," Yalnızca doğuş değişebilir. Rakım tahmini 1–7 Ekim 2026 takviminden çıkarılan tahmine 60 saniye veya daha yakınsa korunur. Yerel takvimi kontrol edin.") : t(" Only sunrise can change. The trial uses the earlier of the standard time and the elevation estimate. Check the local calendar."," Yalnızca doğuş değişebilir. Standart saat ve rakım tahmininden erken olanı kullanılır. Yerel takvimi kontrol edin.");
    } else if (malaysia27) {
      ui("status").textContent = t("Malaysia · 2027 area preview · ","Malezya · 2027 bölge önizlemesi · ") + zoneTrial.area;
      ui("warning").textContent = t("Standard Asr. Check the federal or district calendar. Imsak is a ten-minute reminder.","Standart ikindi. Federal takvimi veya ilçe takvimini kontrol edin. İmsak on dakikalık bir hatırlatmadır.");
      if (zoneTrial.area === "klang") ui("warning").textContent += t(" Klang uses SGR08 in 2027. SGR03 now returns Petaling. Klang dawn is two minutes later than printed on 20 October and 18 November."," Klang’ın 2027 kodu SGR08. SGR03 artık Petaling’i veriyor. Klang’da 20 Ekim ve 18 Kasım sabahı takvimden iki dakika geç çıkıyor.");
    } else if (zoneTrial) {
      ui("status").textContent = "JAKIM · " + zoneTrial.zone + t(" · Zone preview"," · Bölge önizlemesi");
      ui("warning").textContent = options.date.slice(0,4) + t(" zone estimate using standard Asr. Confirm official times with JAKIM e-Solat. Imsak is a ten-minute reminder."," bölge tahmini standart ikindi kullanır. Resmî vakitleri JAKIM e-Solat ile doğrulayın. İmsak on dakikalık bir hatırlatmadır.");
    }
    if (history && ["KTN01","KTN02"].includes(zone) && options.date.startsWith("2021-"))
      ui("warning").textContent += t(" The 2021 e-Solat archive contains times out of order. This estimate uses the station rule. Confirm the district and time locally."," 2021 e-Solat arşivinde sırası bozuk vakitler var. Bu tahmin istasyon kuralını kullanır. İlçeyi ve vakti yerel kaynaktan doğrulayın.");
    if (history && ["KTN01","KTN02"].includes(zone) && options.date < "2020-04-24")
      ui("warning").textContent += t(" Kelantan used 19° for Fajr and 17° for Isha before 24 April 2020."," Kelantan’da 24 Nisan 2020 öncesinde sabah 19°, yatsı 17° ile hesaplanıyordu.");
    if (ui("method").value === "jakim" && !catalogCode && !comparison) {
      const suggestion = AzanAir.suggestJakimIshaZone(options);
      if (suggestion) ui("warning").textContent += t(
        " This point appears to be in " + suggestion + ". Confirm with JAKIM before choosing the " + suggestion + " Isha option. The point calculation is unchanged.",
        " Bu nokta " + suggestion + " bölgesinde görünüyor. " + suggestion + " yatsı seçeneğini kullanmadan önce JAKIM’den doğrulayın. Nokta hesabı değişmedi.");
    }
    if (ishaZone) {
      const suggestion = AzanAir.suggestJakimIshaZone({...options, jakimIshaZone: undefined});
      if (suggestion && suggestion !== ishaZone) ui("warning").textContent += t(
        " You selected " + ishaZone + " for Isha. The district maps suggest " + suggestion + ". Your selection is still active.",
        " Yatsı için " + ishaZone + " seçtiniz. İlçe haritaları " + suggestion + " bölgesini gösteriyor. Seçiminiz korunuyor.");
      ui("warning").textContent += t(
      " Only Isha uses the 17° crossing at " + (ishaZone === "KTN01" ? "Bandar Rantau Panjang" : "Pos Dakoh") + ". Confirm your zone with JAKIM. Choose the full zone for all six times.",
      " Yalnız yatsı için " + (ishaZone === "KTN01" ? "Bandar Rantau Panjang" : "Pos Dakoh") + " noktasındaki 17° geçişi kullanılır. Bölgenizi JAKIM’den doğrulayın. Altı vakit için bölge hesabını seçin.");
    }
    if (experimental) ui("warning").textContent = t(
      "¹ Offline estimates. Check Diyanet’s published calendar for official times.",
      "¹ Çevrimdışı tahminler. Resmî vakitler için Diyanet takvimine bakın."
    );
    if (options.diyanetDawnTransition==="moving-sun") ui("warning").textContent += t(
      " Reference-night trial for 48°–60° N. Only four sites have calendar comparisons for changed times, all in 2027.",
      " 48°–60° kuzey için referans gecesi deneyi. Değişen vakitleri yalnız dört yerde 2027 takvimiyle karşılaştırabildik.");
    if (options.diyanetDawnTransition==="moving-sun-first") ui("warning").textContent += t(
      " Calendar trial. The pre-midnight rule runs only if the reference ratio stays unchanged. Keep the date offset. A physical dawn may be absent.",
      " Takvim deneyi. Gece yarısı kuralı yalnız referans oranı değişmezse çalışır. Tarih farkını koruyun. Astronomik imsak oluşmayabilir.");
    if (options.diyanetDawnTransition==="autumn-retain-close") ui("warning").textContent += t(
      " Autumn trial. Keeps moving-sun-first when the two estimates differ by at most one minute. Calendar evidence covers 2027 only.",
      " Sonbahar deneyi. İki tahmin arasında en fazla bir dakika varsa moving-sun-first korunur. Takvim karşılaştırması yalnızca 2027 için yapıldı.");
    if (options.diyanetDawnTransition==="autumn-dawn") ui("warning").textContent += t(
      " Includes moving-sun-first. Extends some northern autumn dawn estimates. Calendar evidence covers 2027 only.",
      " moving-sun-first kurallarını içerir. Kuzeyde bazı sonbahar imsak geçişlerini uzatır. Takvim kontrolü yalnızca 2027 için yapıldı.");
    if (options.diyanetSouthernTwilight) ui("warning").textContent += t(
      " Southern summer trial. Missing or uncertain twilight may be estimated. No official calendar comparison.",
      " Güney yazı denemesi. Oluşmayan veya belirsiz vakitler takdir edilebilir. Resmî takvimle karşılaştırılmadı.");
    if (/^201[4-9]-/.test(options.date) && ["WLY01","WLY02","SGR01"].includes(zoneTrial?.zone)) {
      const selangor2019 = zoneTrial.zone === "SGR01";
      const angle = options.date < (selangor2019 ? "2019-11-29" : "2019-11-30") ? 20 : 18;
      ui("warning").textContent += selangor2019 ? t(
        ` Fajr uses ${angle}° on this date. Selangor approved the change from 20° to 18° on 28 November 2019 and applied it from 29 November.`,
        ` Bu tarihte sabah açısı ${angle}°. Selangor 20°’den 18°’ye geçişi 28 Kasım 2019’da onayladı ve 29 Kasım’da uygulamaya başladı.`) : t(
        ` Fajr uses ${angle}° on this date. The federal calendars switch from 20° to 18° on 30 November 2019.`,
        ` Bu tarihte sabah açısı ${angle}°. Federal takvimlerde 30 Kasım 2019 itibarıyla 20°’den 18°’ye geçiliyor.`);
      if (zoneTrial.zone === "WLY01" && options.date < "2018-01-01")
        ui("warning").textContent += t(
          " Historical estimate. The 2014–15 model uses Gedangsa alone. Three entries in the 2015 archive differ by one hour.",
          " Tarihsel tahmin. 2014–15 modeli yalnız Gedangsa’yı kullanıyor. 2015 arşivinde üç vakit bir saat farklı.");
      if (zoneTrial.zone === "WLY02" && options.date === "2019-01-06")
        ui("warning").textContent += t(
          " Sunrise is 06:29, 28 minutes earlier than the e-Solat archive (06:57).",
          " Güneş doğuşu 06.29, e-Solat arşivindeki 06.57’den 28 dakika erken.");
      if (zoneTrial.zone === "WLY02" && options.date === "2019-06-27")
        ui("warning").textContent += t(
          " Maghrib is 18:36, two hours later than the e-Solat archive (16:36).",
          " Akşam vakti 18.36, e-Solat arşivindeki 16.36’dan iki saat geç.");
      if (selangor2019 && options.date === "2019-11-28")
        ui("warning").textContent += t(
          " Fajr is 05:43, eight minutes earlier than the e-Solat archive (05:51).",
          " Sabah vakti 05.43, e-Solat arşivindeki 05.51’den sekiz dakika erken.");
    }
    if (zoneTrial?.zone==="KDH02") {
      ui("warning").textContent += t(" Asr uses an estimated monthly difference from KDH01."," İkindi için KDH01’e göre tahmini aylık fark kullanılır.");
      if (["2025-08-27","2025-11-30","2025-12-05"].includes(options.date))
        ui("warning").textContent += t(" Isha differs from e-Solat by two minutes on this date."," Bu tarihte yatsı e-Solat ile iki dakika farklı.");
    }
    if (zoneTrial?.zone==="KDH05") {
      ui("warning").textContent += t(
        " Kulim uses the later Fajr estimate. Asr uses a monthly adjustment unless it falls near a rounding boundary.",
        " Kulim’de iki sabah tahmininden geç olanı kullanılır. İkindide aylık fark yuvarlama sınırına yakınsa günlük hesap korunur.");
      if (["2023-10-18","2023-10-19","2026-08-17"].includes(options.date))
        ui("warning").textContent += t(" Sunrise is two minutes later than e-Solat on this date."," Bu tarihte güneş e-Solat’a göre iki dakika geç hesaplanır.");
      if (["2023-03-20","2026-03-19","2026-03-20"].includes(options.date))
        ui("warning").textContent += t(" Maghrib and Isha are two minutes earlier than e-Solat on this date."," Bu tarihte akşam ve yatsı e-Solat’a göre iki dakika erken hesaplanır.");
      else if (["2023-03-12","2023-03-19","2025-08-25","2025-08-27","2025-09-24","2026-03-12"].includes(options.date))
        ui("warning").textContent += t(" Isha is two minutes earlier than e-Solat on this date."," Bu tarihte yatsı e-Solat’a göre iki dakika erken hesaplanır.");
    }
    if (zoneTrial?.area==="PLS01" || zoneTrial?.zone==="PLS01")
      ui("warning").textContent = t(
        "Perlis trial. The ten-minute reminder is separate from the local imsak column. Confirm the official times with JAKIM e-Solat.",
        "Perlis denemesi. On dakikalık hatırlatma yerel imsak sütunundan ayrıdır. Resmî vakitleri JAKIM e-Solat üzerinden kontrol edin.");
    const inspectTwilight = experimental && options.diyanetProfile==="world" && options.polar==="seasonal" && options.countryCode;
    if (inspectTwilight) {
      const morning = AzanAir.inspectDiyanetDawn(options);
      const evening = AzanAir.inspectDiyanetIsha(options);
      for (const {status, solar, angle} of [{...morning, angle:18}, evening]) {
        const clock = solar && new Date(Date.parse(options.date)+solar.dayOffset*86400000).toISOString().split("T")[0]+" "+solar.time;
        const label = angle===18 ? t("Solar check at −18° · ","−18° astronomi kontrolü · ") :
          t("Evening check at −"+angle+"° · ","Akşam −"+angle+"° kontrolü · ");
        ui("warning").textContent += " " + label + (status==="crossing" ? clock+"." : status==="uncertain" ?
          t("Too close to the threshold to report a time.","Sınıra çok yakın olduğu için saat verilemedi.") :
          t("No crossing.","Geçiş yok."));
      }
      ui("warning").textContent += t(" These checks leave the estimates unchanged."," Bu kontroller tahminleri değiştirmez.");
    }
    ui("head").innerHTML =
      "<tr>" +
      t(
        ["Event", "Rule", "Base UTC", "Offset (min)", "Round (s)"],
        ["Vakit", "Kural", "Temel UTC", "Fark (dk)", "Yuvarlama (sn)"],
      )
        .map((x) => "<th>" + x + "</th>")
        .join("") +
      "</tr>";
    ui("results").innerHTML = Object.values(details)
      .map((d, i) => {
        const rule = d.twilightLimited
          ? t("Twilight limit", "Gece sınırı")
          : d.shadowLengths
            ? d.shadowLengths + "×"
            : d.sunsetIntervalMinutes
              ? d.sunsetIntervalMinutes + t(" min", " dk")
              : d.solarDepressionDegrees
                ? d.solarDepressionDegrees.toLocaleString(t("en","tr"), { maximumFractionDigits: 3 }) + "°"
                : t("Solar noon", "Güneş öğlesi");
        return `<tr><td>${labels[i]}</td><td>${rule}${d.polarSubstitution ? t(" · polar", " · kutup") : ""}</td><td>${new Date(d.baseUtcMs).toISOString().slice(0, 23).replace("T", " ")}</td><td>${d.adjustmentMinutes}</td><td>${(d.roundingMs / 1000).toLocaleString(t("en", "tr"), {maximumFractionDigits: 9})}</td></tr>`;
      })
      .join("");
    ui("source").textContent =
      'import { explainPrayerEvents } from "@azanair/prayer-times";\n\nconst { events, details } = explainPrayerEvents(' +
      JSON.stringify(options, null, 2) +
      ");\nconsole.log(events, details);";
    if (fixedCity) {
      const fn = qch ? "calculateDohaTimetableTrial" : amman ? "calculateAmmanTimetableTrial" : inm ? "calculateTunisiaTimetableTrial" : munich ? "calculateMunichTimetableTrial" : "calculateLondonTimetableTrial";
      ui("source").textContent = 'import { ' + fn + ' } from "@azanair/prayer-times";\n\nconst events = ' + fn + '(' +
        JSON.stringify(fixedTrial,null,2) + ");\nconsole.log(events);";
    } else if (moscow) {
      ui("source").textContent =
        'import { calculateMoscowTimetableTrial } from "@azanair/prayer-times";\n\nconst events = calculateMoscowTimetableTrial(' +
        JSON.stringify(moscowTrial,null,2) + ");\nconsole.log(events);";
    } else if (catalogCode) ui("source").textContent = catalogCode;
    else if (elevation) {
      const {id,latitude,longitude,timezone,countryCode}=location;
      ui("source").textContent =
        'import { calculateMoroccoCatalogTrial } from "@azanair/prayer-times";\n\nconst events = calculateMoroccoCatalogTrial(' +
        JSON.stringify({...moroccoTrial,location:{id,latitude,longitude,timezone,countryCode}},null,2) + ");\nconsole.log(events);";
    } else if (history) {
      const fn = explicit2027 ? "calculateJakim2027Trial" : "calculateJakimHistoricalZone";
      const field = explicit2027 ? "area" : "zone";
      ui("source").textContent =
        'import { '+fn+' } from "@azanair/prayer-times";\n\nconst events = '+fn+'(' +
        JSON.stringify({date:options.date,[field]:zone},null,2) + ");\nconsole.log(events);";
    } else if (zoneTrial) {
      const {id,latitude,longitude,timezone,countryCode}=location;
      const fn = malaysia27 ? "calculateJakim2027CatalogTrial" : "calculateJakimCatalogTrial";
      const field = malaysia27 ? "area" : "zone";
      ui("source").textContent =
        'import { '+fn+' } from "@azanair/prayer-times";\n\nconst { '+field+', events } = '+fn+'(' +
        JSON.stringify({date:options.date,location:{id,latitude,longitude,timezone,countryCode}},null,2) + ");\nconsole.log("+field+", events);";
    } else if (experimental && options.countryCode) {
      const { method, ...estimate } = options;
      ui("source").textContent =
        'import { calculateDiyanetEstimate } from "@azanair/prayer-times";\n\nconst events = calculateDiyanetEstimate(' +
        JSON.stringify(estimate, null, 2) + ");\nconsole.log(events);";
    } else if (experimental) ui("source").textContent =
      'import { calculatePrayerEvents } from "@azanair/prayer-times";\n\nconst events = calculatePrayerEvents(' +
      JSON.stringify(options, null, 2) + ");\nconsole.log(events);";
    if (inspectTwilight) {
      const { method, ...estimate } = options;
      ui("source").textContent += '\n\nimport { inspectDiyanetDawn, inspectDiyanetIsha } from "@azanair/prayer-times";\nconst inspection = '+
        JSON.stringify(estimate,null,2)+';\nconsole.log(inspectDiyanetDawn(inspection), inspectDiyanetIsha(inspection));';
    }
    ui("answer").hidden = false;
  } catch (e) {
    if (ammanRise) {
      ui("error").textContent = t("Choose a date from 2025 through 2027 for Amman sunrise.", "Amman doğuşu için 2025–2027 arasında bir gün seçin.");
      return;
    }
    if (qch) {
      ui("error").textContent = t("Choose 1 January 2025 through 9 December 2026 for Doha.", "Doha için 1 Ocak 2025 ile 9 Aralık 2026 arasında bir gün seçin.");
      return;
    }
    if (inm) {
      ui("error").textContent = t("Choose a date in ","Şu yıllar arasında bir tarih seçin · ") + (station === "gafsa" ? "2025–27" : "2025–26");
      return;
    }
    if (munich) {
      ui("error").textContent = t("For Munich choose December 2026 through December 2028.", "Münih için Aralık 2026 ile Aralık 2028 arasında bir tarih seçin.");
      return;
    }
    if (london) {
      ui("error").textContent = t("Choose a date in 2023–2032 for London.", "Londra için 2023–2032 arasında bir tarih seçin.");
      return;
    }
    if (moscow) {
      ui("error").textContent = t(
        "Choose Moscow (629V5) and 1 January 2020–31 January 2027.",
        "Moskova (629V5) ve 1 Ocak 2020–31 Ocak 2027 içinde bir tarih seçin.");
      return;
    }
    if (ishaZone) {
      ui("error").textContent = t("Confirm the Kelantan zone, country MY, Asia/Kuala_Lumpur and a 2018–27 date (except 2021 for KTN02). Check the coordinates in advanced settings.",
        "Kelantan bölgesini, MY ülke kodunu, Asia/Kuala_Lumpur saat dilimini ve 2018–27 tarihini doğrulayın (KTN02 için 2021 hariç). Gelişmiş ayarlarda koordinatları kontrol edin.");
      return;
    }
    if (elevation) {
      ui("error").textContent = calibrated ? t("Select a reviewed Moroccan city and a date from 8 October 2026 through 9 January 2027.","İncelenen bir Fas şehri ve 8 Ekim 2026 ile 9 Ocak 2027 arasında bir tarih seçin.") : t("Choose a reviewed Moroccan catalog city such as Tétouan (SLED5) and a date from 1 October 2026 through 9 January 2027.","Tetuan (SLED5) gibi incelenmiş bir Fas katalog şehri ve 1 Ekim 2026 ile 9 Ocak 2027 arasında bir tarih seçin.");
      return;
    }
    if (malaysia && !malaysia27 && options.date.startsWith("2018-08-") &&
        (history ? ui("historyZone").value === "WLY02" : points.get(ui("city").value)?.id === "SLKGC")) {
      ui("error").textContent = t("Labuan is unavailable for August 2018. The federal calendar repeats Isha under Maghrib throughout that month.",
        "Labuan için Ağustos 2018 desteklenmiyor. Federal takvimde ay boyunca akşam sütununda yatsı vakti tekrarlanıyor.");
      return;
    }
    if (history && ui("historyZone").value==="KTN02" && options.date >= "2020-04-01" && options.date < "2020-04-24") {
      ui("error").textContent = t("KTN02 is unavailable for 1–23 April 2020. The archive and the state announcement disagree about Fajr.","KTN02 için 1–23 Nisan 2020 tarihleri desteklenmiyor. Sabah vaktinde arşiv ile eyalet duyurusu uyuşmuyor.");
      return;
    }
    if (history) {
      ui("error").textContent = t("Choose a zone and a date within its listed years. For Selangor in 2027 select the district through a supported catalog city.",
        "Bölgeyi ve yanında yazan yıllardan bir tarih seçin. 2027 Selangor ilçesi için desteklenen bir katalog şehri seçin.");
      return;
    }
    if (malaysia27) {
      ui("error").textContent = t("Select a supported 2027 Malaysian catalog entry and a date in 2027. See Research for the list.","Araştırma sayfasındaki desteklenen Malezya konumlarından birini ve 2027 yılına ait bir tarih seçin.");
      return;
    }
    if (malaysia) {
      ui("error").textContent = t("Select a verified catalog city for 2025–26. Earlier coverage starts in 2014 for Kuala Lumpur, 2018 for Labuan (except August 2018), 2022 for Kota Bharu and 2023 for Klang, Sungai Petani and Kulim. A GPS point alone cannot select a zone.","2025–26 için doğrulanmış bir katalog şehri seçin. Kuala Lumpur için 2014, Labuan için 2018 (Ağustos 2018 hariç), Kota Bharu için 2022, Klang, Sungai Petani ve Kulim için 2023 yılından itibaren seçim yapabilirsiniz. Tek başına GPS noktası bölge seçemez.");
      return;
    }
    if (experimental && !ui("worldPolicy").value && e.message === "turkey_experimental_unsupported_profile") {
      ui("error").textContent = t(
        "The default Diyanet profile does not cover this location. Choose a world policy to try an estimate.",
        "Varsayılan Diyanet profili bu konumu kapsamıyor. Tahmin için world seçeneklerinden birini seçin.");
      return;
    }
    if (e instanceof Error && e.message.includes("country")) {
      ui("error").textContent = t("Check the two-letter country code and time zone.", "İki harfli ülke kodunu ve saat dilimini kontrol edin.");
      return;
    }
    ui("error").textContent = t(
      "No ordered schedule for these inputs. Check the time zone, date and polar policy.",
      "Bu bilgilerle sıralı bir takvim üretilemedi. Saat dilimini, tarihi ve kutup kuralını kontrol edin.",
    );
  }
}
const ishaChoices = new Map([["jakim-ktn01","KTN01"],["jakim-ktn02","KTN02"]]);
load(cities);
choose([...points.keys()].find((k) => k.startsWith("Istanbul · ")));
ui("date").value = "2027-03-15";
select(
  "method",
  [...AzanAir.methods.flatMap(m => m === "moonsighting"
    ? [[m,"MOONSIGHTING"],...[...moonProfiles].map(([value, profile]) => [value, moonLabel(profile)])]
    : m === "jordan" ? [[m,"JORDAN"],["amman-local","Amman · Zarqa"],["amman-rise","Amman · sunrise"]]
    : m === "mwl" ? [[m,"MWL"],["london-local","London M25"],["munich-local","Munich"]]
    : m === "russia" ? [[m,"RUSSIA"],["moscow-local","Moscow"]]
    : m === "qatar" ? [[m,"QATAR"],["qatar-qch","Doha · QCH"],["qatar-doha","Qatar · Doha"],["qatar-doha-evening","Doha · Evening"]]
    : m === "algeria" ? [[m,"ALGERIA"],["algeria-3","Algeria · +3"],["algeria-sunset","Algeria · sunset"]]
    : m === "tunisia" ? [[m,"TUNISIA"],["tunisia-solar","Tunisia · solar"],["tunisia-2","Tunisia · +2"],["tunisia-tunis","Tunis"],...[...inmSites].map(([key,[name]])=>["inm-"+key,name])]
    : m === "singapore" ? [[m,"SINGAPORE"],["singapore-upward","Singapore · round up"],["singapore-iftar","Singapore · Ramadan fasting day only"]]
    : m === "morocco" ? [[m,"MOROCCO"],["morocco-elevation","Morocco · Sunrise by elevation"],["morocco-calibrated","Morocco · Calibrated sunrise"]]
    : m === "jakim" ? [[m,"JAKIM"],["jakim-kelantan","JAKIM · Kelantan"],...Array.from(ishaChoices),["jakim-history","JAKIM · 2014–27"],["jakim-catalog","JAKIM · Catalog"],["jakim-2027","Malaysia · 2027"]] : [[m,m.toUpperCase()]]), ["diyanet-experimental","Diyanet · Experimental"]],
);
const historyYears = {
  KDH02:"2023–26", KDH05:"2023–26", WLY01:"2014–27", WLY02:"2018–27", KTN01:"2018–27", KTN02:"2018–27" + t(" (except 1–23 Apr 2020)"," (1–23 Nisan 2020 hariç)"),
  SGR01:"2018–21, 2023–26", SGR02:"2023–26", SGR03:"2023–26"
};
const historyCodes = Object.keys(historyYears).concat(
  "JHR02 JHR03 JHR04 KDH01 MLK01 NGS03 PHG02 PLS01 PNG01 PRK02 PRK05 PRK06 SBH01 SBH04 SBH07 SWK02 SWK04 SWK06 SWK08 TRG01".split(" ")
).sort();
select("historyZone", [["","—"],...historyCodes.map(code=>[code,code+" · "+(historyYears[code]??"2025–27")])]);
const zoneParams = new URLSearchParams(location.search);
const zoneYear = zoneParams.has("jakim2026") ? "2026" : ["2025","2024","2023","2022","2021","2020","2019","2018","2017","2016","2015","2014"].find(y=>zoneParams.has("jakim"+y)) ?? "2027";
const zoneId = zoneParams.get("jakim"+zoneYear);
const cityExamples = new Map([["BJU89","moonsighting"],["A9PTY","moonsighting"],["5ACS4","moonsighting"],["5ZFPR","moonsighting"],["D8F7Q","moonsighting"],["NPZJS","qatar"], ["26TG9","tunisia"], ["6B3BY","tunisia"], ["JL2RS","tunisia"], ["PLL9H","jakim"], ["JPJKX","morocco"]]);
const exampleId = zoneParams.get("catalogId");
const marlPoint = zoneParams.get("marlPoint");
if (marlPoint === "catalog" || marlPoint === "geoHamm") {
  const [lat,lon] = marlPoint === "catalog" ? [51.68363,7.13107] : [51.72341,7.17098];
  ui("city").value = "";
  ui("lat").value = String(lat);
  ui("lon").value = String(lon);
  ui("zone").value = "Europe/Berlin";
  ui("country").value = "DE";
  ui("method").value = "diyanet-experimental";
  ui("worldPolicy").value = "seasonal";
  ui("date").value = zoneParams.get("date") ?? "2027-05-22";
} else if (zoneParams.has("dohaTrial")) {
  ui("method").value = "qatar-qch";
  ui("date").value = zoneParams.get("date") ?? "2025-06-26";
} else if (zoneParams.has("ammanTrial")) {
  ui("method").value = zoneParams.get("ammanTrial")==="sunrise-only" ? "amman-rise" : "amman-local";
  ui("date").value = zoneParams.get("date") ?? "2026-01-03";
} else if (inmSites.has(zoneParams.get("inmSite"))) {
  ui("method").value = "inm-" + zoneParams.get("inmSite");
  ui("date").value = zoneParams.get("date") ?? "2026-06-21";
} else if (zoneParams.has("munichTrial")) {
  ui("method").value = "munich-local";
  ui("date").value = zoneParams.get("date") ?? "2028-06-21";
} else if (zoneParams.get("moonArctic") === "SYTL9") {
  ui("city").value = "";
  ui("lat").value = "69.683661";
  ui("lon").value = "18.975338";
  ui("zone").value = "Europe/Oslo";
  ui("country").value = "NO";
  ui("method").value = zoneParams.get("twilight") === "white" ? "moonsighting-1" : "moonsighting-0";
  ui("date").value = zoneParams.get("date") ?? "2026-06-21";
} else if (zoneParams.has("moonCity") && ["general-standard","method-2"].includes(zoneParams.get("moonProfile"))) {
  const match=[...points].find(([,p])=>p.id===zoneParams.get("moonCity"));
  if (match) {
    choose(match[0]);
    ui("method").value=zoneParams.get("moonProfile")==="method-2"?"moonsighting-2":"moonsighting-general-standard";
    ui("date").value=zoneParams.get("date") ?? "2026-06-21";
  }
} else if (["general-standard","method-0","method-1","white-standard","method-2","red-hanafi"].includes(zoneParams.get("moonLondon"))) {
  const match=[...points].find(([,p])=>p.id==="5ZFPR");
  if (match) {
    choose(match[0]);
    ui("method").value="moonsighting-"+zoneParams.get("moonLondon").replace("method-","");
    ui("date").value=zoneParams.get("date") ?? "2026-06-21";
  }
} else if (zoneParams.has("londonTrial")) {
  ui("method").value = "london-local";
  ui("date").value = zoneParams.get("date") ?? "2026-12-01";
} else if (zoneParams.has("moscowTrial")) {
  const match = [...points].find(([,p])=>p.id==="629V5");
  if (match) choose(match[0]);
  ui("method").value = "moscow-local";
  ui("date").value = zoneParams.get("date") ?? "2021-05-01";
} else if (zoneParams.get("kelantanIsha") === "KTN02" || zoneParams.get("kelantanIsha") === "KTN01") {
  const jeli = zoneParams.get("kelantanIsha") === "KTN02";
  ui("city").value = "";
  ui("country").value = "MY";
  ui("zone").value = "Asia/Kuala_Lumpur";
  ui("lat").value = jeli ? 5.7025 : 6.1254;
  ui("lon").value = jeli ? 101.8432 : 102.2381;
  ui("method").value = zoneParams.has("suggest") ? "jakim" : jeli ? "jakim-ktn02" : "jakim-ktn01";
  ui("date").value = zoneParams.get("date") ?? "2027-03-15";
} else if (cityExamples.has(exampleId)) {
  const match = [...points].find(([,p]) => p.id === exampleId);
  if (match) {
    choose(match[0]);
    ui("method").value = cityExamples.get(exampleId);
    ui("date").value = zoneParams.get("date") ?? "2026-03-15";
  }
} else if (zoneParams.has("moroccoElevation")) {
  const match = [...points].find(([,p])=>p.id===zoneParams.get("moroccoElevation") && p.countryCode==="MA");
  if (match) choose(match[0]);
  else ui("city").value = "";
  ui("method").value = zoneParams.get("calibrated")==="1" ? "morocco-calibrated" : "morocco-elevation";
  ui("date").value = zoneParams.get("date") ?? "2026-12-01";
} else if (zoneParams.has("jakimZone")) {
  ui("method").value = "jakim-history";
  ui("historyZone").value = zoneParams.get("jakimZone");
  ui("date").value = zoneParams.get("date") ?? "2025-03-15";
} else if (zoneId !== null) {
  const match = [...points].find(([,p])=>p.id===zoneId && p.countryCode==="MY");
  if (match) choose(match[0]);
  else ui("city").value = "";
  ui("method").value = zoneYear==="2027" ? "jakim-2027" : "jakim-catalog";
  ui("date").value = zoneYear+"-03-15";
}
ui("advanced").addEventListener("invalid", () => { ui("advanced").open = true; }, true);
ui("settings").onsubmit = (e) => {
  e.preventDefault();
  draw();
};
ui("settings").oninput = (e) => {
  if (e.target.id === "catalog") return;
  ui("answer").hidden = true;
  ui("error").textContent = "";
  if (e.target.id === "city") {
    if (!points.has(e.target.value)) { ui("country").value = ""; return; }
    choose(e.target.value);
  }
  // An explicit country starts a manual point, just like editing the coordinates.
  // Later coordinate edits should clear only a country inherited from a city.
  if (e.target.id === "country") ui("city").value = "";
  if (["zone", "lat", "lon"].includes(e.target.id) && ui("city").value) {
    ui("city").value = "";
    ui("country").value = "";
  }
  if (
    e.target.tagName === "SELECT" ||
    ["city", "ramadan"].includes(e.target.id)
  )
    draw();
};
ui("catalog").onchange = async () => {
  const file = ui("catalog").files[0];
  if (!file) return;
  try {
    if (file.size > 5000000) throw Error();
    load(JSON.parse(await file.text()));
    choose(points.keys().next().value);
    ui("importNote").textContent =
      points.size + t(" locations loaded", " konum yüklendi");
    draw();
  } catch {
    ui("importNote").textContent = t("Invalid catalog", "Geçersiz katalog");
  }
};
ui("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(ui("source").textContent);
    ui("copy").textContent = t("Copied", "Kopyalandı");
  } catch {
    window.getSelection().selectAllChildren(ui("source"));
    ui("copy").textContent = t("Select Copy", "Kopyala seçin");
  }
};
ui("lang").onclick = () => {
  tr = !tr;
  translate();
  draw();
};
translate();
if ((ui("method").value === "munich-local" || ui("method").value.startsWith("inm-")) && zoneParams.get("madhab") === "hanafi") ui("rule").value = "hanafi";
if (zoneId===null && !zoneParams.has("jakimZone") && (zoneParams.has("moving") || zoneParams.get("autumn")==="ETBMX")) {
  const autumn=!zoneParams.has("moving");
  const match=[...points].find(([,p])=>p.id===(autumn?"ETBMX":zoneParams.get("moving")));
  if (match) {
    choose(match[0]);
    ui("date").value=autumn?"2027-10-04":"2027-06-21";
    ui("method").value="diyanet-experimental";
    ui("worldPolicy").value=autumn?"autumn-retain-close":"moving-sun";
  }
} else if (zoneId===null && !zoneParams.has("jakimZone") && ["5RY4W","UDYLU","V2MSS"].includes(zoneParams.get("south"))) {
  const match=[...points].find(([,p])=>p.id===zoneParams.get("south"));
  if (match) {
    choose(match[0]);
    ui("date").value="2027-12-22";
    ui("method").value="diyanet-experimental";
    ui("worldPolicy").value="southern-last-dawn";
  }
} else if (zoneId===null && !zoneParams.has("jakimZone") && zoneParams.get("dawn")==="7JHLD") {
  const match=[...points].find(([,p])=>p.id==="7JHLD");
  if (match) {
    choose(match[0]);
    ui("date").value="2027-07-14";
    ui("method").value="diyanet-experimental";
    ui("worldPolicy").value="pre-midnight";
  }
}
draw();
