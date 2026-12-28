// Static release comparison. Keep the published map and calculator independent.
const regionNames = {
  en: new Intl.DisplayNames("en", { type: "region" }),
  tr: new Intl.DisplayNames("tr", { type: "region" }),
};
const esc = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const foldReview = value => value.toLowerCase().normalize("NFD")
  .replace(/\p{M}/gu, "").replaceAll("ı", "i").replaceAll("ł","l").replaceAll("ø","o")
  .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const reviewRows = catalogReview.map(r => ({
  ...r, search: foldReview([r.id,r.code,r.old,r.prior,r.latin,r.label,r.zone,r.was,
    regionNames.tr.of(r.code),regionNames.en.of(r.code),...Object.values(r.translations)].join(" "))
})).sort((a,b) => b.days-a.days || a.label.localeCompare(b.label,"en"));
const contains = {
  names: r => !!r.prior,
  zone: r => r.zone !== r.was,
  clock: r => r.days > 0,
  point: r => !!r.prev,
  far: r => r.initialKm > 10,
  translation: r => Object.keys(r.translations).length > 0,
  all: () => true
};
const counts = Object.fromEntries(Object.entries(contains).map(([k,f])=>[k,reviewRows.filter(f).length]));
const ianaTable = "https://data.iana.org/time-zones/tzdb-2026f/zone1970.tab";
const ianaAsia = "https://data.iana.org/time-zones/tzdb-2026f/asia";
const zoneEvidence = () => ({
  "5RGVA": [t("The Almaty region identifies Aqshi in Ile District. The previous point was in Kostanay. Both zones use UTC+5 in 2027.", "Almatı bölgesi bilgisi İle ilçesindeki Aqshi köyünü işaret ediyor. Önceki nokta Kostanay’daydı. İki bölge de 2027’de UTC+5 kullanıyor."), "https://www.gov.kz/org/ile-kurti/press/news/details/1310742"],
  "7X5UZ": [t("Allende, Coahuila follows the seasonal border rule. In 2027 the clock is one hour ahead from March 14 to November 7.", "Coahuila’daki Allende sınır bölgesinin yaz saati kuralına tabi. 2027’de 14 Mart’ta saat bir saat ileri alınır, 7 Kasım’da geri döner."), "https://www.diputados.gob.mx/LeyesBiblio/pdf/LHHEUM.pdf#page=2"],
  AP9XQ: [t("Govi-Altai follows Ulaanbaatar time (UTC+8).", "Govi-Altay, Ulan Batur saatini (UTC+8) kullanıyor."), ianaAsia],
  SCQ3F: [t("Zavkhan follows UTC+8. The two Uliastai points have separate IDs.", "Zavhan UTC+8 kullanıyor. İki Uliastay noktası ayrı kimliklerle korunuyor."), ianaAsia],
  X7QJT: [t("The second Uliastai point also falls in Zavkhan, outside the Hovd zone.", "İkinci Uliastay noktası da Hovd saat diliminin dışında, Zavhan’da."), ianaAsia],
  "4FES9": [t("Chiapas follows central Mexico. Mérida covers Campeche and Yucatán.", "Chiapas, Orta Meksika bölgesinde. Mérida saat dilimi Campeche ve Yucatán’ı kapsıyor."), ianaTable],
  H3X82: [t("Tabasco uses the central Mexico zone, outside the Mérida area.", "Tabasco, Mérida bölgesinin dışında ve Orta Meksika saat diliminde."), ianaTable],
  GVE6L: [t("San Luis Potosí falls outside the states assigned to Monterrey.", "San Luis Potosí, Monterrey saat dilimine bağlı eyaletler arasında değil."), ianaTable],
  UAE2Z: [t("IANA groups Durango with Monterrey.", "IANA, Durango’yu Monterrey saat dilimine bağlıyor."), ianaTable],
  "5CN9D": [t("The former Kuropatkino is now Lalmikor in Jizzakh, eastern Uzbekistan.", "Eski Kuropatkino’nun güncel adı Lalmikor. Yerleşim Özbekistan’ın doğusunda, Cizzah’ta."), "https://gov.uz/qr/gallaorol/news/view/214405"],
  NBSQD: [t("IANA uses Asia/Bangkok for northern Vietnam’s clock history since 1970.", "IANA, Kuzey Vietnam’ın 1970’ten itibaren saat geçmişi için Asia/Bangkok kullanıyor."), ianaAsia]
});
const pointReasons = () => ({
  "6EXGM": t("The old point was near Río Branco, which also had the name Artigas.", "Eski nokta, geçmişte Artigas adıyla da anılan Río Branco yakınındaydı."),
  "5QK8Z": t("The K qualifier identifies Gaisberg in Carinthia.", "K kısaltması Karintiya’daki Gaisberg’i işaret ediyor."),
  JLG4N: t("Kept the Oregon locality. The name match was a county in California.", "Oregon’daki yerleşim korundu. Ad eşleşmesi Kaliforniya’daki bir ilçeye aitti."),
  Y4Z9C: t("The point is in Xinxiang city. The name match was Xinxiang County.", "Nokta Xinxiang kentinde. Eşleşme aynı adlı ilçeye aitti."),
  KB7X6: t("The point is near central Yuanjiang. The other marker represents the wider district.", "Nokta Yuanjiang merkezine yakın. Diğer işaret daha geniş idari alanı temsil ediyor."),
  UQ4RN: t("The mapped seat of Dulan County is near the existing point.", "Dulan’ın haritadaki ilçe merkezi mevcut noktaya yakın."),
  VKWB9: t("The northern match was Verkhnyaya Teberda, a separate settlement.", "Kuzeydeki eşleşme ayrı bir yerleşim olan Verhnyaya Teberda’ya aitti."),
  A4SH6: t("The point is close to the center of Pembroke Pines. The other marker is farther east.", "Nokta Pembroke Pines merkezine yakın. Diğer işaret daha doğuda."),
  AF7WJ: t("This record represents the entire Hong Kong SAR, including the mainland.", "Kayıt, ana kara dahil Hong Kong Özel İdari Bölgesi’nin tamamını kapsıyor."),
  QWGZH: t("The point represents the entire city-state of Singapore.", "Nokta Singapur şehir devletinin tamamını temsil ediyor."),
  A4CDX: t("Selected the Hizan district seat. Gürece is a separate village.", "Hizan ilçe merkezi seçildi. Gürece ayrı bir köy."),
  XBKTW: t("The district seat is now near Karaotlak, east of Old Halfeti.", "Bugünkü ilçe merkezi Eski Halfeti’nin doğusunda, Karaotlak yakınında."),
  MSAVZ: t("Selected the lakeside town center. A namesake village lies southeast.", "Göl kıyısındaki ilçe merkezi seçildi. Aynı adlı köy güneydoğuda kalıyor."),
  XQBBH: t("The new point marks Laçın town within the larger district.", "Yeni nokta Laçın ilçesinin içindeki şehir merkezini gösteriyor."),
  "97U56": t("Selected a point near Yongin City Hall.", "Yongin belediye binasına yakın bir nokta seçildi."),
  YMAQP: t("Selected a point near Pocheon City Hall.", "Pocheon belediye binasına yakın bir nokta seçildi."),
  "2JKQL": t("Horsens was the former name of Langholt near Aalborg.", "Aalborg yakınındaki Langholt’un eski adı Horsens’ti."),
  "5LVNT": t("Vejle was the county qualifier. The new point is in Horsens.", "Vejle eski idari bölgeyi belirtiyordu. Yeni nokta Horsens’te."),
  K8LTR: t("Ölsnitz is the stream in Moschendorf.", "Ölsnitz, Moschendorf’taki derenin adı."),
  WPX6X: t("Selected the Jayyl village in Chüy. Bishkek remains searchable.", "Çüy’deki Cayıl ilçesine bağlı köy seçildi. Bişkek adıyla arama korunuyor."),
  R9ZLM: t("Selected the At-Bashy village. Kochkor has a namesake.", "At-Başı’ndaki köy seçildi. Koçkor’da aynı isimde bir köy var."),
  R42R9: t("The old point marked a stream. IANA kept Bayan-Ölgii in Asia/Hovd (UTC+7) when it clarified the zone in 2024b.", "Eski nokta dereyi gösteriyordu. IANA, 2024b sürümünde bölge tanımını güncellerken Bayan Ölgii’yi Asia/Hovd (UTC+7) içinde tuttu."),
  X4PUU: t("The settlement is in the Northern Territory.", "Yerleşim Kuzey Toprakları’nda."),
  "7JTUW": t("Asbach and Lanzing are distinct hamlets in Pfarrkirchen.", "Asbach ve Lanzing, Pfarrkirchen’deki iki ayrı yerleşim."),
  "8553R": t("The old point was near Çitlice in Korgan. The new point is the Kabataş district center.", "Eski nokta Korgan’daki Çitlice yakınındaydı. Yeni nokta Kabataş ilçe merkezi."),
  U6DSF: t("Moved from near Kılıç in Çiftlikköy to Altınova town.", "Çiftlikköy’e bağlı Kılıç yakınından Altınova merkezine taşındı."),
  KVNCX: t("Added in 1.1.0 at Al Jabalīyah.", "1.1.0’da Al Jabalīyah konumuyla eklendi.")
});
const requested = new URLSearchParams(location.search).get("id");
let query = reviewRows.some(r=>r.id===requested) ? requested : "";
let view = query ? "all" : "names", country = "", page = 0;
const pageSize = 12;
const countryName = code => regionNames[tr ? "tr" : "en"].of(code);
const source = (url,text) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(text)} ↗</a>`;
function reviewItem(r, reasons, zones) {
  const change = (a,b) => `<span class="prior">${esc(a)}</span><strong>${esc(b)}</strong>`;
  const coords = xy => xy.join(", ");
  const translated = Object.entries(r.translations).map(([key,v])=>`<span><b>${key.toUpperCase()}</b> <bdi>${esc(v)}</bdi></span>`);
  const links = [...r.sources];
  if (zones[r.id]) links.unshift(zones[r.id][1]);
  if (["R42R9","SCQ3F","X7QJT","AP9XQ"].includes(r.id))
    links.unshift("https://lists.iana.org/hyperkitty/list/tz%40iana.org/message/OSNAR56SLKYIRPFPITFHKHLETBSTYOOS/",ianaTable);
  if (zones[r.id] && !links.includes(ianaTable)) links.push(ianaTable);
  const why = zones[r.id]?.[0] || reasons[r.id] || (r.prev
    ? r.initialKm && r.code==="TR" ? t("Selected the district seat in ","İlçe merkezi seçildi · ")+esc(r.label.split(" · ")[1]) : t("The new point represents the named settlement.", "Yeni nokta adı geçen yerleşimi temsil ediyor.")
    : r.kind === "review" ? t("Checked separately using local sources.", "Yerel kaynaklarla ayrıca incelendi.")
    : t("Display spelling and regional labels reviewed.", "Yazım ve bölge adları gözden geçirildi."));
  return `<tr><td><strong><bdi>${esc(r.label.split(" · ")[0])}</bdi></strong>
    ${r.latin !== r.label.split(" · ")[0] ? `<span><bdi>${esc(r.latin)}</bdi></span>` : ""}
    <span>${esc(countryName(r.code))} · ${r.id}</span></td>
    <td>${view === "names" ? change(r.prior,r.label) : view === "all" ? change(r.old,r.label) : ""}
    ${contains.zone(r) ? change(r.was,r.zone) : esc(r.zone)}
    ${contains.zone(r) ? `<small>${r.days ? t("+1 hour on "+r.days+" days",r.days+" gün +1 saat") : t("No clock change","Saat farkı yok")} · 2027</small>` : ""}
    ${r.prev ? change(coords(r.prev),coords(r.xy)) : `<span>${coords(r.xy)}</span>`}</td>
    <td>${why}
    ${r.initialKm ? `<span>${t("Initial name match","İlk ad eşleşmesi")} · ${fmt(r.initialKm)} km</span>` : ""}
    ${r.initialKm ? `<small>${r.prev ? t("Point updated","Konum güncellendi") : t("Point retained","Konum korundu")}</small>` : ""}
    <details><summary>${t("Names and sources","Adlar ve kaynaklar")}</summary>
    ${["all","names"].includes(view) ? "" : change(r.old,r.label)}${translated.join("")}
    <div class="review-links">${[...new Set(links)].map(url=>source(url,new URL(url).hostname.replace(/^www\./,""))).join(" ")}</div>
    </details></td></tr>`;
}
mount(()=>{
  const categories = {names:t("Names changed since 1.2.0","1.2.0’dan beri değişen adlar"),zone:t("Time zones","Saat dilimleri"),clock:t("Clock changes","Saati değişenler"),point:t("Coordinates","Koordinatlar"),translation:t("Translations","Çeviriler"),far:t("Distance review","Mesafe incelemesi"),all:t("All names","Tüm adlar")};
  const countries = [...new Set(reviewRows.map(r=>r.code))].sort((a,b)=>countryName(a).localeCompare(countryName(b),tr?"tr":"en"));
  main.innerHTML=heading(`<a href="${urlFor("libraries.html")}#location-catalog">← Location Catalog</a> · ${t("Release notes","Sürüm notları")}`,
    t("Location catalog review","Konum kataloğu incelemesi"),
    t("The 1.4.2 preview corrects eleven points, including Brooklyn in Cattaraugus County. All 8,490 IDs, names, country codes and time zones are preserved. Android and iOS read the same data from signed AZLC 33 files offline.",
      "1.4.2 önizlemesinde Cattaraugus’taki Brooklyn dahil 11 nokta düzeltildi. 8.490 kimlik, ad, ülke kodu ve saat dilimi korundu. Android ve iOS aynı veriyi çevrimdışı olarak imzalı AZLC 33 dosyalarından okuyor."))+
    `<section class="panel" id="review">
    <div class="tools">${Object.entries(categories).map(([k,label])=>`<button data-filter="${k}">${label} · ${fmt(counts[k])}</button>`).join("")}</div>
    <div class="review-filters">
      <label>${t("Search records","Kayıtlarda ara")}<input type="search" id="findRecord" placeholder="${t("Place, old name, zone or ID","Yer, eski ad, saat dilimi veya kimlik")}"></label>
      <label>${t("Country or territory","Ülke veya bölge")}<select id="reviewCountry"><option value="">${t("All countries","Tüm ülkeler")}</option>${countries.map(c=>`<option value="${c}">${esc(countryName(c))}</option>`).join("")}</select></label>
    </div>
    <p id="reviewCount" aria-live="polite"></p>
    <table><thead><tr><th>${t("Location","Yer")}</th><th>${t("Zone and coordinates","Saat dilimi ve koordinatlar")}</th><th>${t("Evidence and sources","Gerekçe ve kaynaklar")}</th></tr></thead><tbody id="reviewBody"></tbody></table>
    <div class="tools"><button id="reviewPrev">← ${t("Previous","Önceki")}</button><button id="reviewNext">${t("Next","Sonraki")} →</button><button id="reviewReset">${t("Clear filters","Filtreleri temizle")}</button></div></section>
    <section class="panel"><h2>${t("Release history","Sürüm geçmişi")}</h2>
    <p>${t("Version 1.0.0 contained 8,489 records. Version 1.1.0 added Darh Obası in Syria (KVNCX). All earlier records stayed unchanged.", "1.0.0 sürümünde 8.489 kayıt vardı. 1.1.0’da Suriye’deki Darh Obası (KVNCX) eklendi. Önceki kayıtların tümü aynı kaldı.")}</p>
    <p>${t("The ambiguous Villefranche entry was never counted as a third city. Villefranche-sur-Saône (BLH9T) and Villefranche-de-Rouergue (6SWT6) are both retained.", "Hangi şehri belirttiği belirsiz olan Villefranche için üçüncü bir kayıt açılmadı. Villefranche-sur-Saône (BLH9T) ve Villefranche-de-Rouergue (6SWT6) korundu.")} ${source("https://github.com/AzanAir/location-catalog/blob/v1.1.0/LOCATION-REVIEW.md",t("Release notes","Sürüm notları"))}</p>
    <h2>${t("Reading the results","Sonuçları yorumlarken")}</h2>
    <p>${t("The names filter compares labels with 1.2.0. Other comparisons start at 1.1.0. Bold values show the 1.4.2 preview. Name edits include capitalization and spelling. Filters overlap. Coordinates are latitude, longitude. A district point can differ from a town center.", "Değişen adlar filtresi adları 1.2.0 ile karşılaştırır. Diğer karşılaştırmalar 1.1.0’dan başlar. Kalın değerler 1.4.2 önizlemesine ait. Ad düzenlemeleri büyük harf ve yazım değişikliklerini de kapsıyor. Bir kayıt birden çok filtrede görünebilir. Koordinatlar enlem, boylam sırasıyla veriliyor. İlçe noktası şehir merkezinden farklı olabilir.")}</p>
    <p>${t("In the 1.2.0 review, for 8,467 records a current name, translation or old spelling matched a GeoNames entry in the same country within about 65 km. We checked the other 23 separately. We reviewed 67 initial matches over 10 km away. We updated 59 points and kept eight. The distance is to the original name match.", "1.2.0 incelemesinde 8.467 kaydın güncel adı, çevirisi veya eski yazımı aynı ülkede yaklaşık 65 km içinde bir GeoNames kaydıyla eşleşti. Kalan 23 kaydı ayrıca inceledik. İlk eşleşmesi 10 km’den uzak olan 67 noktayı inceledik. 59’unu güncelledik, sekizini koruduk. Mesafe ilk ad eşleşmesine göre ölçüldü.")}</p>
    <p>${t("We compared local UTC offsets at noon UTC every day in 2027. Four records change clocks. Seven only change zone identifiers. In overlapping areas we retained Beijing time in Xinjiang and the observed UTC+3 in Abkhazia.", "2027’nin her günü UTC 12.00’de yerel saat farklarını karşılaştırdık. Dört kayıtta yerel saat, yedisinde yalnızca saat dilimi kimliği değişiyor. Çakışan bölgelerde Sincan’da Pekin saatini, Abhazya’da fiilen kullanılan UTC+3’ü koruduk.")}</p>
    <div class="review-links">${source("https://github.com/AzanAir/location-catalog/blob/main/research/names-1.3.csv",t("Name sources","Ad kaynakları"))} ${source(ianaTable,"IANA 2026f")} ${source("https://github.com/evansiroky/timezone-boundary-builder/releases/tag/2026f","Timezone Boundary Builder")} ${source("https://www.openstreetmap.org/copyright","© OpenStreetMap · ODbL")} ${source("https://www.geonames.org/","GeoNames · CC BY 4.0")}</div></section>`;
  const reasons = pointReasons(), zones = zoneEvidence();
  const search = byId("findRecord"), select = byId("reviewCountry");
  search.value=query;
  select.value=country;
  function refresh(){
    const words=foldReview(query).split(" ");
    const rows=reviewRows.filter(r=>contains[view](r)&&(!country||country===r.code)&&words.every(word=>r.search.includes(word)));
    const from=page*pageSize, slice=rows.slice(from,from+pageSize);
    byId("reviewBody").innerHTML=slice.map(r=>reviewItem(r,reasons,zones)).join("");
    byId("reviewCount").textContent=rows.length ? `${fmt(from+1)}–${fmt(from+slice.length)} / ${fmt(rows.length)} · ${categories[view]}` : t("No matches in this filter. Try All names.","Bu filtrede sonuç yok. Tüm adlar seçeneğini deneyin.");
    byId("reviewPrev").disabled=!page;
    byId("reviewNext").disabled=from+pageSize>=rows.length;
    for(const button of main.querySelectorAll("[data-filter]"))button.setAttribute("aria-pressed",button.dataset.filter===view);
  }
  for(const button of main.querySelectorAll("[data-filter]"))button.onclick=()=>{view=button.dataset.filter;page=0;refresh()};
  search.oninput=()=>{query=search.value;page=0;refresh()};
  select.onchange=()=>{country=select.value;page=0;refresh()};
  byId("reviewReset").onclick=()=>{query=country=search.value=select.value="";page=0;view="all";refresh()};
  for(const [id,step] of [["reviewPrev",-1],["reviewNext",1]])byId(id).onclick=()=>{page+=step;refresh();byId("review").scrollIntoView()};
  refresh();
});
