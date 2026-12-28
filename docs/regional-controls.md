# Timetable validation · 2020–27

## Malaysia

### Catalog trial for 2026

Pass a complete catalog record to `calculateJakimCatalogTrial({date: "2026-03-15", location})`. The return value contains `zone` and `events`. For example Kuala Lumpur (5U7J7) uses WLY01. Klang uses SGR03. For SGR01 use the explicit zone API. GPS alone cannot identify the reviewed records. The library stores no published daily times.

The [JUPEM almanac, section 9](https://www.jupem.gov.my/storage/upload/almanak/almanak2025-1732247258.pdf#page=174) provides reference points for 29 test zones. We matched 31 catalog locations using [district boundaries](https://github.com/atifmustaffa/malaysia-geojson/blob/master/malaysia.district.min.geojson) and the [JAKIM zone selector](https://www.e-solat.gov.my/). We used KTN02 for Jeli following the selector and row number despite a repeated heading on p. 188. On p. 176 a repeated KDH05 point leaves the extrema unchanged. The additional historical codes for 2026 are JHR03, JHR04, KDH01, NGS03, PHG02, PRK02, PRK05, PRK06, SBH01, SBH04, SWK02, SWK04, SWK06.

For WLY01 and SGR01, using only the two yearbook points misses 11 dawns and two afternoons per zone by more than a minute. We retained the Tanjung Rhu proxy described below. For SGR02 and SGR03 we kept the previously tested points. On 12–14 September the SGR03 state table has Asr one minute later than e-Solat. Our calculation agrees with e-Solat on all three.

Across all 29 distinct annual calendars, 57,035 of 63,510 clocks match exactly and 63,459 are within a minute. All 27 trial zones pass each event on all 365 days (54,200 exact out of 59,130). For the 29 supported locations, 17,451 more clocks meet tolerance and none leave it, although 1,028 previously exact clocks move one minute. Counts by location repeat shared calendars. The twelve-zone comparison below overlaps this study.

KDH02 and KDH05 remain controls with 22 and 29 misses respectively. In the [KDH01](https://mufti.kedah.gov.my/wp-content/uploads/2024/03/KDH-01-WAKTU-SOLAT.pdf), [KDH02](https://mufti.kedah.gov.my/wp-content/uploads/2024/03/KDH-02-WAKTU-SOLAT.pdf) and [KDH05](https://mufti.kedah.gov.my/wp-content/uploads/2024/03/KDH-05.pdf) state calendars for 2024 and the 2026 e-Solat data, each printed difference relative to KDH01 remains fixed within a Hijri month. Using the first available date per month to set those differences and applying them to calculated KDH01 clocks gives 8,460 of 8,460 within a minute on the remaining dates. This needs calendar observations every month and is excluded from independent scores.

### Historical coverage

`calculateJakimHistoricalZone({zone: "WLY01", date: "2026-01-01"})` returns the usual event object. Specify WLY01 (Kuala Lumpur and Putrajaya) or WLY02 (Labuan) for 2020–26, KTN01–02 (Kelantan) for 2022–26, or SGR01–03 for 2023–26. In 2027 use the explicit `calculateJakim2027Trial` with a [reviewed 2027 code or a Selangor district](#selangor-and-federal-areas-in-2027).

The [Federal Territories Mufti’s Bayan al-Falak 8](https://www.muftiwp.gov.my/en/artikel/bayan-al-falak/5360-bayan-al-falak-siri-ke-8-isu-isu-falak-syarie-di-malaysia) describes 17° for Kelantan Isha. Its historical Fajr description differs from the later schedules. At both Kelantan points, 18° Fajr and 17° Isha put 21,900 of 21,912 event times within one minute of JAKIM in 2022–26. Each year and event passed 99% in each zone. Twelve discrepancies remain in 2022. The historical API excludes 2020–21. In 2020 the [state mufti announced](https://www.malaysiakini.com/news/521867) a change in Fajr from 19° to 18° on 24 April. The KTN02 archive switches pattern 23 days earlier. In 2021 several events fall below 99%. The explicit zone choice does not change ordinary coordinate calculations.

The earlier 2026 comparison includes WLY01, WLY02 and SGR01 together with MLK01, SWK08, KTN01, KTN02, JHR02, SBH07, PLS01, TRG01, PNG01. We converted [Batoul Apps’ candidate points](https://github.com/batoulapps/Adhan/blob/3636315555304e133e0c7d110974f2a4156284a3/References/Malaysia/locations.csv) from degrees, minutes and seconds and selected 17° Isha in the two Kelantan zones. We compared the twelve overlapping zones with their [archived clocks](https://github.com/batoulapps/Adhan/blob/3636315555304e133e0c7d110974f2a4156284a3/References/Malaysia/published.csv), a secondary source. All 26,280 archived minutes match the [twelve JAKIM e-Solat calendars](https://www.e-solat.gov.my/) directly. These are the same observations and count once. On each event 4,380 of 4,380 readings were within a minute. Of the 26,280 clocks, 24,178 were exact. Relative to city defaults 5,572 moved into tolerance and 590 exact matches moved one minute. The city and zone calculations answer different questions. This comparison alone cannot authenticate the points or establish results in other years.

This historical approximation never replaces the point API. Use the local authority for current schedules.

The [University of Malaya paper, p. 13](https://ijie.um.edu.my/index.php/RIS/article/download/27353/12400/61519#page=13) describes the seasonal roles of Gedangsa and Tanjung Rhu. We used the [gazetteer, entry 1216](https://mygeoname.mygeoportal.gov.my/pdf/10.pdf#page=72) as a proxy for Tanjung Rhu, not a certified survey mark. Our candidates in degrees, minutes and seconds are as follows.

| Point | North | East |
| --- | --- | --- |
| Shared northwestern | 3°44′30″ | 101°23′03″ |
| Shared Tanjung Rhu | 2°38′05.1″ | 101°37′35.6″ |
| WLY01 eastern | 3°11′18″ | 101°45′25″ |
| SGR01 eastern | 2°56′24″ | 101°54′41″ |

Use the earliest sunrise and the latest prayer starts after rounding each point. Count each calendar separately even if the authorities share calculations. The four calendars are not independent replications.

| Published timetable | Two-point misses at dawn / Asr | Three-point misses across all six | Exact matches becoming one minute apart |
| --- | --- | --- | --- |
| [SGR01 2025](https://www.muftiselangor.gov.my/wp-content/uploads/2024/11/zon1-tahun2025.pdf) | 12 / 0 | 0 | 6 |
| [WLY01 2025](https://www.muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/JADUAL-WAKTU-SOLAT-WPKLPTJ-2025.pdf) | 12 / 0 | 0 | 41 |
| [SGR01 2026](https://www.muftiselangor.gov.my/wp-content/uploads/2025/10/JADUAL-WAKTU-SOLAT-ZON-1-1.pdf) | 11 / 2 | 0 | 12 |
| [WLY01 2026](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/JADUAL_WAKTU_SOLAT_2026_WP_KL_PUTRAJAYA.pdf) | 11 / 2 | 0 | 47 |

[Selangor reorganized its zones in 2027](https://www.muftiselangor.gov.my/pengumuman/pemakluman-perubahan-zon-waktu-solat-negeri-selangor-mulai-1-januari-2027/). For the [2027 federal calendar](https://www.muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/JADUAL_WAKTU_SOLAT_WP_KL-PUTRAJAYA_2027.pdf) we evaluated the east and west extrema of each federal territory in [this independent map](https://github.com/atifmustaffa/malaysia-geojson/blob/master/malaysia.state.min.geojson). All 2,190 clocks were within a minute, but 688 formerly exact matches became one minute apart. There is no confirmation of the official coordinates. Use the explicit 2027 trial below to reproduce this estimate.

## Clock evidence

### Reviewed local clock score

The Research page keeps all 273,587 observed days. It converts the reference clock on 4,253 location-days across 13 locations before measuring the difference. Nothing changes in the app. A raw comparison remains available. A clock conversion must agree with the civil offset, independent solar noon plus five minutes and both horizon checks. We retain residual errors such as Namir’s summer twilight differences.

- For eight western Mongolian locations use [Asia/Hovd](https://data.iana.org/time-zones/tzdb/zone1970.tab), corroborated by [Ölgii](https://www.timeanddate.com/worldclock/%401515436) and [Ulaangom](https://time.is/Ulaangom). Subtract 60 minutes from the reference. The [aviation supplement](https://ais.mn/files/aip/eAIP/2025-11-13/html/eSUP/ZM-eSUP-25-02-en-MN.html) raises a separate question for Altai. No conversion there.
- Mandorah follows [Northern Territory rules](https://www.nsw.gov.au/about-nsw/daylight-saving). Subtract one hour from the reference on 1 January–3 April and 3 October–31 December.
- Winnipeg uses [Manitoba time](https://www.gov.mb.ca/timechange/index.html). Add one hour to the original archive on 1 January–13 March and 7 November–31 December. The separate annual export is not the input to this comparison.
- Havana uses [the revised Cuban clock](https://www.timeanddate.com/news/time/cuba-keeps-dst-until-nov-2027.html) in [IANA 2026f](https://www.iana.org/time-zones/releases/2026f). Subtract one hour from the reference from 14 March through December.
- [Gagra](https://time.is/Gagra) and [Gali](https://time.is/Gali) observe UTC+3 according to the city clocks and [consular guidance](https://www.kdmid.ru/docs/abkhazia/information-about-the-country/). [Georgia’s aviation authority](https://airnav.ge/eaip/2025-10-02-000000/pdf/UG-GEN-2.1.pdf) specifies UTC+4. We compare equivalent instants, retaining the country code and both published and local clock displays. Running the engine under Europe/Moscow and Asia/Tbilisi produced identical UTC minutes for all 4,380 events. Interpreting the reference as UTC+4 gives 4,070 exact matches and 310 differences of one minute. This is a display convention comparison, not a finding of publisher error.

### Original archive diagnostic

The 2027 Diyanet study keeps every observed clock in Asia and Oceania. This historical comparison uses the original archive. The Research page also offers a comparison with 17 annual exports refreshed on 28 December 2026. For a retrospective diagnostic, select a possible offset using only 1 January noon within one minute of the proposed difference. Compare 2 January through 31 December separately. These dates were part of the earlier exploratory audit, so this is a temporal check and not an unseen year.

- Australia had five sites where the archive was one hour ahead before 4 April and from 3 October. [NSW lists the dates and the states and territories that do not change clocks](https://www.nsw.gov.au/about-nsw/daylight-saving).
- Mongolia had eight western sites one hour ahead in the archive and two other sites one hour behind. See the [IANA discussion](https://lists.iana.org/hyperkitty/list/tz%40iana.org/message/OSNAR56SLKYIRPFPITFHKHLETBSTYOOS/) and [Ulaangom](https://www.timeanddate.com/time/zone/%406619158).
- The archive was one hour ahead of the observed clocks for [Gagra](https://time.is/Gagra) and [Gali](https://time.is/Gali). Compare the [Georgian civil time specification](https://airnav.ge/eaip/2025-10-02-000000/pdf/UG-GEN-2.1.pdf).

No offset enters local scheduling. The annual diagnostic retains 836 dawn misses across 89,060 Asian observations. It does not certify individual places. In Oceania all 10,220 observations per event agree within a minute only after alignment.

### Six independent events

We also computed all six clocks from the original calendars and catalog, without importing engine times or the proposed corrections. PyEphem 4.2.1 and IANA 2026f supplied solar crossings and civil offsets. We used the solar centre at zero pressure, a 50′ horizon, 18° dawn, 16° nightfall in Mongolia and 17° elsewhere in this sample. The afternoon shadow exceeds the transit shadow by one object length. The minute allowances were −7 at sunrise, +5 at midday, +4 at Asr and +7 at sunset.

| Study | Sites | Location-days checked | All six 58–62 minutes apart | Conditional upper bound per clock in the region |
|---|---:|---:|---:|---:|
| Georgia all year and Mongolia in January, February, November and December | 36 | 5,545 | 1,930 | 87,130 / 89,060 (97.83%) |
| Australia all year | 13 | 4,745 | 915 | 9,305 / 10,220 (91.05%) |

Every other clock in this check was within two minutes. These bounds retain the complete regional denominators and optimistically allow every other observation to match. They assume that the local schedule stays within one minute of the independent result. The annual transit-only check has a tighter Asian bound because it also covers summer. Even discarding the evidence from Georgia and from the two eastern-clock Mongolian sites, the eight western sites alone give 960 incompatible dates against 890 allowed. The other nine sites using Asia/Hovd had no hour-scale deviations. These observations cannot establish which time zone the publisher intended.

## Dawn

[Kingston](https://kingstonmuslims.ca/prayer-timings/) specifies 15° for ISNA. [PrayTimes](https://praytimes.org/docs/calculation) describes the hour-angle relationship. We tested a different approximation by reflecting evening twilight about transit and rounding up before converting to local time. Lisbon uses its own 18° twilight in this experiment, not its scheduled Isha. Neither institution has confirmed using this approximation.

In Kingston the 2026 match count rose from 227 to 365. In Lisbon the 2027 count rose from 314 to 365. Respectively 66 and 47 days moved more than a minute from the library's astronomical morning. The [March 2025 Kingston calendar](https://kingstonmuslims.ca/wp-content/uploads/2025/01/ISK-Prayer-Timings-March-2025.pdf) repeats all six March 8 clocks on March 9 after accounting for the [Ontario time change](https://www.timeanddate.com/time/change/canada/ontario?year=2025). All 21 misses in the four-month control span March 9–31. Keep the actual dates and astronomical dawn. The sample does not establish a general ISNA result for North America.

For the second 2025 control (May, June, July and October), symmetry matched 92/123 and lost 26 previously matching days. Rounding astronomical dawn up matched 244/246 in both groups together but lost two existing matches. In 2026 it matched 289/365 and lost 12. [FCNA](https://fiqhcouncil.org/the-suggested-calculation-method-for-fajr-and-isha/) describes the ISNA angles but does not establish a local rounding convention.

## Dawn before midnight

Use `diyanetDawnTransition: "pre-midnight"` only with the experimental Diyanet world profile and `polar: "seasonal"`. This trial concerns a summer gap in astronomical dawn with sunrise and sunset present. If the first dawn in the fixed-declination model after the gap rounds to a time on the previous local date, the last estimated morning receives the full 20-minute transition. Subsequent mornings use the same fixed-declination model. It can return a time before a physical crossing exists. The published [Mihrab Methods analysis](https://github.com/MihrabHQ/mihrab-methods/blob/main/docs/diyanet.md) independently describes this edge case. It is not an authoritative ruling. Never drop the date offset.

The 2027 archive replay covered 273,587 location-days. Only Aihui in China triggered this change. Its dawn count rose from 327 to 365 within a minute. One more day went from a one-minute difference to exact. The other five events never changed. The 2025–28 simulation used the 3,060 catalog sites from 48°N through 67°N. In 4,470,660 location-days we found 836 changed dawns and no overlap with the preceding Isha. The shortest interval on those changed days was 153 minutes. Only 2027 had an archive comparison.

We checked each of those 836 changes with PyEphem and [JPL DE421](https://ssd.jpl.nasa.gov/planets/eph_export.html) through Skyfield. Of 26 site-years, ten showed no −18° crossing on the model’s first returning night. All 26 last estimated nights also lacked the crossing. Among the 800 remaining dawns, 620 were within 60 seconds and 784 within 180 seconds of the physical crossing. These are geometric comparisons, separate from the calendar score. On the night preceding 14 July 2027 at Aihui the solar centre descended only 17.9668°. The preview reads 23:43 on 13 July. The physical crossing returns at 23:55 on 14 July, for the following morning. Preserve the date offset and treat the preview as an estimate.

## Morocco

`calculateMoroccoCatalogTrial({ date, location })` is an opt-in historical replay. Pass an unmodified Moroccan catalog record and a date from 1 October through 31 December 2026. The trial validates the ID, coordinates, country and time zone. The three ministry exports list 15 of 16 catalog cities by exact Arabic name. Salé (BKZ2V) has no separate row. Unsupported inputs raise a RangeError. Never substitute Rabat for Salé.

The first date uses the unmodified calculation. On 2–7 October the model uses effective east and west angles fitted only on 1 October. From 8 October it uses angles fitted on 1–7 October. The same 60-second guard as the observation-based trial applies. No daily printed times are embedded. For new dates or locations use the ordinary method or supply your own checked observations to the separate weekly trial.

| 1,380 city-days | Default ±1 | Trial ±1 | Default ±3 | Trial ±3 |
| --- | ---: | ---: | ---: | ---: |
| Sunrise | 355 | 1,369 | 1,106 | 1,378 |
| Maghrib | 1,147 | 1,378 | 1,380 | 1,380 |
| Each other event | 1,380 | 1,380 | 1,380 | 1,380 |

The city results retain all exact matches. Eleven individual cities reach only 91/92 at sunrise within one minute. The first-day rule was investigated on the same season, so this is a retrospective result. The overlap with the larger study below adds no independent dates.

`calculateMoroccoTimetableTrial({date, latitude, longitude, observations})` requires seven consecutive local dates with sunriseGMT and maghribGMT in GMT at the same point. Predict only later dates. The trial compares each rounded default sunrise and Maghrib independently with the corresponding unrounded fitted instant. It adopts the fitted event only when the difference exceeds 60 seconds. Output uses Africa/Casablanca. A close match can still be wrong. The October–December 2026 checks do not establish behavior in other seasons or official endorsement.

Use `fitMoroccoHorizon({latitude, longitude, observations})` to estimate both angles for one location. Provide seven consecutive entries with `date` (YYYY-MM-DD), `sunriseGMT` and `maghribGMT` (HH:MM in GMT). The helper rejects inconsistent observations, missing dates and out-of-range crossings. Check the source clock and location yourself. A consistent clock error can still bias a fit. Pass the result as `moroccoHorizon` only for that same place. Keep your normal time zone when calculating future events.

`moroccoHorizon: { east, west }` accepts separate effective depressions of 0–3° in addition to the 50′ horizon. The two values are required together. Use local observations or a local timetable fit. The option changes sunrise and Maghrib, marks them estimated and leaves all four other events alone. As in [Mihrab Methods’ reconstruction](https://mihrabhq.github.io/mihrab-methods/methods.html#morocco), subtract one minute on the east side and add 1.8 minutes on the west side. We use a fixed solar semidiameter in the 50′ convention and round the adjusted time to the nearest minute. These effective angles include model error and local margins. They are not measurements of terrain.

For each training date and direction we invert the corresponding horizon crossing by bisection and average the resulting angles by city and direction. The default method uses no city corrections. Only the historical catalog trial below includes fitted horizon angles. The [ministry](https://www.habous.gov.ma/data/horaires-2026-12.js) supplied the timetable and [GeoNames](https://download.geonames.org/export/dump/) the independent extra locations (CC BY 4.0). We used all 25 unique exact Arabic name matches outside the catalog among populated places with at least 5,000 people, using the place classes in the study script. Names alone do not prove identity.

| Training | Evaluation | Within one minute | Exact matches becoming one minute apart |
| --- | --- | --- | --- |
| 15 cities, October 2026 | November and December | 5,490/5,490 | 7 |
| 25 additional places, December 1–7 | December 8–31 | 3,600/3,600 | 31 |

A separate replay uses the same 40 places and overlaps the rows above. We joined [October](https://www.habous.gov.ma/data/horaires-2026-10.js), [November](https://www.habous.gov.ma/data/horaires-2026-11.js) and December by ministry code and Arabic name. Using only 1–7 October to estimate the angles, 8 October through 31 December gave 3,400/3,400 for each of the six events. Sunrise gained 2,517 matches and Maghrib gained 961 with no tolerance loss. 109 exact matches shifted by a minute. We keep this separate from the uncalibrated point score.

The dates were held out of the angular fit, but the same season had already been explored. No generalization to unknown locations or to a different season has been established.

In an exploratory alternative, apply the fitted event only when its seven training errors all exceed one minute on the same side. Keep the original event otherwise. In the October replay this selected 23 eastern and three western horizons. Sunrise improved from 2,347 to 3,400 matches within three minutes, but only 2,838 were within one minute. No exact matches were lost across 85 overlapping starts. This requires local GMT observations and has no independent seasonal validation.

## Amman and Zarqa

The [calendar committee](https://awqaf.gov.jo/EBV4.0/Root_Storage/AR/EB_Calendar/%D8%AA%D9%82%D9%88%D9%8A%D9%85_2025_%D8%A7%D9%84%D9%86%D8%B3%D8%AE%D8%A9_%D8%A7%D9%84%D8%A7%D8%AE%D9%8A%D8%B1%D8%A9.pdf#page=3) describes using [Marka](https://mapcarta.com/12842026) for Fajr and sunrise and [Sweileh](https://mapcarta.com/38918612) for the later prayers. These are locality proxies. The smallest integer changes placing the first three dates within one minute were −6 for sunrise and +1 for Maghrib relative to the two-point result. The library marks these two adjusted events estimated. The other clocks use the respective point's Jordan profile. The profile does not select this trial automatically. Of 39 additional dates, all but one dawn matched. [17 April](https://www.awqaf.gov.jo/ebv4.0/root_storage/ar/eb_list_page/%D8%A7%D9%84%D8%AA%D9%82%D9%88%D9%8A%D9%85_2026_%D9%83%D8%A7%D9%85%D9%84_-%D9%85%D8%B6%D8%BA%D9%88%D8%B7.pdf#page=112) reads 04:29 in indexed text, while both calculations give 04:40. The scan could not be visually verified. The discrepancy stays in the denominator.

Expanding the sample to 70 dates including calibration, [Marka](https://mapcarta.com/12842026) alone gave zero sunrise matches within three minutes. Adding [geometric dip](https://aty.sdsu.edu/explain/atmos_refr/dip.html) at 752 m gave 70, but only 11 within one minute. The [airport chart](https://carc.gov.jo/sites/default/files/inline-files/aerodrome-chart-icao111.pdf) provides an alternative point at 779 m with 20 within one minute. These assume a clear horizon and do not establish the committee’s procedure. The local trial gave 70 within one minute. The expanded sample also contains an unresolved noon discrepancy on 2 April 2026.

### Petaling after the Selangor boundary change

The [January 2027 district calendar](https://www.muftiselangor.gov.my/jadual-waktu-solat/?jmns_bulan=2027-01) gives 31 days. Reusing the historical SGR01 triple missed 29 dawns and five sunrises. Using the west and east vertices (3.19372, 101.42695) and (3.03426, 101.73125) from the [district polygons](https://github.com/atifmustaffa/malaysia-geojson/blob/master/malaysia.district.min.geojson) gives 31/31 per event. Five former exact times move one minute. Only two new dawns are exact. The monthly July query returned December 2026. We excluded that page and subsequently checked July using the annual PDF.

### Selangor and federal areas in 2027

`calculateJakim2027Trial({date: "2027-07-01", area: "petaling"})` accepts WLY01, WLY02, MLK01, SWK08, KTN01, KTN02, JHR02, SBH07, TRG01, PLS01, PNG01, JHR03, JHR04, KDH01, NGS03, PHG02, PRK02, PRK05, PRK06, SBH01, SBH04, SWK02, SWK04, SWK06, petaling, gombak, hulu-langat, hulu-selangor, klang, kuala-langat, kuala-selangor, sabak-bernam or sepang. Select the district explicitly. The function rejects SGR01, which covered several districts before 2027. The historical API and catalog identifiers remain unchanged.

### Checking a 2027 Selangor code

[Mufti Selangor announced the change from three zones to nine districts](https://www.muftiselangor.gov.my/pengumuman/pemakluman-perubahan-zon-waktu-solat-negeri-selangor-mulai-1-januari-2027/) effective 1 January 2027. We identified the codes by matching each [JAKIM e-Solat](https://www.e-solat.gov.my/) export to exactly one [district PDF](https://www.muftiselangor.gov.my/takwim-solat/) across all 2,190 readings. These are calendar matches for 2027 only.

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

```ts
calculateJakim2027Trial({date: "2027-07-01", area: "klang", eSolatZone: "SGR08"})
```

The optional code validates the named district. A mismatch throws a RangeError. Never reuse a 2026 code in place of a district. The same saved code can now return another district. For example, SGR03 returns Petaling and no longer covers Klang. District-only calls still work. Keep using the historical function for 2026.

Use `calculateJakim2027CatalogTrial({date: "2027-03-15", location})` with a complete catalog record to obtain `{area, events}`. The 29 reviewed entries are listed below. The 2026 entry point still rejects other years. Do not map all SGR03 records to Klang.

| 2027 area | Catalog entries |
|---|---|
| WLY01 | Kuala Lumpur (5U7J7) |
| WLY02 | Labuan (SLKGC) |
| klang | Klang (D2ZTF) |
| MLK01 | Melaka (9NR94) |
| SWK08 | Kuching (VGY8A) |
| KTN01 | Kota Bharu (PLL9H) |
| KTN02 | Explicit area only |
| JHR02 | Mersing (724BC), Johor Bahru (G6G6K) |
| SBH07 | Kota Kinabalu (6R9LM) |
| TRG01 | Kuala Terengganu (TWZ4X) |
| PLS01 | Kangar (KR8QD) |
| PNG01 | George Town (BWWLT), Penang (FHZYG) |
| JHR03 | Kluang (86Q2D) |
| JHR04 | Muar (MX4PP), Segamat (NWQGD), Batu Pahat (R64ZK) |
| KDH01 | Alor Setar (MS27B) |
| NGS03 | Seremban (DARKA) |
| PHG02 | Kuantan (7SK2Y) |
| PRK02 | Ipoh (D6UV8), Batu Gajah (JMXW3) |
| PRK05 | Teluk Intan (M4NPY) |
| PRK06 | Taiping (Z6EGA) |
| SBH01 | Sandakan (36NKC) |
| SBH04 | Tawau (XP4MA) |
| SWK02 | Miri (Y25F9) |
| SWK04 | Sibu (7ZSHF) |
| SWK06 | Tawai, Lubok Antu district (XN98D) |

The additional 13 [e-Solat](https://www.e-solat.gov.my/) calendars agree within one minute for all 28,470 times using the [JUPEM almanac points](https://www.jupem.gov.my/storage/upload/almanak/almanak2025-1732247258.pdf#page=174). PyEphem independently agrees within one minute for every event. At the 16 catalog records, 12,316 times enter the one-minute window and none leave. Of the original exact matches, 285 move one minute. Counts by location repeat shared schedules. Across 33 unique 2027 calendars, 62,927 of 72,270 times match exactly, 72,265 match within one minute and all match within two. Five Selangor dawns remain outside one minute. The area calculation is opt-in.

### Sarawak in 2027

[UKAS](https://ukas.sarawak.gov.my/web/subpage/news_view/55803) reports twelve state zones from January 1. The e-Solat codes in this study refer to the archived federal exports. Miri uses SWK02 and state zone 5, Sibu SWK04 and 8, Lubok Antu SWK06 and 10, Kuching SWK08 and 12. Do not apply these pairs to every town in the former zones.

We could not retrieve the [state calendar](https://muftinegeri.sarawak.gov.my/web/subpage/webpage_view/206) directly. In the [24local transcription](https://www.24local.com.my/ms/waktu-solat-sarawak-2027/), 741 of 2,190 Miri readings are one minute later than the federal export. The other three calendars match all 6,570 readings. All four calculated schedules agree within a minute with this secondary copy. This check contributes no additional observations to the federal result.

### Initial 2027 sample

The initial twelve [JAKIM e-Solat](https://www.e-solat.gov.my/) 2027 exports include WLY01, WLY02, eight additional zones, SGR01 and PLS01. The eleven named zone codes each matched all six events within one minute over 365 days. Both Kelantan zones use 17° for Isha. Use the district name for Selangor. The SGR01 export matched all 2,190 values in the [Hulu Selangor calendar](https://www.muftiselangor.gov.my/wp-content/uploads/2026/11/HULU-SELANGOR.pdf). Its trial was two minutes late at dawn on 3 March. Only one of the nine district calendars matched the complete export.

For PLS01 in 2027 only, add the eastern vertex (6.53059° N, 100.37136° E) from the [Perlis district polygon](https://github.com/atifmustaffa/malaysia-geojson) to the [JUPEM almanac point, p. 174](https://www.jupem.gov.my/storage/upload/almanak/almanak2025-1732247258.pdf#page=174). The [JAKIM journal on multi-point schedules](https://www.e-solat.gov.my/portalassets/files/jurnal_falak_bil1_2015-ilovepdf-compressed.pdf#page=90) explains why an exclusively western point can give a late sunrise elsewhere in the zone. We use the earlier sunrise. The five prayer starts remain unchanged. The pair is an unconfirmed candidate. A one-minute subtraction also met the tolerance in 2027 and gave more exact matches (346 versus 330), but would move all 365 sunrises. The two-point comparison moved 350 and preserved nine of the 15 previous exact matches. Neither approach transfers to 2026.

The Perlis calendar requires special care. Its separate imsak column was zero or one minute before Fajr. The generic ten-minute reminder does not represent that column. The six-event comparison excludes imsak throughout.

In the original three-city study, the area trial gained 93 matches within one minute in Kuala Lumpur, none in Labuan and three in Klang. It lost two Klang dawns (20 October and 18 November) and shifted 542 previously exact readings across the three cities. All 6,570 times were within three minutes in both cases. This repeats the same federal and district sources at catalog coordinates. It does not expand the number of calendars tested.

We compared [all nine 2027 district calendars](https://www.muftiselangor.gov.my/takwim-solat/) with the same east–west rule used in January. The monthly Petaling table agreed with all 186 corresponding PDF clocks and is counted once. Each district and event had at least 363/365 matches. Of 19,710 clocks, 19,705 were within one minute. Dawn had 211 exact matches, 3,069 one minute late and five two minutes late. These are proxy vertices, not coordinates certified by the authority. Reusing the historical three points on the five former SGR01 districts would miss 1,840 times. Moving to district points recovered those, lost one match on March 3, and moved 465 other exact matches one minute away.

The [Selangor ruling](https://www.muftiselangor.gov.my/fatwa/pandangan-hukum-syarak-penilaian-semula-nilai-altitud-matahari-di-bawah-ufuk-bagi-penentuan-awal-waktu-solat-subuh-di-negeri-selangor/) specifies 18°. The [astronomy FAQ, PDF page 17, questions 24–25](https://www.muftiselangor.gov.my/wp-content/uploads/2024/07/FULL-soalan-falak-240624-1.pdf#page=17) describes the older three zones, upward rounding and a permitted two-minute precaution. Adding that precaution uniformly to the district estimates would lose every dawn match. We retained upward rounding alone.

With the same vertices, PyEphem agreed with the trial within one minute for all 3,285 dawns, including 3,202 exact minutes. It reproduced the same two-minute discrepancies on March 3 in Hulu Selangor, October 20 and November 18 in Klang, and January 30 and December 17 in Kuala Langat. The independent computation verifies the crossing at the chosen points. It does not identify the authority’s points.

### Checking all mapped district vertices

We tested all 1,614 distinct vertices counted per Selangor district and 208 in WLY01 from the [district map](https://github.com/atifmustaffa/malaysia-geojson/blob/master/malaysia.district.min.geojson). WLY01 retained all 2,190 one-minute matches. In Selangor, nine additional dawns in [Klang](https://www.muftiselangor.gov.my/wp-content/uploads/2026/11/KLANG-.pdf) missed by two minutes. Across all ten schedules 298 exact matches were lost and 296 gained. No other event lost a one-minute match. We kept the existing trial.

On 20 October and 18 November 2027, [JPL DE421](https://ssd.jpl.nasa.gov/planets/eph_export.html) placed the western Klang 18° crossing 61.48 and 60.77 seconds after print. [PyEphem](https://rhodesmill.org/pyephem/rise-set.html) gave 61.61 and 60.92 seconds. At the latest mapped vertices DE421 gave 63.02 and 64.25 seconds. The map is a proxy for geographic coverage. The results cannot identify the official reference points.

### Testing a repeated row in Kingston

The 2026 printed Fajr and Isha sum to twice the printed Dhuhr within a minute every day. This test needs no coordinates. Reflection also matched all 92 available dates in [March](https://kingstonmuslims.ca/wp-content/uploads/2024/01/ISK-Prayer-Timings-March-2024.pdf), [April](https://kingstonmuslims.ca/wp-content/uploads/2024/01/ISK-Prayer-Timings-April-2024.pdf) and [October 2024](https://kingstonmuslims.ca/wp-content/uploads/2024/01/ISK-Prayer-Timings-October-2024.pdf).

The [March 2025 repetition](https://kingstonmuslims.ca/wp-content/uploads/2025/01/ISK-Prayer-Timings-March-2025.pdf) suggests a specific test. For each date during Toronto daylight time, reflect the preceding solar day's evening crossing about its transit while retaining the printed date and current UTC offset. Resume the current day at the [November change](https://kingstonmuslims.ca/wp-content/uploads/2025/01/ISK-Prayer-Timings-November-2025.pdf). This is retrospective. No calendar generation error has been confirmed by the publisher.

| Kingston sample | Physical dawn | Reflection | Reflection with summer lag |
|---|---:|---:|---:|
| 2024, six months | 137/184 | 184/184 | 98/184 |
| 2025, all except August and September | 277/304 | 222/304 | 304/304 |
| 2026, full year | 227/365 | 365/365 | 195/365 |

The new 2025 C group includes [February](https://kingstonmuslims.ca/wp-content/uploads/2025/01/ISK-Prayer-Timings-February-2025.pdf) and [April](https://kingstonmuslims.ca/wp-content/uploads/2025/01/ISK-Prayer-Timings-April-2025.pdf). Rounding physical dawn upward matches 302/304 across A+B+C, still losing two prior matches. The default ISNA calculation uses the requested morning throughout. The historical Kingston option below tests the repeated row separately.

### Diyanet solar model sensitivity

We tested individual hypotheses from [Mihrab Methods](https://mihrabhq.github.io/mihrab-methods/methods.html#diyanet) against the original local clocks, with no offset correction. These are isolated substitutions in AzanAir, not a replication of the other implementation. The combined model uses the time, obliquity and coordinate trials plus 0.00176 minutes in the equation of time. No fitted residual waves or external prayer points were used.

| Substitution | Changed | Recovered | Lost | Net exact matches |
|---|---:|---:|---:|---:|
| Compare midsummer Isha with sunset plus one third of the sunset-to-dawn interval | 105 | 0 | 95 | −64 |
| Sample 45 seconds earlier | 1,261 | 2 | 346 | −297 |
| Four-term nutation in obliquity | 707 | 16 | 8 | −64 |
| Round coordinates to 0.001° | 2,905 | 3 | 348 | −529 |
| Combined | 4,486 | 5 | 361 | −1,912 |

All 750 locations and 273,587 dates were replayed for every trial. The unmodified build first reproduced all archived baseline results. No variant gained any ±1-minute matches in Oceania. The repository stores regional and location counts in `site/calendar/review/solar-variants.json`.

## Lisbon dawn trial

Use `calculateLisbonTimetableTrial({date})` only for the [2026](https://irp.cdn-website.com/cce0f1db/files/uploaded/lisboa_2026.pdf) and [2027](https://irp.cdn-website.com/cce0f1db/files/uploaded/lisboa_2027.pdf) Lisbon samples, 38.72509° N, 9.1498° W. Round the evening reflection up, then choose its closest integer minute within 60 seconds of the unrounded morning 18° crossing. This is a local approximation, without a claim about CIL's implementation. Fajr and the associated ten-minute imsak are flagged as estimated. The other five events and the national profile are unchanged.

Each year had 364/365 dawns within one minute and at least 363/365 for every other event. The two dawn exceptions were August 18, 2026 and August 19, 2027, both two minutes early. Ten former exact matches moved one minute, with no tolerance losses. A separate PyEphem calculation using the solar centre, −18° and zero pressure stayed within 59.695 seconds in 2026 and 59.368 seconds in 2027. Both years informed the study. A future calendar is needed for a prospective check.

### Additional Ontario controls

The [January](https://kingstonmuslims.ca/wp-content/uploads/2024/01/ISK-Prayer-Timings-January-2024.pdf), [July](https://kingstonmuslims.ca/wp-content/uploads/2024/01/ISK-Prayer-Timings-July-2024.pdf) and [November](https://kingstonmuslims.ca/wp-content/uploads/2024/01/ISK-Prayer-Timings-November-2024.pdf) Kingston calendars add 92 separate dawns in 2024. The unbounded reflection matched 92/92 in this group. Limiting the reflected estimate to one minute from the unrounded morning crossing gives 174/184 across both 2024 groups, 237/304 in 2025 and 301/365 in 2026. It lost 52 former matches in 2025.

The [Islamic Centre of Southwest Ontario](https://islamiccentre.ca/prayer-times/) identifies ISNA without stating an angle. At [the mosque](https://mapcarta.com/W129445111) and catalog point 76VMW in London, Ontario, all 186 December 2026 prayer starts and sunrises were within tolerance. The 15° dawn was exact on 21 dates at the mosque and all 31 at the catalog point. A 13° sensitivity check gave no matches. Neither the month nor the second point establishes an annual rule for Canada.

### Kingston spring change as a calendar diagnostic

Compare printed sunrise and Maghrib before and after the spring clock change, subtracting 60 minutes from the second row. Both repeat only in [2025](https://kingstonmuslims.ca/wp-content/uploads/2025/01/ISK-Prayer-Timings-March-2025.pdf). The changes in minutes are −2/+1 on [9–10 March 2024](https://kingstonmuslims.ca/wp-content/uploads/2024/01/ISK-Prayer-Timings-March-2024.pdf), 0/0 on 8–9 March 2025 and −1/+1 on [7–8 March 2026](https://kingstonmuslims.ca/prayer-timings/). Historical links may disappear after the year changes. Apply the previous-day reflection during daylight saving time only when both repeat. The rule uses two printed horizon events and was developed after inspecting the same years. It cannot establish the publisher's algorithm or validate a future forecast.

| Sample | Default within 1 | Replay exact | Replay within 1 | Over 60 s early / late vs 15° | No compatible whole minute |
|---|---:|---:|---:|---:|---:|
| 2024, six months | 137/184 | 115 | 184/184 | 3 / 68 | 10 |
| 2025, ten months | 277/304 | 211 | 304/304 | 0 / 73 | 0 |
| 2026, full year | 227/365 | 247 | 365/365 | 7 / 128 | 62 |

Ten previously exact results moved one minute. PyEphem 4.2.1 independently solves the rising solar centre at −15° without refraction at 44.28452° N, 76.54206° W. All 853 default results lie within 60 seconds. For a printed minute P and continuous crossing C in minutes, the admissible integer range runs from max(P−1, ceil(C−1)) to min(P+1, floor(C+1)). An empty range rules out that joint constraint. In 2026 at most 303/365 meet it. Comparing two already rounded clocks is a different test. No scheduling rule changes.

### Direct checks between nearby calendars

Among 748 complete 2027 calendars, 337 pairs share a country and IANA identifier and lie within 50 km. Fourteen show a 50–70 minute difference in a common direction across all six events every day. All are in Mongolia. The Билүү entries D5D5B and WNTUP are 3.299 km apart and differ by 58–62 minutes. Their IDs and catalog points remain distinct.

Select disjoint pairs by increasing distance. The five retained pairs have gaps of at least 52 minutes for every event on every day. Two predictions each within one minute of their respective references would have to differ by at least 50 minutes. Under the explicit assumption of a smaller predicted gap, at least 1,825 of 89,060 Asian observations per event must miss, leaving at most 87,235/89,060 (97.95%). This independent argument uses no solar model and assigns no fault. Do not combine this count with the geometry bound.
After pair selection, the largest computed differences across all dates and events were 1, 3, 6, 5 and 9 minutes respectively in distance order.

### Historical Selangor zones 2 and 3

Use the western points listed in the [state astronomy FAQ, page 17](https://www.muftiselangor.gov.my/wp-content/uploads/2024/07/FULL-soalan-falak-240624-1.pdf#page=17) with the eastern boundary vertex of each of the two constituent districts. These vertices are geographic proxies. We checked all 2,922 days, including February 29 in both 2024 calendars.

| Zone | Western point | Districts | 2023 within 1 | 2024 within 1 | 2025 within 1 | 2026 within 1 |
|---|---|---|---:|---:|---:|---:|
| SGR02 | 3°49′ N 100°49′ E | Sabak Bernam, Kuala Selangor | [2,190/2,190](https://www.muftiselangor.gov.my/wp-content/uploads/2023/10/jadual_solat_zon2_tahun2023_v2_.pdf) | [2,196/2,196](https://www.muftiselangor.gov.my/wp-content/uploads/2023/11/WAKTU-SOLAT-NEGERI-SELANGOR-2024-1445-1446-ZON-2.pdf) | [2,190/2,190](https://www.muftiselangor.gov.my/wp-content/uploads/2024/11/zon2-tahun2025.pdf) | [2,190/2,190](https://www.muftiselangor.gov.my/wp-content/uploads/2025/10/JADUAL-WAKTU-SOLAT-ZON-2-1.pdf) |
| SGR03 | 3°01′ N 101°15′ E | Klang, Kuala Langat | [2,190/2,190](https://www.muftiselangor.gov.my/wp-content/uploads/2023/10/jadual_solat_zon3_tahun2023_v2.pdf) | [2,196/2,196](https://www.muftiselangor.gov.my/wp-content/uploads/2023/11/WAKTU-SOLAT-NEGERI-SELANGOR-2024-1445-1446-ZON-3.pdf) | [2,189/2,190](https://www.muftiselangor.gov.my/wp-content/uploads/2024/11/zon3-tahun2025.pdf) | [2,190/2,190](https://www.muftiselangor.gov.my/wp-content/uploads/2025/10/JADUAL-WAKTU-SOLAT-ZON-3-1.pdf) |

Sunrise improved from 693/2,922 to 2,922/2,922 with no exact losses. All 48 event and calendar pairs exceeded 99%. PyEphem agreed within one minute at the same candidate points for all 17,532 results. The 2023 and 2024 calendars were checked after selecting the points. Asr in SGR03 on 16 September 2025 was 16:11 versus 16:13. PyEphem solves the unit shadow increment at 16:10:58 at the FAQ point and 16:11:01 at the western Klang vertex. Upward rounding separates these times. Using both district edges in place of the FAQ references recovered that Asr but lost 760 exact minutes across the eight samples. The zone function retains the FAQ points. The 2026 zone 3 PDF specifies sunrise one minute earlier and Maghrib one minute later at the summit of Bukit Jugra. This exception requires an explicit request.

```ts
calculateJakimHistoricalZone({
  zone: "SGR03", date: "2026-03-01", site: "bukit-jugra-summit"
})
```

All twelve [monthly pages](https://www.muftiselangor.gov.my/wp-content/uploads/2025/10/JADUAL-WAKTU-SOLAT-ZON-3-1.pdf) specify the summit rule. The two adjusted events are flagged as estimated. Against the printed SGR03 clocks with those instructions applied, Maghrib improved from 286 to 365 matches and sunrise retained all 365. The other four events stayed unchanged. This derived series contributes no additional calendar days to the zone score. Other years and zones reject the summit setting.

### Can timetable agreement identify a city?

The [Mihrab study](https://github.com/MihrabHQ/mihrab-methods/blob/main/docs/diyanet.md) uses table-specific points and, for some districts, clocks inferred from printed times. We independently ran the AzanAir engine with these inputs. The underlying timetables may overlap. This measures sensitivity and cannot validate the point or clock. Only 709 of 750 district records had an unambiguous match in this comparison. All 750 remain in the main report.

For each matched date, let D be the external offset minus the local offset at the original noon. Test the external point alone, D alone and both together. A fourth test keeps the original point and adds D plus four minutes per degree of local minus external longitude, rounding that longitude term to the nearest 15 minutes. This tests whether longitude and clock errors compensate. Keep the date and compare minutes without wrapping to a 12-hour dial. No calendar corrections from the external project are applied.

- At Burnside in South Australia, the external point lies about 684 km away. Using that point alone loses all 2,190 matches. Changing the clock as well restores all of them. The combination is misleading evidence for a geographic change.
- The [MacDonnell Regional Council](https://www.macdonnell.nt.gov.au/our-communities/santa-teresa.aspx) identifies Santa Teresa as a community southeast of Alice Springs. The external point with the same district number is more than 14,500 km away. A 12-hour ambiguity must never move a local schedule to another continent.
- In Jiangxi, changing the point alone recovers 1,930 clocks at a distance of 46.69 km from the catalog point. At Klyuchi and Hoshoot the corresponding gains are 246 and 210 for displacements of 1.16 km and 2.04 km. The seasonal calculation is sensitive to which dawn is the last before summer.
- With the longitude adjustment, each event matched all 10,220 observations in Oceania. The Asian sample has only 220 of 244 sites and cannot establish regional success. The same adjustment loses 1,980 matches in Rabat, 432 in Havana and 1,848 in Nuuk. No derived offset or point enters scheduling.

### Ocean County Asr

The Islamic Center of Ocean County identifies its online adhan as a live ISNA calculation. These are generated schedules for [2025](https://icocnj.org/prayer-times/calendar?month=1&year=2025), [2026](https://icocnj.org/prayer-times/calendar?month=1&year=2026) and [2027](https://icocnj.org/prayer-times/calendar?month=1&year=2027). They are neither field observations nor verified historical printings. We used the five adhan columns and excluded iqama. Sunrise is absent. The coordinates used for the mosque were 40.03820° N, 74.24386° W.

The standard engine computes the reference shadow at transit and solves the afternoon crossing with a moving Sun. Freezing declination at 00:00 UTC for both steps improves agreement here but can put the printed minute over 60 seconds from the crossing. We tested instead whether that approximation could select an adjacent minute close to the moving solution. The 45-second bound selected on 2026 gave 365/365, then 354/365 on 2027. We retained that failed transfer test. We chose the 55-second bound after examining both years and reserved 2025 for the next check. PyEphem 4.2.1 independently solves a one-unit shadow increment at the setting solar centre with refraction off, using the altitude at local transit to set the reference shadow.

The function `calculateOceanCountyTimetableTrial({date})` clamps the fixed estimate to the available whole minutes within 55 seconds of the moving solution. It cannot change any event except Asr. Using that same bound in Kingston in 2026 lost 46 previously matching Asr times. Keep the two locations separate.

| Year | Default Asr within 1 | 45 seconds | 55 seconds | Exact matches lost at 55 seconds |
|---|---:|---:|---:|---:|
| 2025 control | 336/365 | 365/365 | 365/365 | 3 |
| 2026 | 349/365 | 365/365 | 365/365 | 0 |
| 2027 | 328/365 | 354/365 | 363/365 | 0 |

All 1,095 default dawns matched. The 55-second Asr trial recovered 80 times without losing any within one minute. Every adjusted result was within 56 seconds of the independent crossing. The two remaining discrepancies were 30 and 31 January 2027, both two minutes later than the timetable and six seconds later than the independent crossing. A five-event local software check cannot establish six-event nationwide accuracy.

The three exact-to-one-minute changes in 2025 were July 1 (16:59 to 17:00), December 25 (14:20 to 14:19) and December 31 (14:24 to 14:23). Requiring the fixed and moving rounded clocks to disagree by at least two minutes before changing Asr preserved those three exact times but recovered none of the 80 misses.

### Malaysian dawn rounding

We used 6,570 dates across 18 published zone or district calendars from 2025 to 2027. The [state FAQ, page 17](https://www.muftiselangor.gov.my/wp-content/uploads/2024/07/FULL-soalan-falak-240624-1.pdf#page=17) illustrates upward rounding with nonzero seconds. The [older notice, page 9](https://www.muftiselangor.gov.my/wp-content/uploads/2024/01/Edisi-12-c.pdf#page=9) used an eight-minute average in the transition from an older calendar. We tested the older 20° crossing plus eight minutes as a sensitivity check only. These sources do not specify how to handle a fraction of a second.

The engine removes fractional seconds before rounding up. At the nine 2027 districts it matched 3,280/3,285 dawns within one minute. Rounding up directly from fractional seconds matched 3,268, losing 12 previously accepted times. Rounding down matched 3,285, but placed 3,281 times before the latest independent crossing at the chosen vertices, including 23 by more than a minute. It also lost 221 matches across the four older zones in 2025–26.

| District | Date in 2027 | Printed | Computed | Latest 18° crossing after print |
|---|---|---|---|---:|
| Hulu Selangor | March 3 | 06:15 | 06:17 | 61.24 s |
| Klang | October 20 | 05:48 | 05:50 | 61.61 s |
| Klang | November 18 | 05:47 | 05:49 | 60.92 s |
| Kuala Langat | January 30 | 06:15 | 06:17 | 62.00 s |
| Kuala Langat | December 17 | 05:56 | 05:58 | 61.78 s |

The seconds express model output at the trial points. They do not measure the sky or certify the authority's points. On these dates, a time within one minute of the table would precede the modeled crossing. The displayed calendar and user location remain unchanged.

### Tunisia

For `method: "tunisia"` and `timezone: "Africa/Tunis"` with country TN or unspecified, both Asr conventions now add seven minutes at Dhuhr and two at Maghrib. The [Tunisian Astronomical Society yearbook, §5](https://www.sat.tn/wp-content/uploads/2014/12/ezzij-Tn-2016.pdf#page=37) describes these margins. Explicit `regionalProfile: "tunis"` applies the same margins once for standard Asr in Africa/Tunis. Select `tunisia-solar` for the previous result or `tunisia-2` for the evening margin alone. The 18° angles remain unchanged.

Compare the institute’s [prayer starts](https://www.meteo.tn/ar/heures-prieres) with its [solar table](https://www.meteo.tn/ar/lever-coucher-soleil) on the same local date. Select Tunis governorate and Tunis city, not a neighbouring delegation. For example, on 19 February 2026 the [solar record](https://www.meteo.tn/lever_coucher_gouvernorat/2026-02-19/342/615) gives transit at 12:33 and sunset at 18:04. The [prayer record](https://www.meteo.tn/horaire_gouvernorat/2026-02-19/342/615) gives Dhuhr at 12:40 and Maghrib at 18:06. The two tables refer to 36.800° N, 10.183° E. This is a separate comparison point. The saved city ID and coordinates are unchanged.

The sample uses the 19th of each month in 2026. Take Fajr from Sobh and sunrise from the solar table. Use only iftar from the [Ramadan bulletin](https://www.meteo.tn/sites/default/files/2026-02/imsakia%20tunis%201447%20%20%282%29.pdf). Do not count February 19 or March 19 twice. These capital observations are a subset of the eight-site comparison.

All 12 pairs showed the same seven- and two-minute margins. Against 40 evenings and 12 readings per other event, the old calculation matched 48/100 and the local default matched 100/100 within one minute, including 62 exact at the INM point. No earlier exact matches moved. Using catalog point 7AA3E also gave 100/100 on those same observations. These two runs do not double the sample.

At the INM points, 40 complete days plus 28 extra evenings across eight locations improved from 147/268 to 250/268, with no losses of exact or one-minute matches. The same 18 misses occur at the catalog points. The institute publishes Dhuhr seven minutes after transit on all 40 dates. In Kairouan, Maghrib follows the printed sunset by four minutes on March 20 and three minutes on the other dates. The other 36 pairs show two minutes. A separate AlAdhan software replay for the capital differs by more than one minute on all 365 noons and 356 evenings under the local convention.

The horizon sensitivity study used elevations from the yearbook. Gafsa at 314 m also appears in [a southern Tunisia station inventory, table 1](https://acsad.org/wp-content/uploads/2020/02/%D8%B2%D8%B1%D8%A7%D8%B9%D8%A9-%D9%88%D9%85%D9%8A%D8%A7%D9%87-%D8%A7%D9%86%D9%83%D9%84%D9%8A%D8%B2%D9%8A33.pdf#page=10). Applying a geometric depression to all four light transitions reproduced 16/16 exactly there. In Kairouan it lost four previously matching twilight times. Restricting the refracted correction to sunrise and sunset recovered nine matches across the 40 full days but moved four exact sunrises. Neither estimate is automatic. No elevation or horizon was added to the catalog.

### Tunisia site trial

```js
const events = calculateTunisiaTimetableTrial({site: "gafsa", date: "2026-06-21"});
// Fajr 03:23 in Africa/Tunis. The ten-minute reminder follows Fajr.
```

This separate comparison accepts dates in 2025 and 2026. A valid date does not imply the institute supplied a reference for that day. Coordinates are the institute’s decimal degrees. Elevations come from the [SAT yearbook, PDF page 154](https://www.sat.tn/wp-content/uploads/2014/12/ezzij-Tn-2016.pdf#page=154).

| Site | Latitude | Longitude | Height | Events using the dip |
|---|---:|---:|---:|---|
| gafsa | 34.421 | 8.787 | 314 m | Fajr, sunrise, Maghrib, Isha |
| bizerte | 37.276 | 9.873 | 3 m | Fajr, sunrise, Maghrib, Isha |
| kairouan | 35.677 | 10.097 | 68 m | 2025 both twilight events, sunrise and Maghrib. 2026 Maghrib only |

Add acos(6,371,000 / (6,371,000 + height in metres)) to the relevant depression, 18° for twilight or 50 arcminutes for horizon events. Keep the two-minute Maghrib margin and the existing noon and standard Asr. The adjusted clocks carry the estimate flag. The [SAT approximation on PDF page 37](https://www.sat.tn/wp-content/uploads/2014/12/ezzij-Tn-2016.pdf#page=37) lists elevation corrections for sunrise and sunset without a separate elevation term for twilight. Our choice of events is empirical. The institute has not confirmed this formula and a station height cannot establish a visible skyline.

### Can one fixed angle explain dawn?

At the same observation points we sampled the unrefracted solar centre with PyEphem 4.2.1 exactly 90 seconds before and after each printed Fajr. This includes the one-minute tolerance and half a minute for nearest-minute rounding. We included both ties. For each fixed whole-minute margin from −5 through +5 we first subtracted the margin from the printed time. The maximum number of overlapping angle intervals gives an optimistic limit, even if the angle is selected after reading every schedule.

| Site | Days | One angle | One angle and margin |
| --- | ---: | ---: | ---: |
| Kingston 2024 | 184 | 139 | 155 |
| Kingston 2025 | 304 | 304 | 304 |
| Kingston 2026 | 365 | 305 | 306 |
| Kingston pooled | 853 | 737 | 739 |
| Mississauga Ramadan pooled | 89 | 68 | 73 |
| Lisbon 2027 | 365 | 354 | 354 |

Only the observed days enter these counts. The bounds apply to a fixed point, a direct morning crossing and nearest-minute rounding. A different rounding convention or a calendar based on another day needs its own test. No angle inferred from this experiment enters the calculator. ISNA Canada’s [2024](https://www.isnacanada.com/wp-content/uploads/2024/03/ICCPrayer-Calendar-WEB.pdf), [2025](https://www.isnacanada.com/wp-content/uploads/2025/02/ICCPrayer-Calendar_WEB.pdf) and [2026](https://www.isnacanada.com/wp-content/uploads/2026/01/Ramadan-Calendar-2026-1.pdf) schedules use the Dawn column for the Islamic Centre of Canada. We excluded Iqama and Eid and kept these observations separate from Kingston.

### Kingston calendar trial

`calculateKingstonTimetableTrial({date})` is a retrospective option at the Kingston mosque for 2024–26. It uses the evening reflection above, taking the preceding day for that hint only during 2025 daylight time because the published March horizon pair repeats. The actual 15° crossing always belongs to the requested morning. Round the reflected hint to the nearest minute. Require a gap of at least two minutes to move Fajr earlier and one to move it later. Choose the closest whole minute to the hint within 60 seconds of the morning crossing. Mark changed Fajr and imsak as estimates. The other five events stay unchanged.

| Year | Observed | Original within 1 | Trial within 1 | All days checked | Changed | Maximum seconds from independent crossing |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2024 | 184 | 137 | 174 | 366 | 96 | 58.980 |
| 2025 | 304 | 277 | 304 | 365 | 44 | 59.641 |
| 2026 | 365 | 227 | 301 | 365 | 101 | 58.668 |

The trial preserved all 641 previous matches, including every exact minute. The 138 gains are retrospective. Compared with the previous trial, 60 more dates match and 48 additional dates are exact. No earlier trial match or exact minute was lost. The same schedules informed the rule. PyEphem verified 1,096 morning crossings, including 243 dates with no timetable comparison. The printed match rate remains below target.

For each printed time P, take the shortest distance from the independent dawn to the three permitted whole minutes P−1, P and P+1. Sort those distances and read the first rank covering at least 99% of that year’s sample. Even with the printed answers in hand, the required limits are 82.264 seconds in 2024, 46.319 in 2025 and 101.502 in 2026. A 60-second limit permits at most 174, 304 and 303 matches. On September 18 and 29, 2026, the next minute passes PyEphem by less than a quarter second but exceeds our engine’s limit. We retained the stricter result.

A separate [February 2022 calendar](https://kingstonmuslims.ca/wp-content/uploads/2021/12/ISK-Prayer-Timings-February-2022.pdf) explicitly lists 15°. The default matched all 168 observations, including six exact dawns. Replaying the bounded rule offline changed none. This month cannot test daylight saving transitions. It stays outside the trial’s date range and score.

### Two independent dawn limits for Kingston

`calculateKingstonTimetableTrial({date, guard: "dual"})` keeps the same reflected estimate. It selects a minute in the intersection of two closed 60-second windows around the unrefracted 15° morning crossings at 44.28452° N, 76.54206° W. One comes from Skyfield 1.55 with JPL DE421 and the other from PyEphem 4.2.1. The compiled daily directions mark whether the earlier or later minute adjacent to the rounded solar crossing is also permitted. They use no printed prayer times. The 2025 daylight-time convention in the estimate still comes from the printed calendars.

| Year | Printed mornings | Original trial | Dual guard | Largest distance to either crossing |
| --- | ---: | ---: | ---: | ---: |
| 2024 | 184 | 174 | 174 | 59.991 s |
| 2025 | 304 | 304 | 304 | 59.641 s |
| 2026 | 365 | 301 | 303 | 59.920 s |

The dual setting moves Fajr and the preceding reminder one minute later on August 3, 2024 and September 18 and 29, 2026. August has no printed control in this sample. Both September changes restore matches. All prior exact and one-minute matches survive. Each year's count reaches the maximum possible within the independent windows on the observed dates. The largest distance uses every date, including unobserved ones. The tiny numerical headroom does not establish subsecond observational accuracy. The option never changes standard ISNA output.

[Kingston’s older page](https://kingstonmuslims.ca/prayertimes/prayer.htm) names PrayTimer 2.0. Its [current page](https://kingstonmuslims.ca/prayer-timings/) specifies the angles but does not confirm the same software. [Minaret’s source](https://github.com/KamalAbdali/minaret/blob/b6508942c1ae3bf3579f1f942768001cf623a849/vb6-src/Sun.bas#L178-L199) calculates the two crossings separately. This is a comparator, with no established role in the current calendar.

### Malaysian calendars across years

We compared archived [federal schedules](https://muftiwp.gov.my/ms/awam/perkhidmatan-dalam-talian/jadual-waktu-solat-wilayah-persekutuan-kuala-lumpur-putrajaya-labuan) and [Selangor zone 1](https://www.muftiselangor.gov.my/penerbitan/jadual-waktu-solat-zon-1/) with the explicit zone functions. In 2027 the Kuala Lumpur trial uses four vertices while Labuan keeps its two candidates. We kept each year separate, including the leap days in 2020 and 2024. The 2025–27 records overlap other studies and some informed the rules. Do not combine their totals.

| Zone | Years | Days | City within one minute | Zone within one minute | Zone exact |
| --- | --- | ---: | ---: | ---: | ---: |
| WLY01 | 2020–27 | 2,922 | 12,387 | 17,532 | 14,845 |
| SGR01 | 2023–26 | 1,461 | 7,062 | 8,766 | 8,212 |
| WLY02 | 2020–27 | 2,922 | 17,531 | 17,531 | 15,820 |

Each of the 120 event and calendar pairs exceeded 99%. The [December 2020 Labuan table](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/Labuan/Jadual-Waktu-Solat-LBN-2020.pdf#page=13) shows Asr at 16:44 on December 28 between 15:44 and 15:45 on the adjacent dates. Both the zone calculation and an independent one-shadow model give 15:44. We counted that mismatch. The [2021 table](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/Labuan/Jadual-Waktu-Solat-LBN-2021.pdf#page=3) repeats February 28 under a nonexistent February 29, which supplies no observation.

The calculation gained 6,849 matches and kept all existing within-minute matches. Of the prior exact matches, 1,404 moved one minute. PyEphem 4.2.1 agreed within a minute on all 43,830 comparisons at the same candidate points. This validates the solar calculation under the chosen conventions. It cannot certify the authority’s coordinates.

### Moscow calendar trial

`calculateMoscowTimetableTrial({date})` is a retrospective reconstruction at 55.741469° N, 37.615561° E in Europe/Moscow. Only 24 April–23 May 2020, 13 April–12 May 2021 and 1 January 2025–31 December 2026 are accepted. It preserves Russia Asr and a ten-minute reminder before Fajr.

The Ramadan samples use the spring rule. From 24 April move the anchor Fajr one minute earlier per day, keeping at least two hours before sunrise. From 26 April use that day's half-night Isha plus one minute and add a minute per day, keeping at least two hours after Maghrib. Before that transition Isha gains one minute. Add one minute to noon.

The [2025 regional calendar](https://www.dummo.ru/files/praytime2025.pdf) adds 120 previously unseen days. All six events stayed within one minute throughout January–April without refitting. The two annual tables repeat the first five events on every date.

For 2025–26 take solar transit T and the hour angle H in minutes at −50′. Use separate morning and evening declinations. In 2025 sample the first UTC midnight and the mean of both bounding midnights. In 2026 use the mean and the second midnight. Sunrise is T − H − 5, noon T + 5 and Maghrib T + H + 5. For each side let N = 1440 − 2H. Limit the 18° morning arc to H + 0.30N and the 15° evening arc to H + fN. Round after subtracting or adding the limited arc to T.

For 2025 let p be the smaller of days since 2 May and days until 30 July divided by 30. For 2026 take the smaller of days since 26 April and days until 5 August, count whole three-day steps and divide by 12. Clamp p to [0,1] and use f = 0.25 + 0.05p. These are fitted limits. Applying the latter model to May–August 2025 misses 36 of 123 Isha times. The independent ephemeris tests the geometry conditional on these choices. Neither the Russian authority's algorithm nor future dates can be inferred from this fit. See the calendar audit in the source repository under `research/calendar-audit.md`.

### Kingston printed minutes

For a separate calendar comparison, keep the later of the bounded trial and the nearest-minute reflection capped at two minutes after default Fajr. Matches within one minute rise from 174 to 184 of 184 in 2024, stay at 304 of 304 in 2025 and rise from 301 to 362 of 365 in 2026. All previous exact matches survive. Of the 853 observations, 114 now exceed 60 seconds after the morning crossing. The largest delay over all 1,096 dates is 103.849 seconds. The February and May 2022 controls already agree without extra delay. This retrospective test cannot justify changing the ISNA calculation.

### Singapore calendar trial

`calculateSingaporeTimetableTrial({date})` uses the 1.28967° N, 103.85007° E comparison point in Asia/Singapore. The [MUIS calendar](https://www.muis.gov.sg/resources/islamic-calendar/) supplies prayer timetables and local fasting boundaries. Use upward rounding with a one-minute noon margin. Add a minute to Maghrib from the first fasting day through the day before Syawal. These are 12 March–9 April 2024, 2–30 March 2025, 19 February–20 March 2026 and 8 February–9 March 2027, inclusive. No other years are accepted.

Only in 2025, compare today's upward-rounded Asr to the previous day's solar one-shadow time rounded to the nearest minute, both as minutes of day. If the latter is later, delay today's Asr by one minute. The January–February comparison using upward rounding on both dates gives 55 exact matches for the preceding day and 38 for the current day. In each other year the current day matches more often.

This retrospective estimate changed 24 Asr times in 2025. Twenty became exact and four moved within a minute. It kept the fasting-date trial's previous exact matches. Over all four calendars, 8,766 of 8,766 times were within one minute and 6,338 exact. Against the ordinary point calculation 463 exact readings moved by a minute. Applying the same Asr delay in the other years would lose 22 matches. The largest delay against a separate topocentric solar solution is 90.971 seconds. MUIS has not confirmed this formula. Use the published timetable to verify local times.

### Algeria

The local Maghrib margin follows [Sakhouani, 2019, p. 62](https://asjp.cerist.dz/en/downArticle/728/17/2/220114#page=2). The paper describes adding three minutes to sea-level sunset to allow for differences in elevation within a city. The calculation does not take measured elevation as an input.

The ministry calendars for [Adrar](https://marw.gov.dz/media/calendrier/1448/Adrar.pdf) and [Djelfa](https://marw.gov.dz/media/calendrier/1448/Djelfa.pdf) each cover 355 dates in 1448 AH. At both points, every Maghrib was three or four minutes later than rounded sunset. Adding three minutes recovered 710 readings, including 366 exact matches. The other five events were unchanged. All 4,260 results matched within one minute and 2,190 matched exactly. PyEphem independently checked the geometry under the same margin. The two calendars include the earlier 84 records. They do not measure results for the 18 other catalog locations.

### Kingston overlapping calendars and source dates

The [January](https://kingstonmuslims.ca/wp-content/uploads/2022/ISK-Prayer-Timings-January-2022.pdf), [February](https://kingstonmuslims.ca/wp-content/uploads/2021/12/ISK-Prayer-Timings-February-2022.pdf), [Ramadan](https://kingstonmuslims.ca/wp-content/uploads/2022/03/ISK-Ramadan-1443-Calendar-2022.pdf) and [May](https://kingstonmuslims.ca/wp-content/uploads/2022/ISK-Prayer-Timings-May-2022.pdf) 2022 sheets contribute 120 unique dates. On May 1 and 2, Ramadan Fajr is two minutes later than the monthly Fajr. All six Ramadan values on May 2 match the monthly May 1 row. This is evidence for a one-day difference between sheets. Its cause is unknown. We give monthly rows priority for both shared dates, with both sheets reported separately. Default Fajr is within a minute on all 122 rows. The January Dhuhr times on the 29th and 30th are two minutes later than the calculation.

**Uncalibrated print comparison.** The previous algorithm capped a reflected estimate at two minutes past default Fajr. We also computed a 15° hour angle from the declination at the following local midnight, subtracted it from transit, and rounded to the nearest minute. We took the earlier of this hint and the upward-rounded reflected estimate. We allowed it to increase the earlier print prediction up to one minute beyond the guarded trial. We used the dual guard where available and the original crossing for 2022. Both hints retain the 2025 daylight-time convention described above. This variant was selected after exploring rounding and angle choices on the same samples. It restored the last three 2026 matches, with 853/853 across 2024–26, but retained eight April 2022 losses. In 2024–26, 167 estimates were over a minute from the DE421 dawn. The published calendar does not establish a midnight rule.

**First-week comparison.** In each of 32 months we compared seven printed sunrises and seven Maghrib times against the entered date and the previous date, using UTC minutes relative to each day's midnight. We used no printed Fajr in this selection. For the remaining mornings we reflected the selected evening twilight around its transit and rounded upward. The first seven dates in each month are excluded from all four comparisons below. These are overlapping retrospective tests.

| Selection | Fajr within one minute | Exact |
| --- | ---: | ---: |
| Standard ISNA calculation | 587/749 | 191 |
| Same-day reflection | 669/749 | 422 |
| Smaller total absolute error across both columns | 715/749 | 451 |
| Earlier day only if both columns improve separately | 728/749 | 487 |
| Both columns plus repeated pair at clock change | 749/749 | 509 |

In both November 2024 and November 2025 the summed error favoured the previous day while the two columns disagreed. Changing to separate checks recovered 13 matches. On [March 9, 2025](https://kingstonmuslims.ca/wp-content/uploads/2025/01/ISK-Prayer-Timings-March-2025.pdf) both UTC horizon minutes repeat at the offset change. The last trial uses that day's two printed values to switch to the previous solar day for the rest of that month, recovering 21 matches. This requires concurrent observations and cannot forecast a switch.

We refined the tests on these sheets. Eleven earlier exact matches shifted a minute. Of the 749 estimates, 241 differed by more than 60 seconds from the 15° morning crossing, with a maximum of 128.944 seconds. These estimates remain outside the prayer API and the independent ISNA score. The source selection experiment does not identify a rule for another mosque or a future year.

### Independent twilight checks for Asia and Oceania

For each day in 2027, use only the four daylight clocks to identify simultaneous discrepancies near one hour. Recompute the other two events using PyEphem 4.2.1, the catalog coordinates, IANA 2026f, zero pressure and the centre at −18° and the selected country’s −16° or −17°. For the primary physical comparison we set aside the 15,190 March–October dates at 62 sites at or above 44° N. This is a conservative study boundary, not a change to the seasonal profile. The southernmost point in this sample is north of 43° S.

| Region and clock | Raw physical match | After hour alignment | Fixed declination at transit | Fixed at 00 UTC on mean noon date | Conditional raw ceiling |
|---|---:|---:|---:|---:|---:|
| Asia Fajr | 71,607/73,870 | 73,537 | 73,472 | 73,534 | 86,982/89,060 |
| Asia Isha | 69,766/73,870 | 71,598 | 73,521 | 73,545 | 86,952/89,060 |
| Oceania Fajr | 9,305/10,220 | 10,220 | 10,220 | 10,220 | 9,305/10,220 |
| Oceania Isha | 9,256/10,220 | 10,171 | 10,220 | 10,220 | 9,305/10,220 |

Both fixed-declination tests retain PyEphem's transit and use the alignment only in the comparison. The raw ceiling assumes every untested date passes. It counts a conflict if no whole minute can be within one minute of both the unrounded physical event and the unadjusted printed minute. These ceilings constrain that particular model only. In the separate northern sample, 1,813 Fajr and 912 Isha dates have no corresponding crossing on the local date. Even among available crossings, adjusting one hour lost two Fajr and 23 Isha matches. No offsets are applied to the application or catalog.

The [US Naval Observatory](https://aa.usno.navy.mil/faq/eqtime) explains how apparent solar noon can differ from mean noon. To isolate the date choice, sample declination at the start of the UTC day containing each of those two noons. In Rotorua (JXTMB), their dates differ from October 20 through November 17. In Waipukurau (M6872), they differ from October 14 through November 23. Using the apparent date instead of the mean date lost 12 and 25 Fajr matches and 15 and 22 Isha matches respectively. Suva (RPYR4) differs from September 20 through December 12 but loses none. Across all three locations the existing world profile stays within a minute of all 6,570 archived clocks without alignment.

### Kingston calendar revisions

The calendar-free comparison separates 2026 from the partial earlier years. Reflecting the same evening and rounding up gives 365/365 in Kingston in 2026, moves five exact matches by a minute and loses 67 previously valid readings in the 2025 sample. Applying it to Ocean County loses 125 of 1,095 previously valid readings. A common angle does not establish a common rounding or calendar preparation rule. The [2025 timetable](https://kingstonmuslims.ca/wp-content/uploads/2025/01/ISK-Prayer-Timings-March-2025.pdf) repeats the UTC sunrise and Maghrib across the March clock change.

The solar limits use a separate reference crossing. Clamp the calendar estimate to the nearest whole minute inside each symmetric interval around that crossing. With radii of 60, 90 and 120 seconds, the calendar matches are 693, 741 and 749 out of 749. On 56 mornings the interval within 60 seconds of the crossing contains no minute within one minute of print. These limits are sensitivity tests we selected. They do not define an ISNA requirement.

### Kingston 2026 printed Fajr comparison

```js
import { estimateKingstonPrintedFajr } from "@azanair/prayer-times";
estimateKingstonPrintedFajr({ date: "2026-07-27" });
// { solarFajr: "04:08", printedEstimate: "04:10", delayMinutes: 2 }
```

This retrospective comparison covers the [Kingston centre](https://kingstonmuslims.ca/prayer-timings/) at 44.28452° N, 76.54206° W in America/Toronto. Only valid 2026 dates are accepted. Use the ordinary prayer calculation for scheduling. This function returns clock strings, leaves Imsak unchanged and has no catalog or automatic method mapping.

Reflect the same evening’s 15° crossing about solar transit and round up to a whole minute. Keep the usual ISNA minute if the reflection would advance it and limit the delay to two minutes. This uses no printed times as inputs. We developed it after inspecting the same calendar. The centre has not confirmed the formula.

In the 365-day comparison 185 mornings kept the original minute, 114 moved one minute later and 66 moved two minutes later. Exact matches rose from 110 to 205 with no exact losses. All 365 matched within a minute. A separate PyEphem implementation matched the published calendar within one minute throughout, with 202 exact matches. The two implementations agreed exactly on 360 dates. In 128 cases the estimate differed by more than 60 seconds from the geometric crossing computed using DE421. The largest difference was 134.46 seconds.

Using the same rule in Ocean County would lose 125 previous matches. In the 2025 Kingston sample it would move 21 exact matches and reach 289/304 within one minute. No other location or year inherits this comparison.

### Doha evening preview

```js
const times = calculatePrayerEvents({
  date: "2026-02-25", method: "qatar", regionalProfile: "doha-evening",
  latitude: 25.251557, longitude: 51.564826, timezone: "Asia/Qatar"
});
// Maghrib 17:36 and Isha 19:06
```

This optional profile adds three minutes to the calculated Maghrib and keeps Isha 90 minutes later. It retains the previous Imsak, Fajr, sunrise, Dhuhr and Asr, including the selected Asr convention. It requires Asia/Qatar and accepts QA when a country code is supplied. The existing `doha` preview also changes Fajr, Dhuhr and Asr.

At catalog point NPZJS the two evening clocks were within one minute throughout the original 90 days and five further checks spanning 147 days. All six events were within two minutes. No exact matches were lost there. The estimate was one minute early on [25 February and 17 March 2026](https://www.qatarch.com/public/uploads/orginal/emsakia/emsakya.pdf). The calendar lists 17:37 and 17:47 for Maghrib. See also the [spring](https://mail.qatarch.com/public/uploads/orginal/documents/11%29%20DHUL%20QAADA%20NEW%20BG%20AR%201447%20OK_compressed.pdf) and [November–December](https://mail.qatarch.com/public/uploads/orginal/documents/6%29%20Jumada%20II%201448.pdf) calendars.

The three minutes are an empirical estimate. We have no confirmation of the publisher's coordinates or margin. At two other Doha points the same preview lost 12 and 10 one-minute matches per evening event. Keep the default for other locations and check the local calendar. A separate research comparison used the full Doha settings for the first four events and rounded sunset upward before adding two minutes. It matched within one minute on all 237 days at all three points but shifted 16 exact matches per evening event at NPZJS. This variant is not exposed as a library option.

### Southern summer

The optional [southern twilight trial](diyanet.md#southern-summer-trial) only runs on unresolved southern world seasonal schedules with 17° Isha and a local horizon. Leave the option unset for previous results. It cannot be combined with the pre-midnight or nearest-latitude options.

### Minneapolis adhan and the ISNA calculation

[Dar Omar Al-Farooq](https://daromaralfarooq.org/prayer-times/) distinguishes its adhan schedule from the fallback calculation used when no schedule is available. The [site settings](https://daromaralfarooq.org/assets/site.js?v=my6bipqe) specify 44.9873° N, 93.22888° W, America/Chicago, standard Asr and 15° at both ends of the day. On all 62 dates in December 2026 and January 2027 the centre's own [15° calculator](https://daromaralfarooq.org/assets/prayer-times.js?v=my6bipqe) and AzanAir both gave Fajr exactly three minutes before the published adhan. The comparison excludes iqamah.

[Masjidal supports offsets](https://help.masjidal.com/knowledge-base/salah/). The available evidence does not establish how the centre configured its schedule. A three-minute delay would move all 62 Fajr times more than a minute away from the rising −15° crossing. It would also lose 56 previously matching mornings in Kingston in 2026 and 111 in Ocean County in 2025–27 at a three-minute tolerance. The ISNA default is unchanged. Check the centre's current timetable for local adhan and congregation times.

## London inside the M25

Use `calculateLondonTimetableTrial({date: "2027-01-01", madhab: "standard"})` only for the London area inside the M25. The optional Asr selector also accepts `hanafi`. The output is a local estimate for 2026–32. It uses Europe/London and the same ten-minute imsak reminder as the other trials. Check the [published local calendar](https://londonsalahtimes.com/downloads/) for actual observance.

The [London Unified Prayer Timetable](https://londonsalahtimes.com/technical/) places the reference at Charing Cross (51.5073° N, 0.12755° W). From 2027 the trial uses the published solar equations with declination and equation of time at noon UTC. The allowances are −3 minutes at sunrise, +5 at Dhuhr, +2 at either Asr and +3 at sunset. For the earlier [East London Mosque timetable](https://www.eastlondonmosque.org.uk/prayer-times-and-calendar-explained) we model moving solar events and omit the extra Asr allowance. Both publishers attribute dawn and nightfall to UK observations. We approximate these intervals with 21 points fitted to 2026. February 29 uses the midpoint of the adjacent dates.

The 2026 sample is calibration data. The 2027–30 projections were reviewed during development. The 2031–32 workbooks were checked after selecting the model. Every event including both Asr options agreed within one minute over the 2,557 days. Annual projections share a publisher and twilight patterns. The agreement does not establish a general 18°/17° rule or approval by the Muslim World League. The default MWL policy and all catalog coordinates remain unchanged.

### Seven-day twilight trial

`calculateDiyanetWeekTrial` compares a 2027 northern timetable with the world seasonal estimate. Supply seven consecutive earlier rows for the same place in ascending order. Each row has an ISO `date` and local `fajr`, `sunrise`, `maghrib` and `isha` in 24-hour HH:mm. The function accepts no calendar URL and makes no network requests.

```js
const forecast = calculateDiyanetWeekTrial({
  date: "2027-06-05",
  latitude: 51.50059, longitude: 71.43529,
  countryCode: "KZ", timezone: "Asia/Almaty",
  observations // Klyuchi, 24–30 May 2027
});
```

All eight dates must belong to the same period without a modelled −18° dawn. The analysis uses the simplified solar declination of the seasonal model. A physical crossing can exist near the boundary. Do not use the result to infer a religious ruling or a legal clock change.

1. For each day subtract the modelled Fajr-to-sunrise and Maghrib-to-Isha intervals from their printed counterparts. Independently subtract printed Fajr from modelled Fajr and modelled Isha from printed Isha, using the shortest signed clock difference.
2. Scale each difference by the median modelled night length divided by that day's modelled night length. Night length here means the clock interval from Maghrib to sunrise on the same row, wrapping at midnight.
3. For each event use the smaller absolute median of the two signals when their signs agree. Retain the default unless both resulting medians have the same sign and each is at least two minutes in magnitude.
4. Rescale to the target night and round to whole minutes. Subtract the morning result from Fajr and Imsak and add the evening result to Isha. Reject adjustments exceeding ten minutes. Preserve sunrise, noon, Asr, Maghrib and civil time.

This retrospective trial depends on local observations. No automatic location mapping uses it. Its 2027 evaluation does not establish accuracy in another year or during the transition to the unadjusted schedule.

### Return after the missing dawn period

`calculateDiyanetReturnTrial` takes the same input as the week trial, with a later target such as 2027-07-22 for the Klyuchi example above. Use a northern 2027 location below 60° where civil and solar dates agree. The observation week must finish before the final missing dawn. The target must be after the modelled dawn returns. Higher latitudes have separate midsummer limits. The function rejects them.

The trial carries the last estimated morning and evening clocks forward independently. For a changed event it finds the first rounded solar clock at least 20 minutes beyond the adjusted anchor in the direction of autumn. Intervening days follow a linear 20-minute transition in UTC. The solar clock takes over on the crossing date. If the week gives no adjustment the default schedule is retained. The trial does not change local time zones or feed an archive offset into the prayer engine.

In the first-week comparison, 179 eligible sites provided 28,947 dates after the missing period. Fajr moved from 27,050 to 27,378 and Isha from 27,148 to 27,431 within one minute. No earlier exact or one-, two- or three-minute matches were lost. The four overlapping replays test different starting weeks in one year. They do not establish another year's transition or an official rule.

## Separating local time from a timetable estimate

Across the other 21 methods we looked for at least three differences within three minutes of the same nonzero multiple of 15 minutes on the same day. None of the 9,899 eligible location-days met this condition. A further 28 Tunisian records contained fewer than three readings. We made no conversions in these samples. This screen can flag a date for review. It cannot establish the legal time zone or the publisher’s intent.

`estimateDiyanetPrintedOffset` takes latitude, longitude, countryCode, timezone and seven consecutive 2027 observations with date, sunrise, dhuhr and maghrib in local HH:mm. The result is printed minus calculated minutes, or null. Each event must have the same median, 2–5 minutes in magnitude. All 21 differences must lie within one minute of that median. Never use this as a UTC offset.

Only Hargeisa (−4 minutes) and Pingxiang (+2) passed on January 1–7 among 750 sites. On January 8–December 31, 4,296 of 4,296 readings at these two sites agreed within one minute after the trial adjustment. PyEphem reused these shifts. Its Hargeisa sunset median was −5 minutes, so it would not independently select the same shift. These retrospective results do not change the default score or establish either city's timetable coordinates. [Hargeisa gazetteer](https://geographic.org/geographic_names/name.php?c=somalia&fid=5774&uni=-4566761) and [Mapcarta](https://mapcarta.com/Hargeisa) support the catalog longitude. The longitude inferred from the schedule near 113.38° E lies west of [Pingxiang’s published boundary](https://www.weather.com.cn/cityintro/101240901.shtml) at 113°35′ E. See also the [Mihrab comparison](https://github.com/MihrabHQ/mihrab-methods/blob/main/docs/diyanet.md).

### Amman and Zarqa in February 2026

The [ministry calendar](https://www.awqaf.gov.jo/ebv4.0/root_storage/ar/eb_list_page/%D8%A7%D9%84%D8%AA%D9%82%D9%88%D9%8A%D9%85_2026_%D9%83%D8%A7%D9%85%D9%84_-%D9%85%D8%B6%D8%BA%D9%88%D8%B7.pdf#page=37) adds 26 dates to the 70 above. The two overlapping dates, February 8 and 10, agree in all six fields. With no change to the trial, the city calculation and the two-point trial give the following counts within one minute.

| Model on 96 dates | Fajr | Sunrise | Dhuhr | Asr | Maghrib | Isha |
|---|---:|---:|---:|---:|---:|---:|
| Amman city | 95 | 0 | 95 | 96 | 39 | 96 |
| Two points | 95 | 96 | 95 | 96 | 89 | 96 |

No previous exact or ±1/2/3 match was lost in this sample. A fixed −2° solar centre altitude at Marka gave 51 exact sunrises against 76 with the existing trial. Both matched all 96 to one minute. Agreement alone cannot identify the rule. On February 17, 20, 21, 24 and 26–28 the indexed Maghrib precedes the PyEphem sunset at Sweileh (solar centre −50′, level horizon) by four minutes and the trial by ten. We retained each discrepancy. We did not confirm the original scan.

The [aviation table](https://carc.gov.jo/sites/default/files/inline-files/GEN_2.7_Sunrise-Sunset_Tables.pdf) describes local time, yet none of its 92 Marka sunrise entries agree within three minutes when interpreted as local wall time. A UTC interpretation gives 91 of 92 within three minutes against the trial for the same month and day in each of 2006 and 2025–27. May 17 remains outside. We use this as a check on clock interpretation only.

### Spring forecast

The optional `onset: "independent"` applies only when the paired rule below is inactive. Require both horizon clocks within a minute for the last two dates. Each twilight needs consistent clock and duration differences of 2–10 minutes in the same direction on both dates. Use its most recent clock difference and reject conflicting signals. The 2027 replay of all phases gained 64 additional Fajr matches and 18 additional Isha matches at ±1 minute across the world. The method was selected on that sample. This does not independently establish a religious rule.

`calculateDiyanetSpringTrial` accepts the same fields as the seven-day trial. Supply the seven dates immediately before the target in chronological order, at one point and on the correct local clock. For example, for May 30 in Klyuchi use May 23–29. The trial is limited to 2027, north of the equator and below 60° N, with matching civil and solar dates. The allowed window starts 60 days before the first missing model dawn and ends on the seventh day of the gap. A gap must last at least eight days.

For each twilight, take the median signed difference in interval length and the median corresponding clock difference. Use the smaller magnitude when the signs agree. Morning and evening intervals must both lengthen or both shorten by 2–10 minutes. Otherwise retain the default. Unlike the summer estimate, this one-day forecast uses no night-length scaling. A changed Fajr also moves Imsak. Sunrise, Dhuhr, Asr and Maghrib are unchanged.

We compared all 273,587 observed days at 750 sites using the same reviewed reference clocks. The spring trial gained 346 Fajr and 347 Isha matches within one minute. After the first week of missing dawn, we used that week for summer and autumn. Together the trials gained 1,194 Fajr and 1,141 Isha matches, losing no previous exact or ±1/2/3 minute hits. Asia reached 88,282 Fajr and 88,352 Isha matches out of 89,060 days. The default counts were 87,859 and 87,942. Africa remains below 99%. All dates without sufficient earlier observations keep the default.

These are retrospective estimates using local observations from the development year. The [JPL](https://ssd.jpl.nasa.gov/planets/eph_export.html) and [PyEphem](https://rhodesmill.org/pyephem/) boundary study shows a rising −18° crossing still existed on 288 of the 355 changed spring days. The calendar estimate cannot establish the astronomical crossing or the authority’s exact rule.

### Kingston forecasts from earlier dates

The [Kingston centre](https://kingstonmuslims.ca/prayer-timings/) specifies ISNA 15°. The [March 2025 calendar](https://kingstonmuslims.ca/wp-content/uploads/2025/01/ISK-Prayer-Timings-March-2025.pdf) is the only sheet with a miss beyond one minute in this retrospective forecast. The yearly results cover 973 distinct mornings from 32 available months, including the 749 dates scored previously. We used no printed time from the forecast date to select its solar date.

At ±1 minute, the default matched 761 mornings and the forecast matched 972. The forecast was two minutes early on 9 March 2025. All 973 were already within three minutes by default. Limiting the forecast to 60 seconds from the calculated morning crossing reduced its one-minute matches to 898. The unbounded reflection with only the default-relative limits moved 14 previously exact times in Kingston and eight of 31 in [London, Ontario](https://islamiccentre.ca/prayer-times/). Ocean County omits sunrise, so it cannot supply both predictors. The comparison tests a calendar hypothesis and leaves the prayer method unchanged.

### Altai, Mongolia (AP9XQ)

The 2026 airfield supplement specifies UTC+7 while IANA places the city at UTC+8. The airport solar check matched 1,428 of 1,460 UTC observations exactly and all within one minute. It cannot establish the civil clock. For 15, 22 and 29 December 2026 the passenger schedules agreed with the Ulaanbaatar-time winter schedule at Altai (15:10 arrival and 15:55 departure). At Khovd the passenger schedules showed 09:00 and 09:40 against 10:00 and 10:40. Passenger schedules rotate. January 2027 remains unconfirmed.

[ZMAT §3.2](https://ais.mn/files/aip/eAIP/2025-11-13/html/eSUP/ZM-eSUP-25-02-en-MN.html) · [IANA](https://data.iana.org/time-zones/tzdb/asia) · [ATFM](https://atfm.ncac.mn/wp-content/uploads/2026/12/2026-2027-W-%D3%A9%D3%A9%D1%80%D1%87%D0%BB%D3%A9%D0%BB%D1%82_5-%D0%BE%D1%80%D0%BE%D0%BD-%D0%BD%D1%83%D1%82%D0%B0%D0%B3.pdf#page=1) · [OM41](https://flyteam.jp/en/airline_route/ubn_lti/flight_schedule) · [OM42](https://flyteam.jp/en/airline_route/lti_ubn/flight_schedule) · [OM31](https://flyteam.jp/en/airline_route/ubn_hvd/flight_schedule) · [OM32](https://flyteam.jp/en/airline_route/hvd_ubn/flight_schedule)

Interpreting the Diyanet timetable for Altai as UTC+7 brings all 2,190 events within one minute in 2027. This sensitivity check leaves the reviewed score, calculated UTC instants and catalog unchanged.

### Austin print comparison for 2025

`estimateAustinPrintedFajr({date: "2025-09-02"})` returns the ordinary ISNA morning, the estimated printed minute and the delay in minutes. This retrospective estimate uses 30.1678° N, 97.8225° W, America/Chicago. The [February](https://austinmosque.org/wp-content/uploads/2025/01/Feb-2025.pdf), [April](https://austinmosque.org/wp-content/uploads/2025/01/Apr-2025.pdf), [June](https://austinmosque.org/wp-content/uploads/2025/01/Jun-2025.pdf), [September](https://austinmosque.org/wp-content/uploads/2025/01/Sep-2025.pdf) and [November](https://austinmosque.org/wp-content/uploads/2025/01/Nov-2025.pdf) ICGA sheets print these coordinates and the ISNA angles.

Reflect the evening 15° crossing about solar noon and round to the nearest minute. Keep the ordinary Fajr unless the reflected minute is later. Limit the result to the last whole minute at most 55 seconds after the morning crossing. We selected this rule using the same sample. The publisher has not confirmed it. The estimate does not change prayer times.

In the five months, 20 dawns moved one minute later. Exact matches rose from 65 to 82 and one-minute matches from 145 to 148. All previously exact matches remained exact. The largest distance from the independent 15° centre crossing was 53.16 seconds or less with DE421 and 53.06 seconds or less with PyEphem. The other seven sheets omit the point. Assuming it gives 213 of 217 dawns within one minute, up from 205. Keep those dates separate.
