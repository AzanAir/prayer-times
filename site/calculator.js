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
  const ma = Array.from(ui("method").options).find(o => o.value === "morocco-elevation");
  if (ma) ma.textContent = t("Morocco · Sunrise by elevation","Fas · Rakıma göre doğuş");
  const my = Array.from(ui("method").options).find(o => o.value === "jakim-catalog");
  if (my) my.textContent = t("JAKIM · Catalog zones by year","JAKIM · Yıla göre katalog bölgeleri");
  const history = Array.from(ui("method").options).find(o => o.value === "jakim-history");
  if (history) history.textContent = t("JAKIM · select zone (2014–26)","JAKIM · bölge seç (2014–26)");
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
    const profile = moonProfiles.get(option.value);
    if (profile) option.textContent = moonLabel(profile);
  }
  ui("method").options[ui("method").options.length-1].textContent =
    t("Diyanet · Experimental", "Diyanet · Deneysel");
  const text = {
    title: t("Prayer time calculator", "Namaz vakitlerini hesapla"),
    lead: t(
      "Choose a city, date and method. Calculations and files stay in your browser. This preview includes changes since npm 0.5.0.",
      "Şehir, tarih ve yöntem seçin. Hesaplamalar ve dosyalarınız tarayıcınızda kalır. Bu önizleme npm 0.5.0 sonrasındaki değişiklikleri de içerir.",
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
    ["autumn-dawn",t("world · polar autumn dawn trial","world · kutup sonbahar imsak deneyi")],
    ["pre-midnight",t("world · seasonal · pre-midnight trial","world · seasonal · gece yarısı öncesi denemesi")],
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
function draw() {
  ui("answer").hidden = true;
  ui("error").textContent = "";
  ui("ramadanField").hidden = ui("method").value !== "umm-al-qura";
  const elevation = ui("method").value === "morocco-elevation";
  const malaysia27 = ui("method").value === "jakim-2027";
  const history = ui("method").value === "jakim-history";
  ui("historyZone").closest("label").hidden = !history;
  ui("city").closest("label").hidden = history;
  ui("advanced").hidden = history;
  ui("catalog").closest("details").hidden = history;
  for (const id of ["lat","lon","zone","city"]) ui(id).disabled = history;
  const malaysia = history || malaysia27 || ui("method").value === "jakim-catalog";
  const experimental = ui("method").value === "diyanet-experimental";
  ui("worldPolicy").closest("label").hidden = !experimental;
  ui("countryLabel").textContent = ui("worldPolicy").value ? t("Country code","Ülke kodu") : t("Country code (optional)", "Ülke kodu (isteğe bağlı)");
  ui("country").disabled = !experimental;
  ui("country").closest("label").hidden = !experimental;
  for (const id of ["rule","polar","limit"]) ui(id).closest("label").hidden = elevation || experimental || malaysia;
  ui("traceLabel").closest("details").hidden = elevation || experimental || malaysia;
  const moonProfile = moonProfiles.get(ui("method").value);
  const moon = ui("method").value === "moonsighting" || !!moonProfile;
  if (moon) ui("limit").closest("label").hidden = true;
  ui("rule").closest("label").hidden = elevation || experimental || malaysia || !!moonProfile || ["qatar-doha","tunisia-tunis"].includes(ui("method").value);
  if (!ui("settings").checkValidity()) return;
  if (!history && ui("city").value && !points.has(ui("city").value)) {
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
        if (["moving-sun","pre-midnight","moving-sun-first","autumn-dawn"].includes(options.polar)) {
          options.diyanetDawnTransition = options.polar;
          options.polar = "seasonal";
        }
      }
      const code = ui("country").value.trim().toUpperCase();
      if (code) options.countryCode = code;
    }
    const location = points.get(ui("city").value);
    const zone = ui("historyZone").value;
    const zoneTrial = history ? { zone, events: AzanAir.calculateJakimHistoricalZone({date:options.date, zone}) }
      : malaysia27 ? AzanAir.calculateJakim2027CatalogTrial({date: options.date, location})
      : malaysia ? AzanAir.calculateJakimCatalogTrial({date: options.date, location}) : null;
    const moroccoTrial = elevation ? {date:options.date,location,model:"elevation-sunrise"} : null;
    const { events, details } = elevation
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
    if (options.method === "moonsighting") {
      ui("warning").textContent += t(
        " Moonsighting applies seasonal twilight limits. From 55° N it uses one seventh of the night subject to these limits.",
        " Moonsighting mevsimsel şafak sınırları uygular. 55° kuzeyden itibaren bu sınırlar içinde gecenin yedide birini kullanır.",
      );
      if (moonProfile) ui("warning").textContent += t(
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
    if (elevation) {
      ui("status").textContent = t("Morocco · Sunrise trial","Fas · Doğuş denemesi");
      ui("warning").textContent += t(" Only sunrise can change. The trial uses the earlier of the standard time and the elevation estimate. Check the local calendar."," Yalnızca doğuş değişebilir. Standart saat ve rakım tahmininden erken olanı kullanılır. Yerel takvimi kontrol edin.");
    } else if (malaysia27) {
      ui("status").textContent = t("Malaysia · 2027 area preview · ","Malezya · 2027 bölge önizlemesi · ") + zoneTrial.area;
      ui("warning").textContent = t("Standard Asr. Check the federal or district calendar. Imsak is a ten-minute reminder.","Standart ikindi. Federal takvimi veya ilçe takvimini kontrol edin. İmsak on dakikalık bir hatırlatmadır.");
      if (zoneTrial.area === "klang") ui("warning").textContent += t(" Klang uses SGR08 in 2027. SGR03 now returns Petaling. Klang dawn is two minutes later than printed on 20 October and 18 November."," Klang’ın 2027 kodu SGR08. SGR03 artık Petaling’i veriyor. Klang’da 20 Ekim ve 18 Kasım sabahı takvimden iki dakika geç çıkıyor.");
    } else if (zoneTrial) {
      ui("status").textContent = "JAKIM · " + zoneTrial.zone + t(" · Zone preview"," · Bölge önizlemesi");
      ui("warning").textContent = options.date.slice(0,4) + t(" zone estimate using standard Asr. Confirm official times with JAKIM e-Solat. Imsak is a ten-minute reminder."," bölge tahmini standart ikindi kullanır. Resmî vakitleri JAKIM e-Solat ile doğrulayın. İmsak on dakikalık bir hatırlatmadır.");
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
    if (elevation) {
      const {id,latitude,longitude,timezone,countryCode}=location;
      ui("source").textContent =
        'import { calculateMoroccoCatalogTrial } from "@azanair/prayer-times";\n\nconst events = calculateMoroccoCatalogTrial(' +
        JSON.stringify({...moroccoTrial,location:{id,latitude,longitude,timezone,countryCode}},null,2) + ");\nconsole.log(events);";
    } else if (history) {
      ui("source").textContent =
        'import { calculateJakimHistoricalZone } from "@azanair/prayer-times";\n\nconst events = calculateJakimHistoricalZone(' +
        JSON.stringify({date:options.date,zone},null,2) + ");\nconsole.log(events);";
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
    if (elevation) {
      ui("error").textContent = t("Choose a reviewed Moroccan catalog city such as Tétouan (SLED5) and a date from 1 October 2026 through 9 January 2027.","Tetuan (SLED5) gibi incelenmiş bir Fas katalog şehri ve 1 Ekim 2026 ile 9 Ocak 2027 arasında bir tarih seçin.");
      return;
    }
    if (malaysia && !malaysia27 && options.date.startsWith("2018-08-") &&
        (history ? ui("historyZone").value === "WLY02" : points.get(ui("city").value)?.id === "SLKGC")) {
      ui("error").textContent = t("Labuan is unavailable for August 2018. The federal calendar repeats Isha under Maghrib throughout that month.",
        "Labuan için Ağustos 2018 desteklenmiyor. Federal takvimde ay boyunca akşam sütununda yatsı vakti tekrarlanıyor.");
      return;
    }
    if (history) {
      ui("error").textContent = t("Choose a zone and a date within its listed years. For 2027 use the separate catalog areas.",
        "Bölgeyi ve yanında yazan yıllardan bir tarih seçin. 2027 için ayrı katalog bölgelerini kullanın.");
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
load(cities);
choose([...points.keys()].find((k) => k.startsWith("Istanbul · ")));
ui("date").value = "2027-03-15";
select(
  "method",
  [...AzanAir.methods.flatMap(m => m === "moonsighting"
    ? [[m,"MOONSIGHTING"],...[...moonProfiles].map(([value, profile]) => [value, moonLabel(profile)])]
    : m === "qatar" ? [[m,"QATAR"],["qatar-doha","Qatar · Doha"],["qatar-doha-evening","Doha · Evening"]]
    : m === "algeria" ? [[m,"ALGERIA"],["algeria-3","Algeria · +3"],["algeria-sunset","Algeria · sunset"]]
    : m === "tunisia" ? [[m,"TUNISIA"],["tunisia-solar","Tunisia · solar"],["tunisia-2","Tunisia · +2"],["tunisia-tunis","Tunis"]]
    : m === "singapore" ? [[m,"SINGAPORE"],["singapore-upward","Singapore · round up"],["singapore-iftar","Singapore · Ramadan fasting day only"]]
    : m === "morocco" ? [[m,"MOROCCO"],["morocco-elevation","Morocco · Sunrise by elevation"]]
    : m === "jakim" ? [[m,"JAKIM"],["jakim-kelantan","JAKIM · Kelantan"],["jakim-history","JAKIM · 2014–26"],["jakim-catalog","JAKIM · Catalog"],["jakim-2027","Malaysia · 2027"]] : [[m,m.toUpperCase()]]), ["diyanet-experimental","Diyanet · Experimental"]],
);
const historyYears = {
  KDH02:"2023–26", KDH05:"2023–26", WLY01:"2014–26", WLY02:"2018–26", KTN01:"2022–26", KTN02:"2022–26",
  SGR01:"2018–21, 2023–26", SGR02:"2023–26", SGR03:"2023–26"
};
const historyCodes = Object.keys(historyYears).concat(
  "JHR02 JHR03 JHR04 KDH01 MLK01 NGS03 PHG02 PLS01 PNG01 PRK02 PRK05 PRK06 SBH01 SBH04 SBH07 SWK02 SWK04 SWK06 SWK08 TRG01".split(" ")
).sort();
select("historyZone", [["","—"],...historyCodes.map(code=>[code,code+" · "+(historyYears[code]??"2025–26")])]);
const zoneParams = new URLSearchParams(location.search);
const zoneYear = zoneParams.has("jakim2026") ? "2026" : ["2025","2024","2023","2022","2021","2020","2019","2018","2017","2016","2015","2014"].find(y=>zoneParams.has("jakim"+y)) ?? "2027";
const zoneId = zoneParams.get("jakim"+zoneYear);
if (zoneParams.has("moroccoElevation")) {
  const match = [...points].find(([,p])=>p.id===zoneParams.get("moroccoElevation") && p.countryCode==="MA");
  if (match) choose(match[0]);
  else ui("city").value = "";
  ui("method").value = "morocco-elevation";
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
if (zoneId===null && !zoneParams.has("jakimZone") && zoneParams.has("moving")) {
  const match=[...points].find(([,p])=>p.id===zoneParams.get("moving"));
  if (match) {
    choose(match[0]);
    ui("date").value="2027-06-21";
    ui("method").value="diyanet-experimental";
    ui("worldPolicy").value="moving-sun";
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
