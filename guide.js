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
  drawSky();
  const row = times.slice();
  if (el("rule").value === "hanafi") row[3] = hanafi;
  el("times").innerHTML = slots()
    .map((name, i) => `<div>${name}<b>${row[i]}</b></div>`)
    .join("");
  const rules = [
    t("Fajr", "Sabah") + " " + p.fajr.toLocaleString(t("en","tr")) + "°",
    t("Isha", "Yatsı") +
      " " +
      (p.isha
        ? p.isha.toLocaleString(t("en","tr")) + "°"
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
    rules.push(t("Maghrib", "Akşam") + " " + p.maghribAngle.toLocaleString(t("en","tr")) + "°");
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
    "Why do prayer times differ?",
    "Namaz vakitleri neden değişir?",
  );
  el("lead").textContent = t(
    "Try different methods and Asr rules for the same day in Istanbul. The times are examples for learning.",
    "İstanbul’da aynı gün için farklı yöntemleri ve ikindi kurallarını deneyin. Vakitler eğitim amaçlı örneklerdir.",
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
  const season = el("season").value;
  el("season").replaceChildren(
    new Option(t("June solstice", "Haziran gündönümü"), "23.44"),
    new Option(t("Equinox", "Ekinoks"), "0"),
    new Option(t("December solstice", "Aralık gündönümü"), "-23.44"),
  );
  el("season").value = season || "23.44";
  const chapters = [
    [
      t(
        "Why can dawn move by 16 minutes?",
        "Sabah vakti neden 16 dakika değişti?",
      ),
      t(
        "MWL gives 05:45 and ISNA gives 06:01. As the Sun rises, it reaches the MWL angle (18° below the horizon) before the ISNA angle (15°). Sunrise stays the same.",
        "MWL’ye göre sabah 05:45’te, ISNA’ya göre 06:01’de başlar. Güneş yükselirken önce ufkun 18° altından (MWL), sonra 15° altından (ISNA) geçer. Güneşin doğuş saati aynıdır.",
      ),
      t(
        "For solar altitude h, latitude φ and solar declination δ, the hour angle H satisfies cos H = (sin h − sin φ sin δ) / (cos φ cos δ). One degree of hour angle represents four minutes. A degree of altitude has no fixed duration. If the ratio falls outside [−1, 1], the Sun never reaches that altitude that day.",
        "Güneş yüksekliği h, enlem φ, Güneş’in deklinasyonu δ ise saat açısı H için cos H = (sin h − sin φ sin δ) / (cos φ cos δ). Saat açısının her derecesi dört dakikadır. Yükseklik açısının bir derecesi ise sabit bir süreye karşılık gelmez. Oran [−1, 1] dışındaysa Güneş o gün bu yüksekliğe ulaşmaz.",
      ),
    ],
    [
      t("Why can Imsak be 10 minutes earlier?", "İmsak ve sabah neden 10 dakika farklı olabilir?"),
      t(
        "Some calendars call the start of Fajr “Imsak”. In the 21 standard methods, the library uses “Imsak” for an optional reminder 10 minutes earlier.",
        "Takvimlerde imsak, sabah vaktinin başlangıcını gösterebilir. Kütüphanenin 21 standart yönteminde ise imsak, sabah vaktinden 10 dakika önceki isteğe bağlı hatırlatmadır.",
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
        "Bir metrelik dik bir çubuğun güneş öğlesindeki gölgesini ölçün. İki hesap kuralı bu gölgeye bir ya da iki metre daha eklenmesini bekler. MWL örneğinde ikindi 16:34’ten 17:24’e kayar.",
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
        "Gün batımı 23:10 ise 90 dakika sonraki yatsı ertesi gün 00:40 olur. Kuzeyde yazın gökyüzü seçilen alacakaranlık açısına ulaşacak kadar kararmayabilir. Bu durumda tahmin için hangi kuralın kullanıldığı belirtilmelidir.",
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
        `<article class="panel"><h2>${title}</h2><p>${text}</p><details><summary>${t("Calculation details", "Hesabın ayrıntıları")}</summary><p>${detail}</p></details></article>`,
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

// Illustrative daily curve at constant declination, in apparent solar time.
function drawSky() {
  const lat = +el("latitude").value,
    dec = +el("season").value,
    rad = Math.PI / 180;
  const p = examples[el("profile").selectedIndex].policy;
  const angle = p.fajr;
  const altitude = (h) =>
    Math.asin(
      Math.max(
        -1,
        Math.min(
          1,
          Math.sin(lat * rad) * Math.sin(dec * rad) +
            Math.cos(lat * rad) *
              Math.cos(dec * rad) *
              Math.cos((h - 12) * 15 * rad),
        ),
      ),
    ) / rad;
  const y = (a) => 138 - a * 1.35;
  const curve = Array.from(
    { length: 241 },
    (_, i) =>
      (i ? "L" : "M") +
      (52 + i * 2.35).toFixed(2) +
      " " +
      y(altitude(i / 10)).toFixed(2),
  ).join("");
  const low = altitude(0),
    high = altitude(12);
  el("skyTitle").textContent = t(
    "The Sun over 24 hours",
    "Güneş’in 24 saatlik yolu",
  );
  el("skyIntro").textContent = t(
    "Move the latitude slider or change the season. The dashed line shows the selected method’s dawn angle.",
    "Enlemi veya mevsimi değiştirin. Kesikli çizgi yukarıda seçtiğiniz yöntemin sabah açısını gösterir.",
  );
  el("latitudeLabel").textContent = t("Latitude", "Enlem") + " · " + lat + "°";
  el("seasonLabel").textContent = t("Season", "Mevsim");
  el("sky").innerHTML =
    `<rect width="640" height="138" fill="#e1efe8"/><rect y="138" width="640" height="152" fill="#0b4548"/>
 <g font-size="18"><text x="8" y="36" fill="#195550">80°</text><text x="15" y="130" fill="#195550">0°</text>
 <text x="6" y="${y(-angle) + 7}" fill="#ffda96">−${angle}°</text>
 <path stroke="#ffda96" stroke-width="2" stroke-dasharray="6 6" d="M56 ${y(-angle)}H622"/>
 <path d="${curve}" stroke="#c7842e" fill="none" stroke-width="4"/>
 <circle cx="334" cy="${y(high)}" r="8" fill="#ffd26f" stroke="#996526"/>
 ${[0, 6, 12, 18, 24].map((h) => `<text fill="white" text-anchor="middle" x="${52 + h * 23.5}" y="282">${h}h</text>`).join("")}</g>`;
  el("skyText").textContent =
    t(
      `At solar midnight the Sun is at ${low.toFixed(1)}°. `,
      `Güneşin gece yarısındaki yüksekliği ${low.toFixed(1).replace(".", ",")}°. `,
    ) +
    (low >= -angle || high <= -angle
      ? t(
          "The Sun does not cross the dawn angle. A twilight limit or a polar estimate may be needed.",
          "Güneş sabah açısını kesmiyor. Gece sınırı veya kutup tahmini gerekebilir.",
        )
      : t(
          "The rising Sun crosses the selected dawn angle.",
          "Güneş yükselirken seçili sabah açısını kesiyor.",
        ));
  const noon = 1 / Math.tan(high * rad),
    extra = el("rule").value === "hanafi" ? 2 : 1;
  el("shadowText").textContent =
    high > 0
      ? t(
          `A 1 m pole casts a ${noon.toFixed(2)} m shadow at solar noon. The selected Asr rule adds ${extra} m, giving a target of ${(noon + extra).toFixed(2)} m.`,
          `Güneş en yüksek noktadayken 1 metrelik çubuğun gölgesi ${noon.toFixed(2).replace(".", ",")} m olur. Seçtiğiniz kurala göre gölge ${extra} m daha uzayıp ${(noon + extra).toFixed(2).replace(".", ",")} m olduğunda ikindi başlar.`,
        )
      : t(
          "The Sun does not rise above the horizon in this model.",
          "Bu modelde Güneş ufkun üzerine çıkmıyor.",
        );
  el("skyNote").textContent = t(
    "This illustration uses solar time, a fixed declination and a geometric horizon. The Istanbul example above stays fixed.",
    "Çizim güneş saatini, sabit deklinasyonu ve geometrik ufku kullanır. Yukarıdaki İstanbul örneği sabit kalır.",
  );
  el("references").textContent = t(
    "Sources and equations",
    "Kaynaklar ve denklemler",
  );
  el("geometry").textContent = t(
    "Solar geometry in the code",
    "Koddaki güneş geometrisi",
  );
  el("policies").textContent = t(
    "AzanAir method rules",
    "AzanAir yöntem kuralları",
  );
}
el("latitude").oninput = el("season").onchange = drawSky;
