# Timetable validation · 2014–27

## Malaysia

### Federal schedules in 2014–17

Federal Territories Mufti calendars for Kuala Lumpur and Putrajaya · [2014](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/Waktu_Solat_KL_2014.pdf) · [2015](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/Waktu_Solat_WP_KLP_2015.pdf) · [2016](https://www.muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/Scan-Jadual-Waktu-Solat-2016.pdf) · [2017](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/Takwim_Solat_KLP_2017.pdf)

The opt-in WLY01 replay uses the 20° Subuh crossing at Gedangsa in 2014–15 and includes Keramat Wangsa in 2016–18. The 2015 sunrise series suggested the single point. We then tested that choice against 2014. The two-point rule from 2018 was tested against 2016–17. Both point choices are reconstructions. The [federal explanation](https://www.muftiwp.gov.my/en/artikel/al-kafi-li-al-fatawi/4271-al-kafi-1638-pasca-perubahan-waktu-subuh-adakah-waktu-syuruk-dan-imsak-berubah) distinguishes Subuh, the fasting reminder and sunrise. It does not certify these historical settings.

| Year | Days | Fajr | Sunrise | Dhuhr | Asr | Maghrib | Isha |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2014 | 365 | 365 | 365 | 365 | 365 | 365 | 365 |
| 2015 | 365 | 365 | 363 | 365 | 365 | 364 | 365 |
| 2016 | 366 | 366 | 366 | 366 | 366 | 366 | 366 |
| 2017 | 365 | 365 | 365 | 365 | 365 | 365 | 365 |

Counts use ±1 minute. The source is extracted PDF text. The 2015 sunrise entries on 11 and 13 October and the Maghrib entry on 21 December are an hour earlier than both the library and PyEphem. All three remain misses. Their cause is unconfirmed. On 27 November 2014 the reminder and Subuh are nine minutes apart. We always compare Subuh directly. The reminder contributes no separate observation. PyEphem 4.2.1 checked all six columns. Skyfield with DE421 checked dawn separately. Neither check supplies a second timetable.

Rebuild the [comparison](https://docs.azanair.com/research?lang=en#federalEarlyStudy) using the private transcriptions with `python3 research/federal-early.py /path/to/de421.bsp` followed by `node research/federal-early.mjs` after compiling the library.

### Malaysia in 2018

The historical option uses 20° dawn throughout 2018. WLY01 uses Gedangsa and Keramat Wangsa. SGR01 retains its southern point. The annual comparison covers 365 days per zone and six events per day against [e-Solat](https://www.e-solat.gov.my/). Each event matches within one minute on all days. The two alternatives lose 12 and 18 readings respectively. The reference selection is retrospective and does not establish government software settings. Only Kuala Lumpur (`5U7J7`) is available through the catalog trial in 2018. SGR01 still lacks a complete 2017 control.

The [Labuan federal calendar, p. 9](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/Labuan/JADUAL-WAKTU-SOLAT-LBN-2018.pdf#page=9) repeats Isha in the Maghrib column on all 31 August dates. The literal comparison retains all 365 days. It scores 334/365 per event from Fajr through Maghrib and 365/365 for Isha within one minute. Moving six entries right by one column explains the August rows. We give that hypothesis no credit. For the other 334 days, the WLY02 two-point estimate at 20° and an independent PyEphem calculation both match all six events within one minute. Use the historical zone or the unchanged Labuan catalog entry for those dates. Both reject August 2018.

### Malaysia in 2019

Use the original Kuala Lumpur (`5U7J7`) or Labuan (`SLKGC`) catalog record, or select a historical zone. The 2019 trial uses 20° for Fajr before each local transition and 18° from the date shown. [Selangor’s Mufti Department, p. 9](https://www.muftiselangor.gov.my/wp-content/uploads/2024/01/Edisi-12-c.pdf#page=9) and the [MAIS annual report, p. 125](https://mais.gov.my/wp-content/uploads/2021/02/LAPORAN-TAHUNAN-MAIS-2019.pdf#page=125) distinguish approval on 28 November from implementation on 29 November. The [Selangor committee decision](https://www.muftiselangor.gov.my/2023/10/27/pandangan-hukum-syarak-penilaian-semula-nilai-altitud-matahari-di-bawah-ufuk-bagi-penentuan-awal-waktu-solat-subuh-di-negeri-selangor/) dated 3 December explains the change in angle.

The [Universiti Sains Malaysia iSolat notices](https://ppkt.eng.usm.my/iSolat/makluman_terkini/index.html) confirm 29 November for Selangor and report a federal calendar update on 2 December. The [Federal Territories Mufti’s press archive](https://www.muftiwp.gov.my/ms/arkib/akhbar) lists a 29 November report announcing an eight-minute delay from the following day in Kuala Lumpur, Putrajaya and Labuan. The [contemporary account published by YADIM](https://www.yadim.com.my/v2/masuk-waktu-subuh-di-kl-labuan-dan-putrajaya-lewat-8-minit-bermula-esok/) covers all three. The 30 November cutoff for WLY01 and WLY02 agrees with the archived [JAKIM e-Solat](https://www.e-solat.gov.my/) times and a [contemporary report](https://www.1media.my/2019/11/subuh-di-wilayah-persekutuan-turut.html). We have not located the original federal order.

| Zone and first local day at 18° | Fajr | Sunrise | Dhuhr | Asr | Maghrib | Isha |
|---|---:|---:|---:|---:|---:|---:|
| SGR01 · 29 November | 364 | 365 | 365 | 365 | 365 | 365 |
| WLY01 · 30 November | 365 | 365 | 365 | 365 | 365 | 365 |
| WLY02 · 30 November | 365 | 364 | 365 | 365 | 364 | 365 |

Each cell counts days within one minute out of 365. On 28 November in SGR01, the calculation still uses 20° and gives 05:43. The archive lists 05:51. The comparison retains this eight-minute difference. The WLY01 comparison is retrospective because the same archive informed its cutoff. We applied the same cutoff to Labuan before inspecting its archive. SGR01 requires explicit zone selection and remains unavailable for 2022.

For Labuan, 2,188 of 2,190 estimates were within a minute. Sunrise on 6 January was 06:29 versus 06:57 in the archive, 28 minutes earlier. Maghrib on 27 June was 18:36 versus 16:36, two hours later. The [January federal table](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/Labuan/JADUAL-WAKTU-SOLAT-LBN-2019.pdf#page=2) agrees with the calculated sunrise. The [June table](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/Labuan/JADUAL-WAKTU-SOLAT-LBN-2019.pdf#page=7) also lists the earlier Maghrib. Both discrepancies remain in the e-Solat totals. At the two [JUPEM reference points](https://www.jupem.gov.my/storage/upload/pdf/alamanak2025.pdf#page=183), independent JPL DE421 and PyEphem calculations reproduced both differences and matched all 365 Fajr times within one minute.

### Kuala Lumpur and Labuan from 2020

The optional `calculateJakimCatalogTrial({date: "2020-02-29", location})` accepts the original Kuala Lumpur (5U7J7, WLY01) and Labuan (SLKGC, WLY02) records for 2020–24. The two federal records also cover 2025–26. For 2027 use the dedicated area trial.

Ten federal calendars cover 21,924 events. The city point matched 18,142 within one minute and the zone calculation matched 21,923. All 3,781 gains are in Kuala Lumpur. Of the previously exact results, 823 moved one minute. Both models miss the same [Labuan Asr on 28 December 2020](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/Labuan/Jadual-Waktu-Solat-LBN-2020.pdf#page=13). The printed minute is one hour later than both local calculations and PyEphem. All other events that day use the usual local time, so we kept the discrepancy.

### Kota Bharu from 2022 and Klang from 2023

The optional catalog route also accepts Kota Bharu (PLL9H, KTN01) in 2022–24 and Klang (D2ZTF, SGR03) in 2023–24. The [Kelantan zone list](https://www.kelantanlibrary.gov.my/v4/images/download/aktiviti/20240311/imsakiyah.pdf#page=1) places Kota Bharu in zone 1. We compared [e-Solat](https://www.e-solat.gov.my/) against the catalog point and the zone. For Klang we used the Selangor Mufti’s [2023](https://www.muftiselangor.gov.my/wp-content/uploads/2023/10/jadual_solat_zon3_tahun2023_v2.pdf) and [2024](https://www.muftiselangor.gov.my/wp-content/uploads/2023/11/WAKTU-SOLAT-NEGERI-SELANGOR-2024-1445-1446-ZON-3.pdf) calendars.

| City and years | Point within one minute | Zone within one minute | Previously exact shifted by one minute |
|---|---:|---:|---:|
| Kota Bharu 2022–24 | 4,431 / 6,576 | 6,570 / 6,576 | 1 |
| Klang 2023–24 | 4,178 / 4,386 | 4,386 / 4,386 | 73 |

The five comparisons retain all previous one-minute matches. All six remaining exceptions occur in 2022 in KTN01. Four are twelve hours apart. On 10 August and 18 September the published Fajr equals the imsak reminder. The worst individual result is Fajr in 2022 at 362/365. These are the same dates as in the zone studies. Do not count them twice.

### Catalog trial for 2025

Call `calculateJakimCatalogTrial({date: "2025-03-15", location})` with the full reviewed record. This opt-in route supports the same 31 records in 2025 and 2026. Other coordinates continue to use ordinary point calculations unless an explicit zone is requested. Use KDH02 for Sungai Petani and KDH05 for Kulim. Select SGR01 explicitly with `calculateJakimHistoricalZone` because no reviewed catalog entry maps to that zone.

In the original 2025 comparison the 29 sites share 24 schedules. Sungai Petani and Kulim are reported separately below. Within one minute, the point calculations matched 46,083 of 63,510 readings and the zone estimates matched 63,507. No previous one-minute agreement was lost. Of the previously exact clocks, 888 moved one minute. Counts by location repeat the same zone calendars. In Kuala Lumpur, WLY01 matched all 2,190 times within a minute, gaining 735 over the point calculation.

| 2025 event | Point within one minute | Zone within one minute | Observations |
|---|---:|---:|---:|
| Fajr | 7,616 | 10,584 | 10,585 |
| Sunrise | 7,961 | 10,584 | 10,585 |
| Dhuhr | 7,596 | 10,585 | 10,585 |
| Asr | 7,867 | 10,584 | 10,585 |
| Maghrib | 7,689 | 10,585 | 10,585 |
| Isha | 7,354 | 10,585 | 10,585 |

The [JAKIM](https://www.e-solat.gov.my/) export for Perlis lists Fajr after sunrise at 18:23 on 1 March. We retained the discrepancy. Sunrise on 21 March is three minutes late with the zone, versus two with the city point. Klang Asr on 16 September is two minutes early with either calculation. The [federal WLY01](https://www.muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/JADUAL-WAKTU-SOLAT-WPKLPTJ-2025.pdf), [Selangor SGR01](https://www.muftiselangor.gov.my/wp-content/uploads/2024/11/zon1-tahun2025.pdf) and [SGR03](https://www.muftiselangor.gov.my/wp-content/uploads/2024/11/zon3-tahun2025.pdf) PDFs each match all 2,190 of their corresponding e-Solat entries. These copies add no new observations.

### Catalog trial for 2026

Pass a complete catalog record to `calculateJakimCatalogTrial({date: "2026-03-15", location})`. The return value contains `zone` and `events`. For example Kuala Lumpur (5U7J7) uses WLY01. Klang uses SGR03. For SGR01 use the explicit zone API. GPS alone cannot identify the reviewed records. The library stores no published daily times.

The [JUPEM almanac, section 9](https://www.jupem.gov.my/storage/upload/almanak/almanak2025-1732247258.pdf#page=174) provides reference points for 29 test zones. We matched 31 catalog locations using [district boundaries](https://github.com/atifmustaffa/malaysia-geojson/blob/master/malaysia.district.min.geojson) and the [JAKIM zone selector](https://www.e-solat.gov.my/). We used KTN02 for Jeli following the selector and row number despite a repeated heading on p. 188. On p. 176 a repeated KDH05 point leaves the extrema unchanged. The additional historical codes for 2026 are JHR03, JHR04, KDH01, NGS03, PHG02, PRK02, PRK05, PRK06, SBH01, SBH04, SWK02, SWK04, SWK06.

For WLY01 and SGR01, using only the two yearbook points misses 11 dawns and two afternoons per zone by more than a minute. We retained the Tanjung Rhu proxy described below. For SGR02 and SGR03 we kept the previously tested points. On 12–14 September the SGR03 state table has Asr one minute later than e-Solat. Our calculation agrees with e-Solat on all three.

Across all 29 distinct annual calendars, 57,035 of 63,510 clocks match exactly and 63,459 are within a minute. All 27 original trial zones pass each event on all 365 days (54,200 exact out of 59,130). For the 29 supported locations, 17,451 more clocks meet tolerance and none leave it, although 1,028 previously exact clocks move one minute. Counts by location repeat shared calendars. The twelve-zone comparison below overlaps this study.

In the original daily comparison KDH02 and KDH05 are controls with 22 and 29 misses respectively. In the [KDH01](https://mufti.kedah.gov.my/wp-content/uploads/2024/03/KDH-01-WAKTU-SOLAT.pdf), [KDH02](https://mufti.kedah.gov.my/wp-content/uploads/2024/03/KDH-02-WAKTU-SOLAT.pdf) and [KDH05](https://mufti.kedah.gov.my/wp-content/uploads/2024/03/KDH-05.pdf) state calendars for 2024 and the 2026 e-Solat data, each printed difference relative to KDH01 remains fixed within a Hijri month. Using the first available date per month to set those differences and applying them to calculated KDH01 clocks gives 8,460 of 8,460 within a minute on the remaining dates. This needs calendar observations every month and is excluded from independent scores.

### Sungai Petani catalog comparison

Select `calculateJakimCatalogTrial({date: "2025-03-15", location})` with the original 5AHSG record. [Sungai Petani](https://pbt.kedah.gov.my/index.php/latar-belakang-mpsp/) falls within Kuala Muda. The [2023 JAKIM map of zones](https://www.islam.gov.my/images/pengumuman/2023/imsak_berbuka_2023/13_JADUAL_IMSAKIAH_-_KEDAH-_1444H_2023M.pdf#page=2), [2024 state calendar](https://mufti.kedah.gov.my/wp-content/uploads/2024/03/KDH-02-WAKTU-SOLAT.pdf#page=1), [2025 JUPEM almanac](https://www.jupem.gov.my/storage/upload/pdf/alamanak2025.pdf#page=176) and [2026 JAKIM calendar](https://www.islam.gov.my/images/ramadhan%20ALFALAH/Jadual%20Imsak%202026M/14.%20KEDAH.pdf#page=2) place Kuala Muda in zone 2. The Ramadan publications establish membership only. We used the annual KDH02 sources below for the scores.

| Year | City within one minute | Zone within one minute | Gains | Losses |
|---|---:|---:|---:|---:|
| 2023 | 1,841 | 2,190 | 349 | 0 |
| 2024 | 1,884 | 2,196 | 312 | 0 |
| 2025 | 1,793 | 2,187 | 396 | 2 |
| 2026 | 1,862 | 2,190 | 328 | 0 |

All 830 previously exact matches that moved stayed within one minute. On 30 November and 5 December 2025, Isha was one minute late at the city and two minutes late in the zone. On 27 August both were two minutes early. JPL DE421 reproduced the three zone discrepancies at the eight reference points. The zone option preserves the historical zone results and leaves the default point calculation untouched. For 2027 the area API still rejects this record.

### Kulim catalog comparison

Use the original `365FH` record with `calculateJakimCatalogTrial` or call `calculateJakimHistoricalZone({zone: "KDH05", date: "2026-03-19"})`. The [Kedah state calendar](https://mufti.kedah.gov.my/wp-content/uploads/2024/03/KDH-05.pdf) covers Kulim and Bandar Baharu. The [2025 JUPEM map and table, pp. 175–176](https://www.jupem.gov.my/storage/upload/pdf/alamanak2025.pdf#page=175) show seven distinct points. Point 27 appears twice with identical coordinates. The [2023 almanac, p. 175](https://www.jupem.gov.my/storage/upload/almanak/alamanak2023-1732247110.pdf#page=175) gives a single Bandar Baharu longitude ten arcseconds east of point 26. Substituting it did not improve one-minute agreement in 2023–26.

KDH05 applies the [monthly rule](#kedah-monthly-asr) to its own points. Asr stays at the daily zone time when the monthly difference is within one second of a half-minute boundary. For Fajr, keep the later of the daily zone time and the monthly estimate relative to KDH01. The reminder remains ten minutes before Fajr. These are experimental estimates. The state has not confirmed this adjustment rule.

| Year | City within one minute | Zone within one minute | Gains | Losses |
|---|---:|---:|---:|---:|
| 2023 | 1,865 | 2,184 | 319 | 0 |
| 2024 | 1,838 | 2,196 | 358 | 0 |
| 2025 | 1,903 | 2,187 | 284 | 0 |
| 2026 | 1,923 | 2,184 | 261 | 0 |

Across the four years, 365 exact city matches moved by one minute. Of the 8,766 zone estimates, 8,751 agreed within a minute. The annual comparison (`site/calendar/review/kulim.json` in the source tree) lists the 15 exceptions. Sunrise was two minutes late three times, Maghrib two minutes early three times and Isha two minutes early nine times. These observations overlap the original zone comparisons.

The option rejects other years. In 2021 and 2022 the trial missed 27 and 28 Fajr times respectively by more than a minute. In 2027 it missed 30 Asr, 14 Maghrib and 14 Isha times. Relative to the city calculation, it lost 25, 26 and 10 previous one-minute matches in those three years.

### Kedah monthly Asr

Use `calculateJakimHistoricalZone({zone: "KDH02", date: "2024-02-29"})` for 2023–26. [Kedah’s timetable](https://mufti.kedah.gov.my/wp-content/uploads/2024/03/KDH-02-WAKTU-SOLAT.pdf) identifies Kuala Muda, Yan and Pendang. This opt-in estimate does not change location selection. The monthly comparison is separate from the original point and zone studies.

For each day in the part of a Malaysian Hijri month falling within the selected Gregorian year, compute standard Asr at each [JUPEM point](https://www.jupem.gov.my/storage/upload/almanak/almanak2025-1732247258.pdf#page=176). Subtract the latest KDH01 crossing from the latest KDH02 crossing, retaining seconds. Round the largest signed difference in this period to the nearest minute. Add that adjustment to the requested day’s calculated KDH01 Asr. The result is marked estimated. Other events retain the daily KDH02 calculation. The month boundaries come from the calendars. No printed prayer time enters this rule.

| Year | Daily Asr within one minute | Monthly Asr within one minute | Exact matches moved one minute |
|---|---:|---:|---:|
| 2023 | 343/365 | 365/365 | 39 |
| 2024 | 321/366 | 366/366 | 3 |
| 2025 | 347/365 | 365/365 | 5 |
| 2026 | 343/365 | 365/365 | 3 |

We retrieved the 2023 [e-Solat](https://www.e-solat.gov.my/) calendar after freezing the alternatives. We gained 107 Asr matches without losing any previous one-minute agreement. The same monthly rule with PyEphem also matched all 1,461 afternoons within a minute and missed 20 in 2027. Across the six events 8,763 of 8,766 were within a minute. Isha was two minutes early on 27 August 2025 and two minutes late on 30 November and 5 December. The lowest annual event rate was 362/365. In 2027 the monthly Asr estimate loses 37 previous matches and gains 29. The option rejects that year.

### Historical coverage

`calculateJakimHistoricalZone({zone: "WLY01", date: "2026-01-01"})` returns the usual event object. Specify WLY01 (Kuala Lumpur and Putrajaya) for 2014–26, WLY02 (Labuan) for 2018–26 except August 2018, KTN01–02 (Kelantan) for 2018–26 (except 1–23 April 2020 in KTN02), or KDH02, KDH05 and SGR01–03 for 2023–26 plus SGR01 for 2018–21. SGR01 excludes 2022. The other twenty supported codes also cover 2025–26. For 2025 and 2026 the catalog trial also accepts the 31 reviewed locations. In 2027 use the explicit `calculateJakim2027Trial` with a [reviewed 2027 code or a Selangor district](#selangor-and-federal-areas-in-2027).

The [Federal Territories Mufti’s Bayan al-Falak 8](https://www.muftiwp.gov.my/en/artikel/bayan-al-falak/5360-bayan-al-falak-siri-ke-8-isu-isu-falak-syarie-di-malaysia) describes 17° for Kelantan Isha. Its historical Fajr description differs from the later schedules. At both Kelantan points, 18° Fajr and 17° Isha put 21,900 of 21,912 event times within one minute of JAKIM in 2022–26. Each year and event passed 99% in each zone. Twelve discrepancies remain in 2022. The historical API uses 19° Fajr and 17° Isha for 2018–19. At both stations all 8,760 event times were within one minute, including 1,460 Fajr times that would have missed three minutes at 18°. The reminder stays ten minutes before Fajr even though four 2018 e-Solat rows show nine minutes. The historical API excludes 1–23 April 2020 in KTN02. In 2021 the two zone calendars had 22 clocks out of order and one Fajr identical to the fasting reminder. We kept these in the score. KTN01 sunrise (361/365) and KTN02 noon (360/365) fell below 99% at three minutes. The station estimates agree with an independent DE421 calculation within one minute for all 4,380 times. All six events were within one minute on 709 supported zone-days in 2020. Against the full year, following the announced transition would put 345 of 366 KTN02 dawns within three minutes. In 2020 the [state mufti announced](https://www.malaysiakini.com/news/521867) a change in Fajr from 19° to 18° on 24 April. The KTN02 archive switches pattern 23 days earlier. The explicit zone choice does not change ordinary coordinate calculations.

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

With `model: "calibrated-sunrise"`, the 15 reviewed locations use the eastern horizon inferred from 1–7 October 2026. From 8 October 2026 through 9 January 2027 the trial keeps the elevation result when it falls within 60 seconds of the unrounded estimate. This option changes sunrise only. Of 1,410 sunrises, 938 were within one minute using elevation and 1,410 with the guard. No absolute error increased against elevation. January includes only nine days. The training week is excluded.

With `model: "elevation-sunrise"`, the same 15 points from 1 October 2026 through 9 January 2027 use [SRTM30m terrain elevations](https://www.opentopodata.org/datasets/srtm/). No calendar observations are required. The dip is arccos(R / (R + h)) for elevation h in metres and R = 6,371,000 m. Add it to the 50′ sunrise depression, apply the horizon model’s one-minute advance and retain the earlier of that result and standard Morocco sunrise. All other events keep their standard values. Terrain height cannot establish an unobstructed eastern horizon.

This choice matched 927/1,380 within one minute and 1,380/1,380 within three minutes against the [ministry timetable](https://www.habous.gov.ma/). It retained all 26 exact standard matches. We evaluated the choice on the same autumn sample that suggested it. In the [first nine days of January 2027](https://www.habous.gov.ma/data/horaires-2027-01.js), a separate comparison against the GMT export increased sunrise matches from 103 to 135 of 135 at three minutes and from 30 to 85 at one minute. No existing matches were lost. This limited check leaves spring and summer unconfirmed. The local events still use Africa/Casablanca.

The catalog calculator uses this elevation rule only for the [15 exact IDs](catalog.md#local-rules-by-id) and these 101 days. Against all four GMT exports, the absolute sunrise difference decreased on 872 city-days and stayed unchanged on 643. A separate check on 25 other towns for the first nine January days improved three-minute agreement from 136 to 225 of 225. Those towns have no new catalog rule. The input remains a terrain estimate. An explicit `moroccoHorizon` takes precedence.

With the original `model: "calendar"` (default), the first date uses the unmodified calculation. On 2–7 October the model uses effective east and west angles fitted only on 1 October. From 8 October it uses angles fitted on 1–7 October. The same 60-second guard as the observation-based trial applies. No daily printed times are embedded. For new dates or locations use the ordinary method or supply your own checked observations to the separate weekly trial.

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

The combined ministry review covers 274 sunrises and 254 complete days. The trial matches 267 sunrises and 244 Maghrib times within three minutes. The ten disputed evenings and two Asr differences remain in the score. The [12 January 2025 newspaper](https://legacy.alghad.com/static/newspaper/2025/2025-01/2025-01-12.pdf#page=1) agrees with the trial on all six clocks. Its strip does not identify a city. Version 0.7.0 accepts `madhab: "hanafi"` for Sweileh Asr only. All timetable scores use standard Asr.

Use the local trial for recent comparisons only. The [1982 ministry calendar](https://astronomycenter.net/pdf/jordan.pdf#page=52) gives one reference point at 32° N, 36° E. On the first and fifteenth of each month, the trial missed all 24 sunrises and all 24 sunsets at ±3 minutes. At the printed point, sunset without the current five-minute margin agreed on 24 of 24 dates. The exact date when the rule changed is unknown.

The local trial agreed within one minute with all 180 times on [Husna Radio in March 2025](https://husna.fm/محلي/إمساكية-رمضان-2025-الأردن). On March 3, the radio gives 06:55 for sunrise and the ministry index gives 06:05. We retained the discrepancy because the printed ministry page was unavailable.

The [calendar committee](https://awqaf.gov.jo/EBV4.0/Root_Storage/AR/EB_Calendar/%D8%AA%D9%82%D9%88%D9%8A%D9%85_2025_%D8%A7%D9%84%D9%86%D8%B3%D8%AE%D8%A9_%D8%A7%D9%84%D8%A7%D8%AE%D9%8A%D8%B1%D8%A9.pdf#page=3) describes using [Marka](https://mapcarta.com/12842026) for Fajr and sunrise and [Sweileh](https://mapcarta.com/38918612) for the later prayers. These are locality proxies. The smallest integer changes placing the first three dates within one minute were −6 for sunrise and +1 for Maghrib relative to the two-point result. The library marks these two adjusted events estimated. The other clocks use the respective point's Jordan profile. The profile does not select this trial automatically. Of 39 additional dates, all but one dawn matched. [17 April](https://www.awqaf.gov.jo/ebv4.0/root_storage/ar/eb_list_page/%D8%A7%D9%84%D8%AA%D9%82%D9%88%D9%8A%D9%85_2026_%D9%83%D8%A7%D9%85%D9%84_-%D9%85%D8%B6%D8%BA%D9%88%D8%B7.pdf#page=112) reads 04:29 in indexed text, while both calculations give 04:40. The scan could not be visually verified. The discrepancy stays in the denominator.

Expanding the sample to 70 dates including calibration, [Marka](https://mapcarta.com/12842026) alone gave zero sunrise matches within three minutes. Adding [geometric dip](https://aty.sdsu.edu/explain/atmos_refr/dip.html) at 752 m gave 70, but only 11 within one minute. The [airport chart](https://carc.gov.jo/sites/default/files/inline-files/aerodrome-chart-icao111.pdf) provides an alternative point at 779 m with 20 within one minute. These assume a clear horizon and do not establish the committee’s procedure. The local trial gave 70 within one minute. The expanded sample also contains an unresolved noon discrepancy on 2 April 2026.

For Amman only, `calculateAmmanTimetableTrial({date: "2027-01-01", mode: "sunrise-only"})` supports 2025–27. It applies the inferred six-minute margin at Marka and preserves the other city times, including the selected Asr rule. The [Mawaqeetna timetable](https://mawaqeetna.com/assets/pdf/mawaqeet-alsalah-amman.pdf) matches this sunrise within a minute on 426 dates from November 2026 through December 2027. This secondary comparison does not resolve the seven discrepancies in the ministry index. The default Jordan calculation still returns astronomical sunrise.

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

Use `calculateJakim2027CatalogTrial({date: "2027-03-15", location})` with a complete catalog record to obtain `{area, events}`. The 29 reviewed entries are listed below. The 2025–26 entry point rejects 2027 dates. Do not map all SGR03 records to Klang.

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

With the same vertices, PyEphem agreed with the trial within one minute for all 3,285 dawns, including 3,202 exact minutes. With fractional seconds retained, PyEphem reproduces all five library misses and adds 20 others. Dropping fractional seconds first leaves five misses but moves one in Klang from November 18 to January 7. The independent computation verifies the crossing at the chosen points. It does not identify the authority’s points.

### Whole seconds and fractional seconds in Selangor

We solved the unrefracted −18° crossing at each of the two district points and retained the later instant. Rounding up directly gives 3,265/3,285 within one minute for DE421 and 3,260/3,285 for PyEphem. Dropping fractional seconds before rounding up gives both 3,280/3,285. The library has the same total. In Klang on 7 January the independent crossings are 61.020 and 61.161 seconds after print. On 18 November the gaps are 60.770 and 60.917 seconds. The subsecond differences explain the change of date at the rounding boundary. They do not measure observational precision.

In Hulu Selangor (SGR01), keeping fractions gives 361 and 360 matches respectively. Four dates exceed a minute in both engines. On 28 March they straddle the threshold by fractions of a second. If a whole-minute estimate must never precede either computed crossing at these points, at most 360 days could match, short of the required 362. The point selection is experimental. This conditional limit does not identify the official calculation. No settings changed.

After extracting the nine calendars with `research/selangor-pdf.py`, run `python3 research/selangor-minute.py EXTRACTS DE421_PATH` and `node research/selangor-minute.mjs EXTRACTS`. The two independent calculations use the same source calendars and do not increase the sample.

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

This separate comparison accepts dates in 2025 and 2026. Version 0.7.0 extends Gafsa through 2027. At the institute point all 192 events across 32 dates in 2025–27 match within a minute, including 16 dates in 2027. The catalog point is about 515 m away. Pass `madhab: "hanafi"` to change only Asr. The published comparisons use standard Asr. A valid date does not imply the institute supplied a reference for that day. Coordinates are the institute’s decimal degrees. Elevations come from the [SAT yearbook, PDF page 154](https://www.sat.tn/wp-content/uploads/2014/12/ezzij-Tn-2016.pdf#page=154).

| Site | Latitude | Longitude | Height | Events using the dip |
|---|---:|---:|---:|---|
| gafsa | 34.421 | 8.787 | 314 m | Fajr, sunrise, Maghrib, Isha |
| bizerte | 37.276 | 9.873 | 3 m | Fajr, sunrise, Maghrib, Isha |
| kairouan | 35.677 | 10.097 | 68 m | 2025 both twilight events, sunrise and Maghrib. 2026 Maghrib only |

Add acos(6,371,000 / (6,371,000 + height in metres)) to the relevant depression, 18° for twilight or 50 arcminutes for horizon events. Keep the two-minute Maghrib margin, the existing noon and the selected Asr. The adjusted clocks carry the estimate flag. The [SAT approximation on PDF page 37](https://www.sat.tn/wp-content/uploads/2014/12/ezzij-Tn-2016.pdf#page=37) lists elevation corrections for sunrise and sunset without a separate elevation term for twilight. Our choice of events is empirical. The institute has not confirmed this formula and a station height cannot establish a visible skyline.

For 2025–26 version 0.7.0 adjusts Maghrib alone at the exact catalog records for Kairouan (6B3BY) and Bizerte (JL2RS). It uses a horizon dip for 68 m and 3 m respectively. INM has not confirmed this formula. After removing shared calendar dates, the Kairouan sample improves from 52/70 to 70/70 within one minute. Bizerte remains at 66/66 within one minute and improves from 11 to 43 exact matches. See the [INM comparison](https://docs.azanair.com/research?lang=en#inm89).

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

The calculation gained 6,847 matches and kept all existing within-minute matches. Of the prior exact matches, 1,404 moved one minute. PyEphem 4.2.1 agreed within a minute on all 43,830 comparisons at the same candidate points. This validates the solar calculation under the chosen conventions. It cannot certify the authority’s coordinates.

### Munich MWL trial

Version 0.7.0 exposes `calculateMunichTimetableTrial({date:"2028-06-21", madhab:"hanafi"})` for 1 December 2026 through 31 December 2028. The [Al-Ummah mosque](https://moschee-al-ummah.de/gebetszeiten) identifies MWL at 18° and 17° and distinguishes calculated starts from congregation times. The comparison uses the Munich catalog point 3MXLP (48.152126° N, 11.544467° E), Europe/Berlin, a one-seventh night limit, three minutes added to Dhuhr and two to Maghrib. These limits and margins are inferred. The printed Asr agrees with Hanafi. The caller must pass either `"hanafi"` or `"standard"`. The latter keeps one-shadow Asr.

Across 762 dates the Hanafi trial matched all six events within one minute. We checked the site's 2028 projection after fixing the settings. It matched 1,895 of 2,196 times exactly. One previously exact Isha on 17 September 2028 moved one minute early. These results describe one publisher. They do not validate the settings in other cities or replace the Southall comparison.

### Moscow calendar trial

The [February 2023](https://t.me/DUM_RF/943), [March 2023](https://t.me/DUM_RF/1036), [February 2024](https://t.me/DUM_RF/2407) and [March 2024](https://t.me/DUM_RF/2508) posters add 89 days after deduplication. The existing spring model with `retain-close` matched all 89 Fajr times within one minute. Across the six events 505 of 534 were within one minute and all within two. The [2023 regional timetable](https://www.dummo.ru/files/praytime2023.pdf#page=5) supplied the remaining nine April days. With the same settings 53 of 54 times matched within one minute and all within three.

Version 0.7.0 adds [January 2023](https://t.me/DUM_RF/880), [December 2023](https://t.me/DUM_RF/2161) and [December 2024](https://t.me/DUM_RF/3458). The January trial keeps point Isha. December continues the November rule. Of 558 standard Asr schedule entries, 546 match within one minute and all within two. All 12 larger differences are at Dhuhr. Adding one minute would disturb 75 exact Dhuhr matches across the four December calendars from 2023 to 2026.

Version 0.7.0 extends the September rule to [October 2023](https://t.me/DUM_RF/1849), [November 2023](https://t.me/DUM_RF/2018), [October 2024](https://t.me/DUM_RF/3278) and [November 2024](https://t.me/DUM_RF/3356). Each event matches 122/122 dates within one minute at Moscow 629V5. Both modes preserve all point matches. The posters were scored with standard Asr.

`calculateMoscowTimetableTrial({date})` is a retrospective reconstruction at 55.741469° N, 37.615561° E in Europe/Moscow. Only 1 January 2020–31 January 2027 are accepted. It preserves Russia Asr and a ten-minute reminder before Fajr. Version 0.7.0 accepts `madhab: "hanafi"` as well as the standard Asr used in the comparisons.

We froze the August predictions for September before comparing the [2023](https://t.me/DUM_RF/1684) and [2024](https://t.me/DUM_RF/3205) DUM RF posters. Two independent transcriptions agree on all 360 events. The point method met ±3 minutes on 120 events. Both Moscow modes met ±1 minute on all 360 without increasing any absolute error. This validates only these two Moscow months. The audit records source and prediction hashes in the research archive.

The default mode is `"reconstruction"`. In version 0.7.0, `calculateMoscowTimetableTrial({date:"2021-05-01", mode:"retain-close"})` keeps each Russia point event when the two predictions differ by one minute or less. This comparison never reads a published time at runtime. Over the same 790 dates it preserved 129 exact matches displaced by the reconstruction. It reduced absolute errors on 3,186 events and increased none. Within one minute, 4,717 of 4,740 matched compared with 4,740 for the reconstruction. All six events remained within three minutes on every date. These are retrospective numbers. In a separate [2022 spring check](https://t.me/DUM_RF/128) only the two twilight rules were tested, with 32 Fajr and 26 Isha matches within one minute across 32 dates. The newer six-event replay of these same dates is described below. June through December are also covered in 2022–24. The August–December 2022 check ([August](https://t.me/DUM_RF/424), [September](https://t.me/DUM_RF/479), [October](https://t.me/DUM_RF/583), [November](https://t.me/DUM_RF/627), [December](https://t.me/DUM_RF/759)) uses a 16° dawn after the July transition, with no change to 2023–24 or automatic selection. Switching back to a general calculation at a date boundary can move dawn by 15 minutes. No automatic date switch is made.

The 2020 and 2021 Ramadan samples use the following spring rule. From 24 April move the anchor Fajr one minute earlier per day, keeping at least two hours before sunrise. From 26 April use that day's half-night Isha plus one minute and add a minute per day, keeping at least two hours after Maghrib. Before that transition Isha gains one minute. Add one minute to noon.

The [2022 spring poster](https://t.me/DUM_RF/128) combines the earlier twilight pattern with the later sunrise, noon and sunset margins in our reconstruction. For [spring 2023](https://www.mihrab.ru/images/news/Ramadan_2023.jpeg), [March 2024](https://t.me/DUM_RF/2535) and [April 2024](https://t.me/DUM_RF/2625), use the 18° dawn capped at 30% of the night before day 107 and 15° Isha before day 118. From each anchor use the corresponding May rule below. Ten overlapping days were counted once. The retained point rule gave 633 of 678 within one minute and all within two. These dates informed the model. For spring 2022 the two-hour limits use the original point sunrise and sunset. The [2022 annual calendar](https://www.dummo.ru/files/praytime2022.pdf) confirms 16° Fajr and 15° Isha outside 27 April–17 August. Extending the same trial through January–March and 3–31 May added 119 days. All 714 added clocks matched within two minutes with retain-close. The [2020 annual table](https://www.dummo.ru/files/praytime2020.pdf) describes two-hour summer intervals. The [2021 table](https://www.dummo.ru/files/praytime2021.pdf) also specifies 16° and 15° outside summer. In the 2020–21 trial the spring slopes stop on 21 June. Fajr follows sunrise minus two hours until 26 July, then advances one minute later per day until the later point Fajr takes over. Isha follows sunset plus two hours through 31 July, then uses point Isha. These transition dates are inferred.

For [May 2023](https://t.me/DUM_RF/1304) and [May 2024](https://t.me/DUM_RF/2800), the Moscow trial takes the earlier of the day 107 dawn moved one minute earlier per day and 115 minutes before the trial sunrise. For Isha it takes the later of the day 118 evening at 15° moved one minute later per day and 115 minutes after the trial Maghrib. Count 1 January as day 1. The initial day 116 estimate missed 20 evenings by more than three minutes. Day 118 was fitted after observing both months. With `retain-close`, 345 of 372 times fell within one minute and all within two. These are retrospective results, without confirmation of the formula by DUM RF.

For [June](https://t.me/DUM_RF/1401) and [July 2023](https://t.me/DUM_RF/1514) and [June](https://t.me/DUM_RF/2918) and [July 2024](https://t.me/DUM_RF/3030), version 0.7.0 uses the 2025 solar geometry below. Fajr precedes the calculated sunrise by 115 minutes through 27 July. Then take the later of the 18° dawn and the calculated 27 July Fajr advanced one minute later per day. Isha follows the calculated Maghrib by 115 minutes. Apply the optional one-minute rule to each completed estimate separately. With `retain-close`, 700 of 732 times were within one minute and all within two. No absolute error increased against the Russia point calculation. July 2023 provided the new full-month check. Parts of the other three months informed the model. The same twilight rules fail in July 2025 and 2026. This is a local reconstruction, and DUM RF has not confirmed the algorithm. Within one minute, the 122 dates gave 119 matches for Fajr, 121 for sunrise, 117 for Dhuhr, 122 for Asr, 111 for Maghrib and 110 for Isha.

For [August 2023](https://t.me/DUM_RF/1624) and [August 2024](https://t.me/DUM_RF/3130), continue the July dawn transition and retain the original Russia Isha. Extending the 115-minute evening interval would match only 24 of 62 dates within three minutes. The point Isha matches all 62 within one minute. With `retain-close` the six events match within one minute 371 times out of 372. Asr on 31 August 2023 differs by two minutes. The unguarded reconstruction moves one previously exact Fajr in 2024.

[January 2024](https://t.me/DUM_RF/2324) and [January 2027](https://t.me/DUM_RF/6066) use the 2026 winter geometry. Both modes match all 372 events within one minute. On 1 January 2027 the DUM RF poster and the [regional homepage](https://www.dummo.ru/) differ by up to two minutes. We use the poster for all 31 dates, keeping the regional reading as a separate check. This comparison provides no evidence for the 2027 summer rule.

The [2025 regional calendar](https://www.dummo.ru/files/praytime2025.pdf) adds 120 previously unseen days. All six events stayed within one minute throughout January–April without refitting. The two annual tables repeat the first five events on every date.

For 2025–26 take solar transit T and the hour angle H in minutes at −50′. Use separate morning and evening declinations. In 2025 sample the first UTC midnight and the mean of both bounding midnights. In 2026 use the mean and the second midnight. Sunrise is T − H − 5, noon T + 5 and Maghrib T + H + 5. For each side let N = 1440 − 2H. Limit the 18° morning arc to H + 0.30N and the 15° evening arc to H + fN. Round after subtracting or adding the limited arc to T.

For 2025 let p be the smaller of days since 2 May and days until 30 July divided by 30. For 2026 take the smaller of days since 26 April and days until 5 August, count whole three-day steps and divide by 12. Clamp p to [0,1] and use f = 0.25 + 0.05p. These are fitted limits. Applying the latter model to May–August 2025 misses 36 of 123 Isha times. The independent ephemeris tests the geometry conditional on these choices. Neither the Russian authority's algorithm nor future dates can be inferred from this fit. See the calendar audit in the source repository under `research/calendar-audit.md`.

### Kingston printed minutes

For a separate calendar comparison, keep the later of the bounded trial and the nearest-minute reflection capped at two minutes after default Fajr. Matches within one minute rise from 174 to 184 of 184 in 2024, stay at 304 of 304 in 2025 and rise from 301 to 362 of 365 in 2026. All previous exact matches survive. Of the 853 observations, 114 now exceed 60 seconds after the morning crossing. The largest delay over all 1,096 dates is 103.849 seconds. The February and May 2022 controls already agree without extra delay. This retrospective test cannot justify changing the ISNA calculation.

### Singapore calendar trial

`calculateSingaporeTimetableTrial({date})` uses the 1.28967° N, 103.85007° E comparison point in Asia/Singapore. The [MUIS calendar](https://www.muis.gov.sg/resources/islamic-calendar/) supplies prayer timetables and local fasting boundaries. Use upward rounding with a one-minute noon margin. Add a minute to Maghrib from the first fasting day through the day before Syawal. These are 23 March–21 April 2023, 12 March–9 April 2024, 2–30 March 2025, 19 February–20 March 2026 and 8 February–9 March 2027, inclusive. No other years are accepted.

Only in 2025, compare today's upward-rounded Asr to the previous day's solar one-shadow time rounded to the nearest minute, both as minutes of day. If the latter is later, delay today's Asr by one minute. The January–February comparison using upward rounding on both dates gives 55 exact matches for the preceding day and 38 for the current day. In 2024, 2026 and 2027 the current day matches more often.

This retrospective estimate changed 24 Asr times in 2025. Twenty became exact and four moved within a minute. It kept the fasting-date trial's previous exact matches. Over the four initial calendars (2024–27), 8,766 of 8,766 times were within one minute and 6,338 exact. Against the ordinary point calculation 463 exact readings moved by a minute. Applying the same Asr delay in the other years would lose 22 matches. The largest delay against a separate topocentric solar solution is 90.971 seconds. MUIS has not confirmed this formula. Use the published timetable to verify local times.

The [archived MUIS 2023 calendar](https://web.archive.org/web/20230811111847id_/https://www.muis.gov.sg/-/media/Files/Corporate-Site/Prayer-Timetable-2023.ashx) provided a separate year with no further tuning. The [Ramadan](https://www.muis.gov.sg/resources/media-releases/22-mar-23-ramadan-announcement_eng/) and [Syawal](https://www.muis.gov.sg/resources/media-releases/20-apr-23-syawal-announcement_eng/) announcements set the fasting interval. Per event, 365/365 matched within one minute. Of the 2,190 readings, 1,576 matched exactly. The point calculation had 1,906 within one minute and 646 exact. The trial lost 108 exact matches while keeping all of them within one minute. Applying the 2025 Asr delay to 2023 would lose 12 one-minute matches.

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

The explicit preview below still adds three minutes. The [ID-based calculation](catalog.md#local-rules-by-id) uses a separate rounding rule after three winter dates missed by two minutes with the fixed delay.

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

We replayed 13,149 days in Punta Arenas, Ushuaia and Río Gallegos from 2025 through 2036. The trial preserved 10,631 complete schedules and supplied 2,518 missing ones. Both PyEphem and [JPL DE421](https://ssd.jpl.nasa.gov/planets/eph_export.html) through [Skyfield](https://rhodesmill.org/skyfield/positions.html) agreed within one printed minute on all eight dawn and 317 night crossings in the missing schedules. The six recovered crossings moved by 34–41 minutes from the previous estimates. Another 52 estimates changed. The maximum daily Isha jump rose from 22 to 26 minutes and the shortest Isha-to-dawn interval fell from 59 to 58 minutes. No corresponding official timetables were available.

When the original solver is uncertain, the diagnostic and southern trial can use a six-day grid of apparent solar declinations with six-point interpolation. The grid comes from DE421, so agreement with that ephemeris alone cannot validate it independently. Of 9,600 synthetic PyEphem controls, the solver withheld all 2,400 cases half an arcsecond from tangency. At 1.5, 5 and 35 arcseconds it correctly distinguished 3,600 absent events from 3,600 crossings. Every returned minute fell within 60 seconds of the unrounded reference. These tests cover a sample of lower culminations and do not validate a religious convention for nights without a crossing.

### Minneapolis adhan and the ISNA calculation

[Dar Omar Al-Farooq](https://daromaralfarooq.org/prayer-times/) distinguishes its adhan schedule from the fallback calculation used when no schedule is available. The [site settings](https://daromaralfarooq.org/assets/site.js?v=my6bipqe) specify 44.9873° N, 93.22888° W, America/Chicago, standard Asr and 15° at both ends of the day. On all 62 dates in December 2026 and January 2027 the centre's own [15° calculator](https://daromaralfarooq.org/assets/prayer-times.js?v=my6bipqe) and AzanAir both gave Fajr exactly three minutes before the published adhan. The comparison excludes iqamah.

[Masjidal supports offsets](https://help.masjidal.com/knowledge-base/salah/). The available evidence does not establish how the centre configured its schedule. A three-minute delay would move all 62 Fajr times more than a minute away from the rising −15° crossing. It would also lose 56 previously matching mornings in Kingston in 2026 and 111 in Ocean County in 2025–27 at a three-minute tolerance. The ISNA default is unchanged. Check the centre's current timetable for local adhan and congregation times.

## London inside the M25

Use `calculateLondonTimetableTrial({date: "2027-01-01", madhab: "standard"})` only for the London area inside the M25. The optional Asr selector also accepts `hanafi`. The output is a local estimate for 2023–32. It uses Europe/London and the same ten-minute imsak reminder as the other trials. Check the [published local calendar](https://londonsalahtimes.com/downloads/) for actual observance.

The [London Unified Prayer Timetable](https://londonsalahtimes.com/technical/) places the reference at Charing Cross (51.5073° N, 0.12755° W). From 2027 the trial uses the published solar equations with declination and equation of time at noon UTC. The allowances are −3 minutes at sunrise, +5 at Dhuhr, +2 at either Asr and +3 at sunset. For the earlier [East London Mosque timetable](https://www.eastlondonmosque.org.uk/prayer-times-and-calendar-explained) we model moving solar events and omit the extra Asr allowance. Both publishers attribute dawn and nightfall to UK observations. We approximate these intervals with 21 points fitted to 2026. February 29 uses the midpoint of the adjacent dates.

The [2023 calendar mirror](https://oin.storage.googleapis.com/upload/www.orphansinneed.org.uk/other/elm_prayer_timetable_2023.pdf) covers both Asr choices. All 2,555 entries matched within two minutes. Seven Fajr and seven Isha estimates were two minutes early. The [mosque’s own page](https://www.eastlondonmosque.org.uk/news/ramadan-timetable-2023) independently confirms 64 overlapping entries from 21 March through 21 April, including the clock change.

The 2024 leap-year replay applies the same rules without refitting. All seven columns including both Asr choices agreed within two minutes across 366 dates in an [archived copy of the East London Mosque calendar](https://storage.googleapis.com/wp-static/wp-orphansinneed/2024/09/cc89bb3e-elmprayertimetable2024.pdf). The [mosque’s own Ramadan page](https://www.eastlondonmosque.org.uk/News/ramadan-timetable-2024) confirms 32 pairs of fasting boundaries including adjacent dates. These are overlapping checks. The local timetable is separate from the generic MWL score.

The 2025 extension uses the 2026 rules without refitting. All 365 dates in the [Somers Town Mosque timetable](https://www.somerstownmosque.com/wp-content/uploads/2025/01/Somers-Town-Mosque-2025.pdf) agreed within two minutes for both Asr choices. Four dawns and five night prayers differed by two minutes. The [MWL London office](https://www.mwllo.org.uk/wp-content/uploads/Ramadan-2025-Updated-1.pdf) confirmed the same two-minute bound for its 31 overlapping dates and one Asr column. The two calendars share dates and may share sources.

The 2026 sample is calibration data. The 2027–30 projections were reviewed during development. The 2031–32 workbooks were checked after selecting the model. Every event including both Asr options agreed within one minute over the 2,557 days in 2026–32. Annual projections share a publisher and twilight patterns. The agreement does not establish a general 18°/17° rule or approval by the Muslim World League. The default MWL policy and all catalog coordinates remain unchanged.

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

### Austin print comparison for 2024 and 2025

The 2024 test repeats the 2025 rule with no changes to the ISNA profile. We used the [ICGA media directory](https://austinmosque.org/wp-json/wp/v2/media?search=Monthly%20prayer%20times&per_page=30&_fields=source_url) and chose the files with a -1 suffix for January through July. The [February](https://austinmosque.org/wp-content/uploads/2024/01/Monthly-prayer-times-Feb-24-1.pdf), [April](https://austinmosque.org/wp-content/uploads/2024/01/Monthly-prayer-times-Apr-24-1.pdf), [June](https://austinmosque.org/wp-content/uploads/2024/01/Monthly-prayer-times-Jun-24-1.pdf), [September](https://austinmosque.org/wp-content/uploads/2024/01/Monthly-prayer-times-Sep-24.pdf) and [November](https://austinmosque.org/wp-content/uploads/2024/01/Monthly-prayer-times-Nov-24.pdf) sheets show the coordinates. The estimate brought all 149 dawns within one minute, up from 143. Exact matches increased from 64 to 83 with no losses. The largest difference from the independent 15° crossing was below 54.43 seconds in both DE421 and PyEphem. Assuming the same point for the seven remaining sheets gave 217 of 217 within one minute, up from 206. These conditional results are counted separately.

`estimateAustinPrintedFajr({date: "2025-09-02"})` returns the ordinary ISNA morning, the estimated printed minute and the delay in minutes. This retrospective estimate uses 30.1678° N, 97.8225° W, America/Chicago. The [February](https://austinmosque.org/wp-content/uploads/2025/01/Feb-2025.pdf), [April](https://austinmosque.org/wp-content/uploads/2025/01/Apr-2025.pdf), [June](https://austinmosque.org/wp-content/uploads/2025/01/Jun-2025.pdf), [September](https://austinmosque.org/wp-content/uploads/2025/01/Sep-2025.pdf) and [November](https://austinmosque.org/wp-content/uploads/2025/01/Nov-2025.pdf) ICGA sheets print these coordinates and the ISNA angles.

Reflect the evening 15° crossing about solar noon and round to the nearest minute. Keep the ordinary Fajr unless the reflected minute is later. Limit the result to the last whole minute at most 55 seconds after the morning crossing. We selected this rule using the same sample. The publisher has not confirmed it. The estimate does not change prayer times.

In the five months, 20 dawns moved one minute later. Exact matches rose from 65 to 82 and one-minute matches from 145 to 148. All previously exact matches remained exact. The largest distance from the independent 15° centre crossing was 53.16 seconds or less with DE421 and 53.06 seconds or less with PyEphem. The other seven sheets omit the point. Assuming it gives 213 of 217 dawns within one minute, up from 205. Keep those dates separate.

### Moving Sun reference night

Use `diyanetDawnTransition: "moving-sun"` only with the experimental world profile and seasonal estimates. This option is separate from the pre-midnight trial. It does not require earlier timetable entries, a catalog ID or a published distance. It preserves the model’s missing-date boundaries and the four daytime events. It may change the dawn and night transition windows as well as the missing period.

At 48° ≤ latitude < 60° N, let F be the last model dawn, M the corresponding lower solar transit, and P a resolved moving solar crossing at −18°. When P − F exceeds F − M by more than one minute, use the preceding night for the ratio. A separate branch handles the first missing dawn within 8.8 arcseconds times cos(18°) of tangency. When that morning has a resolved crossing, weight its lower transit by one third and the crossing by two thirds for the ratio. Both choices are empirical. The underlying [last-dawn principle](https://camiahaber.com/2022/12/08/igmg-din-istisare-kurulundan-ortak-takvim-aciklamasi/) does not specify these equations.

The 2027 comparison changed 465 dawns and 435 night times at four of 750 sites. Within one minute, 461 more dawns and 427 more night times matched without losing any earlier matches. We developed the trial using the same year. Other years have astronomical and ordering checks only. Check the local authority before using the estimate.

### Moving Sun first

Use `diyanetDawnTransition: "moving-sun-first"` with `diyanetProfile: "world"` and `polar: "seasonal"`. This optional offline estimate selects a single rule for each solar year. If the moving Sun changes the reference ratio, keep that year's moving-Sun schedule. Otherwise test for a return before local midnight. Keep the date offset. Aihui on 14 July 2027 illustrates the distinction. The estimate shifts 133 minutes earlier from 01:56 to 23:43 on the preceding evening and the physical crossing is absent. The 15 July estimate falls at 23:58 on 14 July, three minutes after the crossing. These are the only two date offsets that changed in the archive. We compare printed clock readings and check chronology separately. Neither the order of the rules nor their numerical thresholds is an official prescription.

| 2027 sample | Days | Fajr ±1 | Sunrise ±1 | Dhuhr ±1 | Asr ±1 | Maghrib ±1 | Isha ±1 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Asia | 89,060 | 88,369 | 88,391 | 88,368 | 88,364 | 88,368 | 88,369 |
| Oceania | 10,220 | 10,220 | 10,220 | 10,220 | 10,220 | 10,220 | 10,220 |
| World including both | 273,587 | 271,226 | 272,448 | 272,490 | 272,442 | 272,411 | 271,545 |

The [reviewed annual results](https://docs.azanair.com/calendar/review/district-coverage.json) use
Əsgəran at the same catalog point.
The original archive used Xankəndi.
The two workbooks differ on 843 readings. Keeping the same calculation and coordinates,
exact agreement for Əsgəran rises from 1,299 to 2,119 and all 2,190 readings are within one minute.
Both profiles gain eleven dawn matches. No additional site or calendar day enters the denominator.

Compared with the default, 499 more dawns and 427 more night times matched within one minute at five sites. No earlier exact or ±1, ±2 or ±3 matches were lost. The same 2027 calendars informed development. The simulation from 2025 through 2036 covered 3,060 locations at 48°–67° N. At the eight site-years triggering both rules we have no calendar validation. This is why the trial remains opt-in.

### ISNA across six North American centres

[First Cleveland Masjid](https://firstclevelandmasjid.org/prayer-times) publishes 15° for each twilight, standard Asr and a calculation point at 41.4676° N, 81.5876° W. We checked the annual sequence, including both clock changes. The [monthly sources and totals](https://docs.azanair.com/calendar/review/isna-limits.json) count adhan, excluding congregation times. The source is calculated and may share software with our implementation.

| 2026 point | Fajr | Sunrise | Dhuhr | Asr | Maghrib | Isha |
|---|---:|---:|---:|---:|---:|---:|
| Centre, exact | 360 | 365 | 0 | 128 | 365 | 357 |
| Centre, within one minute | 365 | 365 | 365 | 365 | 365 | 365 |
| MLNE6, within one minute | 365 | 365 | 365 | 354 | 365 | 365 |

The same timetable is used twice. Five one-minute dawn differences occurred on 7 March, 8 May, 20 and 29 July and 27 November. All five PyEphem crossings lay within 1.01 seconds of the half-minute threshold. The one-minute Dhuhr difference throughout the year agrees with [Adhan's North America adjustment](https://github.com/AzanAir/prayer-times/blob/main/src/vendor/adhan/CalculationMethod.ts). Applying this increment to Ocean County instead would break 226 of 1,095 previously matching noons.

For each of 2,673 observed mornings we independently computed the centre crossing without refraction using [JPL DE421](https://ssd.jpl.nasa.gov/planets/eph_export.html) and [PyEphem](https://rhodesmill.org/pyephem/rise-set.html). The maximum difference was 0.167 seconds. The 60-second physical limit is a study assumption. Given unrounded UTC minutes J and P and the published minute T, the feasible integer range runs from ceil(max(J−1,P−1,T−1)) through floor(min(J+1,P+1,T+1)). An empty range rules out that combination of assumptions at that point. It says nothing about which coordinates the publisher used.

The upper bound is 2,601 mornings. All 72 incompatible mornings are in Kingston, ten in 2024 and 62 in 2026. Comparing only the six participating centres does not establish a continent-wide rate. An evening reflection constrained by both solar calculations gained 128 matches and lost 65. Requiring all seven preceding calendar dates to have the same UTC offset as today, a one-minute match for every bounded reflection and at least one default miss gave 38 gains without losing exact or within-minute matches. All gains came from Kingston. This retrospective rule requires previous printed dawns. No generic ISNA change follows.

### Selangor sunrise sensitivity

The [Selangor FAQ](https://www.muftiselangor.gov.my/soalan-lazim/) and [Jurnal Falak, pp. 77–79](https://www.islam.gov.my/images/ePenerbitan/jurnal_falak_bil1_2015.pdf#page=90) motivate a western-point comparison. Neither establishes the actual 2022 procedure. Subtracting two minutes from the western sunrise fixed all 106 misses in the [2022 sample](https://www.masjidsaidinaali.com.my/TakwimZon12022.pdf) but lost 261 in the other years. Of 762 candidates, 20 matched every 2022 sunrise within a minute and lost 172–482 elsewhere. Testing pairs and taking the earlier sunrise, 4,598 pairs had at most three misses in each year. Even the least disruptive pair lost 816 exact matches. Of those, 3,256 pairs had zero one-minute misses across all seven years. The [search results](https://docs.azanair.com/calendar/review/selangor-sensitivity.json) cannot establish a geographic correction. The historical API still excludes SGR01 in 2022.

### Three previous noons

In [the 2027 replay](https://docs.azanair.com/calendar/review/three-noons.json), subtract the moving-Sun estimate from the reviewed local clock. For the first three observed noons, keep a median of magnitude 2–5 minutes only when each difference is within one minute of it. Apply the median to subsequent predictions. The initial observations stay in the totals with unmodified times. The two sites selected were already known from earlier work. With yearly calibration, Pingxiang and Hargeisa gained 4,087 matches in total without a one-minute loss. Resetting at each month reduced this to 3,714. Using the three previous consecutive dates instead also selected Abuja, losing one Maghrib and one Isha there. These retrospective forecasts need clock data and do not resolve the Altay time zone.

### ISNA dawn forecasts from previous calendars

[Kingston](https://kingstonmuslims.ca/prayer-timings/) specifies 15° for Fajr and Isha. [FCNA](https://fiqhcouncil.org/the-suggested-calculation-method-for-fajr-and-isha/) recommends 15° in the US and 13° in Canada. We used Kingston's stated angle and kept the ISNA profile unchanged. Neither source prescribes this forecast.

For each of the five preceding dates, subtract the default Fajr minute from the local published minute. If every difference has the same nonzero sign, none exceeds three minutes in magnitude and at least one exceeds one minute, apply their median to today's default, limited to two minutes either way. Gaps reset the history. Keep differences across daylight saving changes because each pair uses its own date's offset. Resetting at offset changes gave 2,644 matches instead of 2,650. No current-day published time or previous prediction enters the five differences.

| Six centres, 2,673 mornings | Exact | Within one minute | Over 60 s from either solar reference |
|---|---:|---:|---:|
| Default | 1,597 | 2,458 | 0 |
| Five prior dates | 1,818 | 2,650 | 247 |
| Five dates, within 55 s of the library crossing | 1,622 | 2,559 | 0 |
| Five dates, within 60 s of both independent crossings | 1,633 | 2,578 | 0 |

All three trials preserved previous exact and one-minute matches in this sample. The 55-second limit leaves five seconds for differences between solar models. Its maximum observed error against DE421 and PyEphem was 54.735 seconds. The final row uses those external calculations directly and is a diagnostic only.

We selected five days after exploring nine history lengths on this sample. When we selected the length without the centre being tested, the total fell to 2,640. Selecting it only on earlier calendar years yielded 2,613. For Kingston 2026 the respective figures were 363, 360 and 363 out of 365. The 55-second limit gave 285. In the 2024 and 2025 Kingston samples the unrestricted five-day forecast matched 174/184 and 296/304. The pooled figure does not establish 99% in each place and year.

Separately, 217 Austin mornings in 2025 and 34 in 2026 lack confirmation of the calculation point or angles. At the assumed 2025 point, both the five-day forecast and its 55-second variant matched 241/251, up from 239. These checks are excluded from the six-centre results. Neither forecast supplies a prayer time in the library.

### Canadian Ramadan calendars

During polar day, the explicit General (general-standard, method-0) and white (white-standard, method-1) profiles use the local one- or two-shadow Asr when it falls between Dhuhr and Maghrib and differs from the nearest-latitude estimate by more than one minute. Smaller differences retain the estimate and its flag. The default profile is unchanged. Six option 0 calendars gave 1,911/2,191 standard and 1,904/2,191 Hanafi matches within three minutes, including 164 printed readings at or before Dhuhr across both columns.

In version 0.7.0, 25 exact catalog IDs use the committee’s five-minute Dhuhr and three-minute Maghrib margins in 2026–30. They keep General twilight and the selected Asr. Point calculations and explicit profiles are unchanged. `catalogProfile: "standard"` · [Research](https://docs.azanair.com/research?lang=en#moon88)

The explicit `general-standard` option keeps General twilight and standard Asr and adds five minutes to Dhuhr and three to Maghrib. The [Adhan method](https://github.com/batoulapps/adhan-js/blob/42f9e64c00b32866485fad369bb74edf4e03674b/src/CalculationMethod.ts) and its [parameter defaults](https://github.com/batoulapps/adhan-js/blob/42f9e64c00b32866485fad369bb74edf4e03674b/src/CalculationParameters.ts) document this combination. The [committee FAQ](https://www.moonsighting.com/faq_pt.html) describes both margins. This option has no provider number. No country or mosque selects it automatically.

Counts within one minute at the mosque points use the starts in the linked Ramadan timetables. Iqama is excluded.

| Calendar | Days | Fajr | Sunrise | Dhuhr | Asr | Maghrib | Isha |
|---|---:|---:|---:|---:|---:|---:|---:|
| [Mississauga 2024](https://www.isnacanada.com/wp-content/uploads/2024/03/ICCPrayer-Calendar-WEB.pdf) | 30 | 30 | 30 | 30 | 0 | 30 | 30 |
| [Mississauga 2025](https://www.isnacanada.com/wp-content/uploads/2025/02/ICCPrayer-Calendar_WEB.pdf) | 29 | 29 | 29 | 29 | 29 | 29 | 29 |
| [Mississauga 2026](https://www.isnacanada.com/wp-content/uploads/2026/01/Ramadan-Calendar-2026-1.pdf) | 30 | 30 | 30 | 30 | 30 | 30 | 30 |
| [Toronto Jami 2024](https://www.isnacanada.com/wp-content/uploads/2024/03/JAMIPrayer-Calendar-WEB.pdf) | 30 | 0 | 24 | 0 | 30 | 0 | 4 |
| [Toronto Jami 2025](https://www.isnacanada.com/wp-content/uploads/2025/02/JamiPrayer-Calendar_WEB.pdf) | 29 | 29 | 1 | 29 | 29 | 29 | 29 |

In Mississauga the existing `method-0` option with Hanafi Asr matches all 30 afternoons in 2024 and none in the next two samples. This is a retrospective comparison. It cannot establish intent or validate other dates. Keep these records separate from the 15° ISNA benchmark.

### Canada · independent high-latitude control

The [2024](https://www.isnacanada.com/wp-content/uploads/2024/03/ICYKRamadan-Calendar-WEB.pdf) and [2025](https://www.isnacanada.com/wp-content/uploads/2025/02/ICYKPrayer-Calendar_WEB.pdf) ICYK Ramadan calendars list prayer starts and separate iqama columns. At the [Canadian city point](https://geonames.nrcan.gc.ca/search-place-names/unique?id=LBAMG) for Yellowknife, the General profile with standard Asr is 23–64 minutes late for all 59 dawns. ISNA 15° matches 8 of 59 dawns within one minute. The calendars do not specify the computational inputs. All six events stay in a separate control. No regional default changes.

### Date-line check

[Samoa](https://mcil.gov.ws/wp-content/uploads/2023/10/International-Date-Line-Act-2011.pdf#page=2) and [Tonga](https://ago.gov.to/cms/images/LEGISLATION/PRINCIPAL/1903/1903-0006/InterpretationAct_3.pdf#page=14) use civil dates east of their longitude-based UTC day. In 2027 we retain the preceding UTC midnight as the origin of the minute count. We evaluate declination and the equation of time at the following midnight. These are separate choices. The sunset and night events previously used solar parameters sampled roughly one day before transit.

Across 28 Oceanian calendars, after the separate reference clock review, exact agreement reaches 57,695 of 61,320 events, up from 56,229. The correction gained 1,519 exact readings and lost 53. All remain within one minute. Raw civil clock differences stay visible in the original comparison. The only changed catalog entries are 3FG7R and 7VBM8.

The [PyEphem](https://rhodesmill.org/pyephem/) check uses a pressure-free solar centre at −18°, −50′ and −17°, a meridian transit and a one-shadow afternoon event, with the same clock margins as the model. In 2010–12, 2020, 2024, 2026–28 and 2030, there are 6,577 valid local days for the two cities combined. Samoa skipped 30 December 2011. Exact matches rise from 25,692 to 34,973 with 1,701 exact losses. All 39,462 comparisons are within one minute, gaining 38 sunsets and 86 night prayers in Tonga. These are astronomical controls. Only 2027 is compared with Diyanet here.

### Selangor sunrise in isolation

The [2022 JUPEM almanac, pp. 172–173](https://www.jupem.gov.my/storage/upload/almanak/almanak2022-1732505769.pdf#page=178) identifies Gedangsa and Broga. Applying the western two-minute deduction only to sunrise retains the other five clocks. All six events then meet ±1 minute in 2022. Three exact sunrises are lost. The same choice loses 345 matches across the other eight years of 2018–26. No document found confirms this implementation.

We also tested a constraint that the printed estimate must be no later than the earliest modeled sunrise at the three study points. On 46 dates the printed time minus one minute is later than that crossing in both DE421 and PyEphem. Even a perfect selection under this constraint can match at most 319 of 365 days. The result assumes a flat horizon at −50′. It cannot determine the effects of terrain or prove that the publisher made an error.

## Moonsighting across the date line

[Four annual comparisons](https://docs.azanair.com/research?lang=en#moonDateStudy) use method 2 at the same point as the provider. The [aggregates](https://docs.azanair.com/calendar/review/moonsighting-date-line.json) retain exact and cumulative ±1, ±2 and ±3 counts in prayer order. Each denominator is 365. The local comparison adjusts only the printed New Zealand clocks on 4 April (+60) and 26 September (−60) under the [2026 rules](https://www.govt.nz/browse/recreation-and-the-environment/daylight-saving/governing-legislation/). The next-day diagnostic compares against unadjusted print and is excluded from scoring.

Using [Waitangi’s published point](https://static.charts.linz.govt.nz/tide-tables/maj-ports/pdf/Waitangi%20-%20Chatham%20Island%202026.pdf#page=3), seasonal limits indexed by local day improve ±1 from 1,788 to 1,805 with 50 gains and 33 losses. Exact matches fall from 690 to 687. The two 2027 island calendars retain all 4,380 one-minute matches. Wellington retains 2,190 after clock review.

The independent DE421 solar roots use −50′ for the horizon, −18° for twilight, a one-shadow Asr and the same [seasonal model](https://github.com/batoulapps/adhan-js/blob/42f9e64c00b32866485fad369bb74edf4e03674b/src/Astronomical.ts), Ahmer limit and +5/+3 noon and sunset margins. Exact agreement rises from 8,449 to 8,624 of 8,760. This tests implementation, not the publisher’s intent.

### Selangor 2022 and single-digit transcription

We changed one digit of one [2022 almanac](https://www.jupem.gov.my/storage/upload/almanak/almanak2022-1732505769.pdf#page=179) point at a time. We kept the printed field widths, northern and eastern hemispheres and the southern proxy. Of 164 valid substitutions, only changing the latitude degree at Pekan Broga from 2 to 3 reached 99% at ±1 minute. The next best gave 320/365. The three-point trial matched 364/365, changing 251 sunrises and losing two exact matches. With DE421 it matched 363/365. Computing sunrise only at the altered eastern point matched 365/365 in both engines.

This is a retrospective search. The substituted latitude of 3.94° is north of the 3.87061° maximum in the [district map](https://github.com/atifmustaffa/malaysia-geojson/blob/master/malaysia.district.min.geojson). The almanac gives 2°56′24″. Neither the trial nor the [Selangor rounding guidance](https://www.muftiselangor.gov.my/wp-content/uploads/2024/07/FULL-soalan-falak-240624-1.pdf#page=16) establishes a transcription error. SGR01 in 2022 remains unsupported. See the [event counts](https://docs.azanair.com/calendar/review/selangor-digits.json).

### Two dawn rules in the same year

The [twelve-year screen](https://docs.azanair.com/calendar/review/combined-screen.json) found eight cases at Aihui, Öskemen, Arsk and Nizhnekamsk. We took the 289 mornings on which the pre-midnight option alone changes Fajr in those years. [DE421](https://ssd.jpl.nasa.gov/planets/eph_export.html) and [PyEphem](https://rhodesmill.org/pyephem/rise-set.html) agreed on 279 rising crossings of the airless solar centre at −18° and ten absences. Their crossing times differed by less than half a second. Each [comparison](https://docs.azanair.com/calendar/review/combined-conflicts.json) uses the date and UTC instant, requiring an error of at most 60 seconds against both calculations. The default matched 0, moving-sun-first matched 19, pre-midnight matched 207 and substituting the library’s refined crossing matched 279. That substitution moves Fajr by up to 135 minutes. Eleven results are on the previous civil evening. A gap of at least 149 minutes remains after the preceding Isha in this sample.

These are solar observations from models. There is no matched timetable for the eight windows. In a separate 2027 Aihui calendar only the pre-midnight rule applied. Replacing the 37 available crossings within its 39 changed mornings [lost seven annual matches](https://docs.azanair.com/calendar/review/combined-control.json) within one minute and 34 exact matches. We retained the existing public options.

### Singapore and Malaysia · checking the solar date

For each calendar year choose the previous, same or following solar date by counting exact January and February Asr matches. Keep the requested date’s [MUIS fasting interval](https://www.muis.gov.sg/resources/islamic-calendar/) and omit the 2025 Asr delay. Score March through December separately, including 31 December when the following solar date is in January. The calendars had already been studied. In Singapore the following date gave the most exact early matches in 2023, 2024, 2026 and 2027, and the preceding date won in 2025. Across the remaining 1,530 afternoons these choices matched 1,300 exactly compared with 896 for the same date. The same date won in both [JAKIM zones](https://www.e-solat.gov.my/) WLY01 and SGR01 in every year from 2023 through 2026.

Over all 1,826 Singapore days, applying the chosen date to all six events gave 9,241 exact matches and 10,956 within one minute. The existing trial had 7,914 exact matches. Of those, 689 moved by a minute. The shifted afternoon was over 60 seconds from the same-day airless one-shadow crossing on 334 days, up to 123.5 seconds away. Calendar agreement does not establish a date error. The requested date remains unchanged.

For an independent check, we solved for noon and the descending one-shadow crossing at the Singapore comparison point in DE421 and PyEphem. We used no refraction, [standard atmospheric refraction](https://rhodesmill.org/skyfield/positions.html#adjusting-altitude-for-atmospheric-refraction), and 30 °C at 1,010 mbar. Both shadow measurements use the same atmosphere. These are sensitivity tests without local weather observations. The solvers differed by less than 0.22 seconds. With upward rounding, the 2025 Asr count within one minute rose from 361 to 363 of 365 for either refraction model. Both still missed 17 and 18 September. The [full results](https://docs.azanair.com/calendar/review/singapore-date-window.json) keep these comparisons separate from the existing 2025 trial.

### ISNA Fajr across four centres in 2026

Run `node research/isna-same-day.mjs test-data/private/swarm` with the local archive.
Pair Kingston, Ocean County, Cleveland and Newark by civil date, check the UTC offsets and use prayer starts.
For printed minute T and unrounded minute R the acceptable shared shift lies in
[T − R − 1.5, T − R + 1.5). A spread of at least three minutes makes the intersection empty.
This happens on 17 dates after rounding and three before rounding in each of the engine, DE421 and PyEphem.
The 17 unavoidable misses exceed the combined budget of 12 for four independent 99% targets.
The same argument does not rule out a daily correction before rounding.

Protect every existing ±1 minute hit and optimize Kingston over integer seconds from −180 to +180.
One annual adjustment gives 264/365 and monthly adjustments give 357/365, short of 362.
The calendars serve both for fitting and evaluation. Exact matches may shift within tolerance.
This is a diagnostic only. The public aggregate is in [the monthly report](https://docs.azanair.com/calendar/review/isna-same-day.json).

### Selangor fasting clocks in 2017

[JAKIM's Zone 1 table](https://www.islam.gov.my/images/documents/Waktu_Imsak_dan_Berbuka_Puasa_1438H-Selangor.pdf)
lists 29 Imsak and Iftar pairs for 27 May through 24 June. The local archive uses the indexed PDF table because the direct download returned HTTP 403.
The [Federal Mufti](https://muftiwp.gov.my/ms/artikel/irsyad-hukum/edisi-ramadhan/1054-irsyad-al-fatwa-khas-ramadhan-76-adakah-bermulanya-puasa-setelah-masuk-waktu-imsak)
describes the ten-minute gap between Imsak and Fajr. Subtract ten minutes after rounding dawn.
Use the latest Maghrib for Iftar. PyEphem uses solar centre altitudes of −20°, −18° and −50′ without atmospheric correction.

With Gedangsa and Broga, 20° gives 27 exact and 29 within one minute for Imsak.
Adding the southern proxy gives zero exact and 26 within one minute. Both geometries match all 29 Iftar clocks within one minute.
On the same civil dates in 2018, [e-Solat](https://www.e-solat.gov.my/) gives 21 and 29 Imsak matches respectively.
Keep the historical API unchanged. This partial fasting calendar cannot verify the other events or the points used.
Rebuild with `python3 research/selangor-ramadan.py > test-data/private/swarm/jakim36/physical.json` (PyEphem 4.2.1)
and `node research/selangor-ramadan.mjs`. The [public results](https://docs.azanair.com/calendar/review/selangor-ramadan.json) contain aggregate counts.

### Agreement across distance estimates

Run `node research/distance-consensus.mjs` with the local 2027 archive, then
`python3 research/distance-geodesic.py` with GeographicLib 2.1.
Amangeldy
and Karazhar
are two of 13 sites with archived integer distances and geographic bearings.
The original annual rows for these villages lack URLs. The links use the archived district menu.

Compare the published distance with distances to 21.4225° N, 39.8262° E on a 6,371 km sphere
and WGS84. Both discrepancies must exceed one kilometre with the same sign.
Project to the distance circle along the great circle, solve for longitude at fixed latitude,
and separately travel the smaller absolute discrepancy less one kilometre along the great circle.
Require all three points to preserve the 2027 missing-dawn dates and reproduce the published
bearing after truncation on both Earth models. Truncation is an assumption.
Use a replacement only when all three UTC minutes agree. GeographicLib reproduced the two
distance calculations for all 13 sites within 0.001 m. It also checked the five eligible sites'
directions and displacements. The provider's coordinate choice remains unknown.

Across 28,470 events, the five eligible sites gain 35 one-minute matches without a loss at that
tolerance compared with moving-sun-first. They lose 231 exact matches. The other eight sites
are unchanged. As a second test reject any point set that changes missing-dawn dates during
2025–36, then reject any remaining set with even one candidate over one minute away from
the original estimate. Only Amangeldy passes, gaining five one-minute matches but losing
33 exact matches. The extra years have no matching archive here. Keep this retrospective
[comparison](https://docs.azanair.com/calendar/review/distance-consensus.json) outside the main scores.

## Polar autumn Fajr

In northern years with missing sunrise or sunset, find the first returning solar dawn at least 20 minutes later than the final estimated anchor. Spread the 20-minute rise across all intervening days if there are more than 20, day 22 still falls below the threshold and sunrise on the return day is more than 150 minutes before noon. This retrospective hypothesis has no confirmed official status.

Across 750 locations in 2027, 385 dawns changed at 21 sites. The trial gained 178 matches within one minute and lost none. Exact matches gained 305 and lost 22. The 2025–36 continuity check covered 127,107 location-days at 29 sites. The largest deviation from 24 hours between consecutive UTC dawns touching a changed event fell from 21 to 4 minutes. Only 2027 had calendar comparisons.

[Nuuk and Inuvik](https://docs.azanair.com/research?lang=en#polarCellStudy) lack 163 Maghrib minutes in both PDF and spreadsheet exports. All 815 other cells on those dates matched within one minute. Missing values earn no credit.

`diyanetDawnTransition: "autumn-dawn"` requires `diyanet-experimental`, `diyanetProfile: "world"` and `polar: "seasonal"`. It extends some northern autumn Fajr transitions on top of `moving-sun-first`. The default is unchanged. [2027 comparison](https://docs.azanair.com/research?lang=en#autumnStudy)

Under the same conditions, the option `diyanetDawnTransition: "autumn-retain-close"` keeps `moving-sun-first` when rounded UTC dawn estimates differ by at most one minute. Otherwise it uses `autumn-dawn`. It retained 22 exact matches displaced by the earlier trial in 2027. Overall it matched 15 fewer dawns within one minute than `autumn-dawn`, with the same three-minute count. Defaults are unchanged.

```sh
python3 research/polar-cells.py
node research/polar-cells.mjs
node research/autumn-dawn.mjs test-data/private/swarm/paired6/diyanet-2027.json
node research/autumn-years.mjs
```

### Can noon explain the twilight differences?

The [2027 Asia and Oceania diagnostic](https://docs.azanair.com/research?lang=en#geometryStudy) compares 244 Asian and 28 Oceanian sites to moving-sun-first. The library and the catalog receive no fitted coordinates. At each site, take the mean difference between 31 printed Dhuhr times and the unrounded transit plus five minutes. January and December are separate experiments on the same year. The December replay is retrospective. The [NOAA solar equations](https://www.gml.noaa.gov/grad/solcalc/solareqns.PDF#page=2) give the four-minute change per degree. They do not establish the five-minute margin or the authority's location.

Keep latitude fixed. For an absolute difference above 15 seconds and at most two minutes, subtract the mean difference in minutes divided by four from east longitude. Smaller differences leave the site alone. These thresholds are experimental. Altai lies outside the range and remains unresolved. Count 334 unseen Dhuhr observations and 365 for each other event per eligible site. The January model gains 1,911 Asian matches within one minute and loses none at that tolerance. It loses 881 exact matches. PyEphem 4.2.1 independently computes solar transit with the same calendars and civil zones. In Karazhar the PyEphem difference falls from 15.7 to 14.0 seconds across the two trials, bringing back four Isha misses. Neither trial verifies an official longitude.

A separate sensitivity check infers latitude from mean January half-day length, removing seven minutes of horizon allowance, and longitude from the equally weighted sunrise, Dhuhr and sunset residuals. Search within half a degree of the catalog point. Exclude all three calibration columns for the selected month. This loses 504 existing Asian one-minute matches. Keeping the original latitude whenever missing-dawn dates would change still loses 219. These results remain outside the accuracy scores.

Run after building the library with the private calendar archive available.

```sh
python3 research/january-transit.py
node research/january-geometry.mjs test-data/private/swarm/paired6/diyanet-2027.json
```

Run `node research/longitude-window.mjs` for the four eligible sites with at least one original miss in the January noon comparison. The separate full-year scan tries 241 longitude displacements in 1/240° increments, equivalent to −120 through +120 seconds of solar time. It compares all 2,190 cells per location. The protected ranges require 362 matches per event without removing any prior one-minute matches. For 365 per event the minimum exact losses are six in Karazhar, three in Amangeldy and 290 in Namir. Pingxiang starts with no exact matches to lose. No fitted point enters the catalog.

### Can one printed day explain Fajr?

For each [Kingston](https://kingstonmuslims.ca/prayer-timings/) date, compare that row’s printed sunrise and Maghrib in UTC minutes from midnight with the unrounded horizon crossings for the stated solar date and the previous one, each relative to its own UTC midnight. Minimize the sum of absolute errors, keeping the stated date on ties. Reflect the selected evening −15° crossing about its solar transit and round upward. No earlier printed row or target Fajr enters the selection. The bounded version clips this minute to the whole minutes within 60 seconds of the library’s moving morning crossing on the stated date.

Of 973 observed mornings, 761 matched within a minute by default, 908 with this reconstruction and 847 with the limit. The reconstruction gained 170 and lost 23, including 17 losses in 2025. It departed from the calculated morning crossing by over 60 seconds on 247 dates. The [Austin](https://austinmosque.org/wp-content/uploads/2024/01/Monthly-prayer-times-Feb-24-1.pdf) coordinate-bearing controls above gained nine matches across 297 mornings but displaced four exact matches. London and ICNA are separate controls. Ocean County lacks a sunrise column in this extract. These are repeated observations, not new coverage. This diagnostic needs an existing timetable and leaves ISNA unchanged.

### Civil dates in the Diyanet transition trial

For 2025–36 we rechecked all 3,060 catalog locations from 48° to 67° N. We compared the local date of each UTC minute with and without the optional moving-sun-first rule. Across 288 affected site-years, 31,782 location-days changed. Fajr moved to the previous evening 82 times at 18 sites. Isha never changed date. The shortest interval from the preceding Isha was 152 minutes.

We solved the airless rising solar centre at −18° separately with [DE421](https://ssd.jpl.nasa.gov/planets/eph_export.html) and [PyEphem](https://rhodesmill.org/pyephem/rise-set.html). Both found 31 nights without a crossing. On the other 51 nights the estimate followed the crossing by 106–536 seconds. The separate solar minute from `inspectDiyanetDawn` was within 45 seconds of both models on every crossing. It reports 30 absences and one uncertain night at Nizhnekamsk on 7 August 2028. Keep the date offset with the clock. Only the two [Aihui](https://docs.azanair.com/research?lang=en#civilDates) dates in July 2027 have calendar comparisons in this sample. The other dates are solar checks only.

## Gafsa catalog

In development, explicit `catalogProfile: "local"` with `tunisia`, `TN`, `Africa/Tunis` and no regional override uses the 314 m horizon estimate inside reviewed Oued Ailou cells for 2025–27. Coordinates are preserved. INM has not confirmed this formula. Use `standard` if GPS uncertainty crosses the boundary.

The ID-based calculation at 26TG9 uses the 314 m elevation in the [SAT yearbook](https://www.sat.tn/wp-content/uploads/2014/12/ezzij-Tn-2016.pdf). The dip applies to twilight and sunrise and sunset. This estimates a clear horizon. The ten-minute reminder follows Fajr. There is no change to midday or Asr. Across 32 dates in 2025–27 we paired [INM prayer times](https://www.meteo.tn/horaire_gouvernorat/2027-01-15/365/638) with the [INM solar table](https://www.meteo.tn/lever_coucher_gouvernorat/2027-01-15/365/638). All 192 readings were within a minute, including 170 exact matches. The point calculation matched 172 within three minutes. The 1,063 unsampled dates have no direct calendar check.

### MWL historical clocks and local publications

The [2010 calendars and calculation notes](https://astronomycenter.net/latitude.html?l=ar) describe a local night fraction and five-minute steps during twilight transitions. In 88 cities across five volumes, a historical 18°/18° reconstruction displaced 19 Fajr and 43 Isha matches at ±3 minutes. Isha stayed below 99% in each of these five volumes. Moving the test point about one kilometre in each cardinal direction, with height fixed, changed 2,149 of 64,106 twilight clocks by more than three minutes in at least one direction. The test did not identify the original coordinates.

The same historical model was tested without retuning on [Denmark](https://astronomycenter.net/Denmark.pdf), [Ireland](https://astronomycenter.net/Ireland.pdf) and the [Netherlands](https://astronomycenter.net/Netherlands.pdf). At 35 matching points covering 12,775 location-days, all six events reached 99% within three minutes in each national sample. Four previously matching times were lost. Fourteen city names lacked a unique match. The [Research comparison](https://docs.azanair.com/research?lang=en#mwlHistory) keeps these results separate from the current 18°/17° method and the Southall sample.

In 2026 the [MWL London office](https://www.mwllo.org.uk/prayer-times-2/) and [East London Mosque](https://www.eastlondonmosque.org.uk/prayer-times) agreed exactly on 2,179 of 2,190 clocks. The London trial used the mosque for development. It passes 99% per prayer at ±3 minutes at the office but falls short in [Southall](https://www.darussalamcentre.org/prayer-times). Neither comparison justifies a global change to the MWL method.

## Kelantan Isha

The Kelantan ruling of 18 August 2002, corroborated by the [state timetable](https://www.islam.gov.my/images/ramadhan%20ALFALAH/jadual%20imsak%202025M/jadual%20imsak%202025M/JADUAL%20IMSAK%20DAN%20BERBUKA%20PUASA%20EDARAN%20MEDIA_KELANTAN.pdf#page=2), assigns Kota Bharu to the Bandar Rantau Panjang reference and Jeli to Pos Dakoh. The [federal mufti](https://www.muftiwp.gov.my/en/artikel/bayan-al-falak/5360-bayan-al-falak-siri-ke-8-isu-isu-falak-syarie-di-malaysia) describes 17° for Kelantan Isha. For a full zone estimate, use `calculateJakimHistoricalZone({ date, zone })` for KTN01 or KTN02 in 2018–26 (except 1–23 April 2020 in KTN02) and `calculateJakim2027Trial({ date, area: zone })` in 2027.

Version 0.7.0 also offers a mixed schedule. Confirm the district first. The example uses a Jeli city point and retains the caller’s Asr convention. Only Isha uses the Pos Dakoh reference. The Isha explanation describes that reference crossing. This is a calculation choice, not a local authority’s prescription for combining timetables.

```ts
import { explainPrayerEvents } from "@azanair/prayer-times";

const { events, details } = explainPrayerEvents({
  method: "jakim", date: "2027-03-15", countryCode: "MY",
  timezone: "Asia/Kuala_Lumpur", latitude: 5.7025, longitude: 101.8432,
  jakimIshaZone: "KTN02", madhab: "hanafi"
});
```

For Isha alone version 0.7.0 supports 2018–27 for KTN01 and the same period except 2021 for KTN02. The [2018 JUPEM presentation, page 8](https://pintu.instun.gov.my/storage/assets/file/attachment/kfd27gUjUJmLgsxJY1XYCbdfU1f8i7vV.pdf#page=8) records the Kelantan criterion. In 2018–21 KTN01 matched 1,460 of 1,461 dates within one minute at Kota Bharu. The 719-minute difference on 18 April 2021 remains in the denominator. The KTN02 station matched 1,096 of 1,096 dates in 2018–20. In 2021 it matched 362 of 365 within three minutes but displaced a prior one-minute match in Jeli on 18 March. The full zone and city-based 17° controls keep their existing behavior.

With the same 2022–27 e-Solat dates at both city points, 4,024 of 4,382 Isha times agreed exactly and all were within one minute. These dates overlap the earlier annual checks. The option rejects a conflicting known catalog point, a different method, country or time zone, a date outside the verified Isha range and a simultaneous `jakimRegion`. It cannot verify the district of an arbitrary GPS point. No new location ID is assigned.

The advisory grid now uses 0.0025° cells with 0.001° clearance on each side in two district maps. On 295 additional [gazetteer records](https://mygeoname.mygeoportal.gov.my/pdf/03.pdf#page=119), coverage increased from 103 to 111 of the 120 points in scope. All 175 external controls remained unassigned. No automatic zone selection was added. Across the eight newly covered points in this sample, confirming the suggested zone brought all 2,920 Isha comparisons within a minute. These checks reuse two 2026 zone calendars. Confirm the code with [JAKIM](https://www.e-solat.gov.my/) before applying it.

Use `suggestJakimIshaZone(options)` on the point options before manual selection. An undefined result can mean a boundary area, missing coverage or an existing selection. The calculator retains the selected Isha zone and warns when the maps suggest another. Swapping KTN01 and KTN02 put 572 of 4,382 dates outside three minutes. Across 272 suggested sites in 2022–27, `jakimRegion: "kelantan"` at the local point stayed within three minutes throughout. Confirmed stations stayed within one. This repeats the same zone dates across sites. The current maps cannot establish past boundaries.

### Doha printed noon

The optional function `calculateDohaTimetableTrial({date, madhab})` uses NPZJS and Asia/Qatar. It keeps the catalog schedule for 1 January through 25 June 2025. From [26 June 2025](https://mail.qatarch.com/public/uploads/orginal/documents/1%29%20ALMOHARAM%20NEW%20BG%20AR%201447%20OK.pdf#page=5) through [9 December 2026](https://mail.qatarch.com/public/uploads/orginal/documents/6%29%20Jumada%20II%201448.pdf), it adds one minute to Dhuhr and marks that event estimated. Both Asr choices remain available. The printed comparisons use standard Asr.

Across 708 dates, Dhuhr rose from 150 to 616 exact matches and from 642 to 708 within one minute. Both schedules matched all Dhuhr readings within three minutes. The [last page of the preceding month](https://mail.qatarch.com/public/uploads/orginal/documents/12%29%20Dhul%20Hijja%201446%20H.pdf#page=59) and the first page of the next establish the published times. We inferred the margin from the series. We have no statement explaining the change. The trial does not change the general Qatar method or the automatic catalog rule.

## Moonsighting twilight and timetable selection

For a [committee calendar](https://www.moonsighting.com/pray.php) with both Asr columns and General twilight, choose `general-standard` for Asr(S) or `method-0` with Hanafi Asr for Asr(H). For option 2 with Asr(S), use `method-2` and standard Asr. Do not infer the twilight option from a city name. The [paired comparison](https://docs.azanair.com/research?lang=en#moon123) covers 19 cities in 2026–30. The two published Isha columns differ by more than three minutes on 6,698 of 8,398 location-days. The other five times agree when Asr is held fixed. This sample does not validate polar estimates.

## Dawat-e-Islami Dhuhr

`calculateDawatDhuhrTrial({date: "2028-01-01", site: "karachi"})` returns one estimated `PrayerEvent`. Use this explicit trial only for [Dawat-e-Islami’s perpetual tables](https://departments.dawateislami.net/toqeet/pakistan.php). The six site codes describe the printed reference points. District corrections are outside the trial.

| Site | Years | Dhuhr allowance |
|---|---|---:|
| [karachi](https://departments.dawateislami.net/toqeet/ppt/karachi.pdf#page=13) | 2008–2033 | 28 s |
| [rawalpindi-islamabad](https://departments.dawateislami.net/toqeet/ppt/rawalpindi-and-islamabad.pdf#page=13) | 2010–2035 | 32 s |
| [faisalabad](https://departments.dawateislami.net/toqeet/ppt/sardarabad%28faisalabad%29.pdf#page=13) | 2010–2035 | 16 s |
| [gujranwala](https://departments.dawateislami.net/toqeet/ppt/gujranwala.pdf#page=13) | 2010–2035 | 20 s |
| [lahore](https://departments.dawateislami.net/toqeet/ppt/lahore.pdf#page=13) | 2010–2035 | 28 s |
| [multan](https://departments.dawateislami.net/toqeet/ppt/multan.pdf#page=13) | 2010–2035 | 20 s |
| [hyderabad](https://departments.dawateislami.net/toqeet/ppt/hyderabad.pdf#page=13) | 2010–2035 | 16 s |
| [quetta](https://departments.dawateislami.net/toqeet/ppt/quetta.pdf#page=13) | 2011–2036 | 12 s |

We infer the latest transit on the same calendar day across the stated years, add the printed allowance and round to the nearest minute. Leap day uses leap years only. Local time includes historical Pakistan summer time. The printed standard-time column can therefore differ by an hour. All 2,928 printed rows matched within 38 seconds in the 2028 comparison. A rounded minute can precede the published second. Check the original timetable if the exact start matters. The trial does not supply Banuri Town's missing Dhuhr column.
