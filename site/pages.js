let tr = language;
const t = (en, turkish) => (tr ? turkish : en);
const link = (path, label, css = "") =>
  `<a class="${css}" href="${root}${path}?lang=${t("en", "tr")}">${label}</a>`;
const names = () => ({
  mwl: t("Muslim World League", "Dünya İslam Birliği") + " (MWL)",
  isna:
    t("Islamic Society of North America", "Kuzey Amerika İslam Topluluğu") +
    " (ISNA)",
  egypt: t("Egypt", "Mısır"),
  "umm-al-qura": t("Umm al-Qura", "Ümmü’l-Kurâ"),
  karachi: t("Karachi", "Karaçi"),
  tehran: t("Tehran", "Tahran"),
  gulf: t("Gulf", "Körfez"),
  kuwait: t("Kuwait", "Kuveyt"),
  qatar: t("Qatar", "Katar"),
  singapore: t("Singapore", "Singapur"),
  france: t("France", "Fransa"),
  russia: t("Russia", "Rusya"),
  moonsighting: "Moonsighting Committee",
  dubai: "Dubai",
  jakim: t("Malaysia", "Malezya") + " (JAKIM)",
  tunisia: t("Tunisia", "Tunus"),
  algeria: t("Algeria", "Cezayir"),
  kemenag: t("Indonesia", "Endonezya") + " (Kemenag)",
  morocco: t("Morocco", "Fas"),
  portugal: t("Portugal", "Portekiz"),
  jordan: t("Jordan", "Ürdün"),
});
const angle = (n) => n.toLocaleString(t("en", "tr")) + "°";
function sample(row) {
  const labels = t(
    ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"],
    ["Sabah", "Güneş", "Öğle", "İkindi", "Akşam", "Yatsı"],
  );
  return `<section class="sample"><h2>${t("Istanbul · 15 March 2027", "İstanbul · 15 Mart 2027")}</h2>
 <p>${t("Worked example", "Örnek hesaplama")} · ${row.method.toUpperCase()} · ${t("Standard Asr", "Standart ikindi")}</p>
 <div id="times">${labels.map((l, i) => `<div>${l}<b>${row.times[i]}</b></div>`).join("")}</div></section>`;
}
function home() {
  const packages = [
    ["prayer-times","Prayer Times",t("Choose from 21 methods, calculate six prayer times and see each adjustment.","21 yöntemden birini seçin. Altı vakti hesaplayın ve her düzeltmenin etkisini görün."),"0.5.0"],
    ["location-catalog","Location Catalog",t("Find coordinates, country codes and IANA time zones for 8,490 places.","8.490 yerin koordinatlarına, ülke koduna ve IANA saat dilimine ulaşın."),"1.4.1"],
  ];
  return `<section class="welcome"><div><small>AzanAir · ${t("Open source","Açık kaynak")}</small>
 <h1>${t("Prayer times, offline","Çevrimdışı namaz vakitleri")}</h1>
 <p>${t("Choose a place or enter coordinates. Your device calculates local prayer times, even offline.","Bir yer seçin veya koordinat girin. Cihazınız namaz vakitlerini internet olmadan da yerel saate göre hesaplar.")}</p>
 <div class="actions">${link("calculator.html", t("Calculate prayer times →", "Vakitleri hesapla →"), "primary")}
 ${link("libraries.html", t("Library guide", "Kütüphane rehberi"))}
 ${link("map.html", t("Explore the map", "Haritayı keşfet"))}
 ${link("status.html",t("Changelog","Sürüm geçmişi"))}</div></div>
 <img src="dusk.svg" alt="" width="360" height="360"></section>
 <div class="shelf">${packages.map(([id,name,desc,v])=>`<a href="libraries.html?lang=${t("en","tr")}#${id}"><small>v${v}</small><h2>${name} <span>↗</span></h2><p>${desc}</p></a>`).join("")}</div>
 <p class="study-link">${link("accuracy.html",t("Compare 22 methods with published calendars →","22 yöntemin takvim karşılaştırmasını incele →"))}</p>
 ${sample(examples.find((r) => r.method === "mwl"))}
 <section class="dev"><small>TypeScript · MIT</small><h2>${t("Calculate a day in Istanbul", "İstanbul için bir günlük hesaplama")}</h2>
 <p>${t("Pass a date, coordinates, time zone and method. The library returns local times without contacting a server.", "Tarih, koordinatlar, saat dilimi ve yöntemi seçin. Kütüphane bir sunucuya bağlanmadan yerel saatleri hesaplar.")}</p>
 <pre><code>import { calculatePrayerTimes } from "@azanair/prayer-times";

const day = calculatePrayerTimes({
  date: "2027-03-15",
  latitude: 41.007107,
  longitude: 28.972182,
  timezone: "Europe/Istanbul",
  method: "mwl"
});

console.log(day.asr); // ${examples.find((r) => r.method === "mwl").times[3]}</code></pre>
 <a href="${repo}#readme">${t("Build from source on GitHub ↗", "GitHub’da kaynak kodu ve kurulum ↗")}</a></section>`;
}
function methodsList() {
  return `<section class="intro"><small>AzanAir · ${examples.length + 1} ${t("profiles", "profil")}</small>
 <h1>${t("Calculation methods", "Hesaplama yöntemleri")}</h1>
 <p>${t("Each method includes a technical study, a comparison of two cities and an annotated bibliography. Degrees show how far the Sun is below the horizon. Minutes count from sunset. Local calendars may adjust these times.", "Her yöntemde teknik inceleme, iki şehir için karşılaştırma ve açıklamalı kaynakça bulunuyor. Dereceler Güneş’in ufkun ne kadar altında olduğunu, dakikalar gün batımından sonra geçen süreyi gösterir. Yerel takvimlerde vakitler değişebilir.")}</p></section>
 <div class="profiles">${examples.map(({ method, policy: p }) => link("methods/" + method + ".html", `<b>${names()[method]} ↗</b><span>${t("Fajr", "Sabah")} ${angle(p.fajr)} · ${t("Isha", "Yatsı")} ${p.isha ? angle(p.isha) : p.afterSunset + t(" min", " dk")}</span>`)).join("")}
 ${link("diyanet/index.html", `<b>Diyanet ↗ <span class="experimental-label">${t("Experimental","Deneysel")}</span></b><span>${t("Fajr", "Sabah")} ${angle(18)} · ${t("Isha", "Yatsı")} ${angle(16)} / ${angle(17)}</span>`)}
 </div>`;
}
function profile(row) {
  const { method, policy: p, times, hanafi } = row;
  const minutes = (clock) =>
    Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));
  const lead = minutes(times[1]) - minutes(times[0]);
  const lag = minutes(times[5]) - minutes(times[4]);
  const dawn = angle(p.fajr);
  const night = p.isha ? angle(p.isha) : p.afterSunset;
  const extra = [];
  if (p.sunriseAdjustment) extra.push(t(
    `The timetable shows sunrise ${-p.sunriseAdjustment} minutes before the calculated solar event. This does not change the angle used for Fajr.`,
    `Takvimde doğuş, hesaplanan astronomik doğuştan ${-p.sunriseAdjustment} dakika önce gösterilir. Sabah açısı değişmez.`));
  if (p.directionalRounding) extra.push(t(
    "Prayer times round up and sunrise rounds down. Exact minutes stay unchanged during rounding.",
    "Vakitler yukarı, doğuş aşağı yuvarlanır. Tam dakikalar yuvarlama sırasında değişmez."));
  if (method === "jakim") extra.push(t(
    'For Kelantan, set jakimRegion to "kelantan" to use 17° for Isha. Coordinates do not select a state.',
    'Kelantan’da yatsı için 17° kullanmak üzere jakimRegion alanına "kelantan" verin. Koordinattan eyalet seçilmez.'));
  if (p.ikhtiyat) extra.push(t(
    "Add two minutes to each prayer and subtract two from sunrise. The reminder remains ten minutes before Fajr.",
    "Namaz vakitlerine iki dakika eklenir, doğuştan iki dakika çıkarılır. Hatırlatma sabah vaktinden on dakika öncedir."));
  if (p.maghribAngle)
    extra.push(
      t(
        "The 4.5° crossing sets Maghrib only if it falls after sunset and before Isha. Otherwise the profile uses sunset.",
        "Akşam için 4,5° eşiği yalnızca gün batımından sonra ve yatsıdan önceyse kullanılır. Aksi durumda gün batımı esas alınır.",
      ),
    );
  if (p.noonDelay)
    extra.push(
      t(
        `Dhuhr starts ${p.noonDelay} minute${p.noonDelay===1?"":"s"} after solar noon.`,
        `Öğle vakti, Güneş’in en yüksek konumuna ulaşmasından ${p.noonDelay} dakika sonra başlar.`,
      ),
    );
  if (p.maghribDelay)
    extra.push(
      t(
        `Maghrib starts ${p.maghribDelay} minutes after sunset.`,
        `Akşam vakti gün batımından ${p.maghribDelay} dakika sonra başlar.`,
      ),
    );
  if (method === "portugal")
    extra.push(
      t(
        "This leaves 77 minutes between Maghrib and Isha.",
        "Böylece akşam ile yatsı arasında 77 dakika kalır.",
      ),
    );
  if (method === "umm-al-qura")
    extra.push(
      t(
        "Set ramadanNight to true when the local timetable uses 120 minutes after sunset. Check the first and last evenings separately. A printed Ramadan row can differ from the evening that starts the fast.",
        "Yerel takvim gün batımından sonra 120 dakika kullanıyorsa ramadanNight değerini true yapın. İlk ve son akşamı ayrı doğrulayın. Basılı Ramazan satırı ile ilk oruçtan önceki akşam farklı tarihlere denk gelebilir.",
      ),
    );
  if (method === "moonsighting")
    extra.push(
      t(
        "Seasonal limits adjust twilight times using latitude and the number of days since the solstice.",
        "Mevsimsel sınırlar, enlem ve gündönümünden itibaren geçen gün sayısına göre sabah ve yatsı vakitlerini düzenler.",
      ),
    );
  return `<section class="intro">${link("methods/index.html", t("← All methods", "← Tüm yöntemler"))}
 <h1>${names()[method]}</h1>
 <p>${t(`In this example, Fajr is ${lead} minutes before sunrise and Isha is ${lag} minutes after Maghrib. The time from Fajr to sunrise varies by latitude and season.`, `Bu örnekte sabah vakti güneş doğmadan ${lead} dakika önce, yatsı ise akşam vaktinden ${lag} dakika sonra başlar. Sabah ile güneşin doğuşu arasındaki süre enleme ve mevsime göre değişir.`)}</p></section>
 ${sample(row)}
 <div class="content-grid">
 <section class="panel"><h2>${t("Fajr and Isha", "Sabah ve yatsı")}</h2>
 <p><strong>${t("Fajr", "Sabah")}</strong> · ${t(`Nominal morning angle before twilight adjustments, ${dawn} below the horizon.`, `Takdir uygulanmadan önce esas alınan sabah açısı ufkun ${dawn} altındadır.`)}</p>
 <p><strong>${t("Isha", "Yatsı")}</strong> · ${p.isha ? t(`Nominal evening angle before twilight adjustments, ${night} below the horizon.`, `Takdir uygulanmadan önce esas alınan yatsı açısı ufkun ${night} altındadır.`) : t(`${night} minutes after sunset.`, `Gün batımından ${night} dakika sonra başlar.`)}</p>
 ${extra.map((x) => "<p>" + x + "</p>").join("")}
 </section>
 <section class="panel"><h2>${t("Why does Asr change?", "İkindi neden değişir?")}</h2>
 <dl class="asr-times">
 <div><dt>${t("Standard", "Standart")}</dt><dd>${times[3]}</dd></div>
 <div><dt>${t("Hanafi", "Hanefî")}</dt><dd>${hanafi}</dd></div>
 <div><dt>${t("Difference", "Fark")}</dt><dd>${minutes(hanafi) - minutes(times[3])} ${t("min", "dk")}</dd></div>
 </dl>
 <p>${t("Start with the shadow of a 1 m pole at solar noon. Standard Asr starts when the shadow grows another metre. The Hanafi rule waits for 2 m of extra shadow.", "Güneş en yüksek noktadayken 1 metrelik bir çubuğun gölgesini ölçün. Standart hesapta gölge 1 metre daha uzadığında ikindi başlar. Hanefî hesabında gölgenin 2 metre daha uzaması beklenir.")}</p>
 </section></div>
 <p class="note">${t("These times use the library settings shown here. Local calendars and twilight limits at high latitudes can change the results.", "Bu saatler kütüphanenin örnek ayarlarına göredir. Yerel takvimler ve yüksek enlemlerdeki alacakaranlık sınırları sonucu değiştirebilir.")}</p>
 <div class="actions">
 <a class="primary" href="../guide.html?method=${method}&amp;lang=${t("en", "tr")}">${t("Try this method →", "Rehberde dene →")}</a>
 <a href="../compare.html?method=${method}&amp;lang=${t("en", "tr")}">${t("Compare methods", "Yöntemleri karşılaştır")}</a>
 <code>method: "${method}"</code></div>`;
}
const validation = {
  "THUNDER BAY": {"year": [2190, 2128, 2190, 1], "march": [1836, 1774, 1836, 1]},
  "KAMLOOPS": {"year": [2190, 2135, 2190, 1], "march": [1836, 1781, 1836, 1]},
  "REGINA": {"year": [2190, 2159, 2190, 1], "march": [1836, 1805, 1836, 1]},
  "DUBLIN": {"year": [2190, 2171, 2190, 1], "march": [1836, 1817, 1836, 1]},
  "RIGA": {"year": [2190, 2167, 2190, 1], "march": [1836, 1814, 1836, 1]},
  "STAVANGER": {"year": [2190, 2185, 2190, 1], "march": [1836, 1831, 1836, 1]},
  "TURKU": {"year": [2190, 2167, 2190, 1], "march": [1836, 1814, 1836, 1]},
  "TRONDHEIM": {"year": [2190, 2132, 2190, 1], "march": [1836, 1781, 1836, 1]},
  "SPOKANE": {"year": [2190, 2095, 2190, 1], "march": [1836, 1746, 1836, 1]},
  "WIEN": {"year": [2190, 2139, 2190, 1], "march": [1836, 1785, 1836, 1]},
  "VICTORIA": {"year": [2190, 2127, 2190, 1], "march": [1836, 1774, 1836, 1]},
  "WINNIPEG": {"year": [2190, 1398, 1428, 60], "march": [1836, 1398, 1428, 60]},
  "CALGARY": {"year": [2190, 2158, 2190, 1], "march": [1836, 1805, 1836, 1]},
  "JUNEAU": {"year": [2190, 2045, 2190, 1], "march": [1836, 1691, 1836, 1]},
  "OSLO": {"year": [2190, 2101, 2190, 1], "march": [1836, 1750, 1836, 1]},
  "BERGEN": {"year": [2190, 2180, 2190, 1], "march": [1836, 1826, 1836, 1]},
  "NEW YORK": {"year": [2190, 1789, 2190, 1], "march": [1836, 1494, 1836, 1]},
  "CHICAGO": {"year": [2190, 2057, 2190, 1], "march": [1836, 1730, 1836, 1]},
  "LOS ANGELES": {"year": [2190, 2082, 2190, 1], "march": [1836, 1746, 1836, 1]},
  "MIAMI": {"year": [2190, 2100, 2190, 1], "march": [1836, 1757, 1836, 1]},
  "SEATTLE": {"year": [2190, 2141, 2190, 1], "march": [1836, 1787, 1836, 1]},
  "ANCHORAGE": {"year": [2190, 2163, 2190, 1], "march": [1836, 1810, 1836, 1]},
  "TORONTO": {"year": [2190, 2046, 2190, 1], "march": [1836, 1715, 1836, 1]},
  "VANCOUVER": {"year": [2190, 2143, 2190, 1], "march": [1836, 1792, 1836, 1]},
  "Ankara": {"year": [2190, 2168, 2190, 1], "march": [1836, 1818, 1836, 1]},
  "Antalya": {"year": [2190, 1958, 2190, 1], "march": [1836, 1648, 1836, 1]},
  "Diyarbakir": {"year": [2190, 2167, 2190, 1], "march": [1836, 1815, 1836, 1]},
  "Erzurum": {"year": [2190, 2119, 2190, 1], "march": [1836, 1775, 1836, 1]},
  "Istanbul": {"year": [2190, 2171, 2190, 1], "march": [1836, 1819, 1836, 1]},
  "Kutahya": {"year": [2190, 1755, 2190, 1], "march": [1836, 1482, 1836, 1]},
  "Trabzon": {"year": [2190, 1847, 2190, 1], "march": [1836, 1548, 1836, 1]},
  "Berlin": {"year": [2190, 2188, 2190, 1], "march": [1836, 1834, 1836, 1]},
  "Helsinki": {"year": [2190, 2153, 2190, 1], "march": [1836, 1801, 1836, 1]},
  "Paris": {"year": [2190, 2134, 2190, 1], "march": [1836, 1783, 1836, 1]},
  "Amsterdam": {"year": [2190, 2180, 2190, 1], "march": [1836, 1826, 1836, 1]},
  "London": {"year": [2190, 2176, 2190, 1], "march": [1836, 1823, 1836, 1]},
  "Stockholm": {"year": [2190, 2164, 2190, 1], "march": [1836, 1812, 1836, 1]}
};
function studyTable(mode) {
  const format = new Intl.NumberFormat(tr ? "tr" : "en", { maximumFractionDigits: 2, style: "percent" });
  const list = Object.entries(validation);
  const rows = mode === "new" ? list.slice(29) : list;
  const stats = rows.map(([city, item]) => [city, ...(mode === "new" ? item.march : item.year)]);
  const total = stats.reduce((a,[,n,e,w,m]) => [a[0]+n,a[1]+e,a[2]+w,Math.max(a[3],m)], [0,0,0,0]);
  const row = ([name,n,e,w,m]) => `<tr><th scope="row">${name}</th><td>${format.format(e/n)}</td><td>${format.format(w/n)}</td><td>${m}</td></tr>`;
  return `<table><caption>${rows.length} ${t("cities","şehir")} · ${total[0].toLocaleString(tr?"tr":"en")} ${t("events","vakit")}</caption>
    <thead><tr><th>${t("City","Şehir")}</th><th>${t("Exact","Birebir")}</th><th>±1 ${t("min","dk")}</th><th>${t("Max min","Maks. dk")}</th></tr></thead>
    <tbody>${row([t("Overall","Toplam"),...total])}${stats.map(row).join("")}</tbody></table>`;
}
function annualTable(mode, data = annual) {
  const locale = t("en-US", "tr-TR");
  const count = n => n.toLocaleString(locale);
  const pct = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
  const decimal = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 });
  const prayer = {
    fajr: t("Fajr","İmsak"), sunrise: t("Sunrise","Güneş"), dhuhr: t("Dhuhr","Öğle"),
    asr: t("Asr","İkindi"), maghrib: t("Maghrib","Akşam"), isha: t("Isha","Yatsı")
  };
  const combine = rows => rows.reduce((a,values) => values.map((x,i) =>
    i === 4 ? Math.max(a[i],x) : a[i]+x), [0,0,0,0,0]);
  const {TR, US, CA, ...others} = data.countries;
  const rows = mode === "regions" ? [
    ["Türkiye", TR],
    [t("US and Canada","ABD ve Kanada"), combine([US,CA])],
    [t("Other cities","Diğer şehirler"), combine(Object.values(others))]
  ] : Object.entries(data[mode]);
  const total = combine(rows.map(([,values]) => values));
  const row = ([name,[n,exact,near,sum,max]]) => {
    const aligned = data === annual && (mode === "regions"
      ? name === t("US and Canada","ABD ve Kanada") || name === t("All","Toplam")
      : annualRaw[mode][name]?.[2] !== near);
    const mark = value => aligned
      ? `<a href="#winnipeg" aria-describedby="winnipeg">${value}<sup>1</sup></a>` : value;
    const rate = value => `<td>${mark(pct.format(value/n))}<br><small>${count(value)}</small></td>`;
    return `<tr><th scope="row">${prayer[name] ?? name}</th><td>${count(n)}</td>
      ${rate(exact)}${rate(near-exact)}${rate(near)}${rate(n-near)}
      <td>${decimal.format(sum/n)}</td><td>${mark(max)}</td></tr>`;
  };
  const label = {regions:t("Region","Bölge"), cities:t("City","Şehir"), countries:t("Country","Ülke"), slots:t("Event","Vakit")}[mode];
  const headings = [label,t("Count","Adet"),t("Exact","Birebir"),t("1 min","1 dk"),
    t("Within ±1","±1 içinde"),t("Over 1","1 dk üzeri"),t("MAE (min)","Ort. mutlak (dk)"),t("Max (min)","En çok (dk)")];
  return `<table class="annual"><thead><tr>${headings.map(h=>`<th scope="col">${h}</th>`).join("")}</tr></thead>
    <tbody>${row([t("All","Toplam"),total])}${rows.map(row).join("")}</tbody></table>`;
}
function ruleSources() {
  const {intro, sources, rules} = ruleGuide;
  const lang = tr ? 1 : 0;
  return `<section class="panel" id="rules"><h2>${t("Which sources support each rule?", "Hangi kural hangi kaynağa dayanıyor?")}</h2>
    <p>${intro[lang]}</p>
    <div class="content-grid">${rules.map(([id, refs, label, body]) => {
      const links = [...refs].map(key => {
        const source = sources[key];
        return `<a href="${source[2]}">${source[lang]}</a>`;
      });
      return `<div class="entry"><h3 id="rule-${id}">${label[lang]}</h3><p>${body[lang]}</p><p>${links.join(" · ")}</p></div>`;
    }).join("")}</div></section>`;
}
function diyanet() {
  return `<section class="intro"><small>${t("Experimental model", "Deneysel model")}</small>
  <h1>Diyanet</h1>
  <p>${t("Enter a date, coordinates and a time zone to estimate six local prayer times offline. This model is experimental. For official times use Diyanet’s calendar.", "Tarih, koordinat ve saat dilimiyle altı vakti çevrimdışı hesaplayın. Sonuçlar deneysel tahminlerdir. Resmî vakitler için Diyanet takvimini kullanın.")}</p>
  <div class="actions">${link("calculator.html",t("Open calculator →","Hesaplayıcıyı aç →"),"primary")}
  <a href="#rules">${t("Rule sources ↓","Kural kaynakları ↓")}</a>
  <a href="https://namazvakitleri.diyanet.gov.tr/">${t("Official calendar ↗","Resmî takvim ↗")}</a></div></section>
  ${worldStudy(t,false)}
  <div class="content-grid">
  <section class="panel"><h2>${t("Which angles apply?", "Hangi açılar kullanılır?")}</h2>
  <p>${t("In Türkiye the model uses 18° for dawn and 17° for Isha. It rounds to seconds first. The northern seasonal model uses 18° and 16°.", "Türkiye’de model imsak için 18°, yatsı için 17° kullanır. Önce saniyeye yuvarlar. Kuzeydeki mevsimsel modelde bu açılar 18° ve 16° olur.")}</p>
  <details><summary>${t("How the model selects a country profile","Ülkeye göre model nasıl seçilir?")}</summary>
  <p>${t("The calculator fills in the country code for known catalog groups. If the northernmost point in the group is south of 45° N, Isha uses 17°. All other groups use 16°. This experimental rule checks the full catalog even if you import a single city.", "Hesaplayıcı tanıdığı grupların ülke kodunu otomatik doldurur. Grubun en kuzey noktası 45° kuzey enleminin güneyindeyse yatsı açısı 17°, diğer gruplarda 16° olur. Bu deneysel kural tek şehir yükleseniz bile tüm kataloğu dikkate alır.")}</p></details>
  </section>
  <section class="panel"><h2>${t("What happens on short nights?", "Kısa gecelerde ne olur?")}</h2>
  <p>${t("Far north, the Sun may never reach the dawn angle at night. The model then estimates times from earlier nights. If the Sun never rises or sets, some dates may have no result.", "Kuzeyde Güneş gece boyunca imsak açısına ulaşmayabilir. Bu durumda model önceki gecelerden yararlanır. Güneşin doğmadığı veya batmadığı günlerde sonuç alınamayabilir.")}</p>
  <details><summary>${t("Night length and seasonal limits", "Gece süresi ve mevsimsel sınırlar")}</summary>
  <p>${t("On the last day with astronomical dawn, measure the portion of the night from sunset to dawn. One third of that fraction sets the evening interval on short nights. Dawn uses 18/16 of this interval. If dawn still occurs, the northern model uses the shortest night when the annual minimum night depth is at most 22.18°.", "Astronomik fecrin oluştuğu son günde akşamdan fecre geçen sürenin tüm geceye oranını buluyoruz. Kısa gecelerde bu oranın üçte biri akşam ile yatsı arasındaki payı belirliyor. İmsak için aynı süreyi 18/16 ile çarpıyoruz. Fecr hâlâ oluşuyorsa ve yılın en düşük gece derinliği 22,18° veya altındaysa kuzey modelinde en kısa geceyi referans alıyoruz.")}</p>
  <p>${t("We interpolate a 20-minute change across the transition days. A five-hour minimum protects both day and night. From 60° N, June 21 also limits summer estimates.", "Geçiş günlerine 20 dakikalık değişimi doğrusal dağıtıyoruz. Gece ve gündüzü en az beş saat kabul ediyoruz. 60° kuzeyden itibaren yaz tahminlerinde 21 Haziran sınırı da var.")}</p>
  </details>
  </section>
  </div>
  <section class="panel">
  <h2 id="annual">${t("Earlier study · 78 cities in 2027","Önceki çalışma · 2027’de 78 şehir")}</h2>
  <p>${t("We checked six prayer times per day against Diyanet’s archive. After adjusting Winnipeg’s winter clock to UTC−5, every time in all 78 cities was within one minute.", "Her gün altı vakti Diyanet arşiviyle karşılaştırdık. Winnipeg’in kış saatlerini UTC−5’e uyarladıktan sonra 78 şehrin tamamında fark en fazla bir dakika oldu.")}</p>
  <p class="note">${t("This measures agreement with the archive. Some records also helped us develop the model. For 28 cities we estimated coordinates from winter calendars and checked them against geographic records.", "Sonuçlar bu arşivle uyumu gösterir. Bazı kayıtları modeli geliştirirken de kullandık. 28 şehrin koordinatlarını kış takvimlerinden tahmin edip coğrafi kayıtlarla kontrol ettik.")}</p>
  <div class="actions">${link("diyanet/chart.html",t("Explore monthly differences by city →","Şehirlere göre aylık farkları incele →"))}
  <a href="${root}accuracy.html?lang=${t("en","tr")}#world">${t("Diyanet by continent →","Kıtalara göre Diyanet →")}</a></div>
  <label for="annualMode">${t("Group by","Gruplama")}</label>
  <select id="annualMode"><option value="slots">${t("Event","Vakit")}</option><option value="regions">${t("Region","Bölge")}</option><option value="cities">${t("City","Şehir")}</option><option value="countries">${t("Country","Ülke")}</option></select>
  <div id="annualTable" class="scroll" tabindex="0" role="region" aria-label="${t("2027 agreement","2027 eşleşmeleri")}">${annualTable("slots")}</div>
  <p id="winnipeg" tabindex="-1"><strong>${t("¹ Winnipeg · winter time","¹ Winnipeg · kış saati")}</strong>
  ${t("Manitoba kept UTC−5 on November 1, 2026. The archived Winnipeg calendar follows the previous winter offset on 127 days in 2027 (January 1–March 13 and November 7–December 31). The raw differences are 59–60 minutes. Adding one hour to those 762 archive readings gives 749 exact matches and 13 one-minute differences. All statistics in rows marked ¹ use this adjustment.", "Manitoba 1 Kasım 2026’da saatleri geri almadı ve UTC−5’te kaldı. Winnipeg arşivinde 2027’nin 127 gününde (1 Ocak–13 Mart ve 7 Kasım–31 Aralık) eski kış saatiyle uyumlu 59–60 dakikalık fark var. Bu 762 arşiv vaktine bir saat eklediğimizde 749’u birebir eşleşiyor, 13’ünde bir dakika fark kalıyor. ¹ ile işaretlenen satırlardaki tüm ölçüler bu düzeltmeyi içeriyor.")}
  <a href="https://www.gov.mb.ca/timechange/index.html">${t("Manitoba government announcement ↗","Manitoba Hükûmeti’nin resmî duyurusu ↗")}</a></p>
  <p>${t("Raw archive · US and Canada matched exactly for 92.30% of readings and within one minute for 98.49%. Overall, these rates were 93.95% and 99.55%. The raw maximum was 60 minutes.", "Ham arşivde ABD ve Kanada için birebir eşleşme %92,30, ±1 dakika içinde eşleşme %98,49. Genel oranlar sırasıyla %93,95 ve %99,55. En büyük ham fark 60 dakika.")}</p>
  <details><summary>${t("Raw results for the selected grouping","Seçili gruplamanın ham sonuçları")}</summary>
  <div id="rawAnnualTable" class="scroll" tabindex="0">${annualTable("slots", annualRaw)}</div></details>
  </section>
  <section class="panel">
  <div class="content-grid">
  <div><h2>${t("Using the estimate","Tahmin nasıl kullanılır?")}</h2>
  <p>${t("Pass the local calendar date, decimal coordinates, an IANA time zone and the two-letter country code to calculateDiyanetEstimate. Confirm the country near borders. Read dayOffset with time when a prayer crosses midnight. If the selected policy cannot resolve the day, use another source.", "calculateDiyanetEstimate işlevine yerel tarihi, ondalık koordinatları, IANA saat dilimini ve iki harfli ülke kodunu verin. Sınıra yakın konumlarda ülkeyi doğrulayın. Gece yarısını aşan vakitlerde time ile birlikte dayOffset değerini okuyun. Seçilen yöntem o gün için sonuç vermezse başka bir kaynağa başvurun.")}</p>
  </div>
  <pre class="scroll"><code>calculateDiyanetEstimate({
  date: "2027-06-21",
  latitude: 40.43489,
  longitude: -3.678245,
  timezone: "Europe/Madrid",
  countryCode: "ES",
  diyanetProfile: "world",
  polar: "seasonal"
})</code></pre>
  </div>
  <details><summary>${t("Earlier study · 37 cities","Önceki çalışma · 37 şehir")}</summary>
  <p>${t("The first 29 cities informed the model. We revised the winter rule after testing eight more cities. The table uses the revised catalog. For 27 cities, the single stored point was estimated from local calendar times and checked against a nearby geographic record. These results include calibration.", "Modeli ilk 29 şehirle geliştirdik. Sekiz yeni şehirdeki testten sonra kış kuralını güncelledik. Tabloda güncel katalog kullanılıyor. 27 şehrin tek kayıtlı noktası, takvimden tahmin edilip coğrafi kayıtlarla karşılaştırıldı. Sonuçlar bu kalibrasyonu içeriyor.")}</p>
  <select id="studyMode" aria-label="${t("Sample","Örneklem")}"><option value="new">${t("Eight added cities · March–December","Sekiz yeni şehir · Mart–Aralık")}</option><option value="all">${t("All 37 cities · full year","37 şehrin tamamı · tüm yıl")}</option></select>
  <div id="studyTable" style="overflow:auto">${studyTable("new")}</div>
  <p>${t("Winnipeg’s archived winter times differ by about an hour from the year-round UTC−5 clock. Across all 37 cities, 79,216 of 81,030 events were within a minute before the catalog update and 80,268 afterwards. This comparison reuses the 2027 study data.", "Winnipeg kış arşivi ile yıl boyu UTC−5 kullanan yerel saat arasında yaklaşık bir saat fark var. 37 şehirdeki 81.030 vaktin güncelleme öncesinde 79.216’sı, sonrasında 80.268’i ±1 dakika içindeydi. Karşılaştırmada aynı 2027 verileri tekrar kullanıldı.")}</p>
  </details>
  </section>
  <details class="panel"><summary>${t("Why is Khoilik one hour apart?","Khoilik’te neden bir saat fark var?")}</summary>
  <p>${t("In 2027 the published times in Khoilik are 60–61 minutes later than our estimates across all six daily events. The gap persists throughout the year. Nearby Ölgii agrees within one minute. Both use UTC+7, so we apply no regional adjustment. The reason for the published offset is unknown.", "Khoilik’te 2027 boyunca yayımlanan altı vakit hesaplarımızdan 60–61 dakika ileride. Fark yıl boyunca sürüyor. Yakındaki Ölgii’de ise fark en fazla bir dakika. İkisi de UTC+7 kullandığı için bölge genelinde bir düzeltme uygulamıyoruz. Yayımlanan saatlerdeki farkın nedeni kesin olarak bilinmiyor.")}</p>
  <a href="${root}catalog.html?lang=${t("en","tr")}&amp;id=R42R9">${t("Khoilik time zone and IANA sources →","Khoilik saat dilimi ve IANA kaynakları →")}</a></details>
  ${ruleSources()}
  <p><a href="https://dergipark.org.tr/tr/download/article-file/410252">${t("Further reading on dawn observations","Fecr gözlemleri için ek okuma")} · Özdemir &amp; Aşıkkaya (2016)</a></p>
  ${link("diyanet/comparison.html",t("Earlier 13-city comparison →","Önceki 13 şehir karşılaştırması →"))}`;
}
function show() {
  navigation(tr);
  const method = document.body.dataset.method;
  const main = document.querySelector("main");
  main.innerHTML =
    section === "home"
      ? home()
      : section === "diyanet"
        ? diyanet()
        : method
          ? profile(examples.find((x) => x.method === method))
          : methodsList();
  if (section === "diyanet") {
    const annualMode = document.getElementById("annualMode");
    annualMode.onchange = () => {
      document.getElementById("annualTable").innerHTML = annualTable(annualMode.value);
      document.getElementById("rawAnnualTable").innerHTML = annualTable(annualMode.value, annualRaw);
    };
    const input = document.getElementById("studyMode");
    input.onchange = () => document.getElementById("studyTable").innerHTML = studyTable(input.value);
  }
  if (document.getElementById("study")) {
    const jump = document.createElement("a");
    jump.href = "#study";
    jump.className = "study-link";
    jump.textContent = method || section==="diyanet"
      ? t("Who chose this method and why? ↓","Bu yöntemi kim, neden seçti? ↓")
      : t("Shared solar geometry and sources ↓","Ortak Güneş geometrisi ve kaynaklar ↓");
    main.querySelector("h1").after(jump);
    if(document.getElementById("calendar")){
      const compare=document.createElement("a");
      compare.href="#calendar";
      compare.className="calendar-link";
      compare.textContent=t("Compare prayer times ↓","Vakitleri karşılaştır ↓");
      jump.after(compare);
    }
  }
  document.title = main.querySelector("h1").textContent + " · AzanAir";
}
document.getElementById("lang").onclick = () => {
  tr = !tr;
  show();
};
show();
