const packages=["prayer-times","location-catalog"];
let selected=Math.max(0,packages.indexOf(location.hash.slice(1)));
let ts=false;
const snippets = [
`import { calculatePrayerEvents } from "@azanair/prayer-times";

const day = calculatePrayerEvents({
  date: "2027-03-15",
  latitude: 41.007107,
  longitude: 28.972182,
  timezone: "Europe/Istanbul",
  method: "mwl"
});
console.log(day.asr.time, day.asr.dayOffset);`,
`import { locations, locationNames, displayCity, createCountryLookup } from "@azanair/location-catalog";

const city = locations.find(row => row.id === "BJU89");
if (!city) throw new Error("Unknown location");
console.log(locationNames(city), displayCity(city, "tr"));
const countryAt = createCountryLookup(locations);
console.log(city.timezone, countryAt(city.latitude, city.longitude));`
];
function renderLibrary(){
  const titles=["Prayer Times","Location Catalog"];
  const descriptions=[
    t("Calculate prayer times with dates in the local time zone. Works offline without a map.","Vakitleri tarihleriyle birlikte yerel saate göre hesaplayın. Harita veya internet gerekmez."),
    t("Search 8,490 places by stable ID. Each row supplies a name, coordinates, a two-letter code and an IANA zone.","Sabit kimliklerle 8.490 yer arasından seçim yapın. Her kayıtta ad, koordinat, iki harfli ülke kodu ve IANA saat dilimi bulunur."),
  ];
  const entries=[
    [["calculatePrayerEvents(options)",t("Returns time, dayOffset, utcMinute and estimation flags. Preserve the day when scheduling.","Saat, gün farkı, UTC dakikası ve tahmin bilgisini döndürür. Alarm kurarken gün farkını koruyun.")],
    ["calculatePrayerTimes(options)",t("HH:mm strings for a single day. Throws if an event crosses midnight.","Saatleri HH:mm biçiminde verir. Bir vakit gece yarısını aşarsa hata verir.")],
    ["explainPrayerEvents(options)",t("Inspect adjustments and rounding for stable methods.","Kararlı yöntemlerde düzeltmeleri ve yuvarlamayı inceleyin.")],
    ["calculateOvernightEvents(options)",t("Keep dates and adjust short nights across midnight.","Gece yarısını aşan kısa geceleri gün bilgisiyle hesaplar.")],
    ["calculateCheckedOvernightEvents(options, previousRamadanNight)",t("Pass the previous evening’s Ramadan status. Read events and imsakAtFajr when the advance reminder cannot fit.","Önceki akşamın Ramazan durumunu verin. Hatırlatma sığmadığında events ve imsakAtFajr alanlarını okuyun.")],
    ["isRamadanNight(date, { firstEvening, eidEve })",t("The 29 or 30 night window includes the first evening and excludes Eid eve.","29 veya 30 gecelik aralığa ilk akşam dahildir, bayram arifesi akşamı hariçtir.")],
    ["methods · isMethod(value)",t("List and validate the 21 lowercase method identifiers.","21 kararlı yöntemin küçük harfli kodlarını listeleyin ve doğrulayın.")],
    ["createCatalogCalculator(locations, countryAt?)",t("Build a reusable calculator for an ID or point.","Kimlik veya koordinatla çalışan bir hesaplayıcı oluşturur.")],
    ["calculateDiyanetEstimate(options)",t("For worldwide estimates, set diyanetProfile to world and include countryCode. Choose seasonal for polar estimates.","Dünya genelinde tahmin için diyanetProfile alanını world seçin ve countryCode verin. Kutup takdiri için seasonal seçin.")]],
    [["locations",t("Array of { id, city, latitude, longitude, countryCode, timezone }. Keep the five-character ID as a string.","{ id, city, latitude, longitude, countryCode, timezone } dizisi. Beş karakterli kimliği metin olarak saklayın.")],
    ["locationNames(row)",t("Get the local name, Latin spelling and available translations.","Yerel adı, Latin yazımını ve mevcut çevirileri alın.")],
    ["displayCity(row, locale)",t("Show a translation when available. Otherwise use the local name or its Latin spelling for the selected language.","Varsa çeviriyi gösterir. Yoksa seçilen dile göre yerel adı veya Latin yazımını kullanır.")],
    ["localizedCity(row, locale)",t("Use a translated place name when available, otherwise keep the catalog spelling.","Varsa çevrilmiş yer adını, yoksa katalogdaki yazımı kullanır.")],
    ["createLocationSearch(locale)",t("Build a search function for IDs, local names, translations and older spellings.","Kimlik, yerel ad, çeviri ve eski yazımlarla arama yapacak bir işlev oluşturur.")],
    ["createCityLabeler(locale)",t("Distinguish places with the same name in search results.","Arama sonuçlarında aynı adlı konumları ayırt edin.")],
    ["createCountryLookup(rows, boundaries?)",t("Exact catalog points take priority. For other coordinates, supply your own GeoJSON or expect null.","Öncelik katalogla tam eşleşen koordinatlardadır. Diğer noktalar için kendi GeoJSON verinizi sağlayın. Aksi halde sonuç null olur.")]],
  ];
  const name=packages[selected], version=["0.4.0","1.4.1"][selected];
  const npmVersion=["0.3.0","1.4.0"][selected];
  const sources=[
    ["src/index.ts#L85","src/index.ts#L59","src/index.ts#L130","src/index.ts#L317","src/index.ts#L412","src/ramadan.ts#L7","src/methods.ts#L38","src/index.ts#L90","src/index.ts#L109"],
    ["index.mjs#L1","localize.mjs#L8","localize.mjs#L21","localize.mjs#L32","search.mjs#L9","search.mjs#L37","country.mjs#L53"],
  ];
  const repo = `https://github.com/AzanAir/${name}`;
  const downloads = `${repo}/releases/download/v${version}`;
  const file = `azanair-${name}-${version}.tgz`;
  const sourceUrl = i => `${repo}/blob/v${version}/${sources[selected][i]}`;
  main.innerHTML=heading("AzanAir · API",t("Library guide","Kütüphane rehberi"),t("Choose a package to see how to install it, what to pass in and what you get back.","Kurulumu, örnek kodu, gerekli bilgileri ve sonuçları görmek için bir paket seçin."))+
    `<div class="library"><aside>${titles.map((n,i)=>`<a href="#${packages[i]}" ${i===selected?'aria-current="page"':""}>${n}</a>`).join("")}</aside>
    <article><small>@azanair/${name} · ${version}</small><h2>${titles[selected]}</h2><a href="${urlFor("status.html")}#${name}">${t("Changelog","Sürüm geçmişi")} →</a><p>${descriptions[selected]}</p>
    ${selected === 1 ? `<p><a href="${urlFor("catalog.html")}">${t("Changes since 1.1.0 and sources →","1.1.0 sonrası değişiklikler ve kaynaklar →")}</a></p>` : ""}
    ${npmVersion!==version ? `<p><a href="${downloads}/${file}">${t("Download from GitHub","GitHub’dan indir")} · v${version} (.tgz)</a></p><pre><code>npm install ./${file}</code></pre>` : ""}
    <h3>${t("Install with npm","npm ile kurulum")}</h3>
    <p><a href="https://www.npmjs.com/package/@azanair/${name}/v/${npmVersion}">@azanair/${name} · npm v${npmVersion} ↗</a></p>
    <pre><code>npm install --save-exact @azanair/${name}@${npmVersion}</code></pre>
    <details><summary>${t("Offline installation","Çevrimdışı kurulum")}</summary>
    <p><a href="${downloads}/${file}">${t("Download the package","Paketi indir")} (.tgz)</a>
    ${name === "location-catalog" ? ` · <a href="${downloads}/locations.json">${t("Download locations.json","locations.json dosyasını indir")}</a>` : ""}
    · <a href="${repo}/releases/tag/v${version}">${t("Release notes and checksums","Sürüm notları ve dosya özetleri")}</a></p>
    <p>${t("Run this command in the folder containing the file.","Komutu dosyanın bulunduğu dizinde çalıştırın.")}</p>
    <pre><code>npm install ./${file}</code></pre></details>
    <div class="tools"><button id="js" aria-pressed="${!ts}">JavaScript</button><button id="ts" aria-pressed="${ts}">TypeScript</button><button id="copy">${t("Copy","Kopyala")}</button></div>
    <pre><code id="snippet"></code></pre>
    <p>${t("Output","Çıktı")} · <code>${["16:34 0","Europe/Istanbul TR"][selected]}</code></p>
    <h3>API</h3>${entries[selected].map(([key,desc],i)=>`<div class="entry"><code>${key}</code><a class="source" href="${sourceUrl(i)}">${t("Source","Kaynak")} ↗</a><p>${desc}</p></div>`).join("")}
    <div class="actions"><a class="primary" href="${urlFor(selected?"map.html":"calculator.html")}">${t("Try it","Dene")} →</a><a href="${urlFor("status.html")}">${t("Versions and limits","Sürümler ve sınırlar")}</a></div></article></div>`;
  const snippet=byId("snippet");
  snippet.textContent=ts ? snippets[selected].replace(/const (day|city) =/,(_,key)=>"const "+key+": "+({day:"ReturnType<typeof calculatePrayerEvents>",city:"(typeof locations)[number] | undefined"})[key]+" =") : snippets[selected];
  byId("js").onclick=()=>{ts=false;renderLibrary()};
  byId("ts").onclick=()=>{ts=true;renderLibrary()};
  byId("copy").onclick=async()=>{
    try {await navigator.clipboard.writeText(snippet.textContent);byId("copy").textContent=t("Copied","Kopyalandı")}
    catch {window.getSelection().selectAllChildren(snippet);byId("copy").textContent=t("Select Copy","Kopyala seçin")}
  };
}
window.addEventListener("hashchange",()=>{selected=Math.max(0,packages.indexOf(location.hash.slice(1)));renderLibrary()});
mount(renderLibrary);
