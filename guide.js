const el = (id) => document.getElementById(id);
let tr = language;
const t = (en, turkish) => (tr ? turkish : en);
const slots = () =>
  t(
    ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"],
    ["Sabah", "Güneş", "Öğle", "İkindi", "Akşam", "Yatsı"],
  );
el("profile").replaceChildren(
  ...examples.map(
    (r) =>
      new Option(
        {
          mwl: "MWL",
          isna: "ISNA",
          jakim: "JAKIM",
          "umm-al-qura": "Umm al-Qura",
          kemenag: "Kemenag",
        }[r.method] || r.method[0].toUpperCase() + r.method.slice(1),
        r.method,
      ),
  ),
);
const initial = new URLSearchParams(location.search).get("method");
if (examples.some((x) => x.method === initial)) el("profile").value = initial;
function update() {
  const {
    times,
    policy: p,
    hanafi,
    method,
  } = examples[el("profile").selectedIndex];
  const row = times.slice();
  if (el("rule").value === "hanafi") row[3] = hanafi;
  el("times").innerHTML = slots()
    .map((name, i) => `<div>${name}<b>${row[i]}</b></div>`)
    .join("");
  const rules = [
    t("Fajr", "Sabah") + " " + p.fajr + "°",
    t("Isha", "Yatsı") +
      " " +
      (p.isha
        ? p.isha + "°"
        : t(
            p.afterSunset + " min after sunset",
            "gün batımından " + p.afterSunset + " dk sonra",
          )),
  ];
  if (p.noonDelay)
    rules.push(t("Dhuhr", "Öğle") + " +" + p.noonDelay + t(" min", " dk"));
  if (p.maghribDelay)
    rules.push(
      t("Maghrib", "Akşam") + " +" + p.maghribDelay + t(" min", " dk"),
    );
  if (p.maghribAngle)
    rules.push(t("Maghrib", "Akşam") + " " + p.maghribAngle + "°");
  if (method === "moonsighting")
    rules.push(t("Seasonal limits", "Mevsimsel sınırlar"));
  el("policy").textContent = rules.join(" · ");
}
function render() {
  document.documentElement.lang = t("en", "tr");
  navigation(tr);
  document.title = t("Calculation guide", "Hesaplama rehberi") + " · AzanAir";
  el("back").textContent = t(
    "Explore all methods →",
    "Tüm yöntemleri inceleyin →",
  );
  el("back").href = "methods/index.html?lang=" + t("en", "tr");
  el("issue").textContent = t(
    "A field guide  /  21 methods",
    "Hesaplama rehberi  /  21 yöntem",
  );
  el("title").textContent = t(
    "One sky, different times",
    "Aynı gökyüzü, farklı vakitler",
  );
  el("lead").textContent = t(
    "Keep the date and place fixed. Change the method or the shadow rule to see which times move. These calculations are examples for study.",
    "Tarih ve yer aynı kalsın. Hesap yöntemini veya gölge kuralını değiştirerek hangi vakitlerin kaydığını gözlemleyin. Saatler eğitim amaçlı örneklerdir.",
  );
  el("example").textContent = t(
    "Istanbul · 15 March 2027",
    "İstanbul · 15 Mart 2027",
  );
  el("method").textContent = t("Calculation method", "Hesap yöntemi");
  el("shadow").textContent = t("Asr shadow rule", "İkindi gölge kuralı");
  const rule = el("rule").value;
  el("rule").replaceChildren(
    new Option(t("Standard · 1×", "Standart · 1×"), "standard"),
    new Option(t("Hanafi · 2×", "Hanefî · 2×"), "hanafi"),
  );
  el("rule").value = rule || "standard";
  const chapters = [
    [
      t(
        "Why can dawn move by 16 minutes?",
        "Sabah vakti neden 16 dakika değişti?",
      ),
      t(
        "In the example above, MWL gives 05:45 and ISNA gives 06:01. The Sun reaches 18° below the horizon before it reaches 15° on its way up. Both calculations give the same sunrise.",
        "Yukarıdaki örnekte MWL sabahı 05.45, ISNA ise 06.01 olarak hesaplıyor. Güneş yükselirken ufkun 18° altından, 15° altına göre daha önce geçiyor. İki yöntemde de güneş aynı saatte doğuyor.",
      ),
      t(
        "For solar altitude h, latitude φ and solar declination δ, the hour angle H satisfies cos H = (sin h − sin φ sin δ) / (cos φ cos δ). One degree of hour angle represents four minutes. A degree of altitude has no fixed duration. If the ratio falls outside [−1, 1], the Sun never reaches that altitude that day.",
        "Güneş yüksekliği h, enlem φ, Güneş’in deklinasyonu δ ise saat açısı H için cos H = (sin h − sin φ sin δ) / (cos φ cos δ). Saat açısının her derecesi dört dakikadır. Yükseklik açısının bir derecesi ise sabit bir süreye karşılık gelmez. Oran [−1, 1] dışındaysa Güneş o gün bu yüksekliğe ulaşmaz.",
      ),
    ],
    [
      t("Which dawn time is being compared?", "İmsak ve sabah aynı alan mı?"),
      t(
        "A timetable may label the dawn event Imsak. The library also has an optional-use early reminder field. Comparing these two fields directly can introduce a ten-minute difference.",
        "Bir takvim sabah vaktinin başlangıcını imsak olarak gösterebilir. Kütüphanedeki erken hatırlatma alanını bu vakitle karşılaştırırsanız on dakikalık yapay bir fark oluşabilir.",
      ),
      t(
        "In the 21 profiles, imsak = fajr − 10 min. The table shows fajr. The Türkiye experiment assigns both fields to dawn. The Diyanet study compares published Imsak to fajr.",
        "21 profilde imsak = fajr − 10 dk. Üstteki tablo fajr değerini gösterir. Türkiye deneyinde iki alan aynı vakti taşır. Diyanet karşılaştırmasında yayımlanan imsak ile fajr karşılaştırıldı.",
      ),
    ],
    [
      t("What changes in the afternoon?", "İkindi neden daha geç çıkabiliyor?"),
      t(
        "Imagine a one-metre pole. Measure its shadow at solar noon. The two rules wait for one or two more metres of shadow. In the MWL example, Asr moves from 16:34 to 17:24.",
        "Bir metrelik dik bir çubuğun güneş öğlesindeki gölgesini ölçün. İki hesap kuralı bu gölgeye bir ya da iki metre daha eklenmesini bekler. MWL örneğinde ikindi 16.34’ten 17.24’e kayar.",
      ),
      t(
        "For a noon shadow of s metres per metre of height, the target solar altitude is arctan(1 / (s + n)), with n = 1 or 2. Compare the same shadow rule before evaluating differences between engines.",
        "Birim boy başına öğle gölgesi s ise hedef Güneş yüksekliği arctan(1 / (s + n)) olur. n değeri 1 veya 2’dir. İki hesap motorunu karşılaştırırken aynı gölge kuralını seçmek gerekir.",
      ),
    ],
    [
      t("Why can Isha fall after midnight?", "Yatsı nasıl ertesi güne sarkar?"),
      t(
        "If sunset is 23:10, a 90-minute interval puts Isha at 00:40 the following day. In northern summers the sky may stay too bright for a chosen twilight angle. The method then needs a stated estimation rule.",
        "Gün batımı 23.10 ise 90 dakika sonraki yatsı ertesi gün 00.40 olur. Kuzeyde yazın gökyüzü seçilen alacakaranlık açısına ulaşacak kadar kararmayabilir. Bu durumda tahmin için hangi kuralın kullanıldığı belirtilmelidir.",
      ),
      t(
        "Umm al-Qura uses 90 minutes here, or 120 on a designated Ramadan evening. These durations start at sunset. Dated events preserve UTC minutes and the local day offset. Check that Isha precedes the next Imsak.",
        "Umm al-Qura profilinde gün batımından sonra 90 dakika, Ramazan gecesi olarak işaretlendiğinde 120 dakika eklenir. Tarihli sonuçlar UTC dakikasını ve yerel gün farkını korur. Yatsının sonraki imsaktan önce geldiği ayrıca kontrol edilir.",
      ),
    ],
    [
      t("What does a one-minute gap tell us?", "Bir dakika fark ne anlatır?"),
      t(
        "Two unrounded times just seconds apart can land on opposite sides of a rounding boundary. Locations within a city can also differ. A close match by itself cannot identify the reference coordinates.",
        "Aralarında birkaç saniye bulunan iki sonuç yuvarlama eşiğinin farklı taraflarında kalabilir. Aynı şehirde seçilen iki nokta da farklı sonuç verebilir. Yakın eşleşme, takvimin kullandığı koordinatı tek başına kanıtlamaz.",
      ),
      t(
        "The example point is 41.007107° N, 28.972182° E, Europe/Istanbul. In our daily solar model, shifting longitude east by 0.25° advances transit by one minute. Latitude affects daylight length and changes the morning and evening differently.",
        "Örnek nokta 41,007107° K, 28,972182° D, Europe/Istanbul. Günlük güneş modelinde boylamı 0,25° doğuya kaydırmak güneş öğlesini bir dakika erkene alır. Enlem ise gündüz uzunluğunu etkiler, sabah ve akşamı farklı yönlerde değiştirebilir.",
      ),
    ],
  ];
  el("chapters").innerHTML = chapters
    .map(
      ([title, text, detail]) =>
        `<article class="block"><h2>${title}</h2><p>${text}</p><details><summary>${t("Calculation details", "Hesabın ayrıntıları")}</summary><p>${detail}</p></details></article>`,
    )
    .join("");
  update();
}
el("profile").onchange = el("rule").onchange = update;
el("lang").onclick = () => {
  tr = !tr;
  render();
};
render();
