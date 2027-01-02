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
    ["suggestJakimIshaZone(options)",t("Suggests KTN01 or KTN02 for reviewed interior areas of Kota Bharu and Jeli. Confirm the zone with JAKIM. No suggestion outside coverage or for explicit selections.","Kota Bharu ve Jeli’nin incelenen iç kesimleri için KTN01 veya KTN02 önerir. Bölgeyi JAKIM’den doğrulayın. Kapsam dışında ve açık seçimlerde öneri vermez.")],
    ['jakimIshaZone: "KTN01" | "KTN02"',t("Version 0.7.0. Use a confirmed Kelantan zone for Isha only. Requires MY, Asia/Kuala_Lumpur and 2018–27, excluding 2021 for KTN02.","0.7.0 sürümü. Doğruladığınız Kelantan bölgesini yalnız yatsıda kullanır. MY, Asia/Kuala_Lumpur ve 2018–27 gerekir. KTN02 için 2021 hariç.")],
    ['moonsightingProfile: "white-standard" | "red-hanafi"',t("Options for the second Asr choice on dual-column calendars. White twilight with standard Asr or red twilight with Hanafi Asr. Both include +5/+3 minutes.","İki ikindi sütunlu takvimler için 0.7.0 sürümündeki ek seçenekler. Beyaz şafakla standart ikindi, kızıl şafakla Hanefî ikindi. İkisi de +5/+3 dakika içerir.")],
    ['moonsightingProfile: "general-standard"',t("General twilight, standard Asr, Dhuhr +5 minutes and Maghrib +3 minutes.","Genel şafak, standart ikindi, öğle +5 dakika ve akşam +3 dakika.")],
    ['moonsightingProfile: "method-0" | "method-1"',t("Hanafi Asr required. Choose General or white twilight respectively. Dhuhr +5 minutes and Maghrib +3 minutes.","Hanefî ikindi gerekir. Sırasıyla genel ve beyaz şafak kullanılır. Öğle +5 dakika ve akşam +3 dakika.")],
    ['moonsightingProfile: "method-2"',t("Red twilight, standard Asr, Dhuhr +5 minutes and Maghrib +3 minutes.","Kırmızı şafak, standart ikindi, öğle +5 dakika ve akşam +3 dakika.")],
    ['moonsightingProfile: "method-2-previous-night"',t("Method 2 with standard Asr. From 55° N the Fajr trial uses the previous local night when available.","Standart ikindiyle yöntem 2. Sabah denemesi 55° kuzeyden itibaren mümkünse önceki yerel geceyi kullanır.")],
    ['moonsightingProfile: "red-hanafi-local-asr"',t("Red twilight and Hanafi Asr. From 55° N this trial checks only the local two-shadow time. Estimated polar times stay unchanged.","Kızıl şafak ve Hanefî ikindi. Deneme 55° kuzeyden itibaren yalnızca yerel iki gölge saatini kontrol eder. Takdir edilen ikindi değişmez.")],
    ['moonsightingProfile: "method-2-local-asr"',t("Method 2 with standard Asr. From 55° N this trial checks local Asr only. Fajr stays unchanged.","Standart ikindiyle yöntem 2. Bu deneme 55° kuzeyden itibaren yalnızca yerel ikindiyi kontrol eder. Sabah değişmez.")],
    ["calculateOceanCountyTimetableTrial({date})",t("Local Asr trial for the Ocean County mosque, 2025–27.","Ocean County camisi için 2025–27 yerel ikindi denemesi.")],
    ["calculateSingaporeTimetableTrial({date})",t("Singapore · MUIS fasting dates for 2024–27 and a 2025 Asr estimate.","Singapur · 2024–27 MUIS oruç tarihleri ve 2025 ikindi tahmini.")],
    ["calculateMoscowTimetableTrial({date, mode, madhab})",t("Moscow · Ramadan samples in 2020 and 2021, all of 2025–26. Version 0.7.0 adds 1 January 2020–31 January 2027. The option retain-close keeps point times within one minute of the trial.","Moskova · 2020 ve 2021 Ramazan örnekleri ile 2025–26’nın tamamı. 0.7.0 sürümü 1 Ocak 2020–31 Ocak 2027 dönemini de kapsar. retain-close denemeye bir dakika içinde uyan nokta saatlerini korur.")],
    ['calculateKingstonTimetableTrial({date, guard: "dual"})',t("Kingston, Ontario · 2024–26. The optional guard checks Fajr against both DE421 and PyEphem.","Kingston, Ontario · 2024–26. Seçimlik denetim sabahı hem DE421 hem PyEphem ile karşılaştırır.")],
    ["calculateLisbonTimetableTrial({date})",t("Optional Lisbon dawn study for 2026–27.","Lizbon için 2026–27 sabah vakti denemesi.")],
    ["calculateMunichTimetableTrial({date, madhab})",t("Munich · Al-Ummah trial, December 2026 through 2028. Choose Asr explicitly.","Münih · Aralık 2026’dan 2028 sonuna kadar Al-Ummah denemesi. İkindi tercihini belirtin.")],
    ["calculateLondonTimetableTrial({date, madhab})",t("London inside the M25, 2023–32. Uses estimated local twilight intervals and either Asr rule.","M25 içindeki Londra, 2023–32. Yerel alacakaranlık sürelerini tahmin eder. İki ikindi seçeneği de desteklenir.")],
    ["calculateTunisiaTimetableTrial({date, site, madhab})",t("Fixed INM points for 2025–26. Version 0.7.0 adds Gafsa in 2027 and an optional Asr choice.","2025–26 için sabit INM noktaları. 0.7.0 sürümünde Kafsa için 2027 ve isteğe bağlı ikindi seçimi eklendi.")],
    ["calculateDohaTimetableTrial({date, madhab})",t("Doha catalog times with a historical Dhuhr margin from 26 June 2025.","26 Haziran 2025’ten itibaren tarihsel öğle payıyla Doha katalog vakitleri.")],
    ["calculateDawatDhuhrTrial({date, site})",t("Optional trial for Dhuhr only at eight Pakistani timetable sites. Returns an estimated event in local civil time.","Pakistan’daki sekiz çizelge noktası için yalnız öğle denemesi. 0.7.0 sürümünde yerel saatle tahmini vakit döndürür.")],
    ["calculateAmmanTimetableTrial({date, madhab, mode})",t("Two-point Amman/Zarqa trial. For Amman alone in 2025–27, sunrise-only keeps the five other city times.","Amman ve Zerka için iki noktalı deneme. Yalnız Amman’da 2025–27 için sunrise-only diğer beş şehir vaktini korur.")],
    ['regionalProfile: "tunisia-solar"',t("Omit the local Tunisia delays of seven minutes for Dhuhr and two for Maghrib. The tunis option applies both with standard Asr in Africa/Tunis.","Tunus’ta öğle için yedi ve akşam için iki dakikalık yerel payı kaldırır. tunis seçeneği Africa/Tunis’te standart ikindi ile iki payı da uygular.")],
    ['calculateMoroccoCatalogTrial({date, location, model: "elevation-sunrise"})',t("Compare standard sunrise with the elevation estimate at 15 Moroccan catalog points from 1 October 2026 through 9 January 2027. Other events keep their standard values. Omit model for the historical calendar replay.","1 Ekim 2026 ile 9 Ocak 2027 arasında Fas’taki 15 katalog noktasında standart doğuş ile rakım tahminini karşılaştırır. Diğer vakitler standart kalır. Geçmiş takvim hesabı için model alanını boş bırakın.")],
    ["calculateMoroccoTimetableTrial({date, latitude, longitude, observations})",t("After seven GMT days, keep sunrise and Maghrib within 60 seconds of the unrounded local estimate unchanged.","Yedi günlük GMT verisiyle yerel tahmine 60 saniye veya daha yakın olan doğuş ve akşamı korur.")],
    ["fitMoroccoHorizon({latitude, longitude, observations})",t("Estimate local horizons from seven consecutive dates with sunriseGMT and maghribGMT in HH:MM.","Yedi ardışık günün sunriseGMT ve maghribGMT değerleriyle yerel ufku tahmin eder. Saatleri GMT olarak HH:MM biçiminde girin.")],
    ["moroccoHorizon: {east, west}",t("Research only. Supply local eastern and western dips in degrees for Morocco.","Fas araştırması için doğu ve batı ufuk alçalmasını derece cinsinden girin.")],
    ['diyanetSouthernTwilight: "last-dawn"',t("Southern summer trial for world seasonal calculations with 17° Isha. Requires local sunrise and sunset. No official calendar score.","17° yatsı kullanan world seasonal hesapları için güney yazı denemesi. Yerel doğuş ve batış gerekir. Resmî takvim puanı yok.")],
    ["estimateAustinPrintedFajr({date})",t("Compare the 2024–25 printed dawn estimate with ISNA at the Austin study point.","Austin araştırma noktasındaki 2024–25 sabah baskı tahminini ISNA hesabıyla karşılaştırın.")],
    ["estimateKingstonPrintedFajr({date})",t("Compare 2026 printed dawn with ISNA at the Kingston centre.","Kingston merkezindeki 2026 takvim sabahını ISNA hesabıyla karşılaştırın.")],
    ["calculateDiyanetSpringTrial(options)",t("2027 spring transition below 60° N. Requires the seven preceding local timetable dates.","2027 ilkbahar geçişi için 60° kuzeyin altında önceki yedi yerel takvim günü gerekir.")],
    ["inspectDiyanetIsha(options)",t("World seasonal Isha estimate and a separate solar check at −16° or −17°.","World ve seasonal yatsı tahmini ile ayrı −16° veya −17° geçiş kontrolü.")],
    ["inspectDiyanetDawn(options)",t("World seasonal estimate and an independent −18° check. A missing or uncertain crossing has no solar clock.","World ve seasonal tahminiyle birlikte ayrı −18° kontrolü. Geçiş yoksa veya belirsizse astronomik saat verilmez.")],
    ['diyanetDawnTransition: "moving-sun"',t("Optional world seasonal reference-night trial for 48°–60° N. Only the 2027 sample has been checked against calendars.","48°–60° kuzey için seçimlik world ve seasonal referans gecesi deneyi. Yalnızca 2027 örneklemi takvimlerle karşılaştırıldı.")],
    ['diyanetDawnTransition: "autumn-retain-close"',t("World seasonal trial. Keep moving-sun-first for differences up to one minute, otherwise use autumn-dawn. Tested against 2027 calendars only.","Dünya mevsimsel deneyi. Bir dakikaya kadar moving-sun-first korunur, daha büyük farkta autumn-dawn kullanılır. Yalnızca 2027 takvimleriyle karşılaştırıldı.")],
    ['diyanetDawnTransition: "autumn-dawn"',t("Adds a polar autumn dawn continuity check to moving-sun-first. Calendar trial for world with seasonal estimates.","moving-sun-first seçeneğine kutup sonbaharında imsak sürekliliği kontrolü ekler. World ve seasonal için takvim deneyi.")],
    ['diyanetDawnTransition: "moving-sun-first"',t("World seasonal trial. Use pre-midnight only when the moving Sun leaves the reference ratio unchanged.","World ve seasonal deneyi. Hareketli Güneş referans oranını değiştirmezse gece yarısı kuralını uygular.")],
    ['diyanetDawnTransition: "pre-midnight"',t("World seasonal trial. Keep the date offset. The model can give a time without a physical −18° crossing.","World ve seasonal ile deneysel geçiş. Tarih farkını koruyun. Model gerçek −18° geçişi olmayan gecede de saat verebilir.")],
    ["calculateJakim2027CatalogTrial({date, location})",t("2027 preview for 29 verified Malaysian catalog entries.","Doğrulanmış 29 Malezya konumu için 2027 önizlemesi.")],
    ["calculateJakim2027Trial({date, area})",t("2027 only. Choose one of 24 e-Solat zones or nine Selangor districts. Optional eSolatZone checks the district code, e.g. SGR08 for Klang.","2027 için 24 e-Solat bölgesinden veya dokuz Selangor ilçesinden birini seçin. İsteğe bağlı eSolatZone ilçe kodunu doğrular. Klang için SGR08 kullanın.")],
    ["calculateJakimCatalogTrial({date, location})",t("Use an unchanged catalog record for one of 31 verified Malaysian cities in 2025 or 2026. Earlier coverage starts in 2014 for Kuala Lumpur, 2018 for Labuan (except August 2018), 2022 for Kota Bharu and 2023 for Klang, Sungai Petani and Kulim. Returns zone and events.","2025 ve 2026’da doğrulanmış 31 Malezya şehrinden birinin özgün katalog kaydını kullanın. Destek Kuala Lumpur için 2014, Labuan için 2018 (Ağustos 2018 hariç), Kota Bharu için 2022, Klang, Sungai Petani ve Kulim için 2023 yılında başlar. Bölge kodunu ve vakitleri verir.")],
    ["calculateJakimHistoricalZone({date, zone})",t("WLY01 from 2014, WLY02 from 2018 except August 2018, KTN01–02 in 2018–26 (except 1–23 April 2020 in KTN02), SGR01–03, KDH02 and KDH05 from 2023. Both Kedah zones use a monthly Asr estimate. KDH05 keeps the daily Asr near a rounding boundary and uses the later of two Fajr estimates. SGR01 also covers 2018–21 and skips 2022. In 2019 Fajr switches from 20° to 18° on 29 November in SGR01 and 30 November in WLY01 and WLY02. SGR01 is eight minutes earlier than e-Solat on 28 November. Only SGR03 in 2026 accepts site = bukit-jugra-summit. All end in 2026, with 20 more codes covering 2025–26 in the next release.","WLY01 için 2014–26, WLY02 için 2018 (Ağustos 2018 hariç), KTN01–02 için 2018–26 (KTN02’de 1–23 Nisan 2020 hariç), SGR01–03, KDH02 ve KDH05 için 2023 başlangıç yılı. İki Kedah bölgesinde ikindi için aylık tahmin kullanılır. KDH05 yuvarlama sınırında günlük ikindiyi korur ve iki imsak tahmininden geç olanı seçer. SGR01 için 2018–21 de destekleniyor, 2022 kapsam dışı. 2019’da sabah açısı SGR01’de 29 Kasım, WLY01 ve WLY02’de 30 Kasım itibarıyla 20°’den 18°’ye geçiyor. 28 Kasım’da SGR01 sonucu e-Solat’tan sekiz dakika erken. Yalnız SGR03 2026 için site = bukit-jugra-summit seçilebilir. Son yıl 2026. Sonraki sürümde 20 ek kod 2025–26 dönemini kapsıyor.")],
    ["calculateJakimZoneEvents({date, points, jakimRegion})",t("Preview. Supply Malaysian reference points. The zone uses earliest sunrise and latest prayer starts.","Önizleme. Malezya için referans noktalarını verin. Bölge hesabı en erken doğuş ve en geç namaz başlangıçlarını alır.")],
    ["calculatePrayerTimes(options)",t("HH:mm strings for a single day. Throws if an event crosses midnight.","Saatleri HH:mm biçiminde verir. Bir vakit gece yarısını aşarsa hata verir.")],
    ["explainPrayerEvents(options)",t("Inspect adjustments and rounding for stable methods.","Kararlı yöntemlerde düzeltmeleri ve yuvarlamayı inceleyin.")],
    ["calculateOvernightEvents(options)",t("Keep dates and adjust short nights across midnight.","Gece yarısını aşan kısa geceleri gün bilgisiyle hesaplar.")],
    ["calculateCheckedOvernightEvents(options, previousRamadanNight)",t("Pass the previous evening’s Ramadan status. Read events and imsakAtFajr when the advance reminder cannot fit.","Önceki akşamın Ramazan durumunu verin. Hatırlatma sığmadığında events ve imsakAtFajr alanlarını okuyun.")],
    ["isRamadanNight(date, { firstEvening, eidEve })",t("The 29 or 30 night window includes the first evening and excludes Eid eve.","29 veya 30 gecelik aralığa ilk akşam dahildir, bayram arifesi akşamı hariçtir.")],
    ["methods · isMethod(value)",t("List and validate the 21 lowercase method identifiers.","21 kararlı yöntemin küçük harfli kodlarını listeleyin ve doğrulayın.")],
    ["createCatalogCalculator(locations, countryAt?)",t("Calculate by ID or point. Local GPS also covers the reviewed interior of Oued Ailou in Gafsa for 2025–27 in development. In development, explicit local GPS mode can select the JAKIM Isha station for verified parts of Kota Bharu and Jeli in 2022–27. For 2025–26 version 0.7.0 adjusts Maghrib alone at the exact catalog records for Kairouan (6B3BY) and Bizerte (JL2RS). It uses a horizon dip for 68 m and 3 m respectively. INM has not confirmed this formula. In version 0.7.0, 25 exact catalog IDs use the committee’s five-minute Dhuhr and three-minute Maghrib margins in 2026–30. They keep General twilight and the selected Asr. Point calculations and explicit profiles are unchanged. Verified Doha, Gafsa and Kota Bharu IDs use local rules for reviewed years. Version 0.7.0 also adjusts sunrise at 15 Moroccan IDs from 1 October 2026 through 9 January 2027. Use catalogProfile: \"standard\" for point times.","Kimlik veya koordinat kullanır. 0.7.0 sürümünde yerel GPS 2025–27 için Kafsa’da Oued Ailou’nun incelenen iç kesimini de kapsar. 0.7.0 sürümünde yerel GPS profili açıkça seçilirse 2022–27 için Kota Bharu ve Jeli’nin doğrulanmış kesimlerinde JAKIM yatsı istasyonu seçilebilir. 0.7.0 sürümünde 2025–26 için Kayrevan (6B3BY) ve Bizerte (JL2RS) katalog kayıtlarında yalnız akşam değişir. Ufuk alçalması için sırasıyla 68 m ve 3 m kullanılır. INM bu formülü doğrulamadı. 0.7.0 sürümünde 2026–30 için doğrulanmış 25 katalog kimliğinde komitenin öğleye beş ve akşama üç dakikalık payı uygulanır. Genel şafak ve seçilen ikindi korunur. Koordinat hesabı ve açık profiller değişmedi. Doğrulanmış Doha, Kafsa ve Kota Bharu kimliklerinde incelenen yıllar için yerel kurallar geçerlidir. 0.7.0 sürümü ayrıca 1 Ekim 2026–9 Ocak 2027 arasında 15 Fas kimliğinde doğuş için rakımı kullanır. Nokta hesabı için catalogProfile: \"standard\" seçin.")],
    ["calculateDiyanetEstimate(options)",t("For worldwide estimates, set diyanetProfile to world and include countryCode. Choose seasonal for polar estimates.","Dünya genelinde tahmin için diyanetProfile alanını world seçin ve countryCode verin. Kutup takdiri için seasonal seçin.")]],
    [["locations",t("Array of { id, city, latitude, longitude, countryCode, timezone }. Keep the five-character ID as a string.","{ id, city, latitude, longitude, countryCode, timezone } dizisi. Beş karakterli kimliği metin olarak saklayın.")],
    ["locationNames(row)",t("Get the local name, Latin spelling and available translations.","Yerel adı, Latin yazımını ve mevcut çevirileri alın.")],
    ["displayCity(row, locale)",t("Show a translation when available. Otherwise use the local name or its Latin spelling for the selected language.","Varsa çeviriyi gösterir. Yoksa seçilen dile göre yerel adı veya Latin yazımını kullanır.")],
    ["localizedCity(row, locale)",t("Use a translated place name when available, otherwise keep the catalog spelling.","Varsa çevrilmiş yer adını, yoksa katalogdaki yazımı kullanır.")],
    ["createLocationSearch(locale)",t("Build a search function for IDs, local names, translations and older spellings.","Kimlik, yerel ad, çeviri ve eski yazımlarla arama yapacak bir işlev oluşturur.")],
    ["createCityLabeler(locale)",t("Distinguish places with the same name in search results.","Arama sonuçlarında aynı adlı konumları ayırt edin.")],
    ["createCountryLookup(rows, boundaries?)",t("Exact catalog points take priority. For other coordinates, supply your own GeoJSON or expect null.","Öncelik katalogla tam eşleşen koordinatlardadır. Diğer noktalar için kendi GeoJSON verinizi sağlayın. Aksi halde sonuç null olur.")]],
  ];
  const name=packages[selected], version=["0.7.0","1.4.2"][selected];
  const prayerSources = {"calculatePrayerEvents":"src/index.ts#L113","suggestJakimIshaZone":"src/index.ts#L134","jakimIshaZone":"src/index.ts#L44","moonsightingProfile":"src/index.ts#L46","calculateOceanCountyTimetableTrial":"src/index.ts#L1966","calculateSingaporeTimetableTrial":"src/index.ts#L1994","calculateMoscowTimetableTrial":"src/index.ts#L2067","calculateKingstonTimetableTrial":"src/index.ts#L2261","calculateLisbonTimetableTrial":"src/index.ts#L2199","calculateMunichTimetableTrial":"src/index.ts#L1888","calculateLondonTimetableTrial":"src/index.ts#L1903","calculateTunisiaTimetableTrial":"src/index.ts#L2025","calculateDohaTimetableTrial":"src/index.ts#L1870","calculateDawatDhuhrTrial":"src/index.ts#L1843","calculateAmmanTimetableTrial":"src/index.ts#L1938","regionalProfile":"src/index.ts#L54","calculateMoroccoCatalogTrial":"src/index.ts#L666","calculateMoroccoTimetableTrial":"src/index.ts#L638","fitMoroccoHorizon":"src/index.ts#L582","moroccoHorizon":"src/index.ts#L51","diyanetSouthernTwilight":"src/index.ts#L62","estimateAustinPrintedFajr":"src/index.ts#L2217","estimateKingstonPrintedFajr":"src/index.ts#L2239","calculateDiyanetSpringTrial":"src/index.ts#L338","inspectDiyanetIsha":"src/index.ts#L509","inspectDiyanetDawn":"src/index.ts#L499","diyanetDawnTransition":"src/index.ts#L60","calculateJakim2027CatalogTrial":"src/index.ts#L1805","calculateJakim2027Trial":"src/index.ts#L2339","calculateJakimCatalogTrial":"src/index.ts#L1781","calculateJakimHistoricalZone":"src/index.ts#L1663","calculateJakimZoneEvents":"src/index.ts#L1498","calculatePrayerTimes":"src/index.ts#L87","explainPrayerEvents":"src/index.ts#L562","calculateOvernightEvents":"src/index.ts#L1203","calculateCheckedOvernightEvents":"src/index.ts#L1347","isRamadanNight":"src/ramadan.ts#L7","methods":"src/methods.ts#L44","createCatalogCalculator":"src/index.ts#L258","calculateDiyanetEstimate":"src/index.ts#L281"};
  const catalogSources = ["index.mjs#L1","localize.mjs#L8","localize.mjs#L21","localize.mjs#L32","search.mjs#L9","search.mjs#L37","country.mjs#L53"];
  const repo = `https://github.com/AzanAir/${name}`;
  const downloads = `${repo}/releases/download/v${version}`;
  const file = `azanair-${name}-${version}.tgz`;
  const sourceUrl = i => selected === 0
    ? `${repo}/blob/v${version}/${prayerSources[entries[0][i][0].split(/\W/)[0]]}`
    : `${repo}/blob/v${version}/${catalogSources[i]}`;
  main.innerHTML=heading("AzanAir · API",t("Library guide","Kütüphane rehberi"),t("Choose a package to see how to install it, what to pass in and what you get back.","Kurulumu, örnek kodu, gerekli bilgileri ve sonuçları görmek için bir paket seçin."))+
    `<div class="library"><aside>${titles.map((n,i)=>`<a href="#${packages[i]}" ${i===selected?'aria-current="page"':""}>${n}</a>`).join("")}</aside>
    <article><small>@azanair/${name} · ${version}</small><h2>${titles[selected]}</h2><a href="${urlFor("status.html")}#${name}">${t("Changelog","Sürüm geçmişi")} →</a><p>${descriptions[selected]}</p>
    ${selected === 1 ? `<p><a href="${urlFor("catalog.html")}">${t("1.4.2 · changes since 1.1.0 and sources →","1.4.2 sürümü · 1.1.0 sonrası değişiklikler ve kaynaklar →")}</a></p>` : ""}
    <h3>${t("Install with npm","npm ile kurulum")}</h3>
    <p><a href="https://www.npmjs.com/package/@azanair/${name}/v/${version}">@azanair/${name} · npm v${version} ↗</a></p>
    <pre><code>npm install --save-exact @azanair/${name}@${version}</code></pre>
    <details><summary>${t("Offline installation","Çevrimdışı kurulum")}</summary>
    <p><a href="${downloads}/${file}">${t("Download the package","Paketi indir")} (.tgz)</a>
    ${name === "location-catalog" ? ` · <a href="${downloads}/locations.json">${t("Download locations.json","locations.json dosyasını indir")}</a>` : ""}
    · <a href="${repo}/releases/tag/v${version}">${t("Release notes and checksums","Sürüm notları ve dosya özetleri")}</a></p>
    <p>${t("Run this command in the folder containing the file.","Komutu dosyanın bulunduğu dizinde çalıştırın.")}</p>
    <pre><code>npm install ./${file}</code></pre></details>
    <div class="tools"><button id="js" aria-pressed="${!ts}">JavaScript</button><button id="ts" aria-pressed="${ts}">TypeScript</button><button id="copy">${t("Copy","Kopyala")}</button></div>
    <pre><code id="snippet"></code></pre>
    <p>${t("Output","Çıktı")} · <code>${["16:34 0","Europe/Istanbul TR"][selected]}</code></p>
    <h3>API · v${version}</h3>
    ${selected===0?`<p>${t("The calculator and API list use version 0.7.0. Check the installed version before using a new option.","Hesaplayıcı ve API listesi 0.7.0 sürümünü kullanır. Yeni seçenekleri kullanmadan önce kurulu sürümü kontrol edin.")} <a href="${repo}/blob/v${version}/docs/api.md">npm ${version} · API ↗</a> · <a href="${repo}/blob/main/CHANGELOG.md">${t("Changelog","Değişiklikler")} ↗</a></p>`:""}
    ${entries[selected].map(([key,desc],i)=>`<div class="entry"><code>${key}</code><a class="source" href="${sourceUrl(i)}">${t("Source","Kaynak")} ↗</a><p>${desc}</p></div>`).join("")}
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
