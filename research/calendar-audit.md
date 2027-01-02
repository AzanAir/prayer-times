# Takvim karşılaştırmalarını yenileme

Kaynak bağlantıları, kapsam ve örnekleme kararları [calendar-sources.mjs](calendar-sources.mjs) içinde yer alır. Kurum bağlantısı o kurumun her parametreyi onayladığını göstermez. Körfez için Bahreyn tablosu farklı kuralları gösteren bir kontroldür. Fransa’da UOIF adını bildiren hesaplayıcıyı kullandık. Roissy çizelgesini bölgesel hedefe katmadık. Değişen günlük sayfalar aynı tarihe geri dönmeyebilir. Ürdün için 1 Ocak satırındaki doğuş okuması belirsiz olduğundan yalnızca 2–4 Ocak kullanıldı.

## Çevrimdışı tekrar

Kaynak takvimleri siteye kopyalamayın. Her yöntem için özel bir klasörde başlıksız bir `<slug>.csv` dosyası hazırlayın. Yerel tarihin ardından altı başlangıç saati gelir. Eksik olay için tek tire kullanın. Son dört alan birlikte atlanırsa [study-points.json](study-points.json) içindeki örnek nokta kullanılır.

```text
YYYY-MM-DD,Fajr,Sunrise,Dhuhr,Asr,Maghrib,Isha,id,latitude,longitude,IANA_timezone
```

Saatleri 24 saatlik HH:mm biçiminde girin. İhtiyat amaçlı ayrı imsak, cemaat saati veya zeval sütununu ilgili namazın başlangıcı yerine koymayın. Örnek noktalar yerleşim veya bölgeyi temsil eder. Takvimi hazırlayan kurumun hesap noktası farklı olabilir. Nokta adları için kardeş location-catalog deposu gerekir.

```sh
npm run build
node research/calendar-audit.mjs france /path/to/private-inputs
node research/calendar-audit.mjs diyanet ../backend/.local ../location-catalog/locations.json
npm run build:site
npm run check
```

Diyanet karşılaştırması mevcut 750 konumluk arşivi ve dünya profilini kullanır. Diğer yöntemlerde Karaçi için Hanefi, kalanlar için standart ikindi seçilir. Ek Ramazan gecesi seçeneği kapalıdır. Hesaplanan saatten takvim saatini çıkarıp farkı −720 ile +719 dakika aralığına taşırız. Bu işlem gece yarısını geçen saatleri karşılaştırır, gün etiketini doğrulamaz. Eksi değer erken, artı değer geç demektir.

Site yalnızca toplu fark dağılımlarını, örnek noktaları ve özetleri içerir. Ham girdiler olmadan dağılımlardan tablolar yeniden üretilebilir. Kaynak satırlarını bağımsız olarak denetlemek için aynı tarihli takvim gerekir. Toplamlar her gözlemi bir kez sayar. Ölçüm olmayan vakitler oranlara girmez. Yöntemlerin örneklem süreleri ve coğrafi kapsamları farklıdır.

## Bölgesel denetim

[Yöntem sonuçları ve sınırlar](region-audit.tr.md) · [Kaynak incelemesi](method-source-audit.tr.md)

Dördüncü yol argümanı verilirse her günün farkları ve UTC dakikaları çevrimdışı JSONL dosyasına yazılır. Bunları siteye veya Git'e eklemeyin. Aşağıda PRIVATE klasörü bu dosyaları ve AlAdhan yıl yanıtlarını, BEFORE ise önceki yerel derlemenin index.js dosyasını gösterir. Her yöntem için ilk satırı uygun girdi diziniyle tekrarlayın. Diyanet için CSV yerine arşiv dizinini verin.

```sh
node research/calendar-audit.mjs singapore "$PRIVATE" ../location-catalog/locations.json "$PRIVATE/singapore.jsonl"
node research/method-replay.mjs "$PRIVATE"
python3 research/method-geometry.py "$PRIVATE"
node research/method-trials.mjs "$PRIVATE"
node research/offset-limits.mjs "$PRIVATE"
node research/method-stress.mjs "$BEFORE" "$PRIVATE/stress"
npm run build:site
npm run check
```

PyEphem 4.2.1 gerekir. Bağımsız hesap merkez geçişini, sıfır atmosfer basıncını ve doğuş/batışta 50 yay dakikasını kullanır. Geometrik ikindi için geçişteki gölgeye bir, Karaçi’de iki boy ekler. Her vaktin events dizisi sırasıyla gözlem, ±1 eşleşme, modellenen, modelle ±1 eşleşme, ayrık aralık ve modelle tutup takvimle tutmayan sayıları verir. Diyanet Almanya sabah ve yatsı takdiri ayrı tutulur. AlAdhan yanıtları 2027 yılı için <slug>-aladhan.json dosyalarıdır. Yöntem kimliği, tarih, saat dilimi, koordinatlar ve ikindi kuralı kontrol edilir. Moonsighting için ayrı [sağlayıcı deneyi](moonsighting.md) kullanılır.

## Vakit bazında araştırma raporu

Ana karşılaştırma çalıştıktan sonra aşağıdaki komutları çalıştırın. PRIVATE dosyaları yerelde kalır. Site yalnızca toplu sayıları yayıma hazırlar.

```sh
node research/event-coverage.mjs "$PRIVATE" "$PRIVATE/winter.csv"
node research/place-report.mjs "$PRIVATE"
node research/dawn-date-check.mjs "$PRIVATE"
node research/zone-check.mjs "$MALAYSIA"
node research/iftar-check.mjs "$PRIVATE/sg24.csv" "$PRIVATE/singapore.csv"
node research/doha-check.mjs "$PRIVATE/qatar.csv" "$PRIVATE/doha.csv"
npm run build:site
npm run check
```

- Kingston’da [merkezin 2026 takvimlerinin](https://kingstonmuslims.ca/prayer-timings/) tamamını kullanın. Aylık PDF dizini https://kingstonmuslims.ca/downloads/prayer-timings/2026/ ve dosya adı ISK-Prayer-Timings-{İngilizce ay}-2026.pdf biçiminde. ICK cemaat sütunlarını dışarıda bırakın. 12 öğle saatini 24 olarak dönüştürmeyin.
- winter.csv, Cezayir Bakanlığının 1448 Receb çizelgelerinin 8. sayfalarında okunabilen [Adrar](https://marw.gov.dz/media/calendrier/1448/Adrar.pdf#page=8) 11 Aralık 2026 – 8 Ocak 2027 ve [Celfa](https://marw.gov.dz/media/calendrier/1448/Djelfa.pdf#page=8) 11 Aralık – 3 Ocak ile 7 Ocak kayıtlarıdır. Şehir alanı Adrar veya Djelfa. Koordinatlar sırasıyla 27.87429, −0.29388 ve [34.67279, 3.26300](https://www.geonames.org/2500017). Kontrol yalnız akşamı ölçer.
- MALAYSIA, sea-timetables.mjs için kullanılan sabit kaynak dizinidir. [Jurnal Falak](https://www.islam.gov.my/images/ePenerbitan/jurnal_falak_bil1_2015.pdf#page=89) yaklaşımını her aday koordinatta uygulayın. WLY01, WLY02, SGR01 ve PNG01 için de her nokta ayrı hesaplanır.
- [MUIS](https://www.muis.gov.sg/resources/islamic-calendar/) yerel ilk oruç ve bayram günlerini esas alın. sg24.csv ayrı tutulan 366 gündür. Doha’nın ayrı kontrol dosyası [1447 Zilkade](https://mail.qatarch.com/public/uploads/orginal/documents/11%29%20DHUL%20QAADA%20NEW%20BG%20AR%201447%20OK_compressed.pdf) 18 Nisan – 16 Mayıs 2026 tarihlerini içerir. İki dosya da yalnız tarih ve altı vakitten oluşur.
- events.csv kapsam ve kimliği birlikte kullanır. Örneğin country/SA Suudi Arabistan, region/SA Güney Amerika’dır. exact alanı boşsa o denemede birebir sayı kaydedilmemiştir. Hedef, yuvarlanmış yüzdeyle değil 100 × eşleşme ≥ 99 × gözlem ile kontrol edilir. Farklı kuralları temsil eden Bahreyn puanlanmaz.

### Regional controls

Use the five SHA-256 pinned Malaysian PDFs identified in malaysia-pdf.py. Name each using its short key and .pdf. The extracts and the underlying publisher tables remain private. Compare the earlier and extended zone policies against the same 2026 relay.

For Kingston, transcribe only the first Fajr column after the weekday, never the ICK congregation column. The 2025 archive path was https://kingstonmuslims.ca/wp-content/uploads/2025/01/ISK-Prayer-Timings-March-2025.pdf with the English month in place of March. Live links may expire. From indexed copies, write chronological date,H:MM lines without headers into kingston.csv (January, March, November, December) and kingston-extra.csv (May, June, July, October) in CONTROL. The script checks both digests. February, April, August and September are unobserved. ARCHIVE contains the diyanet, isna and portugal JSONL files from calendar-audit.mjs.

```sh
npm run build
node research/zone-check.mjs "$MALAYSIA"
python3 research/malaysia-pdf.py "$PDF" "$CONTROL"
python3 research/kingston-geometry.py > "$CONTROL/kingston-physical.csv"
node research/regional-controls.mjs "$ARCHIVE" "$CONTROL"
npm run build:site
npm run check
```

[Scope, denominators and evidence](../docs/regional-controls.md). The regional rows in events.csv describe diagnostic comparisons, never default scheduling behavior.

For the contrast only, use the [2026 ISNA Canada Ramadan PDF](https://www.isnacanada.com/wp-content/uploads/2026/01/Ramadan-Calendar-2026-1.pdf). Save dates from 18 February through 19 March and the Dawn column as mississauga.csv beside the Kingston files using the same format. Do not mix in 17 February, Eid or congregation times. The control checks the dates and source digest.

For the multi-year Diyanet comparison, run `node research/dawn-transition.mjs ../backend/.local` after building. Keep the 2027 archive separate from the four-year ordering study. For the Morocco horizon trial run `node research/morocco-horizons.mjs "$ARCHIVE/morocco.jsonl" "$DECEMBER_JS" "$GEONAMES/MA.txt" "$OCTOBER_JS" "$NOVEMBER_JS"` with the October and November archives, the December 2026 [Habous file](https://www.habous.gov.ma/data/horaires-2026-12.js) and the [GeoNames Morocco dump](https://download.geonames.org/export/dump/MA.zip). Both are digest-checked. A later dump requires a new location review.

For the cross-publisher check, save the explicitly dated December 1–30 rows on [London Central Mosque calendar page 14](https://www.iccuk.org/islamic-calendar/ICC_Calendar_2026.pdf?v=1788256257#page=14) as london.csv (ISO date and six 24-hour HH:mm fields, no header). The final box reads Oct 31 and is excluded here. Southall’s 31 dates stay in the original comparison.

For the Amman trial transcribe the first Amman/Zarqa row (ISO date and six HH:mm fields in local 24-hour time, no header). Use amman.csv for the following 2026 dates: January 2–6, 10–12, 21–22, February 8 and 10, March 8–9 and 13–18, April 17, May 12, June 8, 10–12, 28 and 30, July 1–2 and 11–14. Use amman25.csv for February 5 and March 10–12 and 28–31 in 2025. For stacked rows use the upper clocks. This is a convenience sample of indexed pages. Keep the 11-minute April discrepancy. See the [committee and sample notes](../docs/regional-controls.md).

For the separate New Jersey check run `python3 research/isna-crossings.py > "$CONTROL/isna-crossings.csv"` with PyEphem 4.2.1 followed by `node research/isna-us.mjs "$ARCHIVE" "$CONTROL/isna-crossings.csv"`. Keep isna.jsonl for Kingston in the same folder as oc25-1.html through oc25-12.html for 2025, icoc1.html through icoc12.html for 2026 and oc27-1.html through oc27-12.html for 2027. These are the [Islamic Center of Ocean County monthly calendars](https://icocnj.org/prayer-times/calendar?month=12&year=2026) with month=1 through 12. The script compares printed fields to the table attributes and verifies the digest of each 365-day series. The source does not publish sunrise. [Mosqueopedia](https://mosqueopedia.com/mosque/islamic-center-of-ocean-county-toms-river) and the [address record](https://opengovny.com/place/ChIJUUCESyB4wYkRs3xwHJnDvcM) give the same five annual counts. Keep this local software comparison separate from field observations.

Moscow spring hypothesis — run `node research/moscow-spring.mjs "$PRIVATE/russia.csv" "$CONTROL/moscow20.csv" "$CONTROL/moscow26.csv"`. The [2021 DUM RF](https://dumrf.ru/img/ramadan2021/ramadan2021time.pdf) and [2020 Moscow Cathedral Mosque](https://www.mihrab.ru/news/232-raspisanie-namazov-na-ramadan-2020) sources each list 30 days. Use local H:mm and HH:mm as printed with an ISO date first. The clock anchors are computed for 24 April (morning) and 26 April (evening using the half-night limit and a one-minute margin). The 120-minute separation and one-minute daily changes are reconstructions informed by these same two sets of dates. Use April 2026 as a separate test of that rule. A separate 2026 study below uses the same April table once.

Save the [January 2027 Selangor page](https://www.muftiselangor.gov.my/jadual-waktu-solat/?jmns_bulan=2027-01) as `petaling.html` in the second input directory for regional-controls.mjs. The script checks the month, district, ordered dates, imsak interval and SHA-256 of all 31 time rows.

Save the five additional Kingston months in kingston-control.csv (date,H:MM, chronological, no header). Use March, April and October 2024 followed by February and April 2025. The [regional notes](../docs/regional-controls.md#testing-a-repeated-row-in-kingston) link the individual publications. Do not shift dates in any input file.

After building, run `node research/solar-variants.mjs "$ARCHIVE/diyanet.jsonl"` to replay the untouched package and five independent temporary builds. The output tracks gains and losses against the original local clocks.

For the solar noon control, install PyEphem 4.2.1 and use a Python ZoneInfo database at IANA 2026f. Run `python3 research/noon-control.py ../backend/.local "$ARCHIVE/diyanet.jsonl"` from the package root. The JSONL provides only point, zone, country and identifier. The check reads printed Dhuhr directly from the six archives, independently computes transit from local midnight, adds five minutes and rounds to a minute. Positive residuals mean the printed clock is later. Rebuild the site after regenerating the data.

Use the two annual PDFs linked in [the Lisbon study](../docs/regional-controls.md#lisbon-dawn-trial). For each date in order save ISO date, Fajr, sunrise, Zuhr, Asr, Magrib and the final Isha (01:20) as comma-separated 24-hour HH:MM fields. Omit headers and end each line with LF. Exclude Zawal and the alternative Isha column. Run `node research/lisbon-check.mjs lisboa26.csv lisboa27.csv dawn.csv` then `python3 research/lisbon-geometry.py dawn.csv` with PyEphem 4.2.1.

For the 2027 [Selangor calendars](https://www.muftiselangor.gov.my/takwim-solat/), the nine public PDF URLs, filenames, district vertices and expected SHA-256 of parsed rows are listed in [the manifest](selangor-2027.json). The vertices are the westernmost and easternmost points in the [district GeoJSON](https://github.com/atifmustaffa/malaysia-geojson/blob/master/malaysia.district.min.geojson). Its Ulu Langat and Ulu Selangor names correspond to the Hulu spellings in the calendars. Run `python3 research/selangor-pdf.py PDF_DIR WORK_DIR` with PyMuPDF and PyEphem 4.2.1, then `node research/selangor-year.mjs WORK_DIR`. The latter also requires petaling.html for the January cross-check. Do not combine the January and annual counts. The legacy SGR01 sensitivity is only for the five former zone 1 districts.

For the second 2024 Kingston control, use [January](https://kingstonmuslims.ca/wp-content/uploads/2024/01/ISK-Prayer-Timings-January-2024.pdf), [July](https://kingstonmuslims.ca/wp-content/uploads/2024/01/ISK-Prayer-Timings-July-2024.pdf) and [November](https://kingstonmuslims.ca/wp-content/uploads/2024/01/ISK-Prayer-Timings-November-2024.pdf). Write date,H:MM in chronological order for all 92 dawns to kingston-hold.csv before running regional-controls.mjs.

Use `node research/isna-ontario.mjs icswo.html` on the saved [ICSWO](https://islamiccentre.ca/prayer-times/) page for December 2026. This is a rotating monthly schedule. We verify its date and the digest of all rows. Use the prayer beginning times and exclude congregation times.

For the independent six-event study run `python3 research/clock-geometry.py ../backend/.local ../location-catalog/locations.json` with PyEphem 4.2.1 and zoneinfo 2026f. This reads the six original archive files directly. The study includes every site from Australia, Georgia and Mongolia in the archive. It selects January, February, November and December in Mongolia to exclude the summer transition. The fixed screen requires all six residuals to have one sign and fall between 55 and 65 minutes in magnitude. Rebuild the research page afterwards.

Reproduce the calendar pair audit with `python3 research/nearby-clocks.py ../backend/.local ../location-catalog/locations.json "$ARCHIVE/diyanet.jsonl"`. Use the same six offline archives as the geometry check. Require 365 ordered dates (Nuuk and Inuvik remain in the main report with available dates), same country and identical IANA identifier. The distance cutoff uses a 6,371 km sphere. For each event, ranges use signed shortest differences in local clock minutes, first ID minus second. The JSON includes every qualifying pair, sorted by distance. Greedily select full-year discrepancies without reusing IDs. The resulting conditional bound overlaps the geometry check and cannot be added to it.

For 2023–26 Selangor zones 2 and 3, save the eight PDFs indexed in [the source manifest](selangor-history.json) as zone2-23.pdf through zone3-26.pdf. Run `python3 research/selangor-history.py "$ARCHIVE" "$CONTROL"`, `python3 research/malaysia-years-solar.py "$CONTROL"` with PyEphem 4.2.1, then `node research/selangor-history.mjs "$CONTROL"` after building. The checks cover zone names, years, months, weekdays, imsak spacing, six clocks and extracted series hashes. On [3 December 2023 in zone 2](https://www.muftiselangor.gov.my/wp-content/uploads/2023/10/jadual_solat_zon2_tahun2023_v2_.pdf#page=12), visual inspection confirmed 05:46 and 05:55. Preserve the published nine-minute interval only on that row. The 2026 zone 3 summit reference applies the explicit one-minute instructions verified on each page. It is derived from the same PDF and reported separately.

### Diyanet point and clock separation

Run `node research/table-points.mjs "$ARCHIVE/world-model.json" "$ARCHIVE/diyanet.jsonl" ../backend/.local` after building. The first file is the [Mihrab world-point snapshot](https://raw.githubusercontent.com/MihrabHQ/mihrab-methods/main/data/places/diyanetWorldPoints.json) with SHA-256 87667ca0643fbdda83382e071258731a515fd2cda31033b4618b1b0169a1e8b0. A changed snapshot requires a new review. The [external analysis](https://github.com/MihrabHQ/mihrab-methods/blob/main/docs/diyanet.md) discusses timetable-derived clocks. These are comparison inputs only. The output contains aggregate errors and distances, without a redistributed point table.

Use the district number printed in an archived source URL in preference to a current primary association. For instance, Inuvik uses 33338, Vaduz uses 15192, and 16010 uses the separate Leningrad comparison point. In the absence of an archived URL, require a unique historical TSV link. Two ambiguous links and 39 missing external records remain visible. Inspect the 90 diagnostic rows in events.csv alongside the raw regional results. Never add gains across these overlapping experiments.

For the [Muslim World League London office](https://www.mwllo.org.uk/prayer-times-2/) use only the displayed month. In December 2026 the rendered monthlyTimetable element contained two header rows and 31 dated rows. Save each row as an array of the visible cell texts in mwllo.json and run `node research/mwl-office.mjs "$ARCHIVE/mwllo.json" "$ARCHIVE/mwl.jsonl"`. Check the December digest, each weekday and date, and the Begins columns plus sunrise. The [office address](https://www.mwllo.org.uk/contact/) has [postcode W1T 4LU](https://api.postcodes.io/postcodes/W1T4LU). All 186 clocks exactly match Southall, so this is a source cross-check and contributes no new observations. The office page does not specify a calculation method.

For the Malaysian dawn study run `python3 research/malaysia-dawn.py > "$CONTROL/malaysia-dawn.csv"` with PyEphem 4.2.1 followed by `node research/malaysia-dawn.mjs "$CONTROL"`. Use the same zone and district files as the annual comparisons. Verify the input digest across all 6,570 rows. The comparison uses solar-centre rise without refraction at −18° and the latest crossing among each area's candidate points. The report retains individual zone, year and experiment counts.

For Tunis, save the two public INM form responses for governorate 342 and delegation 615 on the 19th of each month in 2026. Use tun-YYYY-MM-DD.json for [prayer times](https://www.meteo.tn/ar/heures-prieres) and sun-YYYY-MM-DD.json for [solar events](https://www.meteo.tn/ar/lever-coucher-soleil). Save the original Ramadan-only input separately as ramadan-tunis.csv. Run `node research/tunis-inm.mjs "$PRIVATE" "$PRIVATE/ramadan-tunis.csv"` before the calendar audit. Validate the returned date, both identifiers, active status, order, coordinates and overlapping evenings. Rerun the geometry, trial, offset, event coverage and place reports with the merged file. Counts for each event may differ within the same city.

To include the other seven locations, save both INM form responses for March 20, June 21, September 23 and December 21, 2026 in `$PRIVATE/inm` as DELEGATION-YYYY-MM-DD-prayer.json and DELEGATION-YYYY-MM-DD-solar.json. The governorate/delegation pairs are 359/632, 357/630, 361/634, 348/621, 347/620, 365/638 and 358/531. Run `node research/tunisia-sites.mjs "$PRIVATE/inm" "$PRIVATE"` after the capital assembly and before calendar-audit.mjs. Use `python3 research/tunisia-horizon.py "$PRIVATE/tunisia.csv"` for the PyEphem sensitivity study. It uses [SAT city elevations, PDF p. 154](https://www.sat.tn/wp-content/uploads/2014/12/ezzij-Tn-2016.pdf#page=154) and [the flat sea approximation, equation 5](https://pure.rug.nl/ws/portalfiles/portal/133944159/navi.80.pdf#page=2) of 1.75 arcminutes times the square root of metres. Raoued stays at zero in all tests. These are hypothetical horizons. City elevation does not measure observer height above the visible horizon. The rows record sample, exact, within one minute, lost exact, lost within one minute for Fajr, sunrise, Maghrib and Isha on full days only. Use `node research/tunisia-regression.mjs /path/to/previous/index.js` to check the catalog and both Asr settings.

Run `python3 research/dawn-angles.py "$CONTROL" "$AUDIT"` with PyEphem 4.2.1, the Kingston control files, isna.jsonl and portugal.jsonl from the annual audit. Use the three Mississauga ICC PDFs in docs/regional-controls.md to prepare icc.csv with ISO date and unpadded H:MM, in visual row order. The PDF text stream interleaves adjacent dates. Include March 11–April 9 in 2024, March 1–29 in 2025 and February 18–March 19 in 2026. Preserve DST. The output lists the eleven bounds in order of increasing whole-minute margin from −5 to +5.

### Moscow 2026

Run `node research/moscow-current.mjs "$CONTROL/ruannual.csv"`. Transcribe the six event columns from the [March](https://dumrf.ru/img/namaz/03.jpg), [April](https://new.dumrf.ru/storage/2026/04/03/595d073fd7d3adac547c4f330ac8fc52e2b9f2a7.png), [May](https://dumrf.ru/img/namaz/05.jpg), [June](https://dumrf.ru/img/namaz/06.jpg), [July](https://dumrf.ru/img/namaz/07.jpg), [August](https://dumrf.ru/img/namaz/08.jpg), [October](https://dumrf.ru/img/namaz/10.jpg), [November](https://dumrf.ru/img/namaz/11.jpg) and [December](https://dumrf.ru/img/namaz/12.jpg) DUM RF tables. Check each image year because monthly URLs may roll over. Use chronological ISO dates and six HH:mm fields with leading zeros, no header. The April subset alone is moscow26.csv. We transcribed April manually and checked it with OCR. For the other images we compared digit templates at two thresholds and checked ambiguous readings separately. December was read back manually. No clocks are inferred for January, February or September.

[An independent reconstruction](https://www.kakras.ru/calendar/namaz/moskva.html) suggests 18° and 15°, margins of −5, +5 and +5 for sunrise, noon and sunset, and 30% of the night for Fajr. Its summer Isha projection uses published intervals. We tested the same fraction for Isha without copying any intervals. This is a retrospective test. Morning geometry takes the mean of the solar declinations at the two UTC midnights. Evening geometry uses the second midnight. The daylight half-length H uses −50 arcminutes, and the night length for each calculation is 1440 − 2H minutes. The horizon margins do not enter the night length. We retain the unmodified Asr. For Isha we take the earlier of the 15° crossing and sunset plus a fixed fraction of this night. We calculated all fractions from zero to one half compatible with each printed time including a conservative 90-second rounding window. At most 202 intervals overlap, far below the required 274. The limit covers this family only. [All 77 residuals](../site/calendar/review/moscow-current.json) use calculated minus printed minutes.

### All Asian and Oceanian daytime events

Run `python3 research/daylight-study.py ../backend/.local ../location-catalog/locations.json` with PyEphem 4.2.1 and zoneinfo 2026f, then `node research/pingxiang.mjs "$ARCHIVE/diyanet.jsonl"`. The six local archives yield 244 Asian and 28 Oceanian sites. The [daylight data](../site/calendar/review/daylight.json) store inclusive, zero-based 2027 day indices and signed minutes (archive minus model). Each site has 365 days. In event order the model uses geometric centre at −50′ minus seven minutes, transit plus five, the afternoon altitude for one extra shadow plus four, and geometric centre at −50′ plus seven. Refraction is off. Compare the printed minute with the rounded physical model. For the upper bound allow any minute within 60 seconds of the continuous model. At an absolute distance above 120 seconds no such minute is within one minute of the printed time.

| Region | Location-days | Four simultaneous 57–63 minute shifts | Other disjoint readings, sunrise / noon / Asr / sunset |
| --- | ---: | ---: | --- |
| Asia | 89,060 | 4,380 | 127 / 144 / 156 / 184 |
| Oceania | 10,220 | 915 | 0 / 0 / 0 / 0 |

The 574 Pingxiang conflicts use [the city point](https://www.geonames.org/1798654/) in Jiangxi. [China Weather](https://www.weather.com.cn/cityintro/101240901.shtml) and [Nanchang Hangkong University](https://szjyzx.nchu.edu.cn/sqjy/sqzl/gk/content_127351) give a western limit of 113°35′ E. Mihrab’s 113.38° E estimate for 12533 lies outside. Holding latitude fixed at the catalog value and using the western longitude is only a sensitivity probe. It need not be inside an irregular boundary. Both probes match 2,190/2,190 within a minute. Keep SXHWY unchanged. The other 37 conflicts are evening readings at SHJ5L, BUN4C and 78T6L.

The same script also checks all 99,280 sunsets with the solar declination sampled at 00:00 UTC and at transit. It keeps transit itself unchanged. Each `eveningCount` contains moving, UTC midnight and transit counts in that order. The `evenings` arrays record the date and three signed residuals (printed minus model, minutes) on the 184 non-hour sunset conflicts. All 37 in Kazakhstan and Uzbekistan come within a minute with the midnight sample, matching the engine’s convention. None of the 147 at Pingxiang do. The alternate convention changes the reference model, so it cannot change the upper limit for the original moving-Sun model.

### Twenty annual Malaysian schedules

Use the URLs in [the manifest](malaysia-years.json), saving each PDF under its key followed by .pdf. Run `python3 research/malaysia-years.py PDF_DIRECTORY CONTROL_DIRECTORY` with PyMuPDF and `python3 research/malaysia-years-solar.py CONTROL_DIRECTORY` with PyEphem 4.2.1. Then run `node research/malaysia-years.mjs CONTROL_DIRECTORY` after building. The parser verifies the zone, month, day sequence, weekday where shown, ten-minute imsak interval, event order and normalized calendar digest. In Labuan the February 2027 compact field 0635 is 06:35 and the February 2021 invalid leap day contributes no record. The reference clocks for December 2020 remain unchanged. The solar check uses the geometric centre, zero pressure, −18° twilight, −50′ horizon, one extra shadow and a minute after transit. We checked every date, taking earliest sunrise and latest prayer starts. Keep the 2026 zone rows separate from the archive comparison.

### Mongolia clock sensitivity

Run `node research/mongolia-clocks.mjs "$ARCHIVE/diyanet.jsonl"` to reproduce the [31 records](../site/calendar/review/mongolia.json). The [2026 aviation supplement](https://ais.mn/files/aip/eAIP/2025-11-13/html/eSUP/ZM-eSUP-25-02-en-MN.html) gives UTC+7 for ZMAT, ZMDN and ZMTL. Extending those offsets to the surrounding provinces in 2027 is a hypothesis. [Civil election coverage](https://mongolia.gogo.mn/r/806d6) identifies only three western provinces with later poll closures. The [winter timetable](https://atfm.ncac.mn/wp-content/uploads/2026/12/2026-2027-W-%D3%A9%D3%A9%D1%80%D1%87%D0%BB%D3%A9%D0%BB%D1%82_5-%D0%BE%D1%80%D0%BE%D0%BD-%D0%BD%D1%83%D1%82%D0%B0%D0%B3.pdf) explicitly uses Ulaanbaatar time throughout, so its flight times cannot settle the dispute.

The clock change gains 2,190 readings at AP9XQ and loses 2,190 each at SCQ3F and X7QJT. Those two points both represent Uliastai. Counting one per city cancels the gain entirely. No station or location ID is reassigned. The 28 other records remain unchanged.

### Karachi noon control

Run `python3 research/karachi-transit.py "$PRIVATE/zawal.json" "$PRIVATE/karachi.jsonl"` with PyEphem 4.2.1. From [Banuri Town](https://cdn.banuri.edu.pk/banuri-panel/cdn/pdf/2020/04/20200427120241_2430.pdf#page=3) pages 3–14 use the Zawal column as minutes after 12, omitting 29 February. The 365 integers in calendar order were transcribed and visually checked again grouped by minute. PDF SHA-256 `3d827ef8c2eeff6a049ef3d6540e945720a38b62fac23d96a2bbab3760b2ed89`, JSON with Python default separators and no final newline `63d28f656c8fb4a046bd0f9632b1a09b675572bf8a9b022c33a260d997e29d61`.

In the [results](../site/calendar/review/karachi-transit.json), the first two differences subtract the printed minute from the respective model. On 15 August PyEphem gives 12:36:30.114 local time, just past a rounding boundary. The library gives 12:36. The [institution’s explanation](https://www.banuri.edu.pk/readquestion/144112201338/12-08-2020) distinguishes the onset of Dhuhr from a five-minute precaution. Do not infer a printed prayer time from that advice.

### Kingston winter control and the 99% threshold

Run `node research/kingston-winter.mjs "$CONTROL/king22.csv"` with the [February 2022 timetable](https://kingstonmuslims.ca/wp-content/uploads/2021/12/ISK-Prayer-Timings-February-2022.pdf). The original URL returned 404 during direct retrieval. The indexed one-page PDF was readable. Write one line per day with ISO date, three-letter English weekday, then printed 12-hour H:MM Fajr, sunrise, Dhuhr, Asr, Maghrib, Isha, comma-separated, LF terminated. Skip all congregational columns. The script pins the input digest. This separate month confirms winter agreement but no dates exercise the new branch.

The main regional replay retains the earlier upward-rounded two-minute trial as a regression check. It compares all 853 paired mornings with the revised nearest-minute rule, rejecting any loss of exact or within-minute agreement. It also recomputes the smallest possible 99th-percentile separation from the physical crossing subject to the printed tolerance. See [derivation and limitations](../docs/regional-controls.md#kingston-calendar-trial).

### Kingston independent ephemeris check

Install Skyfield 1.55 and skyfield-data 7.0.0 outside the package. Run the following with the existing PyEphem series and the original ISNA archive.

```sh
python3 research/kingston-jpl.py "$DATA/de421.bsp" > "$CONTROL/kingston-jpl.csv"
node research/kingston-check.mjs "$CONTROL" "$ARCHIVE/isna.jsonl"
```

The Python solver checks the local kernel digest, uses the built-in timescale, observes the apparent solar centre from the mosque at zero elevation on WGS84 and bisects −15° without atmospheric refraction. Its UTC search is independent of every printed and calculated minute. The [aggregate comparison](../site/calendar/review/kingston-check.json) records seconds from the crossing. The two edge cases measure the nearest minute that would meet the printed tolerance. No external ephemeris is bundled or required at runtime.

### Moscow local trial

Use the [dated sources and results](../site/calendar/review/moscow-timetable.json) and [equations](../docs/regional-controls.md#moscow-calendar-trial). Keep the original moscow20.csv and moscow21.csv Ramadan controls, the earlier nine-month ruannual.csv, and two additional no-header ISO date and six HH:mm files. ru2025.csv begins on 1 May and ru2026.csv covers the full year. Check year, day and column labels. [January](https://t.me/DUM_RF/4921), [February](https://t.me/DUM_RF/4973) and [September](https://t.me/DUM_RF/5650) complete 2026. These 89 days test the chosen model outside summer. The four September–December 2025 sheets were independently read again. They repeat all 732 autumn clocks of 2026. The shorter controls overlap their parent rows.

```sh
npm run build
python3 research/moscow-region.py "$DUMMO_2025_PDF" > "$CONTROL/ruRegion.csv"
python3 research/moscow-geometry.py "$DE421" > "$CONTROL/rujpl.csv"
node research/moscow-timetable.mjs "$CONTROL"
```

The Python step uses Skyfield 1.55, NumPy and the pinned DE421 kernel. It checks all 4,380 modern estimates under the same inferred scheduling assumptions. The JS step verifies normalized input hashes and replays the failed 2026 rule on summer 2025 before reporting separate annual fits. The [2025 regional PDF](https://www.dummo.ru/files/praytime2025.pdf) matches every May–December cell of the DUM RF archive. Only January–April adds new dates. The frozen model matched 720/720 within one minute, 527 exactly. A second reading of [27 January 2026](https://t.me/DUM_RF/4921) corrected the sunrise transcription from 08:28 to 08:27. All first five columns and 313 Isha times repeat across years. Of 4,740 readings across 790 dates, 3,696 match exactly. The trial gains 3,209 within one minute and loses none at that tolerance, but 129 previously exact readings move by one minute. Keep the 2021 Russia baseline independent.

### Kingston print-only delay

Retain the four historical CSV inputs, the February 2022 control and the 2026 ISNA JSONL. Transcribe the Fajr column before ICK iqama in the archived [May 2022 PDF](https://kingstonmuslims.ca/wp-content/uploads/2022/ISK-Prayer-Timings-May-2022.pdf) as king-may.csv in ISO date,H:mm format. The original URL returned 404 during the second review. We read all 31 dates from the indexed PDF, including 31 May on the final line. No dates are interpolated.

```sh
python3 research/kingston-jpl.py "$DE421" --control-2022 > "$CONTROL/j22.csv"
python3 research/kingston-jpl.py "$DE421" > "$CONTROL/kingston-jpl.csv"
node research/kingston-print.mjs "$CONTROL" "$AUDIT/isna.jsonl"
```

Use the later of the bounded trial and the rounded reflection capped at two minutes after default Fajr. This exploratory choice followed inspection of the 2024–26 results. Compare February and May 2022 separately. Neither tests the extra delay. All 114 observed crossings over 60 seconds were late. We rechecked the three misses in the [July](https://kingstonmuslims.ca/wp-content/uploads/2026/01/ISK-Prayer-Timings-July-2026.pdf) and [August](https://kingstonmuslims.ca/wp-content/uploads/2026/01/ISK-Prayer-Timings-August-2026.pdf) PDFs. No application profile uses this result.

### Leave one clock out

Run `node research/clock-consensus.mjs "$AUDIT/diyanet.jsonl"`. For each of 273,587 reported location-days, exclude one clock and count same-sign residuals in [59,61] or [−61,−59] minutes among the remaining five. Compare the hidden clock with a signed hour removed only if at least three agree. Repeat for four and five votes. Calendar readings from the same day are correlated. This is a retrospective diagnostic, never a forecast. No location, longitude or seasonal boundary enters the vote. For any common shift to satisfy all six clocks, the intervals [error − 1, error + 1] must intersect. Their intersection is empty exactly when the largest error exceeds the smallest by more than two minutes. Count this as a disputed day, without attributing fault or changing the raw counts. The JSON reports gains and losses at one minute via the difference of the two scores and the explicit loss count.

### Malaysian point omissions

Run `node research/malaysia-points.mjs "$CONTROL"` with the same direct calendar CSVs and digests as malaysia-years.mjs. Test the original zone against the full explicit set first. For WLY01 in 2020–26 and SGR01 in 2023–26 omit the northwest, eastern and Tanjung Rhu points in order, then exchange the two eastern points. In WLY01 for 2027 omit each of the northwest, northeast, southwest and southeast vertices separately. These 48 comparisons reuse 12 source calendars. A point can affect exact times even when every observation remains in tolerance. No reference coordinates or identities are changed.

### Singapore calendar replay

Read all twelve pages for each of the four [MUIS prayer calendars and key date sheets](https://www.muis.gov.sg/resources/islamic-calendar/). The links and normalized input hashes are in singapore-timetable.mjs. Save sgverifyYYYY.csv as UTF-8, ISO date followed by six comma-separated zero-padded local HH:mm values in 24-hour notation, one LF per row, no header. Read month-end lines even when the PDF text appends the next header. All 1,461 dates independently re-extracted from the PDFs matched the older sg24.csv and singapore.csv inputs.

```sh
npm run build
python3 research/singapore-geometry.py "$DE421" > "$CONTROL/sgjpl.csv"
node research/singapore-timetable.mjs "$CONTROL"
```

Use Skyfield 1.55 and NumPy with the pinned DE421 kernel. Solve the unrefracted topocentric meridian crossing, compute its shadow and solve the afternoon crossing when the shadow is one unit longer. The calendar formula is described in the [regional notes](../docs/regional-controls.md#singapore-calendar-trial). The calibration field compares January–February exact Asr counts under current and preceding day upward rounding. The other three clocks in janFebOthers are sunrise, noon and Isha. The transfer field applies the 2025 delay to each calendar regardless of year. The decision to test the previous day followed inspection of the four residuals. Treat this as a fitted test and do not infer the authority's algorithm. The summary uses the same clocks as the fasting-date study.

### Singapore noon sensitivity

With the four normalized CSV files from the Singapore calendar replay, pass a fresh output filename for the additional transit series.

```sh
python3 research/singapore-geometry.py "$DE421" "$CONTROL/sgnoon.csv" > "$CONTROL/sgjpl.csv"
node research/singapore-noon.mjs "$CONTROL"
```

Compare [Tuas Link](https://en.wikipedia.org/wiki/Tuas_Link_MRT_station), the existing article example, catalog QWGZH and [Changi Airport](https://en.wikipedia.org/wiki/Changi_Airport_MRT_station). The same 1,461 readings appear at each point. Count them only once in the calendar study. The local variant follows [Adhan JS](https://github.com/batoulapps/adhan-js/blob/42f9e64c00b32866485fad369bb74edf4e03674b/src/CalculationMethod.ts#L73-L78) upward rounding and a one-minute delay. The reference column evaluates that rule once at QWGZH. Positive margins mean the beginning of the clock minute follows the local apparent meridian crossing. At Tuas Link five printed minute labels precede it by up to 3.489 seconds. The precision of the printed timetable does not establish a sub-minute error. No island-wide start time follows from four sample locations.

### Algeria 1448 AH

For [Adrar](https://marw.gov.dz/media/calendrier/1448/Adrar.pdf) and [Djelfa](https://marw.gov.dz/media/calendrier/1448/Djelfa.pdf), use pages 2–13 of the Algerian ministry calendars. We read indexed text from the PDF pages. Direct downloads returned HTTP 500. Check the Gregorian date on every line, take the first two and last four times and skip the variable Qibla column. Use Zawal for midday. Save Adrar.csv and Djelfa.csv with one ISO date and six zero-padded local HH:mm values per line, LF endings, no header. The script pins normalized digests, requires 355 consecutive dates per location and compares all six columns on the earlier 84 dates. The original 30-day CSV and the 54-day winter CSV must remain separate from the output directory.

```sh
node research/algeria-year.mjs "$CONTROL" "$OLD/algeria.csv" "$OLD/winter.csv" "$PRIVATE"
node research/calendar-audit.mjs algeria "$PRIVATE" ../location-catalog/locations.json "$PRIVATE/algeria.jsonl"
python3 research/method-geometry.py "$PRIVATE" algeria
node research/algeria-regression.mjs "$BEFORE"
```

Rebuild the combined place, implementation, offset, coverage and stress reports with the commands above. Keep the 626 additional evenings separate from the first 84 when testing the prior hypothesis. The [2019 study, p. 62](https://asjp.cerist.dz/en/downArticle/728/17/2/220114#page=2) describes the margin independently of this sample. The pre-change calculation is the zero-margin sunset. AlAdhan’s 2027 implementation comparison for Algiers misses all 365 Maghrib times after the change. It is not the ministry calendar. No catalog IDs or coordinates changed.

### Separate Gafsa dates

For delegation 638 use the same file names in `$PRIVATE/gafsa` for January 15, April 15, July 15 and October 15 of 2026. Run `python3 research/tunisia-horizon.py "$PRIVATE/gafsa" control` and `node research/gafsa.mjs "$PRIVATE/inm" "$PRIVATE/gafsa"`. The geometric trial adds acos(6371000 / 6371314) to the solar depressions of 18° and 50 arcminutes, preserving local noon and evening margins. The additional four dates only test this hypothesis. They are outside the original eight-site sample.

### Kingston dual ephemeris and solar-coordinate tests

Use the PyEphem and JPL files above. Run after building the original engine, then rebuild so the browser and the package both contain the same directions.

```sh
node research/kingston-window.mjs "$CONTROL"
npm run build
node research/kingston-precision.mjs "$CONTROL" "$AUDIT/isna.jsonl"
python3 research/kingston-epochs.py "$CONTROL" "$AUDIT/isna.jsonl"
npm run build:site
```

The window generator accepts only two independent astronomical series. Given their UTC minutes A and B, use the integer interval from ceil(max(A,B) − 1) to floor(min(A,B) + 1). The rounded library crossing must lie in the interval. Each additional permitted minute has a direction relative to this centre. The 1,096 characters start on 2024-01-01. The programme compares each direction with the independently reconstructed interval before evaluating 853 printed observations. In the [precision output](../site/calendar/review/kingston-precision.json), pairs are exact and within one minute. A second offline model uses the evening crossing minus twice the 15° hour angle evaluated with next UTC midnight’s declination, taking the later of this hint and the dual trial within the same interval. Exact matches rise from 260 to 286. It also changes nine days without observations, so it remains a diagnostic.

[Epoch tests](../site/calendar/review/kingston-epochs.json) use 59 mornings from 2022 and 853 from 2024–26. All 32 combinations per year reuse the observations. For each of eight models, test nearest-minute and upward rounding with and without a one-day summer lag. The moving model solves each event separately. Reflection replaces only the morning with twice transit minus evening twilight. The other six models hold the Sun’s coordinates fixed at UTC day start, UTC noon, transit, UTC day end, evening twilight or the next local midnight. Use the local hour angle at the sample instant to estimate transit and the altitude equation to get the half-day length. For 2026 the columns are Fajr, sunrise, Dhuhr, Maghrib and Isha. Earlier years use Fajr only. Each triple gives count, exact and within one minute. The over field counts dawns more than 60 seconds from DE421. None of these alternatives changes the main scores.

## Malezya katalog denemesi

Yerel arşivde 29 JAKIM yıllık yanıtını `<zone>-direct.json`, [ilçe sınırlarını](https://github.com/atifmustaffa/malaysia-geojson/blob/master/malaysia.district.min.geojson) `district.json`, [JUPEM yıllığını](https://www.jupem.gov.my/storage/upload/almanak/almanak2025-1732247258.pdf) `jup25.pdf`, [Kedah kaynaklarını](../docs/regional-controls.md#catalog-trial-for-2026) `kdh01.pdf`, `kdh02.pdf`, `kdh05.pdf` olarak saklayın. Selangor’un önceki karşılaştırmasından gelen dakika tabloları `direct-sgr26.csv`, `zone2-26.csv`, `zone3-26.csv` aynı dizinde olmalı. Aşağıda A bu özel dizindir. İkinci dizin önceki e-Solat arşivi, üçüncüsü Selangor tabloları için ayrı belirtilebilir. Betikler ağ kullanmaz. PyMuPDF ve PyEphem 4.2.1 gerekir.

```sh
npm run build
python3 research/malaysia-jupem.py "$A/jup25.pdf"
python3 research/malaysia-catalog-solar.py "$A"
node research/malaysia-catalog.mjs "$A" "$A" "$A"
python3 research/kedah.py "$A" "$A" "$A"
node research/kedah.mjs "$A"
npm run build:site
```

Her yıllık yanıt için tarih ve altı HH:MM değerinin sıralı JSON dizisinin SHA-256 özeti sabittir. Noktaların ilçe eşleşmesi ve kimlikler ayrıca denetlenir. PyEphem çapraz kontrolü aynı referans noktalarının astronomisini sınar. Kurumun hangi noktaları seçtiğine bağımsız kanıt sağlamaz.

Kedah ikindi denemesinde ek olarak KDH03, KDH04 ve KDH06 yıllık e-Solat yanıtı gerekir. `python3 research/malaysia-catalog-solar.py "$A" --kedah` ardından `node research/kedah-asr.mjs "$A"` çalıştırın. 2024 ve 2026 için her takvim yılı içindeki hicrî ay parçaları kullanılır. Ayın en büyük ham ikindi farkı en yakın dakikaya yuvarlanır. Tam yarım dakika ileriye yuvarlanır. Bu varsayım ilk iki bölgedeki ortalama, ay başı, ortası ve sonu seçenekleri incelendikten sonra seçildi. Üç yeni bölgenin takvimleri daha sonra açıldı. Güneş hesabında iki modelin ürettiği aylık farkların aynı olması denetlenir. KDH05’te iki kayıp olduğundan varsayılan hesaplamayı değiştirmedik.

### Kingston · overlapping sheets

Run `node research/kingston-columns.mjs "$CONTROL" "$AUDIT/isna.jsonl" "$SHEETS"` after the printed-minute replay. Use the same JPL files, original four Kingston Fajr series and king22.csv. Read only the prayer columns. Ignore ICK congregational times. Preserve leading zeros as printed, local 12-hour clocks and three-letter English weekdays. Use ISO dates, comma-separated rows without a header and LF endings. The source [calendar comparison](../docs/regional-controls.md#kingston-overlapping-calendars-and-source-dates) links all four 2022 files. Some direct links have expired, so the transcription used indexed PDF copies.

The first four inputs use the order date, weekday, Fajr, sunrise, Dhuhr, Asr, Maghrib, Isha. For the last two use only date, weekday, Fajr, sunrise and Maghrib. Dates within each month run forward. Files and month order are pinned by digest.

- months.csv contains January and May 2022.
- ramadan.csv contains April 1 through May 2, 2022 including the first day and Eid.
- april.csv contains [April 2024](https://kingstonmuslims.ca/wp-content/uploads/2024/01/ISK-Prayer-Timings-April-2024.pdf) and [April 2025](https://kingstonmuslims.ca/wp-content/uploads/2025/01/ISK-Prayer-Timings-April-2025.pdf).
- extra.csv contains March and October 2024, then January, February, November and December 2025.
- hold.csv contains July and November 2024, then July, October and May 2025.
- seasons.csv contains January 2024, then March and June 2025.

Use the same monthly path pattern as the April files. The 2024–25 Fajr readings must match the existing controls. The 2026 full year comes from the original audit. No August or September 2025 Fajr was inferred. The first 18 months suggested a total-error approach, six further months exposed November 2025, and five additional months included November 2024. The last three exercise the March exception. Fajr results in those months had already been studied. The stage labels in the JSON record the order of the horizon checks only. The first week and transition data are inputs, not a prospective validation.

### Asia and Oceania twilight replay

Run `python3 research/daylight-study.py ../backend/.local ../location-catalog/locations.json` before `python3 research/asia-oceania-solar.py ../backend/.local ../location-catalog/locations.json` and rebuild the site. Use PyEphem 4.2.1, Python 3.10+ and zoneinfo 2026f with +VERSION at the first TZPATH root. The [twilight results](../site/calendar/review/asia-oceania-solar.json) use the four daylight events to assign comparison shifts before reading twilight. Each pair is ordered Fajr then Isha. The fields ordinary, transit, midnight and mean compare the moving Sun, declination at apparent transit and declination at 00 UTC on the apparent or mean noon dates respectively. The seasonal field retains all remaining dates separately. Each boundary record contains local date, UTC transit and UTC mean solar noon. Dates and counts are discussed in [the guide](../docs/regional-controls.md#independent-twilight-checks-for-asia-and-oceania).

### Kingston revision check and calendar-free controls

Run `node research/kingston-free.mjs "$CONTROL" "$ARCHIVE/isna.jsonl" "$EXTRA" "$ARCHIVE"` with the Kingston column inputs and the archived Ocean County pages and icswo.html. This also regenerates kingston-columns.json. Pass the same three initial arguments as for kingston-columns.mjs. The two calendar-free variants take no printed time as a predictor. Round the reflection upward, using either the current date throughout or the preceding date at UTC−04. Scores on days eight onward overlap the annual rows.

The [May 2022](https://kingstonmuslims.ca/wp-content/uploads/2022/ISK-Prayer-Timings-May-2022.pdf), [April 2024](https://kingstonmuslims.ca/wp-content/uploads/2024/01/ISK-Prayer-Timings-April-2024.pdf), [April 2025](https://kingstonmuslims.ca/wp-content/uploads/2025/01/ISK-Prayer-Timings-April-2025.pdf) and [June 2026](https://kingstonmuslims.ca/wp-content/uploads/2026/01/ISK-Prayer-Timings-June-2026.pdf) sheets all specify ISNA 15°. [March 2025](https://kingstonmuslims.ca/wp-content/uploads/2025/01/ISK-Prayer-Timings-March-2025.pdf) repeats the UTC times of sunrise and Maghrib across the change. These observations do not identify a software version or establish a change in method.

For an optimistic upper bound, group all 973 mornings by month, day and UTC offset. For each group take printed minus default in whole minutes. Any fixed integer correction for that group can cover at most the largest number of residuals in three consecutive integer minutes. Summing these maxima gives 950/973 even when choosing corrections after seeing all dates. This only bounds additive corrections that repeat each year. It does not rule out changes to solar models or calendar production.

### Kingston 2026 delay comparison

Run `python3 research/kingston-evening.py > "$CONTROL/solar.csv"` with PyEphem 4.2.1, then `node research/kingston-delay.mjs "$ARCHIVE/isna.jsonl" "$CONTROL/solar.csv" "$CONTROL/kingston-jpl.csv"`. Run kingston-free.mjs as described above for other years and centres. Regenerate the browser package and the diagnostic kingDelay rows with `npm run build:site`. The output includes a digest of all four preview fields including the input date. The ordinary method row stays separate.

We tested same-day reflection after reviewing these clocks. No dates were held out. The 2026 printed Fajr and Isha sum differs from twice printed Dhuhr by at most one minute each day. This is compatible with reflection but does not establish how the calendar was produced. The independent computation uses a pressure-free Sun centre, PyEphem's own transit and both 15° crossings. It uses no package dawn as an input. Cross-check physical dawn against DE421. The 365 days validate the comparison only at this location, not the institution’s algorithm.

### Comparing one, two and three minutes

After refreshing the private calendars, use the same directory for all commands. In particular use the expanded 68 location-day Tunisian and 710 location-day Algerian inputs.

```sh
node research/place-report.mjs "$PRIVATE"
node research/tolerance.mjs "$PRIVATE"
node research/kingston-location.mjs "$PRIVATE/isna.jsonl"
node research/kelantan-window.mjs "$PRIVATE/jakim.jsonl"
npm run build:site
npm run check
```

[Research](../site/research.html) defaults to ±3 minutes. Use the selector for ±1 and ±2. Every method has a direct link using its id, such as [ISNA](../site/research.html#method-isna) or [JAKIM](../site/research.html#method-jakim). Existing study anchors open the corresponding method. [Window counts](../site/calendar/review/tolerance.csv) use the ordinary profile and include zero-minute matches. Each row uses the same denominator across windows. The final field gives the first tested window meeting 99%, including zero, or a marker for missing, contrast or beyond three minutes. Failures are not rounded up. Experiments and the original [one-minute CSV](../site/calendar/review/events.csv) retain their own windows.

For 21 methods use the stored signed histograms. For Diyanet use the unshifted 2027 daily differences and keep the automatic Türkiye and Germany subset separate from worldwide counts. Independently sum place observations for all 22 methods and verify all windows. Türkiye and the United States use country rows in the regional table. North and South America are also reported together, without double counting in worldwide totals. Three missing events remain in the milestone denominator. The Bahrain contrast never enters it.

[Kingston site controls](../site/calendar/review/kingston-location.json) keep the same dates, zone and method while varying only the [mosque point](https://mapcarta.com/W656853729), catalog point C3AEE and [OpenStreetMap community city reference](https://wiki.openstreetmap.org/wiki/Canada%3AOntario%3AKingston). The latter is a sensitivity check only. No source confirms the exact timetable point. The distribution of 125 mornings two minutes early and 13 three minutes early refers to the building point.

[Kelantan controls](../site/calendar/review/kelantan-window.json) compare the city and candidate zone point at 17° and 18° Isha for each zone. [Bayan al-Falak 8](https://www.muftiwp.gov.my/en/artikel/bayan-al-falak/5360-bayan-al-falak-siri-ke-8-isu-isu-falak-syarie-di-malaysia) describes a distinct historical angle for Kelantan. Only the Isha angle is tested here. Compare to the direct JAKIM 2026 checks, without assuming that the candidate point is an official coordinate. The printed clocks were already used in development.

### Seasonal archive clocks in Asia and Oceania

Run `python3 research/first-noon.py ../backend/.local ../location-catalog/locations.json "$PRIVATE/diyanet.jsonl"` with PyEphem 4.2.1 and system tzdb 2026f. The [counts](../site/calendar/review/first-noon.json) are a historical reconstruction. We knew the affected areas before choosing these models. Excluding the input dates prevents direct scoring of those observations. It does not create an independently selected calendar.

At each original point use 1 January Dhuhr minus the local solar transit and five minutes. Assign +60 or −60 minutes only within 90 seconds of that difference. Else use zero. Test this constant against the Australian alternative that applies +60 during Sydney daylight saving only when January indicated +60 there. [NSW](https://www.nsw.gov.au/about-nsw/daylight-saving) and [the Sydney transition dates](https://www.timeanddate.com/time/change/australia/sydney?year=2027) support the season, not a local clock change at the five affected points. No catalog or API clock is adjusted. The ±1 and exact totals on Jan 2–Dec 31 must agree with the separate package-based control.

For a second comparison calculate a fixed difference from 1 July Dhuhr and test all three alternatives excluding both dates. There are 363 × 28 = 10,164 Oceania location-days. The January constant recovers 9,259 per event, the July constant 9,254 and the seasonal reconstruction 10,164. All 152,460 event-pair intervals there agree within three minutes before any correction. In Asia 304 of 88,572 days have a spread of signed errors above six minutes. No common translation could put all six events inside ±3 on those days.

### Doha evening profile

Use six private CSVs in this order. The last three are [Dhul Hijja 1447](https://mail.qatarch.com/public/uploads/orginal/documents/12%29%20DHUL%20HIJJA%20NEW%20BG%20AR%201447%20OK_compressed.pdf), [Muharram 1448](https://mail.qatarch.com/public/uploads/orginal/documents/1%29%20Al%20moharram%201448_organized.pdf), [Safar 1448](https://mail.qatarch.com/public/uploads/orginal/documents/2%29%20Safar%201448.pdf). Read the daily Doha panels on PDF pages 3–59 odd, 4–60 even and 3–61 odd respectively. These cover 18 May–13 August 2026 inclusive. The earlier spring study stopped on 16 May. This comparison adds 17 May from page 61 of the Dhul-Qa’da PDF. Keep the final 30 days separate from rule selection.

```sh
set -- "$PRIVATE/qatar.csv" "$CONTROL/doha.csv" "$CONTROL/qwinter.csv" "$CONTROL/may.csv" "$CONTROL/jun.csv" "$CONTROL/jul.csv"
cat "$@" | python3 research/doha-sunset.py > "$CONTROL/sun.csv"
node research/doha-windows.mjs "$@" "$CONTROL/sun.csv"
```

With PyEphem 4.2.1, test the geometric solar centre at −50 arcminutes, zero atmospheric pressure. The rounded variant retains the first four full Doha values. Compare ceil(sunset) + 2 and its 90-minute Isha against the published pair. At NPZJS the new rule lost 16 exact matches per evening event compared with the full profile while recovering 99. The three points reuse each day and must not be pooled as independent evidence.
The first file contains the 90 development days. Extend a copy of the 29 spring dates through 17 May in the second file. For the third, transcribe the first two three-clock lines on odd PDF pages 3 through 59 of [Jumada II 1448](https://mail.qatarch.com/public/uploads/orginal/documents/6%29%20Jumada%20II%201448.pdf). Verify 11 November through 9 December 2026 by Gregorian and Hijri date. Omit Friday's first call and regional adjustments. Write ISO date followed by six comma-separated HH:mm fields in 24-hour time with leading zeroes. Digests use sorted rows joined by LF without a terminal newline.

The [comparison](../site/calendar/review/doha-windows.json) retains the catalog, [Mapcarta](https://mapcarta.com/Doha/Map) and [LatLong](https://latlong.info/qatar/doha/doha) points. Only the original 90 dates enter the general Qatar result. The full profile predates both control sets. The decision to isolate its two evening adjustments followed inspection of both controls. No test establishes that the publisher uses a uniform margin or a specific city point.

### Amman horizon and Jordan controls

The [2026 Awqaf index](https://www.awqaf.gov.jo/ebv4.0/root_storage/ar/eb_list_page/%D8%A7%D9%84%D8%AA%D9%82%D9%88%D9%8A%D9%85_2026_%D9%83%D8%A7%D9%85%D9%84_-%D9%85%D8%B6%D8%BA%D9%88%D8%B7.pdf#page=112) supplies 29 April dates. A repeated 23 heading leaves 26 April uncertain. 17 April overlaps the earlier series, with all six cells agreeing. We retain both apparent outliers without correcting the text. The 70 dates include three development dates. Amman and Zarqa share one source row. Irbid and Aqaba are controls against extending a constant to all Jordanian cities.

Using Python with PyEphem 4.2.1, run the following against the previous two CSV files and April extracts. April uses ISO date and six local HH:MM fields in event order, without headers. The peer file prefixes each such row with CKM7B or X7EGJ. See the [aggregates and input digests](../site/calendar/review/amman-window.json).

```sh
python3 research/amman-dip.py amman.csv amman25.csv april.csv peers.csv > solar.csv
node research/amman-window.mjs amman.csv amman25.csv april.csv peers.csv solar.csv aqaba.csv
```

### Moroccan rolling checks

Append `--rolling` to the Morocco command for [85 overlapping trials](../site/calendar/review/morocco-rolling.json). Each takes seven consecutive days starting between 1 October and 24 December 2026 and checks all remaining dates through 31 December. Only use a local fit for a direction if all seven uncalibrated errors exceed one minute with the same sign. The [monthly starts](../site/calendar/review/morocco-selective.json) also include default and full-fit controls. No test date enters its own fit. The choice of rule is exploratory on this archive.

### 2027 Malaysia catalog locations

Run `node research/malaysia-catalog-2027.mjs DIRECTORY` with direct-wly27.csv, direct-lbn27.csv and klang.csv from the previous annual checks. The [comparison](../site/calendar/review/malaysia-catalog-2027.json) verifies the same extracts against their hashes, then uses catalog IDs and coordinates for both federal areas and Klang. Each row orders counts by exact, ±1, ±2 and ±3 minutes. All three zones use UTC+8 in 2027. Do not combine these readings with the area and historical studies. The March 15 calculator links do not restrict the replay to that date.

### Testing twilight independently of shared clock shifts

Run `python3 research/kelantan-intervals.py DIRECTORY "$PRIVATE/jakim.jsonl"` with PyEphem 4.2.1 and the same eight single-point annual responses used by the direct JAKIM review. The normalized clocks must match the pinned SHA-256 values. The [results](../site/calendar/review/kelantan-intervals.json) keep point and zone runs separate. Both use the same clocks and dates. Use the solar centre, zero pressure, a −50′ horizon and the stated twilight angle. Round the raw elapsed duration once to the nearest minute. Separately compare the absolute twilight time rounded up after removing fractional seconds. A constant clock shift cancels from the duration, but latitude and local horizon still affect it.

[Bayan al-Falak 8](https://www.muftiwp.gov.my/en/artikel/bayan-al-falak/5360-bayan-al-falak-siri-ke-8-isu-isu-falak-syarie-di-malaysia) describes 19°/17° in Kelantan and 20°/18° elsewhere. For 2026 only the evening distinction fits these clocks. At the zone points, 18° dawn matched 2,920/2,920 within one minute while neither older angle matched any. Do not equate observed calendar agreement with a measurement of visibility or a new ruling.

### Returning dawn around local midnight

Run after the four-year transition comparison. The first script checks the number of affected sites and clocks against every year of that replay. Use PyEphem 4.2.1, Skyfield 1.55 and the pinned [JPL DE421](https://ssd.jpl.nasa.gov/planets/eph_export.html) kernel used for the last-dawn controls.

```sh
node research/returning-dawn.mjs > /tmp/returning.jsonl
python3 research/returning-dawn.py /tmp/returning.jsonl
python3 research/returning-dawn-jpl.py /path/to/de421.bsp /tmp/returning.jsonl
```

[PyEphem](../site/calendar/review/returning-dawn.json) uses a ternary minimum search around local solar midnight. [Skyfield](../site/calendar/review/returning-dawn-jpl.json) instead uses three quadratic refinements. Both bisect the rising branch for the unrefracted topocentric solar centre. The inputs are the 836 changed clocks from 26 site-years. For each of the 26 first changed dates the model adds a 20-minute allowance. Both independent solvers find no crossing there, or on ten of the next dates. We compare only the remaining 800 with their unrounded UTC crossings. At 60, 120 and 180 seconds respectively the default gives 3, 11 and 24, and the trial gives 620, 764 and 784. These are geometric comparisons on a selected subset, not four years of provider observations. Fixed-declination calendar agreement does not prove a physical crossing.

### Changing solar coordinates during the night

After building, generate the same changes file as for returning dawn. Use the same Skyfield version and DE421 digest. The other input is the private unshifted 2027 six-clock replay.

```sh
node research/returning-dawn.mjs > /tmp/returning.jsonl
python3 research/dawn-inspection.py /path/to/de421.bsp > /tmp/dawn-reference.csv
node research/dawn-inspection.mjs /tmp/returning.jsonl /tmp/dawn-reference.csv "$PRIVATE/diyanet.jsonl"
```

[Results](../site/calendar/review/dawn-inspection.json) use a separate solar coordinate evaluation at every trial time. The library finds the local solar minimum and maximum, then bisects the rising branch. It uses the apparent solar centre without refraction and an approximate horizontal parallax of 8.8 arcseconds. The first pass uses one arcminute of clearance on either side of tangency. In 2025–36 a second pass in that band uses DE421 declination and a one-arcsecond guard. Both thresholds are research choices. It is not a guaranteed error bound. An initial run without this guard returned a false crossing at TAGT7 on 7 August 2028. The same 13 locations were subsequently checked over all four years, including the development observations. The full Skyfield check shares DE421 with the refined declination. PyEphem supplies the independent cross-catalog check.

Count every DE421 crossing, including those withheld by the check, in the physical denominator. Count false positives separately. Aihui's calendar comparison uses the 320 dates with a solar time out of 365. The other 45 cannot be credited as solar matches. The calendar trial still has its own full-year score. No change was made to the scheduling model.

For the cross-catalog check, generate the unrounded PyEphem references with `python3 research/returning-dawn.py --catalog > /tmp/solar-catalog.csv` and run `node research/dawn-catalog.mjs /tmp/solar-catalog.csv`. The [four dates](../site/calendar/review/dawn-catalog.json) test solar geometry and preserve errors when the requested schedule itself is unresolved. A missing crossing is never counted as a matching time.

### Southern twilight, 2025–28

Run `python research/southern-solar.py > solar.csv` with PyEphem 4.2.1 and `python research/southern-jpl.py de421.bsp > jpl.csv` with Skyfield. After building, run `node research/southern-twilight.mjs solar.csv jpl.csv`. The two independent checks use the airless centre. CSV times are UTC minutes relative to the date, including minutes after midnight. Compare rounded minutes only where a crossing exists. Keep uncertain crossings in the denominator when the reference finds a crossing.

The [2021 congress account](https://www.trthaber.com/haber/guncel/uluslararasi-namaz-vakitleri-kongresi-sona-erdi-612071.html) motivates the last dawn and one-third comparison. The following implementation choices are hypotheses. Use the last available dawn to measure the fraction of night between sunset and dawn, using the same day's sunrise as a proxy for the next sunrise. Apply one third of that fraction to the current night after sunset, and scale by 18/17 before sunrise. Bound the transfer from both nearest available dates by 15 minutes per day relative to noon. This bounds the extrapolation, not every consecutive change. Across 4,380 adjacent pairs the largest changes were 21 and 26 minutes in UTC. The 10-minute variant left a minimum 55-minute interval, the 15-minute variant 64 minutes, and the 20-minute variant had 43 changes above 20 minutes. These in-sample diagnostics cannot establish a religious rule.

Of 840 missing schedules, all 3,360 daytime events agreed with PyEphem within three minutes after applying the same margins. The two independent references found three dawn and 107 evening crossings. All three dawn and 107 evening clocks matched. The refined calculation resolved seven borderline cases, three with an evening crossing and four without one. See [the data](../site/calendar/review/southern-twilight.json). No official timetable score.

### Indexed Diyanet clocks

[Results, source links and dates](../site/calendar/review/indexed-clocks.json). Treat search-index excerpts as partial snapshots. No direct annual refresh or version history is implied. Seventeen sites were selected by the previous independent noon discrepancy, so this is a targeted diagnostic. Fourteen had complete rows. Mandorah, Gali and Tarhatay were missing. Match on numeric Diyanet district, Gregorian date and six valid clocks in order. Discard incomplete snippets. Collapse duplicates across language versions and stop on conflicting copies. No inferred rows or clock corrections.

Run `python research/indexed-clocks.py EXCERPTS ../backend/.local > paired.json` with PyEphem 4.2.1, then `node research/indexed-clocks.mjs paired.json` after building. EXCERPTS contains private per-site JSON files as described by the Python script. For each of 291 indexed 2026 city-days compare the same month and day from the 2027 archive. Recompute the world seasonal estimate and local meridian transit plus five minutes for each year. Australian groups use the 2027 Sydney calendar only as a label. One Croydon pair falls on different sides of the transition. The four locations observe no daylight saving according to the [NSW Government](https://www.nsw.gov.au/about-nsw/daylight-saving).

Separately compare the 961 indexed 2027 city-days with the archived dates. In [Jargalant](https://namazvakitleri.diyanet.gov.tr/en-US/15507/prayer-time-for-jargalantulan-batur) every one of the 594 indexed times is 60 minutes later. The same calculation matches 99/99 per event within one minute against the indexed rows, versus 0/99 even within three minutes against the archive. The other 862 rows agree exactly across sources. The two samples can overlap in 2027. Do not combine counts, transfer a clock rule across years, or infer a full-year revision.

### Annual Diyanet exports checked on 28 December 2026

[Two versions by event](../site/calendar/review/annual-clock-refresh.csv) · [17 source pages and aggregates](../site/calendar/review/annual-clock-refresh.json)

We revisited all 17 sites flagged by the independent AS/OC noon control. In the embedded browser we opened each district page individually, selected the yearly table and saved its Excel export. The 17 files contain 6,205 complete city-days. Store the private exports under `clock-refresh-2027/<catalog ID>.xlsx` in the archive root. Run `python research/annual-clock-refresh.py ARCHIVE_ROOT > reference.json` with PyEphem 4.2.1, then build and run `node research/annual-clock-refresh.mjs reference.json`. The reader verifies the district, title, six columns, daily sequence and full year. The replay verifies the archived counts independently for every country and continent at exact and ±1/2/3 minutes. Each of the 273,587 city-days uses one calculation for both versions. The other 733 locations retain their original reference. No missing day is imputed.

[Jargalant](https://namazvakitleri.diyanet.gov.tr/en-US/15507/prayer-time-for-jargalantulan-batur) is one hour later throughout 2027. Welshpool, Croydon (Q), Alice Well and Santa Teresa are one hour earlier on January 1–April 3 and October 3–December 31. This accounts for 6,582 changed readings. All five sites agree within one minute for each event over the whole year. This supersedes the earlier partial index comparison. The date or reason for any source change remains unknown.

[Mandorah](https://namazvakitleri.diyanet.gov.tr/en-US/11324/prayer-time-for-mondorah) is spelled Mondorah by the provider. The district number is unchanged. Its calendar is still 59–61 minutes ahead of local solar noon plus five minutes on 183 days. The [NSW Government](https://www.nsw.gov.au/about-nsw/daylight-saving) confirms that the Northern Territory does not observe daylight saving. The remaining eleven Asian discrepancies cover 4,015 city-days. We kept the civil clocks. The original archive studies below the tables still describe the earlier snapshot.

### Time intervals in the two annual samples

[All 750 locations, 204 countries and territories, regional totals](../site/calendar/review/annual-intervals.csv). The annual comparison script checks each of the five consecutive intervals and sunrise to Maghrib. It takes the signed difference between the calculated and published durations modulo 24 hours, using the shortest signed residual. Both archives give identical results on all 1,641,522 pairs. A shift shared by the two endpoints cancels. An interval pass cannot establish the correct local clock, and a miss alone cannot identify which endpoint differs.

At three minutes all intervals in Oceania pass, while only 10,037 of 10,220 actual clocks per event pass. In Asia all daytime intervals pass. Five locations account for every morning and evening duration outside three minutes. The same day can contribute to both columns.

| Location | Fajr to sunrise | Maghrib to Isha |
|---|---:|---:|
| Klyuchi · 9QUML | 125 | 117 |
| Namir · Z9DYF | 108 | 75 |
| Bugt · 2BJ64 | 41 | 8 |
| Aihui · 7JHLD | 37 | 0 |
| Höshööt · 5QKY5 | 10 | 0 |

Mandorah's noon differs by about an hour on 1 January–3 April and 3 October–31 December. The [Northern Territory does not observe daylight saving](https://www.nsw.gov.au/about-nsw/daylight-saving). All six intervals agree within one minute throughout the year. At Namir, [IANA assigns Uvs to Asia/Hovd](https://data.iana.org/time-zones/tzdb/zone1970.tab). The one-hour noon difference persists all year. The morning interval also differs by over a minute from 26 April to 17 August and the evening interval from 1 May to 14 August. See the [seasonal boundary probes](last-dawn.md). These observations do not justify changing civil time or choosing a reference coordinate from the observed errors.

### Selangor code changes in 2027

[State announcement](https://www.muftiselangor.gov.my/pengumuman/pemakluman-perubahan-zon-waktu-solat-negeri-selangor-mulai-1-januari-2027/) · [All 81 comparisons](../site/calendar/review/selangor-codes.json) · [District PDFs](https://www.muftiselangor.gov.my/takwim-solat/)

The state announced nine district calendars effective 1 January 2027. We inferred the code mapping from the calendars. For each of SGR01–09 we checked the status, returned zone and 365 dates of the [JAKIM e-Solat](https://www.e-solat.gov.my/) duration export. We compared the six daily clocks with each of the nine state PDFs. Each export had exactly one complete match. The closest non-match still differed in 406 readings. The two publication channels confirm the mapping and share the same values. We counted them only once.

| District | 2026 code | 2027 code |
|---|---|---|
| Hulu Selangor | SGR01 | SGR01 |
| Gombak | SGR01 | SGR02 |
| Petaling | SGR01 | SGR03 |
| Hulu Langat | SGR01 | SGR04 |
| Sepang | SGR01 | SGR05 |
| Sabak Bernam | SGR02 | SGR06 |
| Kuala Selangor | SGR02 | SGR07 |
| Klang | SGR03 | SGR08 |
| Kuala Langat | SGR03 | SGR09 |

Reusing the old code to look up the 2027 schedule would put 4,489 clocks outside one minute, 1,269 outside two and 81 outside three. All 81 are in Sabak Bernam. This compares two published timetables, separate from the older experiment reusing geographic points. The district estimator matched 19,705/19,710 clocks within one minute and all within two. Combining the original 12 exports with eight additional ones and counting SGR01 once gives 36,605 exact, 43,795 within one minute and 43,800 within two. Each event in each of the twenty areas meets 99% at one minute. These are opt-in estimates for 2027.

Run `node research/selangor-codes.mjs EXPORTS EXTRACTS` after the package build. Use SGR01-2027-01-01.json through SGR09-2027-01-01.json and the nine digest-checked CSVs from selangor-pdf.py. The stored hashes cover the six clocks in minutes for each date in order. Run the site build after the comparison.

### JAKIM 2027 annual comparison

[Per-event data and normalized digests](../site/calendar/review/jakim-2027.json) · [JAKIM e-Solat](https://www.e-solat.gov.my/) · [Selangor change notice](https://www.muftiselangor.gov.my/pengumuman/pemakluman-perubahan-zon-waktu-solat-negeri-selangor-mulai-1-januari-2027/)

We obtained twelve 1 January–31 December exports using the duration option. All 365 dates and six fields are validated for each calendar before comparison. The stored digest covers ISO dates and six minute values, excluding the variable server timestamp. The 2027 archive is separate from the 2026 city table. For each of twelve codes we compare the original city coordinates, the area model and PyEphem 4.2.1 using the same area points and rounding. Sunrise rounds down. Prayer starts round up after truncating fractional seconds. At multi-point sites select the earliest sunrise and the latest start. Use 17° for Kelantan Isha. Run the following after building, with the private annual exports and normalized state extracts.

```sh
python research/malaysia-catalog-solar.py "$SOLAR" --2027
node research/jakim-2027.mjs "$EXPORTS" "$SOLAR" "$EXTRACTS"
```

WLY01 and WLY02 agree exactly with their federal PDFs. Comparing SGR01 with each of nine state PDFs gave one complete match, Hulu Selangor. The representative 2026 city is outside that 2027 district. Changes from that point describe sensitivity to the reference point and do not establish an accuracy gain for a user at the old coordinates. The three overlapping PDF calendars count only once. The SGR01 comparison was selected after matching the PDF, so it is a consistency check. It cannot independently validate the district boundaries.

The twelve area calculations gave 23,017 exact, 26,279 within one minute and 26,280 within two. At one minute the reference-point change adds 4,891 matches and loses one. It also moves 660 former exact matches. PyEphem gives 26,279 within one minute. The only remaining two-minute discrepancy is Hulu Selangor dawn on 3 March. At the western vertex the JPL and PyEphem crossings are 61.12 and 61.24 seconds after the printed time. Rounding up gives the second minute. PLS01 imsak precedes Fajr by one minute 141 times and coincides 224 times. The other eleven schedules show a ten-minute interval. Imsak is excluded from all six-event scores.

### Perlis sunrise across three years

[Results](../site/calendar/review/perlis.json) · [District geometry](https://github.com/atifmustaffa/malaysia-geojson) · [JAKIM journal](https://www.e-solat.gov.my/portalassets/files/jurnal_falak_bil1_2015-ilovepdf-compressed.pdf#page=90)

Run `python research/perlis-solar.py de421.bsp malaysia.district.min.geojson > crossing.csv` with Skyfield and PyEphem 4.2.1, then `node research/perlis-review.mjs crossing.csv EXPORTS` with PLS01-2025.json through PLS01-2027.json and SGR01-2027.json. The script checks the map and kernel digests. Both solvers use an airless solar centre at −50 arcminutes, zero elevation and UTC+8. The proposed eastern vertex is the maximum longitude in the outer rings. Keep the existing western point and take the earlier sunrise. A single fixed one-minute subtraction is also reported as a control.

On the same 365 dates in 2027 the two-point model raises sunrise from 361 to 365 within one minute, gaining 20 March, 8 April, 18 August and 16 September. Six exact matches move by a minute. Independent eastern calculations give 365/365 in each solver. This is a retrospective comparison. It cannot identify the authority’s algorithm. The pair would lose 23 matches in 2025 and 30 in 2026. A separate three-minute difference on 21 March 2025 remains two minutes with the pair and neither variant is applied to that year.

### Minneapolis adhan and calculator controls

[Results](../site/calendar/review/minneapolis.json) · [Centre](https://daromaralfarooq.org/prayer-times/) · [Rotating schedule](https://daromaralfarooq.org/prayer-data.json) · [Calculation](https://daromaralfarooq.org/assets/prayer-times.js?v=my6bipqe) · [Site settings](https://daromaralfarooq.org/assets/site.js?v=my6bipqe)

The site uses its stored Masjidal adhan values ahead of calculated values. The unversioned schedule and the version requested by build my6bipqe were identical. The file provided 62 daily adhan rows in December 2026 and January 2027. We used the adhan fields only. For the other 334 days of 2027 we compared two calculators, with no mosque observations. The latter results are a software check and do not enter the published-calendar score.

| Fajr comparison | Exact | ±1 | ±2 | ±3 |
|---|---:|---:|---:|---:|
| AzanAir at centre vs adhan | 0 | 0 | 0 | 62 |
| AzanAir at SFHX4 vs adhan | 0 | 0 | 7 | 62 |
| Centre calculator vs adhan | 0 | 0 | 0 | 62 |
| AzanAir vs calculator, Feb–Dec 2027 | 325 | 334 | 334 | 334 |
| AzanAir vs ISK Kingston 2026 | 110 | 227 | 352 | 365 |
| Minneapolis calculator at Kingston vs ISK 2026 | 108 | 227 | 352 | 365 |

The two implementations agree on the tolerance counts in Kingston but differ in exact matches. We used the same mosque point and time zone with the Minneapolis calculator as a transfer test. It is not evidence that Kingston uses this software. At the Minneapolis point, the largest difference between AzanAir and the airless rising −15° crossing was 29.03 seconds during the 62 observed days. Skyfield DE421 and PyEphem 4.2.1 agreed to within 0.16 seconds at both Minneapolis points over all 396 dates.

We computed the median of published minus AzanAir separately per event in December. The resulting +3 at Fajr, +1 at Maghrib and zero elsewhere gave 182 exact matches and 186 within a minute in January. Both months were already visible in one file, so this is a retrospective split. The [Masjidal documentation](https://help.masjidal.com/knowledge-base/salah/) describes adjustments but does not confirm the settings here. Adding three minutes to Fajr alone lost 56 previously matching readings at ±3 in Kingston and 111 in Ocean County. We retained the original calculation.

Use the saved centre page, calculator, settings and JSON as doaf.html, doaf.js, doafsite.js and doaf-data.json. The script verifies the reviewed calculator and data digests before comparison. The other inputs are the original Kingston and Ocean County archives, the December London schedule and the Kingston JPL output.

```sh
python3 research/minneapolis-solar.py "$DATA/de421.bsp" > "$CONTROL/mpls.csv"
node research/minneapolis.mjs "$MINNEAPOLIS" "$CONTROL/mpls.csv" "$ARCHIVE/isna.jsonl" "$CONTROL/kingston-jpl.csv" "$ARCHIVE"
npm run build:site
node --test test/minneapolis.test.mjs
```

### Morocco forward predictions with a one-minute guard

Repeat the Morocco horizon command above twice, appending `--guard` for the [original 40 places](../site/calendar/review/morocco-guard.json) and `--extra` for [four additional towns](../site/calendar/review/morocco-extra.json). After fixing the rule, we checked four towns missed by exact name matching because of spelling differences. The Habous and GeoNames pairs are Tiflet (3, 2528659), Martil (19, 2542987), Azrou (103, 2556464) and Midelt (136, 2542227). These are town matches, not confirmation of the ministry’s exact observation points.

Use 1–7 October 2026 as input and score only 8 October through 31 December. Compare each rounded default horizon event with its unrounded prediction and switch only beyond 60 seconds. Within three minutes, sunrise improved from 2,347/3,400 to 3,400/3,400 and from 170/340 to 340/340. Maghrib improved from 329/340 to 340/340 in the additional towns. Every event was within one minute in both groups. All 85 overlapping starts retained prior exact matches. They reuse dates and cannot establish performance in other seasons. The default score excludes this trial.

### Irbid and Aqaba sunrise controls

For aqaba.csv use the 31 July 2026 sunrise rows from [Almosaly](https://almosaly.com/mawaquit/countries/jordan/aqaba/493/2026/7) in chronological order, ISO date and local HH:MM separated by a comma, no header. The digest covers the final newline. This separate source does not contribute to ministry scores.

Use the same catalogue points for April's PyEphem runs with zero height and the approximate elevations of [Irbid](https://mapcarta.com/Irbid) and [Aqaba](https://mapcarta.com/Aqaba). The 620 m clear-horizon model loses five exact matches in Irbid on 6, 12–14 and 19 April. Even a fitted constant cannot cover all 29 indexed days within three minutes because the rounded city residual spans 0 to 8 minutes. At 10 m in Aqaba the count within three minutes remains 28/29. Positive residuals mean a later calculated sunrise. The JSON errors give date, default, flat and elevated residuals in minutes. The paired loss uses the flat model as baseline.

In Aqaba a three-minute advance is the only integer shift covering April within one minute. Apply it separately to the indexed 9–12 January and 11–14 July 2026 rows for each city. In Irbid the trial loses two exact matches. In Aqaba seven of eight match exactly. On [13 July](https://www.awqaf.gov.jo/ebv4.0/root_storage/ar/eb_list_page/%D8%A7%D9%84%D8%AA%D9%82%D9%88%D9%8A%D9%85_2026_%D9%83%D8%A7%D9%85%D9%84_-%D9%85%D8%B6%D8%BA%D9%88%D8%B7.pdf#page=199) the indexed time of 05:36 falls between dates reading 05:46 and 05:47. The original scan remains unverified. Almosaly gives 05:46 and [Web Calendar](https://web-calendar.org/en/world/asia/jordan/aqaba?menu=sun&month=7&year=2026) gives 05:50. Neither replaces the ministry row. All 31 Almosaly sunrises already matched within three minutes. The trial improves one-minute agreement from zero to 31. No default changes.

### Kelantan annual replay and change of dawn criterion

Use the [JAKIM e-Solat](https://www.e-solat.gov.my/) annual exports for KTN01 and KTN02. Save each full year of 2020–25 and 2027 from the duration service as ZONE-YYYY-01-01.json and reuse ZONE-direct.json for 2026. Run the following after building, with a pre-existing solar output directory and PyEphem 4.2.1.

```sh
python3 research/malaysia-years-solar.py "$SOLAR"
node research/kelantan-years.mjs "$ARCHIVE" "$SOLAR"
```

[Annual results](../site/calendar/review/kelantan-years.json) include digests of the ISO date and six local minute values in chronological order. Each array lists exact agreement followed by cumulative one-, two- and three-minute agreement. Events follow Fajr, sunrise, Dhuhr, Asr, Maghrib, Isha. Geometry compares the engine to PyEphem and independent compares PyEphem to JAKIM. The alternative Isha column uses 18° at the same zone reference. The two existing years 2026–27 recur here and must not be added again to the overall sample.

The [state mufti’s statement](https://www.malaysiakini.com/news/521867), also [reported by Astro Awani](https://www.astroawani.com/berita-malaysia/waktu-subuh-di-kelantan-dilewatkan-4-minit-mufti-239399), moved Fajr from 19° to 18° effective 24 April 2020. These reports relay one decision. We compared both angles at fixed reference points with PyEphem. All 91 dates through March agree with 19° in both zones. From 1–23 April only KTN01 follows 19° within one minute and only KTN02 follows 18°. The archive break is observational. It cannot establish an earlier local ruling. From 24 April both zones follow 18° on all 252 days.

No archive entries were repaired. In 2021, 22 of 24 discrepancies outside one minute differ by 719–721 minutes in absolute value. In 2022 seven of twelve show that pattern. Two KTN01 dawn entries equal the reminder, two KTN02 dawns precede it, and KTN02 lists 23:09 for noon on 2 January. PyEphem independently reproduces all twelve discrepancies within a minute of the engine. The printed clocks stay in the denominator. The 2020–21 reference-point replay is diagnostic only. The historical API accepts 2022–26, with 2027 handled by the separate trial.

### Civil clock changes across the 2027 archive

[Transition results and two further annual exports](../site/calendar/review/clock-jumps.json). Compare consecutive Dhuhr times without calculating solar positions. Allow one minute of daily drift. A constant error cancels, so the test cannot establish absolute clock correctness. Use 2027 local noon and [IANA 2026f](https://www.iana.org/time-zones/releases/2026f). The library resolver matched 85,977 unique zone-date offsets. We observed 272,835 consecutive pairs at 750 sites, skipping two gaps. All 693 expected changes matched. Unexpected changes fell from 13 to five, two in [Mandorah](https://www.nsw.gov.au/about-nsw/daylight-saving), two in [Winnipeg](https://www.gov.mb.ca/timechange/index.html) and one in [Havana](https://www.iana.org/time-zones/releases/2026f). The 11 Asian sites with a persistent discrepancy still count against absolute agreement.

On 28 December 2026 we used the annual Excel controls on the [Winnipeg](https://namazvakitleri.diyanet.gov.tr/en-US/9078/winnipeg-prayer-times) and [Havana](https://namazvakitleri.diyanet.gov.tr/en-US/15147/prayer-time-for-havana) pages. Store these as AX9N8.xlsx and 44QX8.xlsx alongside the prior 17 files. Keep the earlier study unchanged. Use separate intermediate filenames.

```sh
python3 research/annual-clock-refresh.py "$ARCHIVE" --transitions > reference19.json
python3 research/clock-jumps.py /usr/share/zoneinfo ../location-catalog/locations.json > civil.json
node research/clock-jumps.mjs reference19.json civil.json
```

Havana repeats all 2,190 archive readings. Winnipeg is 60 minutes later throughout the annual export, including 49 Isha times that wrap across midnight. On 1 January 2027 the weekly table showed 12:37 at noon and the annual table showed 13:37. The export moves all six events from 238/365 to 127/365 within each of the three tolerances. The 19-file world totals subtract the old values and add both new series once. No switching between sources by season or by fit. No inference about the cause or timing of the change.

### London Unified Prayer Timetable

Save the [East London Mosque annual table](https://www.eastlondonmosque.org.uk/prayer-times) containing 2026 and 2027 as eastlondon.html. Save the [annual workbooks](https://londonsalahtimes.com/downloads/) for 2027 through 2032 as LUPT-YYYY.xlsx. The private extracts contain sunrise, prayer starts and both Asr shadows. No congregation clocks enter the comparison.

```sh
python3 research/london-unified.py "$ARCHIVE" > london-tables.json
node research/london-unified.mjs london-tables.json
```

The [results](../site/calendar/review/london-unified.json) use exact, ±1, ±2 and ±3 cumulative counts. The ELM and LUPT 2027 digests coincide across all seven columns. Only one calendar contributes to that year. December 2026 ELM matches the 186 MWL office and Southall values using one-shadow Asr. Shared times do not establish which organization produced a given local table.

The [technical specification](https://londonsalahtimes.com/technical/) identifies Charing Cross, explains the allowances and attributes twilight intervals to Hizbul Ulama. At noon UTC, the published equations reproduce every 2027–32 solar time and both Asr rules to the printed minute. For 2026 we used moving events with the allowances described by [East London Mosque](https://www.eastlondonmosque.org.uk/prayer-times-and-calendar-explained), assuming no additional Asr allowance. All comparisons use Europe/London. The twilight fit selects a shortest path through 2026 dates, retaining 21 anchor pairs. Each linear segment must keep the rounded interval and corresponding modelled clock within one minute of the 2026 value. Leap day uses a half step. This is a local approximation, not the publishers’ original observational procedure.

The 2027–30 files informed development. The later 2031–32 check gave 731/731 within one minute for each event and each Asr choice. These are projections sharing the same seasonal intervals, not additional years of observations. Keep both synthetic and calendar-based estimates separate from the MWL angle score.

### Athens MWL control, 2024–26

Use the [local calendars](https://islamforgreeks.org/prayer-times-greece/) as mwl-year24.pdf, mwl-year25.pdf and mwl-year26.pdf and the [Ramadan check](https://islamforgreeks.org/wp-content/uploads/2025/02/ramadan25.pdf) as mwl-athens25.pdf. Run `python research/mwl-athens.py PDF_DIR > /tmp/athens-private.json` with PyMuPDF and ephem 4.2.1, then after build run `node research/mwl-athens.mjs /tmp/athens-private.json`. The 29 overlapping days count once. Signed bins subtract the calendar, except engineSolar which subtracts PyEphem. The printed point (37.9833, 23.7333) and catalog point (37.988579, 23.728541) differ by only three net Fajr matches within one minute over 1,096 days. This local IslamicFinder control does not establish an official MWL adjustment.

### INM three-site replay, 2025–26

Use the original `inm` and `gafsa` folders above. In `tnyears` store paired JSON records named as before, using the [prayer](https://www.meteo.tn/ar/heures-prieres) and [solar](https://www.meteo.tn/ar/lever-coucher-soleil) forms. Gafsa 365/638 uses 15 February, May, August and November in both years. Kairouan 357/630 and Bizerte 361/634 use 20 March, 21 June, 23 September and 21 December 2025. Only after selecting the Kairouan year split, add 15 January and July in both years there.

```sh
python3 research/tunisia-years.py "$CONTROL" > "$CONTROL/tn-private.json"
node research/tunisia-years.mjs "$CONTROL/tn-private.json" "$PRIVATE/tunisia.csv"
```

[Site results](../site/calendar/review/tunisia-years.json) separate the 12 original dates, four earlier Gafsa checks, 16 additional samples and four Kairouan checks. With PyEphem 4.2.1, compare geometric depression on both horizon events, all four transitions and Maghrib alone. These variants isolate the elevation term, without reproducing all SAT conventions. The [yearbook](https://www.sat.tn/wp-content/uploads/2014/12/ezzij-Tn-2016.pdf#page=37) lists elevation in its approximate sunrise and sunset corrections. The site selection is empirical. In Kairouan the evening-only hypothesis matched 21 of 24 values within one minute in the 2025 seasonal sample. The four-event hypothesis matched 24, but lost four twilight matches in 2026. Preserve both outcomes.

The [eight-site replay](../site/calendar/review/tunisia-mixed.json) uses the unchanged 68 location-days and checks the original file digest. With site estimates on 12 of them, 268/268 observed times were within one minute, including 168 exact matches. All 144 original exact matches survived. This is a retrospective result. The ordinary Tunisia default and the catalog are unchanged.

The separate four January and July Kairouan dates gave 24/24 within a minute with the split and 21/24 with both horizon events alone. The sunset margins were two minutes in 2025 and three in 2026. This is evidence for a calendar difference, without confirmation of the institute’s underlying algorithm.

### Austin ISNA 2025

Save the twelve ICGA PDFs listed in [the aggregate](../site/calendar/review/austin-isna.json) as austin01.pdf through austin12.pdf in a private directory. Run `python3 research/austin-isna.py DIR de421.bsp > /tmp/austin-private.json` with PyMuPDF, NumPy, PyEphem 4.2.1 and Skyfield, then `npm run build && node research/austin-isna.mjs /tmp/austin-private.json`. Check the PDF hashes before comparing editions. The 15° crossings use apparent topocentric solar centers without refraction. Compare rounded minutes in America/Chicago. The Kingston trial reflects evening twilight around transit, rounds up and clamps to the rounded dawn through two minutes later. Repeat with DE421 independently. Only February, April, June, September and November show coordinates. Keep the remaining months conditional, including all 21 differences over three minutes across six March dates. These are local IslamicFinder sheets hosted by ICGA, separate from the primary sample.

### Paired JAKIM city and zone comparisons

After the direct JAKIM and annual Kelantan checks, run `node research/jakim-region-replay.mjs EXPORTS` using the same private e-Solat directory. It checks each ordered calendar against the prior SHA-256, changes only the Kelantan Isha angle at the city point and separately computes the full area schedule. Every cell contains counts for exact, one, two and three minutes. Gains and losses compare the city columns by date. Area losses are relative to the 18° city baseline. The twelve 2026 calendars overlap two of the twelve Kelantan annual samples. Do not sum them twice.

### Verified reference clocks

Run `annual-clock-refresh.py` with the private archive and `--transitions`, then `clock-jumps.py` with IANA 2026f and the catalog as in the clock transition review. Run `node research/verified-clocks.mjs REFS OFFSETS` with those two private JSON outputs before building the site. The 17-export reference remains the baseline. The additional Winnipeg and Havana files provide independent transit fields, without replacing the archived clocks. See [authority links and directions](../docs/regional-controls.md#reviewed-local-clock-score), [paired counts by location](../site/calendar/review/verified-clocks.csv) and [date ranges and source pages](../site/calendar/review/verified-clocks.json).

The reviewed sample uses the same fixed calendar coordinates. Each accepted period must agree with the catalog zone, civil offset for each date, an independent PyEphem transit plus five minutes and both horizon checks within a minute. A failed check stops regeneration. The same signed correction applies to all six printed fields modulo midnight. Residuals are scored, including Namir twilight. The two Oygor records are matched separately by ID. The original histogram remains in diyanet.json. The visible Diyanet and Accuracy tables and their CSV downloads use verified-hist.json. Recompute the signed histogram after each archive change. The raw series stays accessible from the Research selector.

For the secondary Torcy calendar, the [2026 PDF](https://mawaqit.net/en/calendar/c1787162-b740-4d9b-878b-f644293f16dd.pdf) March page is consistently 59–60 minutes earlier across all six events. The independent noon check uses Europe/Paris including the [French clock transition](https://www.service-public.gouv.fr/particuliers/actualites/A18820?lang=fr). Add 60 minutes to that page alone. The raw row and the other 334 days stay available. This controls a display discrepancy without assuming which system produced it.

Diyanet reference pages include [Mandorah](https://namazvakitleri.diyanet.gov.tr/en-US/11324/prayer-time-for-mondorah), [Winnipeg](https://namazvakitleri.diyanet.gov.tr/en-US/9078/winnipeg-prayer-times), [Havana](https://namazvakitleri.diyanet.gov.tr/en-US/15147/prayer-time-for-havana). The full site list is linked beside the date ranges in Research.

### Reference time and timetable prediction

Run `node research/other-clocks.mjs <daily-jsonl-directory>` against the 21 non-Diyanet samples. The script checks exact and ±1/2/3 counts against the location report before emitting [screening counts](../site/calendar/review/other-clocks.json). No candidate authorizes a conversion without independent evidence.

Run `node research/printed-week.mjs <reference.json>` with the same private input as verified-clocks, then `python research/printed-week-solar.py <reference.json>` with PyEphem 4.2.1. [Annual and weekly forecasts](../site/calendar/review/printed-week.json) score only dates after the seven input days. The two samples overlap. The reduced trial shrinks the shift by one minute. [Solar checks](../site/calendar/review/printed-week-solar.json) reuse the first-week estimate. See [criteria and geographic evidence](../docs/regional-controls.md#separating-local-time-from-a-timetable-estimate). The forecast never enters the main comparison.

### Amman monthly extension

Transcribe [February 2026](https://www.awqaf.gov.jo/ebv4.0/root_storage/ar/eb_list_page/%D8%A7%D9%84%D8%AA%D9%82%D9%88%D9%8A%D9%85_2026_%D9%83%D8%A7%D9%85%D9%84_-%D9%85%D8%B6%D8%BA%D9%88%D8%B7.pdf#page=37) as for April, using the first Amman/Zarqa line and retaining the printed tens digit even where adjacent evenings disagree. For [GEN 2.7-2](https://carc.gov.jo/sites/default/files/inline-files/GEN_2.7_Sunrise-Sunset_Tables.pdf#page=2) use uppercase three-letter month, unpadded day, SR and SS as HH.MM, comma separated, no header. The control reads SR only. The AIP is dated 2006 and has no separate year for each table. Reusing dates does not create independent samples.

```sh
python3 research/amman-solar.py amman.csv amman25.csv april.csv feb.csv > astro96.csv
node research/amman-month.mjs amman.csv amman25.csv april.csv feb.csv astro96.csv marka.csv
```

[Counts, input hashes and residuals](../site/calendar/review/amman-month.json) · [Interpretation](../docs/regional-controls.md#amman-and-zarqa-in-february-2026). PyEphem 4.2.1 uses zero pressure and explicit solar centre altitudes. The −2° comparison is exploratory.

### Thirteen additional JAKIM calendars for 2027

For JHR03, JHR04, KDH01, NGS03, PHG02, PRK02, PRK05, PRK06, SBH01, SBH04, SWK02, SWK04 and SWK06, use [e-Solat](https://www.e-solat.gov.my/) duration exports from January 1 through December 31. Save each as CODE-2027-01-01.json alongside SWK08. The area points come from the [JUPEM almanac](https://www.jupem.gov.my/storage/upload/almanak/almanak2025-1732247258.pdf#page=174). PyEphem 4.2.1 recomputes all crossings. The [additional sample](../site/calendar/review/jakim-extension.json) retains one digest per federal calendar and paired gains and losses by location.

```sh
python3 research/malaysia-catalog-solar.py solar --additional-2027
node research/jakim-extension.mjs exports solar
node research/sarawak-2027.mjs exports swk.html
```

Save the [24local date picker](https://www.24local.com.my/ms/waktu-solat-sarawak-2027/) as swk.html. The state [announcement](https://ukas.sarawak.gov.my/web/subpage/news_view/55803) establishes the district assignments. The [state calendar](https://muftinegeri.sarawak.gov.my/web/subpage/webpage_view/206) timed out. We read only the secondary data attribute and checked 365 dates for each of four locations. [State comparisons](../site/calendar/review/sarawak-2027.json) use a separate denominator and never replace the federal export. The first 20 federal calendars and these 13 give 33 unique series. The SGR01 and Hulu Selangor rows count once.

### Full-year northern forecast

Run `node research/spring-week.mjs reference.json` with the same input as verified-clocks. Compare the [annual totals](../site/calendar/review/spring-week.json) with [reviewed clocks](../site/calendar/review/verified-clocks.json). Before the first full summer week, the [spring trial](../docs/regional-controls.md#spring-forecast) uses only the seven preceding available consecutive dates. Summer and autumn use the first week of the model gap. No daily offset is learned from the target. No location or training day is removed from the annual sample. These rates use the reviewed clocks even if the raw table is selected elsewhere. No printed offset or alternative clock for Altai is applied.

The [JPL and PyEphem boundaries](../site/calendar/review/last-dawn-jpl.json) distinguish the predicted calendar from physical dawn. Spring changed 355 location-days, of which 288 precede the missing physical crossing. The ten changed series are contiguous. This reuses the development year. The independent ephemerides check solar geometry only.

### African reference points and clock sensitivity

We reviewed all 59 African locations on the same 365 dates in 2027. Only Abuja and Hargeisa had any residual over a minute. Read [the controls](../site/calendar/review/africa-points.json) and [independent ephemerides](../site/calendar/review/africa-solar.json) separately from the main table. No comparison changes a location or civil offset.

For Abuja compare the [UNGEGN city record](https://ungegn.un.org/dashboard/cities/details?id=244), [Getty’s administrative territory](https://www.getty.edu/vow/TGNFullDisplay?english=Y&find=&nation=&place=&subjectid=1001862) and [GeoNames city](https://www.geonames.org/2352778/abuja.html). The UN point (9.21446808038, 7.1690038878) is 34.61 km from the catalog. In 2027 it raises exact agreement from 66 to 2,128 out of 2,190 with no lost exact matches. The territorial point gives 1,511 exact and loses 66. Both give 2,190 within one minute. In [Diyanet’s indexed December 2026 calendar](https://namazvakitleri.diyanet.gov.tr/en-US/15600/prayer-time-for-abuja), the UN point gives 175 of 186 exactly and all within one minute. We checked recurring dates against the [Turkish](https://namazvakitleri.diyanet.gov.tr/tr-TR/15600/abuja-icin-namaz-vakti) and [English](https://namazvakitleri.diyanet.gov.tr/en-US/15600/abuja-prayer-times) views. Index dates change over time. PyEphem uses the same fixed points and margins with a moving Sun and 17° Isha. Agreement does not establish a unique city centre.

For Hargeisa compare [Getty](https://www.getty.edu/vow/TGNFullDisplay?english=Y&find=&nation=&place=nation&subjectid=1092713) and the [city service evidence](last-dawn.md#independent-signals-from-the-city-detail-service). We solved the two local equations for initial bearing and distance on a sphere and WGS84. For each of 13 archived responses we sampled each integer field from −0.5 to +1 in quarter-unit steps, including endpoints, to explore both rounding and truncation. These 98 scenarios per response are sensitivity checks, not confidence bounds. The spherical longitude was checked independently by the sine rule. Four minutes per degree converts longitude differences into a first-order estimate of solar time differences. Only Hargeisa had the same sign and magnitude above a minute at every sample. The midpoint rounds to −4 minutes. The alternative 342° label gives no shift. No fitted coordinate or published prayer time enters this calculation. The archive was already known, so this is not a blind validation. The −3 minute control also meets one minute for all events but gives only 34 exact matches against 2,156 at −4.

Use the same reference.json as verified-clocks and the reviewed-points.json input from reference-distance. For abuja.csv transcribe the December 2026 table with ISO date and six local HH:mm fields in order, comma separated, no header. Only counts, model sensitivity and a digest are saved.

```sh
node research/africa-points.mjs reference.json reviewed-points.json abuja.csv
python3 research/africa-solar.py reference.json abuja.csv
```

### Earlier-date Kingston replay

Run `node research/kingston-rolling.mjs "$CONTROL" "$ARCHIVE/isna.jsonl" "$EXTRA" "$ARCHIVE"` with the same files as kingston-free. The [output](../site/calendar/review/kingston-rolling.json) includes the first seven days of each sheet. Require consecutive prior observations at the same UTC offset. For both sunrise and sunset independently, sum absolute UTC minute errors for up to seven previous dates against same-day and preceding-day calculations. Shift only if both sums improve, or if both UTC readings repeated at the spring transition earlier in this daylight period. The latter signal starts the following day and survives missing months. Compare windows of 1, 3, 14 and 30 days and disable the spring signal separately.

Round the reflected evening crossing up and clip to default minus one through default plus two minutes. Separately limit that estimate to 60, 90 or 120 seconds from the modeled morning crossing. Measure peak distance in seconds and counts beyond 60 seconds against DE421 for Kingston only. London uses the six printed columns in December 2026 at UTC−05. These are retrospective diagnostics on previously studied sheets.

The Research clock comparison pairs raw and reviewed counts from the same refreshed sample. The first archive is available separately. Each row keeps its original denominator at every tolerance. The conversion changes the reference clock only.

### Morocco catalog replay including calibration dates

Build the library first. Use the same three files as the 40-location comparison, in chronological order here. Their GMT dates and hashes are checked before parsing.

```sh
node research/morocco-catalog.mjs "$OCTOBER_JS" --fit
npm run build
node research/morocco-catalog.mjs "$OCTOBER_JS" "$NOVEMBER_JS" "$DECEMBER_JS"
```

The first command estimates two pairs of effective angles per city, once from 1 October alone and once from 1–7 October. The second replay compares all six events in UTC and verifies the weekly implementation from 8 October. No target-date observation selects a correction. The strategy was chosen retrospectively, so the dates are not an independent season. [The default and trial](../site/calendar/review/morocco-catalog.json) use identical dates. Waiting seven days before any adjustment gives 1,305/1,380 at sunrise within one minute. Keeping the first-day fit for all later dates gave 1,361 and lost six exact Maghrib matches. Moving to the weekly fit on day eight gave 1,369 and lost none.

Append `--early` to each of the earlier `--guard` and `--extra` commands to check 1–7 October separately. The [40 study points](../site/calendar/review/morocco-first-40.json) include the 15 catalog points. The [four extra points](../site/calendar/review/morocco-first-4.json) are separate. First-week ±1 counts for sunrise and Maghrib are 254 and 270 out of 280, then 25 and 26 out of 28. No exact or tolerance matches were displaced. These tests use the same ministry data, so do not sum overlapping observations.

### Selangor and WLY01 boundary check

Using the digest-checked [district polygons](https://github.com/atifmustaffa/malaysia-geojson/blob/master/malaysia.district.min.geojson), the [Selangor schedules](selangor-2027.json) and direct-wly27.csv, run the following after building. The solar check uses PyEphem 4.2.1, Skyfield 1.55 and the same [JPL DE421](https://ssd.jpl.nasa.gov/planets/eph_export.html) file as the Kingston control.

```sh
node research/selangor-boundaries.mjs "$DISTRICTS" "$EXTRACTS"
python3 research/selangor-boundaries.py "$DISTRICTS" "$EXTRACTS" "$DE421"
```

The [area replay](../site/calendar/review/selangor-boundaries.json) uses every distinct vertex within each area, including islands. There are 1,614 in the nine districts and 208 across Kuala Lumpur and Putrajaya. Shared vertices count separately across districts. The 665,030 point-days are computations on the same 3,650 area-days. Compare the earliest rounded sunrise and latest rounded prayer starts with the existing two points per district and four in WLY01. Across all six events, 603 readings moved by one minute. We lost 298 exact matches and gained 296. Nine additional one-minute matches were lost, all at dawn in Klang. Both approaches retain all 21,900 matches at ±2 and ±3.

For each of the [14 dawn differences](../site/calendar/review/selangor-crossings.json) we evaluated the airless solar centre at −18° with PyEphem for all mapped vertices in that district. At both the western vertex and the latest vertex found by PyEphem we bracketed the crossing from 04:00 to 08:00 local time with JPL DE421. The two computations differed by less than 0.17 seconds. At the five existing misses, even the western vertex passed −18° more than 60 seconds after the printed clock in both computations. These results depend on the assumed points. They do not establish which coordinates the publisher used.

### Altai reference clock

Run `python research/altai-utc.py ais26.html` with the [2026 aviation supplement](https://ais.mn/files/aip/eAIP/2025-11-13/html/eSUP/ZM-eSUP-25-02-en-MN.html) and `node research/altai-reference.mjs reference.json` with the annual archive. Compare the [airport UTC check](../site/calendar/review/altai-utc.json) and [city sensitivity by region](../site/calendar/review/altai-reference.json). The [conflicting clock evidence](../docs/regional-controls.md#altai-mongolia-ap9xq) keeps AP9XQ outside the clock corrections and inside every original denominator.

### Austin March controls

Run `node research/austin-march.mjs /tmp/austin-private.json nearby.json` after the Austin extraction. The second input is an object with keys `nam` then `icb`, each holding [Fajr, Isha] integer minute pairs since local midnight in March date order. Use the azan columns, skipping IQM. [North Austin](https://namcc.org/wp-content/uploads/2025/02/Ramadan-Calendar-2025.pdf) covers 1–31 March. Its direct link returned 404 during this check, so we used the indexed transcription. [Brushy Creek](https://icbrushycreek.org/timings/Ramadan_2025.pdf) covers 1–29 March, including the sun symbol on the ninth. Its PDF SHA-256 is `562bd9953352ab608c48e642128ca0962babba1adb4fac7f5e5c2e82a7fef1e3`. The two columns of the original PDF matched the indexed transcription on all 29 days.

[March results](../site/calendar/review/austin-march.json) use DE421 rounded to minutes at the assumed point minus the [ICGA calendar](https://austinmosque.org/wp-content/uploads/2025/01/Mar-2025.pdf). An integer offset applied to the six clocks cannot reduce the worst absolute error below half the range of those differences rounded up. On 6, 8, 12, 14, 16 and 17 March the minima are 28, 28, 60, 61, 48 and 61 minutes. [Austin changed clocks on 9 March](https://www.timeanddate.com/time/change/usa/austin?year=2025). A clock shift alone cannot explain the rows. The neighbouring calendars are local controls only. Their settings and independence are unknown. Neither contributes to the ISNA score.

Use `node research/spring-week.mjs reference.json --independent` for the [separate spring onset replay](../site/calendar/review/spring-independent.json). This repeats the same 750 locations and local clock checks. Only the fallback after an inactive paired spring rule changes. Do not combine counts from the two replays.

## Supplemental checks after 0.5.0

Keep these [additional calendars](../site/calendar/review/additional-calendars.json) separate from the release denominators. After building, run `node research/additional-calendars.mjs test-data/private/swarm` with the local source files.

- [ICNA Chicago April](https://icnachicago.org/wp-content/uploads/2026/03/APRIL-TIME-TABLE-2026.pdf) and [May](https://icnachicago.org/wp-content/uploads/2026/05/MAY-TIME-TABLE-2026.pdf) specify ISNA and Hanafi Asr. Both Oakbrook Terrace address estimates yield 122 exact and 366 within one minute. Count each day once. The publisher's calculation point is unknown.
- [JAKIM](https://www.e-solat.gov.my/) SGR01 and WLY01 cover 2020–25. The 2020–21 SGR01 result covers 4,386 events within one minute. Cross-checks cover only Ramadan imsak and iftar in the indexed [UTeM copy](https://blog.utem.edu.my/library/wp-content/uploads/sites/136/2020/04/JADUAL_WIBP_2020_1441_Selangor.pdf) and seven January fields in the [Sepang copy](https://www.mpsepang.gov.my/en/jadual-waktu-solat-negeri-selangor-zon-1-tahun-2021/). The [2022 copy](https://www.masjidsaidinaali.com.my/TakwimZon12022.pdf) confirms the 106 sunrise differences of two minutes. Keep that year outside SGR01 support. Preserve the two WLY01 discrepancies with the [2021 federal PDF](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/Jadual-Waktu-Solat-WPKL-PTJ-2021.pdf) in the API scores.
- Eight December SIMAS city dates corroborate 48 Jakarta observations. The live pages roll forward. The annual record still relies on transcription for 327 days.

From research run `node combined-forecast.mjs /path/to/reference.json` with the archived 2027 comparison input and sibling location catalog. The [replay](../site/calendar/review/combined-forecast.json) uses the same verified civil-clock adjustments as the baseline. A seven-day history and seasonal boundaries from the study are required. No same-day observation is used to correct that day's output. This within-year replay cannot establish accuracy for an unseen year.

### Second checks

At the 2025 printed point, the [Austin Ramadan sheet](https://austinmosque.org/wp-content/uploads/2026/02/ramadan-calendar.jpg) and [ICGA daily page](https://austinmosque.org/) for 28–31 December 2026 give 103 exact and 204 within one minute. Neither document establishes the 2026 coordinates or method. The dates do not test September.

[Jurnal Falak, p. 79](https://www.islam.gov.my/images/ePenerbitan/jurnal_falak_bil1_2015.pdf#page=90) discusses subtracting two minutes at the western reference. We floored sunrise at the [Selangor FAQ](https://www.muftiselangor.gov.my/soalan-lazim/) and [JUPEM almanac](https://www.jupem.gov.my/storage/upload/pdf/alamanak2025.pdf#page=181) points before subtraction. In SGR01 in 2022 both gave 365 within one minute, respectively 268 and 273 exact. Four and three previously exact matches were lost. The other five years lost 203 and 219 matches at one minute. The historical rule remains unknown.

The combined Asian replay retained 2,190 Altai discrepancies of 59–61 minutes because civil-clock sources conflict. The other three misses occurred on 22 April (9QUML dawn +6), 24 April (9QUML night −5) and 27 April (Z9DYF dawn −4). In three 15-day windows centered on those events, direct solar crossings at −18° and −16° recovered three matches and lost 20 at ±3 minutes. Oceania retained all matches at that tolerance.

## Malaysia 2025 at the twelve original zone codes

[Per-event results](../site/calendar/review/malaysia-annual25.json) use the pre-existing study points. For WLY02 use [the Labuan PDF](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/Labuan/JADUAL-WAKTU-SOLAT-LBN-2025.pdf) and the existing direct-lbn25.csv as WLY02.csv. For each of the other eleven codes use the archived [e-Solat](https://www.e-solat.gov.my/) duration export for 1 January to 31 December 2025 as CODE.json. The aggregates include the source digests. The same zone-years may occur in earlier tests. Do not pool them.

Run `python3 research/malaysia-catalog-solar.py DIR --2025` and `node research/malaysia-annual25.mjs DIR` after building. The historical API and PyEphem agree within one minute for all 26,280 event times. Each matches 26,278 references within one minute. The PLS01 export gives 18:23 for dawn on March 1 between an imsak of 06:12 and sunrise of 07:31. Keep the 720-minute discrepancy and the three-minute sunrise difference on March 21 in every relevant score. The area model loses 476 exact matches versus the separate city inputs, zero at one minute, one at two minutes and zero at three minutes. Keep point defaults unchanged.

## Seasonal controls

[Aggregate checks](../site/calendar/review/seasonal-controls.json) come from `node research/seasonal-controls.mjs PRIVATE_ROOT`. No published time is used as input to the three-site Diyanet fraction. The selected sites and weights were studied on the evaluation year. At the two near-tangent sites the model mixes the solar lower transit and moving crossing in a 1:2 ratio. For Klyuchi, the projected point on the published distance circle changes which night supplies the fraction. Neither the projection nor the ratio is established as the authority’s rule. A sensitivity check replaces the distance test by selecting the previous night whenever the last crossing's depth margin is below 30 arcseconds. The seven additional sites outside Asia lose 890 dawn and 837 night matches at one minute. We did not adopt this rule.

For [Kingston](https://kingstonmuslims.ca/prayer-timings/) the 26 recoverable PDF states across twelve files reproduce the six event columns. Eleven months have earlier states. Let A be dawn plus night minus twice noon and B sunrise plus sunset minus twice noon, in local minutes. Two symmetric pairs sharing a common true noon under one consistent rounding rule require the range of 0, A and B to be less than two minutes. This holds on 220 dates. Even allowing fixed column offsets and optimizing them on these data permits at most 346 dates. This concerns exact joint reproduction, not one-minute agreement or the dawn column alone.

### Kedah monthly controls

For each Hijri month fragment within a Gregorian year, use the maximum unrounded Asr difference from KDH01 and round the offset to the nearest minute. When the peak is within one second of a half-minute boundary, test using the ordinary daily zone result. The two whole-second readings can move a difference by up to one second. This fallback was chosen after seeing the 2024 and 2026 discrepancies. Keep the 2025 and 2027 follow-ups separate. The first 2025 follow-up never activated the fallback. The last four zone-years were selected for months that would activate it, before scoring their published clocks.

The [e-Solat](https://www.e-solat.gov.my/) 2027 Asr difference relative to KDH01 changes within three Hijri months in each of KDH02 and KDH05. This contradicts a fixed monthly offset. The trial gained 64 and lost 37 one-minute matches in those two calendars. To verify the failures and test alternatives, run `node research/kedah-range.mjs PRIMARY ARCHIVE EXTRA`. Use the earlier Kedah CSV directory, KDH03/04/06 2026 exports, and the six new duration exports named CODE-YEAR.json respectively. The script checks the earlier daily and fallback scores before writing range.json locally.

| 2027 Asr option | Within one minute of 730 | Lost vs daily |
|---|---:|---:|
| Daily zone | 651 | 0 |
| Maximum with fallback | 678 | 37 |
| KDH01 alone | 711 | 16 |
| Rounded midpoint of extreme offsets | 671 | 17 |
| KDH01 when offsets cross zero | 707 | 11 |
| KDH01 when offsets span both half-minute boundaries | 705 | 11 |
| KDH01 when rounded extrema disagree | 702 | 16 |

All alternatives lose previously matching times. The control calculations are confined to research.

## 2025 additional zone codes

The [additional sample](../site/calendar/review/malaysia-extra25.json) contains 13 e-Solat duration exports and the Selangor Mufti’s [zone 2](https://www.muftiselangor.gov.my/wp-content/uploads/2024/11/zon2-tahun2025.pdf) and [zone 3](https://www.muftiselangor.gov.my/wp-content/uploads/2024/11/zon3-tahun2025.pdf) PDFs. Use CODE.json for the exports, zone2-25.csv and zone3-25.csv for the previously verified PDF transcriptions. Run `python3 research/malaysia-catalog-solar.py DIR --additional-2025` and `node research/malaysia-annual25.mjs DIR --additional` after building.

Across these 15 zone-years, 30,021 of 32,850 times match exactly and 32,849 within a minute. SGR03 Asr on 16 September is two minutes early. PyEphem finds the same discrepancy. The two sets of 12 and 15 have distinct zone codes. Combined, 54,313 of 59,130 match exactly, 59,127 within a minute. The smallest event-specific result for any zone is 364/365. Use explicit zone codes, keeping the date restrictions for catalog lookup.

### Additional Kedah and Kingston tests

At the 2027 equinoxes, splitting the Hijri month at the calculated instant of local Asr raises KDH02 from 343 to 363 matches and KDH05 from 335 to 345. Across all 13 zone-years it gains 35 and loses 41. No official explanation for this switching rule was established. See the [Federal Mufti on solar time and Asr](https://muftiwp.gov.my/ms/artikel/bayan-al-falak/5381-bayan-al-falak-siri-ke-17-kaedah-penentuan-waktu-solat).

For [Kingston](https://kingstonmuslims.ca/prayer-timings/) we tested solar positions sampled at 145 different times from 18 hours before to 18 hours after transit. Using separate positions and rounding modes for each event matched 2,190 of 2,190 times within one minute in leave-one-month-out tests. A separate model selected on the 183 odd-numbered days and applied to the full year put 157 dawns over a minute from the independent geometric crossing and lost seven exact dawns. Applied unchanged to Kingston in 2025 and 2022 and to [Ocean County](https://icocnj.org/prayer-times/calendar), it lost 64, 21 and 88 previously matching dawns respectively. This is a retrospective fit with no confirmed link to the publisher's software.

## Moving Sun reference trial

See the [algorithm and scope](../docs/regional-controls.md#moving-sun-reference-night), [calendar counts](../site/calendar/review/moving-sun.json), [screen](../site/calendar/review/moving-screen.json) and [independent crossing checks](../site/calendar/review/moving-crossings.json). Only four sites change in the 2027 comparison. The site-year screen does not extend the denominator of the calendar comparison.

From research run `node moving-sun.mjs REFERENCE VALIDATION` with the same offline reference file as combined-forecast and the local physical validation folder. From the package root run `node research/moving-screen.mjs selected.json` with a private output path, then `python3 research/moving-crossings.py selected.json de421.bsp site/calendar/review/moving-crossings.json`. Both solvers use an airless solar centre. Skyfield evaluates the DE421 ephemeris and PyEphem solves for the next rising crossing. The maximum difference between them across the 267 checks is 0.978 seconds. The largest engine difference from DE421 is 29.944 seconds. All 167 cases passing the one-minute clearance retain a positive unbuffered margin under both independent solvers. Agreement on the crossing does not validate the subsequent choice of a proxy night.

The 8,490-location scan uses 2025 through 2036. It filters by latitude and initial crossing geometry first. Annual schedules were replayed for the 267 candidate location-years only. Of those, 54 retained the standard calculation within the safety margin. Of 97,514 days, 29,400 changed. No adjacent-night overlaps or unresolved schedules were found in this subset.

### Testing a calendar rule on other dates and places

Run `node research/transfer-check.mjs test-data/private/swarm` after compiling. The [event counts](../site/calendar/review/transfer.json) store exact, ±1, ±2 and ±3 matches, plus losses against the ordinary point calculation. The samples are separate controls and may overlap older audits.

For [Kingston](https://kingstonmuslims.ca/prayer-timings/) the original PyEphem experiment selected epochs on odd days of 2026. A second implementation freezes the library's solar coordinates at +465, −315, −270, +825, +525 and +750 minutes relative to solar noon. Round sunrise to nearest and all others up. Keep the source shadow factor. Of 2,190 comparisons in 2026, 1,715 were exact and all were within one minute. The library version exceeded 60 seconds from the independent JPL morning crossing on 158 days, compared with 157 for PyEphem. Do not mix the two implementations.

Outside this year and site combination, the same six parameters reduced matches from 9,564 to 9,029 out of 9,825. There were 95 gains and 630 losses. Upward rounding of morning alone gave 9,550 with 75 losses. These are sensitivity tests, with incomplete months and unequal event coverage. See [Austin](https://austinmosque.org/wp-content/uploads/2025/01/Feb-2025.pdf), [ICNA](https://icnachicago.org/wp-content/uploads/2026/03/APRIL-TIME-TABLE-2026.pdf), [Ocean County](https://icocnj.org/prayer-times/calendar) and [London, Ontario](https://islamiccentre.ca/prayer-times/).

The [Tehran University calendar](https://calendar.ut.ac.ir/documents/2139738/7098005/Tehran1405.pdf/326ce4fc-cf06-a78d-9d40-e45af83612a4?t=1771052762738) covers 21 March 2026 through 20 March 2027. Count four shared columns only. For Karachi, the indexed [Hamariweb](https://hamariweb.com/islam/karachi_prayer-timing1.aspx) and [UrduPoint](https://www.urdupoint.com/islam/Karachi-prayer-timings.html) samples overlap by five dates and are secondary. Compare Lisbon's [February 2025 sheet](https://f6dd4b75-923b-46a3-95da-9bf7e9b0295b.filesusr.com/ugd/99b369_f3a829dd673541d8b8e281283d3f79c0.pdf) using prayer beginnings, omitting Zawal and congregation times. The 28 days offer no new ±1 gains. See [Singapore](../docs/regional-controls.md#singapore-calendar-trial) for the archived year and two supporting announcements.

### Independent checks of regional transfer

Use the [six-centre and regional notes](../docs/regional-controls.md#isna-across-six-north-american-centres) for assumptions and primary links. From the package root, set SWARM to the private study directory, BSP to the DE421 file and REFERENCE to the archived 750-location input to moving-sun. Reuse the printed dates in king4/samples.json and the 12 [Cleveland calendars](../site/calendar/review/isna-limits.json) in isna6/inputs.json. The latter uses date, minutes west, six adhan minutes and the independent morning values for two points. The municipal check repeats those dates. The seven-day forecast uses earlier Fajr entries only. Missing dates and offset changes break the week.

```sh
python3 research/isna-limits.py "$SWARM" "$BSP" > "$SWARM/paired6/limits.csv"
node research/isna-limits.mjs "$SWARM" --save
node research/selangor-sensitivity.mjs "$SWARM/jakim" "$SWARM/paired6/district.json" "$SWARM/paired6/SGR01-direct.json"
(cd research && node three-noons.mjs "$REFERENCE")
```

The [district map](https://github.com/atifmustaffa/malaysia-geojson/blob/master/malaysia.district.min.geojson) gives 759 distinct vertices in the five former SGR01 districts. The other three points come from the historical zone model. Reject a point before pairing if its early errors exceed the permitted number in any year. Taking the earlier of two times cannot repair an early error. Scores from this search use the same seven calendars to select and assess candidates.

### Calendar options and twilight limits

The [Moonsighting form](https://www.moonsighting.com/pray.php) supports different twilight and Asr choices. London 2026 matches option 2. Comparing the same options in London, Berlin, Cape Town and Tokyo produced 26,280 of 26,280 readings within a minute across three options for 1,460 distinct city-days. Ten previously exact minutes moved. Keep the unconfigured result separate. The [Kingston centre](https://kingstonmuslims.ca/prayer-timings/) specifies 15° but does not document the reflected dawn model. Applying that fit elsewhere would cost 125 Ocean County mornings.

For KDH02 and KDH05 the five events excluding Asr gave 14,551 of 14,610 within one minute over 2024–27. Rounding regional differences directionally recovered six but lost 38 within KDH05 in 2026. See the [JUPEM almanac](https://www.jupem.gov.my/storage/upload/pdf/alamanak2025.pdf#page=176). For Amman, [the university calendar](https://www.aau.edu.jo/ar/node/9791) disagreed with six indexed ministry times by 8–9 minutes and omitted February 17. Keep all seven disputed readings separate until the [original pages](https://awqaf.gov.jo/Ar/List/التقويم_السنوي) can be checked visually.

After building the package, run from its root with the archived pre-refinement old.csv and the pinned DE421 kernel. The declination generator writes the TypeScript table. Rebuild before replay. The synthetic rows require PyEphem 4.2.1. The extended and synthetic checks have no official comparisons.

```sh
d=test-data/private/swarm/south7
python3 research/solar-declination.py "$DE421"
npm run build
python3 research/southern-solar.py --extended > "$d/py.csv"
python3 research/southern-jpl.py "$DE421" --extended > "$d/jpl.csv"
python3 research/tangent-grid.py > "$d/grid.csv"
node research/tangent-grid.mjs "$d/grid.csv"
node research/southern-extended.mjs "$d"
node research/profile-controls.mjs test-data/private/swarm
```

See [southern controls](../docs/regional-controls.md#southern-summer), [annual results](../site/calendar/review/southern-extended.json) and [tangency bands](../site/calendar/review/tangent-grid.json). The old.csv baseline must be generated with the previous solver, using the archived replay script before applying the refinement.

### Paired sunrise order in Selangor and the federal territories

Run `python3 research/selangor-paired.py test-data/private` with PyEphem 4.2.1, then `node research/metadata.mjs`. The [paired report](../site/calendar/review/selangor-paired.json) fingerprints both [e-Solat](https://www.e-solat.gov.my/) calendars per year. It also checks the [2021 federal print](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/Jadual-Waktu-Solat-WPKL-PTJ-2021.pdf) separately. The [Selangor FAQ](https://www.muftiselangor.gov.my/soalan-lazim/) describes rounding sunrise down. We test that convention in both zones, without assuming the [later reference points](https://www.jupem.gov.my/storage/upload/pdf/alamanak2025.pdf#page=181) were actually used in 2022.

Take the earliest airless centre crossing at −50′ across each zone's three points. For raw minutes x and y and any shared shift c, the difference floor(x+c) − floor(y+c) differs from x−y by strictly less than a minute. This holds even if c changes daily. Across 2,557 date pairs from 2020 through 2026, the model puts SGR01 first by less than a minute every day. In 2022, 48 SGR01 entries came later and 87 came two minutes earlier. All 135 discrepancies survive allowing ten seconds of differential timing uncertainty. The other five events agree on 364 days. The other six years have 11 incompatible pairs combined. Comparing the federal print instead of the API in 2021 reduces three conflicts to one. The primary table keeps the API.

This is an exact difference test, not the per-event tolerance score. PyEphem misses 108 individual SGR01 sunrises beyond a minute in 2022 and the library misses 106. The west-minus-two and latitude-plus-one trials leave three and 16 incompatible pairs respectively, but neither count survives the ten-second allowance. The latter trial has more exact printed differences, 303 versus 230. Neither comparison identifies the authority's original calculation point or warrants a catalog edit.

### Reference night before the midnight test

From research run `node combined-transition.mjs REFERENCE` on the same local 2027 reference JSON used for moving-sun.mjs. Run `node combined-screen.mjs` after building the library. See [calendar counts](../site/calendar/review/combined-transition.json), [annual checks](../site/calendar/review/combined-screen.json) and [the rule](../docs/regional-controls.md#moving-sun-first).

Using both modifications on the same night produced eight dawns unlike either standalone estimate. Keeping the changed reference ratio and skipping the pre-midnight adjustment in those seasons removed all eight interactions. The northern screen compared 13,411,980 solar days, with 31,782 changed days and a minimum 152 minutes between Isha and dawn adjacent to a change. The screen does not validate printed times. The 750-site replay used the existing verified clock adjustments and retained the disputed Altay offsets. None of the five changed sites required both rules in 2027. The [last dawn principle](https://camiahaber.com/2022/12/08/igmg-din-istisare-kurulundan-ortak-takvim-aciklamasi/) does not specify this priority.

### ISNA previous-date experiment

Use the [study definitions](../docs/regional-controls.md#isna-dawn-forecasts-from-previous-calendars) with the [machine-readable results](../site/calendar/review/isna-prior.json). The baseline is the same six-centre sample as isna-limits. The [Austin calendar](https://austinmosque.org/wp-content/uploads/2025/01/Mar-2025.pdf), [Ramadan sheet](https://austinmosque.org/wp-content/uploads/2026/02/ramadan-calendar.jpg) and [December page](https://austinmosque.org/) supply the separate control. Use the private Austin extraction as prior10/austin25.json. The script checks source hashes before reading rows.

```sh
python3 research/isna-limits.py "$SWARM" "$BSP" > "$SWARM/paired6/limits.csv"
python3 research/isna-limits.py "$SWARM" "$BSP" --austin-extra > "$SWARM/prior10/extra.csv"
node research/isna-prior.mjs "$SWARM"
node research/metadata.mjs
```

For each trial we used 1, 2, 3, 5, 7, 10, 14, 21 or 30 preceding days, with the default as a candidate. For even lengths take the central value nearer zero. Reject a length if training loses any exact or one-minute matches. Maximize one-minute matches, then minimize changed clocks, then use the shorter window. A training set with no gains keeps the default. The other-centre and other-year runs exclude the entire corresponding centre or year from length selection. The forward run uses only earlier years for selection. All runs still require earlier local observations to adjust the printed estimate. The study involved exploratory choices and is not prospective validation.

### Malaysian catalog checks for 2025

Run `node research/malaysia-catalog25.mjs "$SWARM"` after both 2025 zone replays and follow with `node research/metadata.mjs`. The inputs are the private annual25 folder, the two jakim/direct-*.csv extracts for WLY01 and SGR01 in 2025, and catalog11/SGR03.json from the [JAKIM duration endpoint](https://www.e-solat.gov.my/index.php?r=esolatApi/takwimsolat&zone=SGR03&period=duration) for 1 January through 31 December. The script checks the hashes of the calendar files, the date sequence, every catalog identifier against the reviewed list, the selected zone and a full-year digest of calculated minutes. The [catalog results](../site/calendar/review/malaysia-catalog25.json) repeat 24 of the 27 zone schedules. Do not combine these counts with the zone totals. See the [breakdown and source links](../docs/regional-controls.md#catalog-trial-for-2025).

## Checking the same shadow rule across 21 software profiles

Run the following with the built library, PyEphem 4.2.1 and the 21 archived 2027 AlAdhan responses used by method-replay.mjs. No additional requests are needed.

```sh
python3 research/asr-physical.py > "$PRIVATE/asr12/solar.csv"
node research/asr-epochs.mjs "$PRIVATE/asr12"
node research/transfer-check.mjs "$PRIVATE"
node research/metadata.mjs
```

[Counts and input hashes](../site/calendar/review/asr-epochs.json) cover 365 dates per point. We use the apparent solar centre without refraction at meridian transit, add one shadow length (two for Karachi), then solve for the descending crossing. With local margins and rounding, AzanAir agrees to the minute on 7,376 and within one minute on all 7,665. The 365 Turkish estimates remain labelled. This adds no institutional observations.

The [Islamic Network library](https://1x.ax/islamic-network/libraries/prayer-times) at 8e1bff8 uses separate date calculations in asrTime and sunAngleTime. We used the [USNO approximation](https://aa.usno.navy.mil/faq/sun_approx) with the constants in that revision. The hour angle calculation samples 13 hours after mean local midnight. Only the declination used to set the shadow length changes between replays. In one we sample at local solar noon. In the other, applying gregorianToJulianDate to the response clock 09:01:01 and adding 13 hours samples 22:01:01 on the following date relative to UTC midnight. This clock is a hypothesis. The response cannot identify the server input or version.

Using nearest-minute rounding and the response margin throughout, the noon replay agrees within one minute with 7,183 API values and all 7,665 independent crossings. The date replay agrees with all API values but only 6,247 crossings. Separately, holding PyEphem fixed and switching only from library publication rules to API margins and nearest rounding gains 52 and loses 2 JAKIM matches, gains 317 and loses 4 Kemenag matches. These are software comparisons.

## Kingston across years and Cleveland

The [2025 Kingston sample](https://kingstonmuslims.ca/prayer-timings/) loses 106 matches and gains 24 under the six fixed epochs. We added a separate [Cleveland](https://firstclevelandmasjid.org/prayer-times) control at 41.4676, −81.5876. The 12 archived sheets in isna6 cover 365 dates and the same ISNA angles. The standard profile scores 365/365 per column. The six epochs lose 32 dawns and 8 afternoons. All 40 misses are two minutes. These [additional counts](../site/calendar/review/transfer.json) stay separate from the original 9,825 comparisons.

## Federal catalog checks for 2020–24

Run `node research/malaysia-federal.mjs test-data/private/swarm` after building the library. Place the five direct-lbnYY.csv files in federal13 and the direct-wlyYY.csv and WLY01-YYYY.csv files in jakim. The script verifies the [annual print hashes and URLs](malaysia-years.json), the e-Solat hashes in [paired years](../site/calendar/review/selangor-paired.json) and prior independent solar and zone totals. It uses the two original points in the 8,490-record catalog for the baseline. Each [result](../site/calendar/review/malaysia-federal.json) has six rows in Fajr to Isha order, with cumulative 0/1/2/3 minute counts. The municipal and national comparisons reuse dates and do not increase the official denominator.

For Kuala Lumpur, all 10,962 zone events agree within one minute with the federal sheets. The [2021 print](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/Jadual-Waktu-Solat-WPKL-PTJ-2021.pdf) places sunrise at 07:26 on 11 February and 07:17 on 20 March. The [e-Solat](https://www.e-solat.gov.my/) archive shows 07:16 and 07:11. On 23 and 24 January it also gives Maghrib a minute earlier. Only the two sunrise differences exceed one minute. The Labuan comparison uses print only. On 28 December the [2020 PDF](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/Labuan/Jadual-Waktu-Solat-LBN-2020.pdf#page=13) lists Asr at 16:44. The point, zone and independent solar calculation all give 15:44. This isolated discrepancy remains scored.

## Diyanet full-year coverage, 2027

Run `python3 research/azerbaijan-pair.py` against the two local 2027 Excel exports and then `node research/transition-coverage.mjs /path/to/reference.json` against the local 750-location archive. The [site-level results](../site/research.html?lang=en#fullYearStudy) apply the same reviewed clock periods as the [transition comparison](../site/calendar/review/combined-transition.json). Count all six clocks independently. A site passes only with 365 days and at least 362 matching minutes per event. The raw totals still contain Nuuk’s 308 and Inuvik’s 259 observed days. Their missing days never count as passes.

At ±1 minute the default passed 708 complete sites and moving-sun-first passed 713. Five more Asian sites passed. The reference clocks for Altai and Pingxiang remain unchanged. Those sites account for 2,190 and 1,930 of the 4,131 remaining Asian misses. Coverage for an individual country is looked up separately from coverage for a continent. In particular NA identifies Namibia in the country list and North America in the regional list. The test reconciles all 204 countries to the 750 site rows for each of the three clock versions.

The [reviewed district comparison](../site/calendar/review/district-coverage.json) replaces the 11620 reference with 33439 for 64C6Y only. The Diyanet Azerbaijan menu lists [Əsgəran](https://namazvakitleri.diyanet.gov.tr/tr-TR/33439/askeran-icin-namaz-vakti) and [Xankəndi](https://namazvakitleri.diyanet.gov.tr/tr-TR/11620/xankandi-icin-namaz-vakti) separately. The [presidency](https://president.az/az/articles/view/61595) identifies Əsgəran as a settlement of Xocalı. Check the titles, headers, dates, weekdays and six ordered clocks in both workbooks. All 365 Xankəndi rows reproduce the old archive exactly. We retain the original mapping for the raw and archived comparisons. The earlier geographic sensitivity test for 11620 is separate.

## Duration within Selangor and a second Kingston point

Run `python3 research/selangor-duration.py test-data/private` with PyEphem 4.2.1 using the same JAKIM inputs as selangor-paired.py. The [Federal Mufti](https://muftiwp.gov.my/ms/artikel/bayan-al-falak/5088-bayan-al-falak-siri-ke-5-isu-ketepatan-waktu-solat-dalam-takwim-waktu-solat-pejabat-mufti) gives a zenith distance of 90°50′. [Selangor](https://www.muftiselangor.gov.my/soalan-lazim/) rounds sunrise down and sunset up. For a common adjustment to both events, the printed duration minus the unrounded duration must lie in [0,120) seconds. Expanding that interval by ten seconds at each end still leaves 182 days in 2022 and two in the other 2,192 days outside the interval. This tests the assumed geometry and rounding together. It does not identify a replacement point.

The [Kingston centre](https://kingstonmuslims.ca/prayer-timings/) links to a [Mawaqit board](https://mawaqit.net/en/m/islamic-centre-of-kingston-kingston-k7l-4v4-canada). Its point is 6.65 m from the building point. The [comparison](../site/calendar/review/kingston-board.json) covers all 5,100 shared clocks across 973 dates and leaves every observed minute unchanged. The live board does not establish how the PDFs were produced.

An independent single-date test of a solar approximation based on [Minaret Sun.bas](https://github.com/KamalAbdali/minaret/blob/b6508942c1ae3bf3579f1f942768001cf623a849/vb6-src/Sun.bas#L865-L954) raised ±1 matches from 2,458 to 2,469 over 2,673 Fajr times at six centres, with 21 exact losses. Evaluating at the evening epoch and rounding up gave 365/365 in Kingston in 2026 but lost 216 previous ±1 matches across all samples. Neither assumption is verified as the publisher’s procedure. To repeat both tests locally run `node coords.mjs` and `python3 historical.py` in the private swarm/isna14 folder.

## Austin 2024 and the 2025 dawn estimate

Save the [ICGA PDFs](../site/calendar/review/austin-isna24.json) as jan24.pdf through dec24.pdf in a private directory. Use the -1 versions for January through July. Run the same 2025 code on the leap year.

```sh
python3 research/austin-isna.py DIR de421.bsp 2024 > DIR/solar24.json
node research/austin-isna.mjs DIR/solar24.json
```

A second extraction in isna15 matched the 12 hashes, source URLs, dates, point flags and 2,196 printed readings. The five sheets with coordinates contain 149 dates. ISNA gave 143 dawn matches within one minute, the 55-second print estimate gave 149 and the other five events already matched throughout. All six gains were in September. On nine September dates across both years, a three-by-three grid at half a unit of the last printed decimal moved the unrounded dawn by at most 0.034 seconds. Missing coordinates on the remaining 217 days preclude treating those dates as confirmation of the point. Keep the 2024 sample separate from the original ISNA score.

## Chinese meridian crossings and Altai time

Run `python3 research/china-transit.py ARCHIVE PAGES de421.bsp` with paired6/diyanet-2027.json and the local directory with 12532-page.html and 12533-page.html. The script checks all 365 dates against both HTML exports before using their eight additional December dates. The [results](../site/calendar/review/china-transit.json) use apparent local hour angle zero in Skyfield and meridian transit in PyEphem. We assumed UTC+8 and the model’s five-minute margin. The largest difference between solar engines across the 28 sites is below 0.15 seconds.

The [Jiangxi calendar](https://namazvakitleri.diyanet.gov.tr/en-US/12533/pingxiang-jiangxi-prayer-times) runs a median 114.11 seconds later than the DE421 estimate. The Guangxi location of the same name has a 3.04-second median. At the [western limit reported by China Weather](https://www.weather.com.cn/cityintro/101240901.shtml), testing three latitudes from 27°20′ to 28°01′ gave 123 dates within 40 seconds with DE421 and 124 with PyEphem. The 40-second check adds ten seconds of sensitivity to half a minute for rounding. A different margin could also shift the result. No longitude was inferred for use in the library.

The [Mongolian AIP](https://ais.mn/files/aip/eAIP/valid/html/eAIP/ZM-GEN-2.1-mn-MN.html) and its [aviation chart](https://ais.mn/files/aip/eAIP/valid/graphics/ID_3764747.gif) support UTC+7 at ZMAT. The [2014 interview](https://ikon.mn/n/9v6) is already discussed in the [IANA source notes](https://data.iana.org/time-zones/tzdb/asia). We could only see an indexed extract of the [January passenger schedule](https://flyteam.jp/en/airline_route/lti_ubn/flight_schedule/2027/01). It is insufficient to resolve local civil practice. The 365 Altai days remain in all scores.

## Raub geographic control

In the local sgr15 directory run gazetteer.py on the [official Pahang place names](https://mygeoname.mygeoportal.gov.my/exportpdf00.jsp?kodnegeri=06), refs.py on the [JUPEM almanac](https://www.jupem.gov.my/storage/upload/almanak/almanak2025-1732247258.pdf#page=190), then compare.mjs using the PHG04 [e-Solat](https://www.e-solat.gov.my/) export. Run `node research/selangor-raub.mjs DIR` to produce the [aggregate](../site/calendar/review/selangor-raub.json). Among 117 distinct points PHG04 alone matched every SGR01 sunrise at ±1 in 2022. The two calendars shared just 88 exact sunrises. Five places selected by proximity to the latitude probe all fall in Raub. They miss 611–662 dates across the other six years. None is documented as an SGR01 reference.

## 2027 twilight and district replay

Build the package first. Use the private paired archive and the original district manifest. Run from the package root with the sibling location catalog, PyEphem 4.2.1, Skyfield 1.55 and a local DE421 file. Keep input clocks outside the site.

```sh
python3 research/twilight-physical.py > "$PRIVATE/ephem.csv"
node research/twilight-inspection.mjs "$PAIRED" "$PRIVATE/ephem.csv"
python3 research/twilight-jpl.py "$DE421" "$PRIVATE/ephem.csv"
node research/askeran-comparison.mjs "$PAIRED" "$PRIOR184"
node research/metadata.mjs
```

For 99,280 location-days, compare rounded UTC minutes before examining local calendar differences. Count absent crossings separately. The 22-case JPL check selects misses outside Altay and Pingxiang. Both sites stay in all regional totals. The [11620 replay](../site/calendar/review/askeran-comparison.json) requires the original [Xankəndi URL](https://namazvakitleri.diyanet.gov.tr/en-US/11620/xankandi-prayer-times) and matching rows for the full year. Compare [GeoNames](https://www.geonames.org/146970) and [Yandex](https://yandex.az/maps/geo/772094975/) separately. Never infer the authority’s exact coordinates from minute-level agreement.

## Tangent sensitivity, Kazakhstan and Newark

After the package build, run from the package root. The Kazakhstan replay also needs the archived district menu, legacy locations and yearly rows in the local backend. The Newark input directory contains the original source index, six paired-month PDFs and their private date transcription. Only source links, checksums and derived differences go into the report.

```sh
node research/tangent-weight.mjs "$PAIRED"
node research/steppe-points.mjs "$PAIRED"
python3 research/newark-crossings.py "$DE421" > "$NEWARK/crossings.csv"
node research/newark-isna.mjs "$NEWARK"
node research/metadata.mjs
```

The [weight replay](../site/calendar/review/tangent-weight.json) interpolates between the model midnight and the rising −18° crossing. It verifies the current two-thirds model against both UTC clocks on all 16,799 dates in 46 tangent location-years. Only two have 2027 calendar evidence. At each site, maximize the combined number of exact dawn and Isha matches and test every tied weight on the other site. Report each event separately. The [village controls](../site/calendar/review/steppe-points.json) retain the original catalog points and include the larger district centres as negative controls.

[Newark](https://myisd.org/monthly-prayer-timings/index.html) supplies the geographic point and ISNA setting. Compare only Fajr Begins and Sunrise. The [six source PDFs and results](../site/calendar/review/newark-isna.json) cover every 2026 date. Skyfield DE421 and PyEphem use the airless solar centre at −15° and −50′. The latter is a conventional sunrise threshold, not a local weather observation. Separate calendar hits from the 60-second physical check. On 24 November the solvers differ by about 0.12 seconds, straddling a rounding boundary. The Austin control gains that dawn at ±1 but loses eleven exact matches. Both solvers reproduce all 48 sunrise misses.

## Verifying the two 2026 start-time archives

Use the original PDF editions in the private archive. The header positions change across months. The [column audit](../site/calendar/review/isna-columns.json) identifies the event label in each table, checks every date and compares the resulting minutes with the private transcription. The [Kingston](https://kingstonmuslims.ca/prayer-timings/) comparison excludes every column headed ICK. The [Newark](https://myisd.org/monthly-prayer-timings/index.html) comparison accepts only Fajr Begins and Sunrise. Never substitute the Adhan or Iqama fields. The 2,920 readings are checks on existing observations and add no new sample days.

Run these from the package root after building. PRIVATE contains swarm and the 0.5.0 archive. AUDIT contains the original headerless Kingston isna.csv. Review any PDF edition change before replacing a stored digest.

```sh
python3 research/isna-column-check.py "$PRIVATE"
node research/calendar-audit.mjs isna "$AUDIT"
python3 research/newark-crossings.py "$DE421" > "$PRIVATE/swarm/isna17/crossings.csv"
node research/newark-isna.mjs "$PRIVATE/swarm/isna17"
node research/isna-date-control.mjs "$PRIVATE/swarm/isna17"
python3 research/kl-rise.py "$DE421" > "$PRIVATE/swarm/wly18/physical.csv"
node research/kl-rise.mjs "$PRIVATE"
node research/pingxiang-archive.mjs
node research/metadata.mjs
```

The [date control](../site/calendar/review/isna-date-control.json) keeps the target date’s UTC offset and uses the preceding solar date only during daylight saving time. Sunrise is rounded down. Fajr uses the nearest minute. We also evaluate each clock against both unrounded crossings on the requested date. A result counts as outside 60 seconds only when it fails both checks. The sunset and congregation columns are absent from this experiment. Agreement with a publication cannot establish the date used by its software.

The [Malaysia check](../site/calendar/review/kl-rise.json) uses the western and eastern reference points plus the southern proxy in the zone trial. It computes the earliest [−50′ crossing](https://aa.usno.navy.mil/faq/RST_defs) per zone and rounds down. Federal and e-Solat series keep separate denominators. PyEphem and JPL are two geometric checks on the same dates. A unique source count must never include those checks. SGR01 in 2022 remains a research comparison outside the historical option.

The [Pingxiang archive replay](../site/calendar/review/pingxiang-archive.json) requires both canonical links, the province-specific titles and all 365 rows per site. It uses the two previously saved HTML pages. The [2007 locality list](https://ir.xtbg.ac.cn/bitstream/353005/741/1/The%20relationship%20between%20geography%20and%20climate%20in%20the%20generic-level%20patterns%20of%20Chinese%20seed%20plants.pdf#page=25) supplies a sensitivity check only. We found it after inferring the longitude from the tables.

## Reading the difference notes

The [22 method summaries](../site/calendar/review/difference-notes.json) cover 27,812 location-days and 166,187 observed times. These counts describe the archive. They include comparison-only samples and do not measure supported coverage. Each note uses AzanAir minus the published start, in minutes. Negative means earlier. The first and last dates bound the exceptions and do not imply an uninterrupted run. Missing events have no score. The notes retain ±1 minute even when the chart tolerance changes. Congregational start times are excluded.

The [Marl-Hamm trial](../site/calendar/review/marl-hamm.json) accounts for all 246 exceptions at ±1 minute in the Türkiye and Germany sample. At Marl-Hamm, 230 times exceeded three minutes. The [daytime comparison](marl80.md) tests 11 points. [Haltern](https://www.haltern-am-see.de/bso?id=12224&seite=angebot) and the [boundary law](https://recht.nrw.de/system/files/BH/4050-562.htm) explain why we tested points across the municipal boundary. None proves which point the publisher used. The [Asia and Oceania trials](../site/calendar/review/asia-point-bias.json) also retain the original locations and scores.

For Kingston, [Minaret 4](https://github.com/KamalAbdali/minaret/tree/b6508942c1ae3bf3579f1f942768001cf623a849) at its own coordinates matched 726 of 973 mornings within one minute, compared with 761 for the baseline. The [current calendar](https://kingstonmuslims.ca/prayer-timings/) does not establish that it used this software. In Selangor, 105 other sunrise series produced 115 alignments after leap-year handling. None of the 41,975 cyclic shifts reproduced all of SGR01 in 2022. Moving the calculation one day forward lost ten previous matches. Neither experiment changes the default.

After building, run these commands from the package root. AUDIT contains one signed JSONL file per method. PAIRED is the local paired 2027 Diyanet JSON. The Marl trial reads the sibling backend archive.

```sh
node research/difference-notes.mjs "$AUDIT"
node research/marl-hamm.mjs
node research/asia-point-bias.mjs "$PAIRED"
node research/metadata.mjs
```

## Archive clocks, regional calendars and local rules

The [Mongolian government portal](https://huduu.mn/gobi-altai) lists UTC+7 for Govi-Altai, repeating it in an unrelated field. The [31-calendar check](../site/calendar/review/mongolia-offsets.json) tests offsets from +6 to +9 against mean solar noon in UTC minutes, 720 minus four times east longitude. We tested the printed noon and the midpoint of sunrise and sunset separately. The [equation of time](https://aa.usno.navy.mil/faq/eqtime) varies through the year. Limits of 20, 25 and 29 minutes all select the same offset for each calendar. Both measures support interpreting the Altai table as UTC+7. They cannot establish legal time. Keep that [comparison](../site/calendar/review/altai-reference.json) separate from the catalog score.

The [Tracy Islamic Center calendar](https://www.tracyislamiccenter.org/ramadan2026.pdf) specifies 15° at dawn and night, Hanafi Asr and a three-minute Maghrib delay. Compare the [direct 2026 sample](../site/calendar/review/tracy.json) before and after that delay. All 30 dawns matched within one minute. The 2024 transcript was available only through an index and is excluded. No change to ISNA follows from a single Ramadan.

For [Klang and Kota Bharu](../docs/regional-controls.md#kota-bharu-from-2022-and-klang-from-2023), the catalog replay checks the original zone digests and keeps point and zone counts separate. Run from the package root with the archived Selangor CSV directory, the Kelantan e-Solat JSON directory, paired annual JSON and the local Tracy extraction directory.

```sh
node research/malaysia-catalog-history.mjs "$SELANGOR" "$KELANTAN"
node research/mongolia-offsets.mjs "$PAIRED"
node research/tracy.mjs "$TRACY"
node research/metadata.mjs
```

## Kedah holdout and independent dawn controls

Run `node research/kedah-monthly.mjs "$PRIMARY" "$ARCHIVE" "$EXTRA" "$HOLDOUT"` after building. Use the same first three directories as kedah-range.mjs, with the archived WLY01 JSON in the jakim directory beside EXTRA. HOLDOUT contains the two 2023 [e-Solat](https://www.e-solat.gov.my/) exports. The frozen script predates the 2023 downloads. Compare daily estimates, a 29-day centered calculation, a monthly correction to Asr alone, and four ways to round monthly adjustments across all six events. The [KDH02 results](../docs/regional-controls.md#kedah-monthly-asr) use only the Asr correction. The other five events stay unchanged. The research replay uses full event traces to verify the faster library calculation. All 1,461 Hijri dates were compared to a second zone from the same authority.

Run `node research/solar-controls.mjs "$SWARM"` on the local ISNA and Selangor studies. The [summary](../site/calendar/review/solar-controls.json) excludes printed rows. For each calendar day, sort the UTC minutes and count the largest subset spanning at most two minutes. This upper bound assumes the same UTC minute every year. It does not apply to a year-specific rule. The [NOAA](https://gml.noaa.gov/grad/solcalc/solareqns.PDF) and [FAO](https://www.fao.org/4/x0490e/x0490e07.htm) alternatives supplied the solar approximations for testing the 15° crossing. Neither institution issues the Kingston calendar. The Selangor test retains the [published angle](https://www.muftiselangor.gov.my/fatwa/pandangan-hukum-syarak-penilaian-semula-nilai-altitud-matahari-di-bawah-ufuk-bagi-penentuan-awal-waktu-solat-subuh-di-negeri-selangor/) after measuring the cost of fitting 2027.

The [IANA revision](https://github.com/eggert/tz/commit/7eb5bf887927e35079e5cc12e2252819a7c47bb0) alone cannot explain the Mongolian archive. At identical coordinates the older catalog used Asia/Hovd for Altai and both Uliastai records. The two Uliastai tables use UTC+8 and the Altai table is consistent with UTC+7. The Uliastai records describe one city.

For the [Kedah shadow check](../site/calendar/review/kedah-shadow.json), run `python3 research/kedah-shadow.py "$PRIMARY" "$EXTRA" "$HOLDOUT"` with PyEphem 4.2.1. Use the center of the Sun with pressure set to zero. At each point, add one unit to the noon shadow length of a unit gnomon and solve the afternoon crossing. The calendar dates and coordinates are shared with the engine experiment. The solar solver is independent.

## Sungai Petani, Pingxiang and ISNA implementations

Run `node research/kedah-city.mjs "$PRIMARY" "$EXTRA" "$HOLDOUT"` with the Kedah inputs above. The [four years](../site/calendar/review/kedah-city.json) reuse the historical calendars. Date-by-date checks require the catalog response to agree with the historical API. The new comparison is against the actual 5AHSG point. It changes no automatic settings.

For the [independent night check](../site/calendar/review/kedah-isha.json), run `python3 research/kedah-isha.py "$DE421" "$EXTRA/KDH02-2025.json" "$SWARM/annual25/KDH01.json"` with Skyfield. Bracket apparent solar center altitude −18° between 11 and 14 UTC at the city and the eight zone points. Use the latest zone crossing. Remove fractional seconds and round up to whole minutes. The exception rows give date, signed minute difference, crossing minus printed time in seconds, and KDH02 minus KDH01 in published minutes. On the two dates when only the city matched, the latest crossing was 64.00 and 65.16 seconds later than the zone print. The [Kedah publication](https://mufti.kedah.gov.my/wp-content/uploads/2024/03/KDH-02-WAKTU-SOLAT.pdf#page=1) establishes zone membership. It does not specify the source of the two discrepancies.

Run `node research/pingxiang-station.mjs` with the sibling archives. The [station test](../site/calendar/review/pingxiang-station.json) compares two representations of [CMA station 57786](https://image.data.cma.cn/static/doc/A/A.0012.0001/SURF_CHN_MUL_HOR_STATION.pdf#page=17) with a deliberately displaced point. All three geographic bearings round to 283°. The archived page gives 286°. The comparison cannot identify the original longitude.

Run `node research/praytimes-versions.mjs "$SWARM/isna22"` after the versioned replay. The [dawn summary](../site/calendar/review/praytimes-versions.json) checks that the [three implementations](https://praytimes.org/code) return identical morning times. Kingston 2026 is a subset of the 973 mornings. The 2,244 other mornings are controls. Kingston's historical reference to PrayTimer does not establish a connection with PrayTimes.

## When a calendar differs

Compare starts with starts. Preserve unexplained differences in the count. Only attribute a change to congregation needs if the publisher explicitly identifies that reason.

* [Kingston](https://kingstonmuslims.ca/prayer-timings/) 2026. A direct unrefracted −15° apparent solar centre at a fixed point in 43–45.5° N, 78–75° W can explain at most 313/365 dawns in the numerical search. Nearest rounding allows 90 seconds either way. The 0.001° latitude grid includes a derivative allowance between samples, a two arcsecond altitude margin and a longitude guard. This is an optimistic bound for this model, not a calendar score. Run  `python3 research/kingston-box.py DE421.bsp samples.json` with Skyfield and NumPy, the [JPL kernel](https://ssd.jpl.nasa.gov/planets/eph_export.html) and the private king4 sample.
* [Diyanet 11620](https://namazvakitleri.diyanet.gov.tr/en-US/11620/xankandi-prayer-times). The [former seat](https://files.preslib.az/projects/azerbaijan/gl2.pdf#page=132) at the [published minute coordinates](https://www.gov.pl/attachment/5f97a9da-6250-4675-8496-11d40ca234e7#page=1) and four rounding corners each match 2,190/2,190 within one minute. The local office misses 13 dawns and the fortress nine. No reassignment follows from this test. Run `node research/askeran-seat.mjs` with the internal archive.
* [Kedah KDH05](https://mufti.kedah.gov.my/wp-content/uploads/2024/03/KDH-05.pdf#page=1). Against [e-Solat](https://www.e-solat.gov.my/) in 2023–26 the later daily or monthly dawn, monthly Asr with a daily fallback within one second of a half-minute boundary, and other daily events yield 8,751/8,766 within one minute. The city point had 7,529. No loss at ±1, but 365 exact times shifted by one minute. A separate PyEphem calculation confirms all 1,461 dawns and afternoons within tolerance. The model was developed on these years. It misses 27 dawns in 2021, 28 in the 2022 holdout, and 30 afternoons and 14 each at sunset and night in 2027. Historical opt-in only. Replay `node research/kulim.mjs PRIMARY jakim3 kedah21 kulim23 ARCHIVE` and `python3 research/kulim-solar.py PRIMARY jakim3 kedah21 kulim23` with the private calendar directories. The month boundaries supply dates only.

## Local transition dates in 2019 and the noon interval

The [Selangor notice, page 9](https://www.muftiselangor.gov.my/wp-content/uploads/2024/01/Edisi-12-c.pdf#page=9), [MAIS, page 125](https://mais.gov.my/wp-content/uploads/2021/02/LAPORAN-TAHUNAN-MAIS-2019.pdf#page=125) and [USM](https://ppkt.eng.usm.my/iSolat/makluman_terkini/index.html) distinguish approval from use. On 28 November we retain the outgoing 20° rule, despite a 05:51 entry in the SGR01 archive. We count the full eight-minute discrepancy. The WLY01 switch on 30 November agrees with a [contemporary report](https://www.1media.my/2019/11/subuh-di-wilayah-persekutuan-turut.html). This test is retrospective. The two zones share some geographic inputs. They do not represent two independent validations of the same model.

Run the following using the local PDFs normalized into yearly CSVs and the two archived e-Solat duration exports. The angle study uses the latest of three morning crossings. The 64-second check uses the westernmost transit at Gedangsa. The [Selangor bulletin, page 21](https://www.muftiselangor.gov.my/wp-content/uploads/2025/08/Buletin-At-Taqwa-35.2024-FULL3.pdf#page=21) derives 64 seconds from a mean solar semidiameter of 16 arcminutes. It does not specify the software implementation. We retained the original noon rule after losses in the separate 2019 year.

```sh
python3 research/malaysia-noon.py DE421.bsp > noon.csv
node research/malaysia-noon.mjs DIRECT_CSV_DIRECTORY noon.csv test-data/private/swarm/jakim24
node research/transfer-controls.mjs test-data/private/swarm
```

The transfer controls summarize a DE421 reimplementation of the [ITL declination and rounding choices](https://github.com/arabeyes-org/ITL/blob/07de1851722d0818d1f981df234e1b585eb60e05/prayertime/prayer.c#L109-L159) and a 13-site test of integer distances to the Kaaba. Neither study establishes which model the publishers use. The latter uses a 6,371 km sphere and moves the catalog point along the great circle to match the reported distance. The guarded version additionally requires both spherical and ellipsoidal distances to disagree in the same direction by over one kilometre, the truncated bearing to agree and the seasonal mask to remain unchanged. It still loses twelve one-minute matches in the eight external locations.

## Archive fields and independent controls

* Labuan 2019. The [29 November federal report](https://www.yadim.com.my/v2/masuk-waktu-subuh-di-kl-labuan-dan-putrajaya-lewat-8-minit-bermula-esok/) includes Kuala Lumpur, Putrajaya and Labuan. The same transition raised Labuan Fajr from 32 to 365 days within one minute at the same zone points. The e-Solat exceptions remain in the denominator. The indexed [January table](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/Labuan/JADUAL-WAKTU-SOLAT-LBN-2019.pdf#page=2) agrees with our sunrise on the 6th. The indexed [June table](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/Labuan/JADUAL-WAKTU-SOLAT-LBN-2019.pdf#page=7) agrees with the archive for Maghrib on the 27th. These two manual cross-checks do not constitute a second annual sample.
* [Kingston 2026](https://kingstonmuslims.ca/prayer-timings/). The 26 PDF states were compared within each monthly file. All seven visible changes are ICK Asr congregation entries. PDF creation dates identify groups of files, not a date of adoption of a prayer rule.
* [Jiangxi](https://namazvakitleri.diyanet.gov.tr/en-US/12533/pingxiang-jiangxi-prayer-times) and [Guangxi](https://namazvakitleri.diyanet.gov.tr/en-US/12532/pingxiang-gzar-prayer-times). Use only the first pre-2027 pair of separately labelled astronomical times in each stored district. Compare with PyEphem local rise and set at −50′ without added refraction. Require the average offset magnitude to be 90–300 seconds and the two offsets to differ by at most 60 seconds. Only Jiangxi triggered. The two-minute shift for a comparison with the 2027 calendar would gain 1,930 one-minute matches without losses. This is a retrospective same-publisher test. The original conflict was already known. Do not shift local events. The 102 available records cover 16 Asian, 62 European and 24 North American sites. No Oceania records entered this check.
* [Altai](https://legalinfo.mn/mn/detail?lawId=17140840711681). Compare June minus December mean daylight duration, cancelling any constant horizon margin and any same-day time zone difference. With the combined 14-minute margin removed, 365 daily intervals match within two minutes at the catalog point, versus 39 at the southern district seat. This checks identity independently from a decision about civil time.

```sh
python3 research/archive-horizon.py /tmp/horizon.json
node research/archive-horizon.mjs /tmp/horizon.json REFERENCE_JSON
node research/calendar-controls-2019.mjs test-data/private/swarm
```

The last command checks the Labuan replay against the built library and aggregates the independent Labuan, Altai and Kingston archive audits. Raw schedules and private scripts remain local.

## Canadian Ramadan tables and shared calendar fields

The [Canadian controls](../docs/regional-controls.md#canadian-ramadan-calendars) compare all six starts from five indexed PDF tables using the mosque points in [Mississauga](https://mapcarta.com/W32999667) and [Toronto](https://mapcarta.com/W43804339). No angles or coordinates were fitted. We chose the comparison profiles after inspecting the schedules. In particular 2024 ICC afternoon times match the Hanafi option, and the 2025 and 2026 columns match the standard option. The 2025 Jami sunrise control fails on 28 of 29 days. Neither the regional samples nor the settings inferred from them enter the headline ISNA score.

The Kingston sheets for [2025](https://kingstonmuslims.ca/wp-content/uploads/2025/01/ISK-Prayer-Timings-Ramadhan-1446-AH-2025.pdf) and [2026](https://kingstonmuslims.ca/wp-content/uploads/2026/02/ISK-Prayer-Timings-Ramadhan-1447-AH-2026.pdf) specify an 18° Imsak separately from Fajr. Use the indexed copies, as the original URLs returned 404. Exclude Eid and convert both columns to UTC on their local dates. At the 2025 transition the two clocks repeat despite DE421 showing changes of about 110 and 108 seconds. In 2026 the printed UTC clocks both advance two minutes. The 59 Fajr values duplicate the monthly samples. The library's ten-minute reminder is not a measurement of the 18° crossing.

The [federal](https://www.muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/JADUAL_WAKTU_SOLAT_WP_KL-PUTRAJAYA_2027.pdf) and [Petaling](https://www.muftiselangor.gov.my/wp-content/uploads/2026/11/PETALING.pdf) 2027 PDF rows agree exactly except for 101 sunrise entries. The direction of each difference is recorded in calendar-crosschecks.json. Adding the Petaling western point to the existing WLY01 points gains 269 exact Dhuhr matches but loses 231 exact Fajr matches. A shared point has not been established.

The 102 Diyanet astronomical pairs must not be interpreted as independent evidence of coordinates. All reproduce the ordinary fields with seven-minute margins and a minimum 150 minutes on each side of noon. The two short days require both limits. Repeating the selection using ordinary sunrise plus seven and Maghrib minus seven gives the same screening decision on every record.

```sh
python3 research/kingston-ramadan.py DE421.bsp test-data/private/swarm
node research/canada-calendar.mjs test-data/private/swarm
node research/calendar-crosschecks.mjs test-data/private/swarm
```

## Jiangxi district limits

Use the [five DataV districts](https://geo.datav.aliyun.com/areas_v3/bound/360300_full.json)
and the archived [12533 calendar](https://namazvakitleri.diyanet.gov.tr/en-US/12533/prayer-time-for-pingxiang-jiangxi).
Run `node research/pingxiang-map.mjs` before `research/china-transit.py`.
Sample both axes at integer multiples of 0.005° with the even–odd polygon test. The polygons are a map approximation.
Use their coordinates as supplied. Neither the previously fitted 113.38° point nor the point formed by
combining the [municipal western longitude](https://www.weather.com.cn/cityintro/101240901.shtml)
with the catalog latitude falls inside the mapped districts.

The 16° solar calculation was checked against the public world-profile API for the five centres,
three earlier probes and all 24 passing samples. Across 13,962 sampled points only Xiangdong
had any passing points, at least 22.1 km away to the reported precision. None is a verified source point.
The [grid results](../site/calendar/review/pingxiang-map.json) give separate maxima for exact agreement
and for the minimum number of one-minute matches among the six events.

In this model noon depends on longitude alone for a fixed solar date and UTC offset.
At 113.759577° E, 0.01° west of the Anyuan map minimum, every rounded noon was already early.
The count of 179 within one minute is therefore an upper bound east of this meridian for this model.
The extra 0.01° is a sensitivity allowance without a claim about map accuracy.
At catalog latitude, DE421 and PyEphem each put 173 unrounded transits plus five minutes
within 90 seconds of print. Their maximum mutual difference was 0.137 s.
