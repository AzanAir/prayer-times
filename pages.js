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
  return `<section class="welcome"><div><small>@azanair/prayer-times</small>
 <h1>${t("Prayer Times", "Namaz Vakitleri")}</h1>
 <p>${t("How does the Sun’s position set the time for each prayer? Explore the calculations with AzanAir’s open-source TypeScript library. All 21 methods work offline.", "Güneş’in konumu namaz vakitlerini nasıl belirliyor? AzanAir’in açık kaynaklı TypeScript kütüphanesiyle 21 hesaplama yöntemini keşfedin. Tümü çevrimdışı çalışır.")}</p>
 <div class="actions">${link("calculator.html", t("Calculate times →", "Vakitleri hesapla →"), "primary")}
 ${link("methods/index.html", t("Browse methods", "Yöntemleri incele"))}</div></div>
 <img src="dusk.svg" alt="" width="360" height="360"></section>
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
  return `<section class="hero"><small>AzanAir · 21 ${t("profiles", "profil")}</small>
 <h1>${t("Calculation methods", "Hesaplama yöntemleri")}</h1>
 <p>${t("Choose a method to see how it sets dawn and nightfall. Angles measure how far the Sun is below the horizon. Minutes count from sunset. Local calendars may apply further corrections.", "Sabah ve yatsı vakitlerinin nasıl belirlendiğini görmek için bir yöntem seçin. Açılar Güneş’in ufkun kaç derece altında olduğunu, dakikalar gün batımından sonra geçen süreyi gösterir. Yerel takvimler ek düzeltmeler uygulayabilir.")}</p></section>
 <div class="profiles">${examples.map(({ method, policy: p }) => link("methods/" + method + ".html", `<b>${names()[method]} ↗</b><span>${t("Fajr", "Sabah")} ${angle(p.fajr)} · ${t("Isha", "Yatsı")} ${p.isha ? angle(p.isha) : p.afterSunset + t(" min", " dk")}</span>`)).join("")}</div>
 <p>${link("diyanet/index.html", t("Diyanet · Experimental model →", "Diyanet · Deneysel model →"))}</p>`;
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
  if (p.maghribAngle)
    extra.push(
      t(
        "Maghrib begins when the Sun is 4.5° below the horizon in the evening.",
        "Akşam için Güneş’in ufkun 4,5° altına inmesi beklenir.",
      ),
    );
  if (p.noonDelay)
    extra.push(
      t(
        `Dhuhr starts ${p.noonDelay} minutes after solar noon.`,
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
        "Set ramadanNight to true for a Ramadan evening to extend the interval to 120 minutes. The caller supplies the Ramadan dates.",
        "Ramazan gecelerinde ramadanNight değerini true yaparsanız süre 120 dakikaya çıkar. Ramazan tarihlerini uygulama belirler.",
      ),
    );
  if (method === "moonsighting")
    extra.push(
      t(
        "Seasonal limits adjust twilight times using latitude and the number of days since the solstice.",
        "Mevsimsel sınırlar, enlem ve gündönümünden itibaren geçen gün sayısına göre sabah ve yatsı vakitlerini düzenler.",
      ),
    );
  return `<section class="hero">${link("methods/index.html", t("← All methods", "← Tüm yöntemler"))}
 <h1>${names()[method]}</h1><code>method: "${method}"</code></section>
 <div class="reading"><h2>${t("Dawn and nightfall", "Sabah ve yatsı")}</h2>
 <p>${t(`Before sunrise, this profile uses the moment the rising Sun reaches ${dawn} below the horizon for Fajr.`, `Bu yöntemde sabah vakti için Güneş’in doğmadan önce ufkun ${dawn} altına kadar yükseldiği an esas alınır.`)}
 ${p.isha ? t(`For Isha, the evening Sun must descend ${night} below the horizon.`, `Yatsı için Güneş’in akşam ufkun ${night} altına inmesi beklenir.`) : t(`Isha follows sunset by a fixed ${night} minutes.`, `Yatsı vakti gün batımına sabit ${night} dakika eklenerek bulunur.`)}</p>
 ${extra.map((x) => "<p>" + x + "</p>").join("")}
 ${sample(row)}
 <p>${t(`On this date, Fajr falls ${lead} minutes before sunrise and Isha falls ${lag} minutes after Maghrib. The interval from Fajr to sunrise changes with latitude and season.`, `Bu örnekte sabah vakti güneşin doğuşundan ${lead} dakika önce, yatsı ise akşam vaktinden ${lag} dakika sonra başlar. Sabah ile güneşin doğuşu arasındaki süre enleme ve mevsime göre değişir.`)}</p>
 <h2>${t("Which shadow rule?", "Hangi gölge kuralı?")}</h2>
 <p>${t(`At ${times[3]}, the shadow has grown by one object length since solar noon. The Hanafi rule waits for two lengths, giving ${hanafi} in this example.`, `Bu örnekte saat ${times[3]} olduğunda gölge, güneş öğlesindeki uzunluğuna ek olarak cismin bir boyu kadar uzar. Hanefî kuralında iki boy beklendiği için ikindi ${hanafi} olur.`)}</p>
 <p>${t("These times illustrate the library’s settings. Twilight limits at high latitudes and local calendar adjustments can change the result.", "Bu saatler kütüphanenin ayarlarını örnekler. Yüksek enlemlerdeki alacakaranlık sınırları ve yerel takvim düzeltmeleri sonucu değiştirebilir.")}</p>
 <a href="../guide.html?method=${method}&amp;lang=${t("en", "tr")}">${t("Try this method in the guide →", "Bu yöntemi rehberde deneyin →")}</a></div>`;
}
function diyanet() {
  return `<section class="hero"><small>${t("Experimental model", "Deneysel model")}</small>
 <h1>Diyanet</h1>
 <p>${t("How close can a calculation come to the published calendar using only a date and a location? We tested this question in Türkiye and Europe. For official times, consult Diyanet’s calendar.", "Yalnızca tarih ve konum bilgisiyle yayımlanan takvime ne kadar yaklaşabiliriz? Bu soruyu Türkiye ve Avrupa’da sınadık. Resmî vakitler için Diyanet’in takvimini esas alın.")}</p>
 <div class="actions">${link("diyanet/comparison.html", t("Calendar comparison →", "Takvim karşılaştırması →"), "primary")}
 <a href="https://namazvakitleri.diyanet.gov.tr/">${t("Official calendar ↗", "Resmî takvim ↗")}</a></div></section>
 <div class="reading"><h2>Türkiye</h2>
 <p>${t("Our model calculates solar position with the Meeus equations. It uses 18° for dawn and 17° for nightfall. We round to the nearest second before rounding to the nearest minute. This order matters when an event falls near the half-minute mark.", "Modelimiz Güneş’in konumunu Meeus denklemleriyle hesaplar. İmsak için 18°, yatsı için 17° kullanır. Saati önce en yakın saniyeye, sonra en yakın dakikaya yuvarlarız. Bu sıra özellikle yarım dakika sınırındaki vakitleri etkiler.")}</p>
 <h2>${t("Short summer nights in Europe", "Avrupa’da kısa yaz geceleri")}</h2>
 <p>${t("The European model uses 18° and 16°. In summer the Sun may never reach 18° below the horizon. For those nights our model estimates dawn and dusk using 18/88 and 16/88 of the adjusted night. It blends the estimates back into the angle calculation as the seasons change.", "Avrupa modeli imsak için 18°, yatsı için 16° kullanır. Yazın Güneş ufkun 18° altına hiç inmeyebilir. Böyle gecelerde model düzeltilmiş gece süresinin 18/88’ini güneş doğuşundan çıkarır, 16/88’ini akşam vaktine ekler. Mevsim geçişlerinde açı hesabına kademeli olarak döner.")}</p>
 <h2>${t("Can a local June calendar help?", "Haziran takvimi yaz aylarına ışık tutuyor mu?")}</h2>
 <p>${t("For July and August 2027, the shared model came within one minute of 364 out of 744 dawn and nightfall times. Choosing a separate coefficient for each city using June alone raised that to 631. This requires local observations, so the library keeps the shared rule.", "Temmuz ve Ağustos 2027’de ortak model, 744 imsak ve yatsı vaktinin 364’ünde takvime en fazla bir dakika farkla yaklaştı. Her şehrin katsayısını kendi haziran takvimiyle belirlediğimizde bu sayı 631’e çıktı. Bu işlem yerel gözlem gerektirdiği için kütüphane ortak kuralı kullanıyor.")}</p>
 <a href="${repo}/blob/main/research/calendar-free.md#summer-twilight-isolated-from-daytime-events">${t("Read the summer experiment ↗", "Yaz araştırmasının ayrıntıları ↗")}</a>
 <h2>${t("What we tested", "Neyi sınadık?")}</h2>
 <p>${t("We compared six daily events across 13 cities in 2027. The rules above are our estimates. The study cannot establish Diyanet’s internal calculation rules or predict accuracy in other years.", "2027 boyunca 13 şehirde her gün altı vakti karşılaştırdık. Buradaki kurallar kendi tahminlerimizdir. Bu çalışma Diyanet’in kullandığı iç kuralları doğrulamaz. Başka yıllardaki hata payı değişebilir.")}</p>
 <a href="${repo}/tree/main/research">${t("Research notes and code ↗", "Araştırma notları ve kod ↗")}</a></div>`;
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
  document.title = main.querySelector("h1").textContent + " · AzanAir";
}
document.getElementById("lang").onclick = () => {
  tr = !tr;
  show();
};
show();
