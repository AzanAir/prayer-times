const el = (id) => document.getElementById(id);
let tr = language;
const t = (en, turkish) => (tr ? turkish : en);
const cityName = (s) =>
  ({
    Istanbul: "İstanbul",
    Kutahya: "Kütahya",
    Diyarbakir: "Diyarbakır",
    London: t("London", "Londra"),
  })[s] || s;
function options(id, labels, fallback) {
  const box = el(id),
    prior = box.value;
  box.replaceChildren(
    ...Object.entries(labels).map(([v, label]) => new Option(label, v)),
  );
  box.value = Object.hasOwn(labels, prior) ? prior : fallback;
}
function sum(rows) {
  return rows.reduce(
    (acc, row) =>
      row.map((v, i) => (i === 7 ? Math.max(acc[i], v) : acc[i] + v)),
    Array(8).fill(0),
  );
}
function render() {
  navigation(tr);
  document.title =
    t("Diyanet calendar comparison", "Diyanet takvim karşılaştırması") +
    " · AzanAir";
  el("parent").href = "index.html?lang=" + t("en", "tr");
  const num = (v, d = 0) =>
    v.toLocaleString(t("en", "tr"), {
      minimumFractionDigits: d,
      maximumFractionDigits: d,
    });
  const pct = (n, total) =>
    t(num((100 * n) / total, 2) + "%", "%" + num((100 * n) / total, 2));
  const places = {
    TR: t("Türkiye · 7 cities", "Türkiye · 7 şehir"),
    EU: t("Europe · 6 cities", "Avrupa · 6 şehir"),
  };
  for (const r of study) places[r.city] = cityName(r.city);
  options("place", places, "TR");
  const area = el("place").value;
  const rows = study.filter((r) => r.region === area || r.city === area);
  const eu = rows[0].region === "EU";
  const periods = {
    year: t("Full year", "Tüm yıl"),
    secondHalf: t("Jul – Dec", "Temmuz – Aralık"),
    holdout: t("Feb – Dec", "Şubat – Aralık"),
    winter: t("Winter", "Kış"),
    spring: t("Spring", "İlkbahar"),
    summer: t("Summer", "Yaz"),
    autumn: t("Autumn", "Sonbahar"),
    ramadan: t("Ramadan", "Ramazan"),
  };
  if (eu) periods.dst = t("DST change days", "Saat değişimi");
  options("period", periods, "year");
  const period = el("period").value;
  const models = {
    raw: eu ? t("#244 · extrapolation", "#244 · bölge dışı") : "#244 · Türkiye",
    base: "adhan-js · Turkey",
  };
  if (rows[0].results[period].candidate)
    models.candidate = eu
      ? t("16° + night caps", "16° + gece sınırları")
      : t("January calibration", "Ocak kalibrasyonu");
  if (eu) models.adaptive = t("Adaptive twilight", "Değişken alacakaranlık");
  if (rows[0].results[period].point)
    models.point = t("January · fitted point", "Ocak · konum tahmini");
  if (rows[0].results[period].springFit)
    models.springFit = t("First half → second half", "İlk yarı → ikinci yarı");
  models.weekly = t("Weekly · retrospective", "Haftalık · geriye dönük");
  if (eu) {
    models.anglesOnly = t("Seasonal · no calendar", "Mevsimsel · takvimsiz");
    if (rows[0].results[period].forward)
      models.forward = t("Seasonal · first half fit", "Mevsimsel · ilk yarı");
    models.segmented = t(
      "Seasonal · weekly references",
      "Mevsimsel · haftalık örnekler",
    );
  }
  if (eu) {
    models.euShared = t("No calendar · D = 89", "Takvimsiz · D = 89");
    models.eu88 = t("Earlier model · D = 88", "Önceki model · D = 88");
    models.euHybrid = t("Other cities · mean D", "Diğer şehirler · ortalama D");
    models.euLatitude = t("Other cities · latitude", "Diğer şehirler · enlem");
  } else {
    models.meeus = t("Solar constants", "Güneş sabitleri");
    models.seconds = t("#244 · nearest second", "#244 · en yakın saniye");
    models.meeusSeconds = t(
      "Experimental · Meeus + seconds",
      "Deneysel · Meeus + saniye",
    );
  }
  options("model", models, eu ? "eu88" : "meeusSeconds");
  const model = el("model").value;
  const slots = t(
    ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"],
    ["İmsak", "Güneş", "Öğle", "İkindi", "Akşam", "Yatsı"],
  );
  const metrics = (k) =>
    slots.map((_, i) => sum(rows.map((r) => r.results[period][k][i])));
  const selected = metrics(model);
  const [total, valid, exact, near] = sum(selected);
  const labels = t(
    ["Exact", "1 min", "Over 1 min", "Missing"],
    ["Tam eşleşme", "1 dk", "1 dk üzeri", "Eksik"],
  );
  const colors = ["exact", "near", "far", "miss"];
  document.documentElement.lang = t("en", "tr");
  const copy = {
    lang: t("Türkçe", "English"),
    read: t("Methodology ↓", "Yöntem ↓"),
    issue: t(
      "Prayer times   /   Research   /   2027",
      "Namaz vakitleri   /   Araştırma   /   2027",
    ),
    title: t(
      "How close are the times in 13 cities?",
      "13 şehirde vakitler ne kadar örtüşüyor?",
    ),
    lead: t(
      "In this earlier study, we compared 28,470 prayer times with Diyanet’s 2027 calendar. Filter by city, season or model.",
      "Önceki çalışmamızda 28.470 vakti Diyanet’in 2027 takvimiyle karşılaştırdık. Şehir, dönem veya model seçerek her vakti inceleyin.",
    ),
    where: t("Location", "Konum"),
    when: t("Period", "Dönem"),
    what: t("Model", "Model"),
    breakdown: t("Exact matches by prayer", "Vakitlere göre tam eşleşme"),
    compare: t("Model comparison", "Hesaplama modelleri"),
    method: t("How to read this study", "Araştırma nasıl okunmalı?"),
    risk: t(
      "Across " +
        num(total / 6) +
        " city-days, Fajr was later than the calendar " +
        num(selected[0][5]) +
        " times and Maghrib was earlier " +
        num(selected[4][4]) +
        " times. Missing values are counted separately.",
      num(total / 6) +
        " şehir-gün içinde imsak " +
        num(selected[0][5]) +
        " kez takvimden geç, akşam " +
        num(selected[4][4]) +
        " kez erken hesaplandı. Eksikler ayrıca sayıldı.",
    ),
    explain: eu
      ? t(
          "The Türkiye formula is tested outside its supported region. The 16° model limits dawn and dusk by night length. Both are research experiments.",
          "Türkiye formülü desteklediği bölgenin dışında sınandı. 16° modeli imsak ve yatsı için gece uzunluğuna göre sınır koyuyor. İkisi de araştırma amaçlıdır.",
        )
      : t(
          "January calibration fits a single time shift. The point estimate adjusts both latitude and longitude without changing the catalog.",
          "Ocak kalibrasyonu tek bir zaman düzeltmesi arar. Konum tahmini ise kataloğu değiştirmeden enlem ve boylamı birlikte ayarlar.",
        ),
  };
  el("guide").textContent = t(
    "How prayer times work →",
    "Vakitler nasıl hesaplanıyor? →",
  );
  el("guide").href = "../guide.html?lang=" + t("en", "tr");
  copy.explain +=
    " " +
    t(
      "Select Feb–Dec for a point fitted on January alone, or Jul–Dec to evaluate first-half training. Weekly estimates use surrounding dates and cannot forecast a future calendar.",
      "Ocakta tahmin edilen konum için Şubat – Aralık, ilk yarıdan yapılan tahmin için Temmuz – Aralık dönemini seçin. Haftalık model sonraki günleri de kullanır ve gelecek takvimi öngöremez.",
    );
  if (eu && ["segmented", "anglesOnly", "forward"].includes(model)) {
    copy.explain = {
      segmented: t(
        "This reconstruction fits one weekly sample per city across 2027. Each scored date is excluded from its own fit. Later observations can contribute, so the result does not predict next year.",
        "Her şehir için 2027 boyunca haftanın tek bir gününden alınan örneklerle hesap yapıldı. Sınanan gün kendi hesabında kullanılmadı. Sonraki tarihlerden yararlanıldığı için bu sonuç gelecek yılı öngörmez.",
      ),
      anglesOnly: t(
        "This control uses the same three phases with fixed parameters and catalog coordinates. No local calendar entries enter the fit.",
        "Bu denemede üç dönemin kuralları sabit parametreler ve katalog koordinatlarıyla uygulandı. Şehre özgü takvim verisiyle ayar yapılmadı.",
      ),
      forward: t(
        "The first six months set the timing parameters. The autumn transition uses the spring night length. Only July–December is evaluated.",
        "İlk altı ayda belirlenen parametrelerle temmuz–aralık dönemi sınandı. Sonbahar geçişi için ilkbahardaki gece uzunluğu kullanıldı.",
      ),
    }[model];
  }
  if (["euShared", "eu88"].includes(model))
    copy.explain = t(
      "D divides the night into shares. Fajr precedes sunrise by 18/D of the night. Isha follows Maghrib by 16/D. One latitude formula sets the transition dates. The model uses no local calendar at runtime. We chose the constants after studying these cities.",
      "İmsak güneşten gece süresinin 18/D kadarı önce, yatsı akşamdan 16/D kadarı sonra hesaplanır. Geçiş günleri enleme göre belirlenir. Hesap sırasında şehir takvimi kullanılmaz. Sabitleri bu şehirleri inceledikten sonra seçtik.",
    );
  if (["euHybrid", "euLatitude"].includes(model))
    copy.explain = t(
      "For every target, we fit transition angles to the other five cities. The night denominator is their mean or a linear estimate based on latitude. The target calendar is used only for scoring in this fit.",
      "Her hedef şehrin geçiş açılarını diğer beş şehirden tahmin ettik. Gece katsayısı için beş şehrin ortalamasını veya enleme göre doğrusal tahmini kullandık. Hedef şehrin takvimini bu ayara katmadık.",
    );
  if (["meeus", "seconds", "meeusSeconds"].includes(model))
    copy.explain = t(
      "The solar variant uses the vendored Meeus equations at 00:00 UTC. Rounding first to seconds effectively changes the minute threshold from 30 to 29.5 seconds. All variants use the original catalog point.",
      "Güneş sabitleri deneyi, 00.00 UTC için Meeus denklemlerini kullanır. Önce saniyeye, sonra dakikaya yuvarlamak, dakikayı yukarı yuvarlama eşiğini 30 saniyeden 29,5 saniyeye indirir. Tüm denemelerde katalog koordinatları aynıdır.",
    );
  el("seasonTitle").textContent = eu
    ? t(
        "When the 18° angle disappears",
        "Güneş’in 18° derinliğe ulaşamadığı dönem",
      )
    : t(
        "Would exact coordinates be enough?",
        "Tam koordinatlar yeterli olur mu?",
      );
  el("seasonText").textContent = eu
    ? t(
        "We tested a three-part hypothesis. Use 18° and 16° angles in winter, transition linearly in spring and autumn, then use a share of the night in summer. The table checks the observed dawn-to-dusk interval ratio of 18 to 16, allowing for rounding. This is an inferred pattern, not an official rule.",
        "Üç dönemli bir varsayımı sınadık. Kışın 18° ve 16° açılarını, geçiş haftalarında doğrusal değişimi, yaz ortasında gecenin belirli bir payını kullandık. Tabloda imsak–güneş ve akşam–yatsı sürelerinin 18/16 oranıyla kaç gün uyumlu olduğunu yuvarlama payıyla gösteriyoruz. Bu, takvimden çıkardığımız bir varsayım. Resmî kuralı doğrulamıyor.",
      )
    : t(
        "With #244, moving east or west shifts every noon equally. A spread above 60 seconds in the required adjustment rules out a single longitude. In the other two cities, the allowed latitudes for morning and evening do not intersect.",
        "#244 hesabında doğuya veya batıya gitmek tüm öğle vakitlerini eşit kaydırır. Gerekli düzeltmelerin aralığı 60 saniyeyi aşarsa tek boylam bütün öğle vakitlerini karşılayamaz. Diğer iki şehirde sabah ve akşam vakitlerinin izin verdiği enlemler kesişmiyor.",
      );
  const headings = eu
    ? t(
        ["City", "Start", "End", "Ratio match", "16° possible"],
        ["Şehir", "Başlangıç", "Bitiş", "Oran uyumu", "16° mümkün"],
      )
    : t(
        ["City", "Noon spread (s)", "Conflict"],
        ["Şehir", "Öğle fark aralığı (sn)", "Uyuşmazlık"],
      );
  const dateLabel = (s) => (tr ? s.split("-").reverse().join(".") : s);
  el("seasonTable").innerHTML =
    "<thead><tr>" +
    headings.map((h) => "<th>" + h + "</th>").join("") +
    "</tr></thead><tbody>" +
    rows
      .map(({ city, diagnostics: d }) => {
        const values = eu
          ? [
              cityName(city),
              dateLabel(d.from),
              dateLabel(d.to),
              d.ratioCompatible + "/" + d.centerDays,
              d.ishaAngleAvailable + "/" + d.centerDays,
            ]
          : [
              cityName(city),
              num(d.noonSpan * 60, 3),
              d.conflict === "latitude"
                ? t("Latitude", "Enlem")
                : t("Longitude", "Boylam"),
            ];
        return (
          "<tr>" + values.map((x) => "<td>" + x + "</td>").join("") + "</tr>"
        );
      })
      .join("") +
    "</tbody>";
  Object.entries(copy).forEach(([id, v]) => (el(id).textContent = v));
  el("transitions").hidden = !eu;
  if (eu) {
    el("transitionTitle").textContent = t(
      "Transition dates without a city calendar",
      "Şehir takvimi olmadan geçiş tarihleri",
    );
    el("transitionText").textContent = t(
      "The latitude-only rule gives the outer edges of the spring and autumn transitions. The last column shows which D values would put June 21 Fajr within one minute of the printed time, given the modeled horizon. These ranges are diagnostic only.",
      "Enleme bağlı kuralın ilkbahar ve sonbahar geçişleri için verdiği dış sınırlar aşağıda. Son sütun, hesaplanan güneş ve akşam vakitleriyle 21 Haziran imsağını takvime bir dakika içinde yaklaştıran D aralığıdır. Bu aralıklar modele girdi olarak verilmez.",
    );
    const columns = t(
      [
        "City",
        "Fajr · start",
        "Fajr · end",
        "Isha · start",
        "Isha · end",
        "June 21 · D",
      ],
      [
        "Şehir",
        "İmsak · başlangıç",
        "İmsak · bitiş",
        "Yatsı · başlangıç",
        "Yatsı · bitiş",
        "21 Haziran · D",
      ],
    );
    el("transitionTable").innerHTML =
      "<thead><tr>" +
      columns.map((x) => "<th>" + x + "</th>").join("") +
      "</tr></thead><tbody>" +
      rows
        .map(
          ({ city, diagnostics: d }) =>
            "<tr>" +
            [
              cityName(city),
              ...d.sharedTransitions.map(dateLabel),
              d.juneRange.map((v) => num(v, 2)).join(" – "),
            ]
              .map((x) => "<td>" + x + "</td>")
              .join("") +
            "</tr>",
        )
        .join("") +
      "</tbody>";
  }
  el("summary").innerHTML = [
    [num(total), t("Calendar entries", "Takvim vakti")],
    [pct(exact, total), labels[0]],
    [pct(near, total), t("Within ±1 min", "±1 dk içinde")],
    [num(total - valid), labels[3]],
  ]
    .map(([n, l]) => `<div class="stat"><b>${n}</b>${l}</div>`)
    .join("");
  el("legend").innerHTML = labels
    .map(
      (l, i) =>
        `<span><i style="background:var(--${colors[i]})"></i>${l}</span>`,
    )
    .join("");
  el("bars").innerHTML = selected
    .map(([n, v, e, w], i) => {
      const counts = [e, w - e, v - w, n - v];
      const hint = counts.map((x, j) => labels[j] + " " + num(x)).join(", ");
      const bars = counts
        .map(
          (x, j) =>
            `<div style="width:${(100 * x) / n}%;background:var(--${colors[j]})"></div>`,
        )
        .join("");
      return `<div class="row"><span>${slots[i]}</span><div role="img" class="track" title="${hint}" aria-label="${hint}">${bars}</div><strong>${pct(e, n)}</strong></div>`;
    })
    .join("");
  const heading = [
    copy.what,
    labels[0],
    t("Within ±1 min", "±1 dk içinde"),
    t("Mean absolute gap (min)", "Ort. mutlak fark (dk)"),
    t("Largest gap (min)", "En büyük fark (dk)"),
    t("Early", "Erken"),
    t("Late", "Geç"),
    labels[3],
  ];
  el("thead").innerHTML =
    "<tr>" + heading.map((l) => "<th>" + l + "</th>").join("") + "</tr>";
  el("matrix").innerHTML = Object.entries(models)
    .map(([k, label]) => {
      const [n, v, e, w, early, late, abs, max] = sum(metrics(k));
      return (
        `<tr class="${model === k ? "active" : ""}">` +
        [
          label,
          pct(e, n),
          pct(w, n),
          num(abs / v, 2),
          num(max),
          num(early),
          num(late),
          num(n - v),
        ]
          .map((x) => "<td>" + x + "</td>")
          .join("") +
        "</tr>"
      );
    })
    .join("");
  const notes = t(
    [
      "We checked seven cities in Türkiye and six elsewhere in Europe. The results show agreement with the published calendar. They cannot establish astronomical accuracy. Do not use this study as a prayer timetable.",
      "We checked six local prayer times per city each day. We compared Fajr directly with the published Imsak, without subtracting ten minutes. Percentages include missing times in the total. We calculated absolute differences in minutes only for available times.",
      "Winter covers December, January and February of 2027. Ramadan follows the 29 printed dates. DST covers March 28 and October 31. Seasonal and religious periods overlap.",
      "The baseline uses the vendored adhan-js Turkey profile with the Asr correction from #243. The daily solar experiment follows #244. Research candidates have no effect on published schedules.",
    ],
    [
      "Türkiye’den yedi, Avrupa’nın diğer ülkelerinden altı şehri inceledik. Sonuçlar yayımlanmış takvimle uyumu gösterir. Astronomik doğruluğu kanıtlamaz. Bu çalışmayı ibadet takvimi olarak kullanmayın.",
      "Her şehirde günde altı vakti karşılaştırdık. Sabah vaktini on dakika çıkarmadan Diyanet’in imsak saatiyle karşılaştırdık. Yüzdeleri hesaplarken eksik vakitleri de toplama kattık. Mutlak farkı yalnızca hesaplanabilen vakitler için dakika olarak verdik.",
      "Kış, 2027’nin aralık, ocak ve şubat aylarını kapsar. Ramazan takvimdeki 29 gündür. Saat değişimi 28 Mart ve 31 Ekim günlerini kapsar. Mevsimler ve Ramazan örtüşebilir.",
      "Temel model, adhan-js Turkey profili ve #243 ikindi düzeltmesini kullanır. Günlük güneş modeli #244 önerisine dayanır. Araştırma modelleri yayımlanmış takvimleri değiştirmez.",
    ],
  );
  notes.push(
    t(
      "A fitted point is an estimate, not a verified location. The European first-half model matches dates by the length of the night. We inspected annual patterns during development. These results still need testing on unseen cities and years.",
      "Tahmin edilen nokta doğrulanmış bir konum değildir. Avrupa için ilk yarı modeli, gece uzunluğu yakın olan tarihleri eşleştirir. Kuralları geliştirirken yılın tamamındaki örüntüleri inceledik. Sonuçların farklı şehir ve yıllarda sınanması gerekiyor.",
    ),
  );
  notes.push(
    t(
      "This archived comparison predates the last-dawn model. Open the Diyanet overview for current results. Official Diyanet schedules remain separate.",
      "Bu arşiv son fecr modelinden önceki çalışmayı gösterir. Güncel sonuçlar Diyanet sayfasındadır. Resmî Diyanet takvimi ayrı bir kaynaktır.",
    ),
  );
  el("details").innerHTML = notes.map((n) => "<p>" + n + "</p>").join("");
  el("sources").innerHTML =
    rows
      .map(
        (r) =>
          `<a href="https://namazvakitleri.diyanet.gov.tr/en-US/${r.id}/${r.city.toLowerCase()}-prayer-times">${cityName(r.city)} ↗</a>`,
      )
      .join("") +
    '<a href="https://github.com/batoulapps/adhan-js/issues/244">#244 ↗</a> <a href="https://github.com/AzanAir/prayer-times">GitHub ↗</a>';
}
el("lang").onclick = () => {
  tr = !tr;
  render();
};
for (const box of document.querySelectorAll("select")) box.onchange = render;
render();
