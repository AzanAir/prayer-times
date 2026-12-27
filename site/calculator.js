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
    ...["seasonal","seasonal-horizon","nearest-latitude","unresolved"].map(key=>[key,"world · "+key]),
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
  const experimental = ui("method").value === "diyanet-experimental";
  ui("worldPolicy").closest("label").hidden = !experimental;
  ui("countryLabel").textContent = ui("worldPolicy").value ? t("Country code","Ülke kodu") : t("Country code (optional)", "Ülke kodu (isteğe bağlı)");
  ui("country").disabled = !experimental;
  ui("country").closest("label").hidden = !experimental;
  for (const id of ["rule","polar","limit"]) ui(id).closest("label").hidden = experimental;
  ui("traceLabel").closest("details").hidden = experimental;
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
  if (!ui("ramadanField").hidden) options.ramadanNight = ui("ramadan").checked;
  try {
    if (experimental) {
      delete options.madhab;
      delete options.highLatitude;
      delete options.polar;
      if (ui("worldPolicy").value) {
        options.diyanetProfile = "world";
        options.polar = ui("worldPolicy").value;
      }
      const code = ui("country").value.trim().toUpperCase();
      if (code) options.countryCode = code;
    }
    const { events, details } = experimental
      ? { events: AzanAir.calculatePrayerEvents(options), details: {} }
      : AzanAir.explainPrayerEvents(options);
    const labels = t(
      ["Imsak", "Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"],
      ["İmsak", "Sabah", "Güneş", "Öğle", "İkindi", "Akşam", "Yatsı"],
    );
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
      options.method.toUpperCase() + " · " + t("Local times", "Yerel saatler");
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
    if (experimental) ui("warning").textContent = t(
      "¹ Offline estimates. Check Diyanet’s published calendar for official times.",
      "¹ Çevrimdışı tahminler. Resmî vakitler için Diyanet takvimine bakın."
    );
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
    if (experimental && options.countryCode) {
      const { method, ...estimate } = options;
      ui("source").textContent =
        'import { calculateDiyanetEstimate } from "@azanair/prayer-times";\n\nconst events = calculateDiyanetEstimate(' +
        JSON.stringify(estimate, null, 2) + ");\nconsole.log(events);";
    } else if (experimental) ui("source").textContent =
      'import { calculatePrayerEvents } from "@azanair/prayer-times";\n\nconst events = calculatePrayerEvents(' +
      JSON.stringify(options, null, 2) + ");\nconsole.log(events);";
    ui("answer").hidden = false;
  } catch (e) {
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
  [...AzanAir.methods.map((m) => [m, m.toUpperCase()]), ["diyanet-experimental","Diyanet · Experimental"]],
);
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
draw();
