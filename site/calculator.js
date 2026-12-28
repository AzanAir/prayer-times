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
  const my = Array.from(ui("method").options).find(o => o.value === "jakim-catalog");
  if (my) my.textContent = t("JAKIM · 2026 catalog zones","JAKIM · 2026 katalog bölgeleri");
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
  for(const [id,en,tr] of [
    ["0","General twilight, Hanafi Asr","genel şafak, Hanefî ikindi"],
    ["1","white twilight, Hanafi Asr","beyaz şafak, Hanefî ikindi"]
  ]){
    const option=Array.from(ui("method").options).find(o=>o.value==="moonsighting-"+id);
    if(option)option.textContent="Moonsighting "+id+" · "+t(en+" (preview)",tr+" (önizleme)");
  }
  const moonOption = Array.from(ui("method").options).find(o => o.value === "moonsighting-2");
  if (moonOption) moonOption.textContent = t("Moonsighting 2 · red twilight, standard Asr (preview)", "Moonsighting 2 · kırmızı şafak, standart ikindi (önizleme)");
  ui("method").options[ui("method").options.length-1].textContent =
    t("Diyanet · Experimental", "Diyanet · Deneysel");
  const text = {
    title: t("Prayer time calculator", "Namaz vakitlerini hesapla"),
    lead: t(
      "Choose a city, date and method. Calculations and files stay in your browser.",
      "Şehir, tarih ve yöntem seçin. Hesaplamalar ve dosyalarınız tarayıcınızda kalır.",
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
  const malaysia27 = ui("method").value === "jakim-2027";
  const malaysia = malaysia27 || ui("method").value === "jakim-catalog";
  const experimental = ui("method").value === "diyanet-experimental";
  ui("worldPolicy").closest("label").hidden = !experimental;
  ui("countryLabel").textContent = ui("worldPolicy").value ? t("Country code","Ülke kodu") : t("Country code (optional)", "Ülke kodu (isteğe bağlı)");
  ui("country").disabled = !experimental;
  ui("country").closest("label").hidden = !experimental;
  for (const id of ["rule","polar","limit"]) ui(id).closest("label").hidden = experimental || malaysia;
  ui("traceLabel").closest("details").hidden = experimental || malaysia;
  const moonProfile = /^moonsighting-([012])$/.exec(ui("method").value);
  ui("rule").closest("label").hidden = experimental || malaysia || moonProfile || ["qatar-doha","tunisia-tunis"].includes(ui("method").value);
  if (!ui("settings").checkValidity()) return;
  if (ui("city").value && !points.has(ui("city").value)) {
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
    highLatitude: ui("limit").value,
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
    options.moonsightingProfile = "method-"+moonProfile[1];
    options.madhab = moonProfile[1]==="2" ? "standard" : "hanafi";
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
        if (options.polar === "pre-midnight") {
          options.polar = "seasonal";
          options.diyanetDawnTransition = "pre-midnight";
        }
      }
      const code = ui("country").value.trim().toUpperCase();
      if (code) options.countryCode = code;
    }
    const location = points.get(ui("city").value);
    const zoneTrial = malaysia27 ? AzanAir.calculateJakim2027CatalogTrial({date: options.date, location})
      : malaysia ? AzanAir.calculateJakimCatalogTrial({date: options.date, location}) : null;
    const { events, details } = zoneTrial ? { events: zoneTrial.events, details: {} } : experimental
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
    ui("status").textContent =
      ui("method").value.toUpperCase() + (moonProfile || options.regionalProfile || options.singaporeProfile || ["jakim","kemenag","dubai","morocco","algeria"].includes(options.method) ? t(" · Preview"," · Önizleme") : "") + " · " + t("Local times", "Yerel saatler");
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
    if (malaysia27) {
      ui("status").textContent = t("Malaysia · 2027 area preview · ","Malezya · 2027 bölge önizlemesi · ") + zoneTrial.area;
      ui("warning").textContent = t("Standard Asr. Check the federal or district calendar. Imsak is a ten-minute reminder.","Standart ikindi. Federal takvimi veya ilçe takvimini kontrol edin. İmsak on dakikalık bir hatırlatmadır.");
      if (zoneTrial.area === "klang") ui("warning").textContent += t(" Klang uses SGR08 in 2027. SGR03 now returns Petaling. Klang dawn is two minutes later than printed on 20 October and 18 November."," Klang’ın 2027 kodu SGR08. SGR03 artık Petaling’i veriyor. Klang’da 20 Ekim ve 18 Kasım sabahı takvimden iki dakika geç çıkıyor.");
    } else if (zoneTrial) {
      ui("status").textContent = "JAKIM · " + zoneTrial.zone + t(" · Zone preview"," · Bölge önizlemesi");
      ui("warning").textContent = t("2026 zone estimate using standard Asr. Confirm official times with JAKIM e-Solat. Imsak is a ten-minute reminder.","2026 bölge tahmini standart ikindi kullanır. Resmî vakitleri JAKIM e-Solat ile doğrulayın. İmsak on dakikalık bir hatırlatmadır.");
    }
    if (experimental) ui("warning").textContent = t(
      "¹ Offline estimates. Check Diyanet’s published calendar for official times.",
      "¹ Çevrimdışı tahminler. Resmî vakitler için Diyanet takvimine bakın."
    );
    if (options.diyanetSouthernTwilight) ui("warning").textContent += t(
      " Southern summer trial. Missing or uncertain twilight may be estimated. No official calendar comparison.",
      " Güney yazı denemesi. Oluşmayan veya belirsiz vakitler takdir edilebilir. Resmî takvimle karşılaştırılmadı.");
    if (zoneTrial?.area==="PLS01" || zoneTrial?.zone==="PLS01")
      ui("warning").textContent = t(
        "Perlis trial. The ten-minute reminder is separate from the local imsak column. Confirm the official times with JAKIM e-Solat.",
        "Perlis denemesi. On dakikalık hatırlatma yerel imsak sütunundan ayrıdır. Resmî vakitleri JAKIM e-Solat üzerinden kontrol edin.");
    const inspectDawn = experimental && options.diyanetProfile==="world" && options.polar==="seasonal" && options.countryCode;
    if (inspectDawn) {
      const {status,solar} = AzanAir.inspectDiyanetDawn(options);
      const clock = solar && new Date(Date.parse(options.date)+solar.dayOffset*86400000).toISOString().split("T")[0]+" "+solar.time;
      ui("warning").textContent += " " + t("Solar check at −18° · ","−18° astronomi kontrolü · ") +
        (status==="crossing" ? clock : status==="uncertain" ? t("Too close to the threshold to report a time.","Sınıra çok yakın olduğu için saat verilemedi.") :
        t("No rising crossing for this morning.","Bu sabah için yükselen geçiş yok.")) +
        t(" The check does not change the estimate above."," Bu kontrol yukarıdaki tahmini değiştirmez.");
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
    if (zoneTrial) {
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
    if (inspectDawn) {
      const { method, ...estimate } = options;
      ui("source").textContent += '\n\nimport { inspectDiyanetDawn } from "@azanair/prayer-times";\nconsole.log(inspectDiyanetDawn('+
        JSON.stringify(estimate,null,2)+'));';
    }
    ui("answer").hidden = false;
  } catch (e) {
    if (malaysia27) {
      ui("error").textContent = t("Select a supported 2027 Malaysian catalog entry and a date in 2027. See Research for the list.","Araştırma sayfasındaki desteklenen Malezya konumlarından birini ve 2027 yılına ait bir tarih seçin.");
      return;
    }
    if (malaysia) {
      ui("error").textContent = t("Select a verified catalog city such as Kuala Lumpur and a date in 2026. A GPS point alone cannot select a zone.","Kuala Lumpur gibi doğrulanmış bir katalog şehri ve 2026’dan bir tarih seçin. Tek başına GPS noktası bölge seçemez.");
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
    ? [[m,"MOONSIGHTING"],...[0,1,2].map(n=>["moonsighting-"+n,"Moonsighting "+n])]
    : m === "qatar" ? [[m,"QATAR"],["qatar-doha","Qatar · Doha"],["qatar-doha-evening","Doha · Evening"]]
    : m === "algeria" ? [[m,"ALGERIA"],["algeria-3","Algeria · +3"],["algeria-sunset","Algeria · sunset"]]
    : m === "tunisia" ? [[m,"TUNISIA"],["tunisia-solar","Tunisia · solar"],["tunisia-2","Tunisia · +2"],["tunisia-tunis","Tunis"]]
    : m === "singapore" ? [[m,"SINGAPORE"],["singapore-upward","Singapore · round up"],["singapore-iftar","Singapore · Ramadan fasting day only"]]
    : m === "jakim" ? [[m,"JAKIM"],["jakim-kelantan","JAKIM · Kelantan"],["jakim-catalog","JAKIM · 2026"],["jakim-2027","Malaysia · 2027"]] : [[m,m.toUpperCase()]]), ["diyanet-experimental","Diyanet · Experimental"]],
);
const zoneParams = new URLSearchParams(location.search);
const zoneYear = zoneParams.has("jakim2026") ? "2026" : "2027";
const zoneId = zoneParams.get("jakim"+zoneYear);
if (zoneId !== null) {
  const match = [...points].find(([,p])=>p.id===zoneId && p.countryCode==="MY");
  if (match) choose(match[0]);
  else ui("city").value = "";
  ui("method").value = zoneYear==="2026" ? "jakim-catalog" : "jakim-2027";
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
if (zoneId===null && ["5RY4W","UDYLU","V2MSS"].includes(zoneParams.get("south"))) {
  const match=[...points].find(([,p])=>p.id===zoneParams.get("south"));
  if (match) {
    choose(match[0]);
    ui("date").value="2027-12-22";
    ui("method").value="diyanet-experimental";
    ui("worldPolicy").value="southern-last-dawn";
  }
} else if (zoneId===null && zoneParams.get("dawn")==="7JHLD") {
  const match=[...points].find(([,p])=>p.id==="7JHLD");
  if (match) {
    choose(match[0]);
    ui("date").value="2027-07-14";
    ui("method").value="diyanet-experimental";
    ui("worldPolicy").value="pre-midnight";
  }
}
draw();
