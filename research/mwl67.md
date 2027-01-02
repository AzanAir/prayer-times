# MWL in Atlanta | Al-Farooq Masjid Ramadan calendars

Keep the MWL default unchanged. Al-Farooq's five-minute Maghrib delay explains a large discrepancy in four calendars. Carrying it forward to 2026 would break every Maghrib comparison in that sheet.

## Evidence and scope

The mosque's [2021](https://alfarooqmasjid.org/site/assets/files/5739/ramadhan_2021_alfq_asr_630.pdf), [2023](https://alfarooqmasjid.org/site/assets/files/6109/ramadhan_2023_alfq_ver_1_xlsx_-_ramadhan_1.pdf), [2024](https://alfarooqmasjid.org/site/assets/files/6888/ramadhan_2024_masj_alfq.pdf) and [2025](https://alfarooqmasjid.org/site/assets/files/7272/ramadhan_2025_alfarooq_10_1_250227_211534.pdf) schedules identify IslamicFinder, Muslim World League, Shafi Asr adhan, Hanafi Asr iqamah and sunset plus five minutes for Maghrib. [IslamicFinder's method table](https://www.islamicfinder.org/prayer-times/?providedDate=1590998880000&type=Gregorian) supplies the MWL angles of 18° for Fajr and 17° for Isha. The mosque sheets name the method without printing those angles. These are institutional schedules derived from a provider, so they cannot independently establish astronomical twilight or league policy.

Each sheet contributes all 30 printed dates, including provisional end dates. No 2022 sheet was used. The [2026 schedule](https://alfarooqmasjid.org/site/assets/files/7718/ramadhan_2026_alfarooq_1.pdf) is a separate control because its indexed text did not establish the calculation settings. Agreement alone cannot identify its method.

Use the [mosque-hosted Atlanta guide, page 30](https://alfarooqmasjid.org/site/assets/files/3281/atl_cityguide.pdf#page=30) point (33.786122, −84.401842) and repeat at Atlanta catalog point JXUGZ (33.769805, −84.414581). Neither point is a confirmed input to the provider. Both use America/New_York, including the March daylight transitions in 2025 and 2026. Score the six printed start or sunrise columns, excluding Dhuhr and Asr iqamah. Use Fajr adhan without any pre-dawn fasting precaution. The Hanafi control compares against the same Shafi adhan column.

## Four labeled schedules

Each cell gives cumulative counts for exact, ±1, ±2 and ±3 minutes out of 120. The catalog run reuses the same dates to check coordinate sensitivity.

| Event | Mosque default | Catalog default |
|---|---:|---:|
| Fajr | 92 / 117 / 119 / 119 | 87 / 115 / 119 / 119 |
| Sunrise | 81 / 116 / 119 / 120 | 78 / 115 / 119 / 120 |
| Dhuhr | 99 / 120 / 120 / 120 | 94 / 120 / 120 / 120 |
| Asr | 64 / 120 / 120 / 120 | 57 / 120 / 120 / 120 |
| Maghrib | 0 / 0 / 0 / 9 | 0 / 0 / 0 / 15 |
| Isha | 27 / 118 / 120 / 120 | 23 / 117 / 120 / 120 |
| Maghrib with printed +5 | 28 / 111 / 120 / 120 | 27 / 105 / 120 / 120 |
| Asr with Hanafi control | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 |

At the mosque, 608 of 720 default comparisons fall within three minutes. The printed delay gives 719 of 720 without losing any prior match at any tested tolerance. The single remaining miss is Fajr on 30 March 2025, four minutes early. Retain the discrepancy without inferring a cause. The lowest per-event score after applying the stated rule is 119/120 (99.17%). This small seasonal sample cannot establish year-round accuracy.

## 2026 control and replay

At both points all 30 dates for each of the six events are within one minute at default settings. Applying +5 to Maghrib would lose 17 exact matches and all 30 within each of ±1, ±2 and ±3. No city-wide or method-wide adjustment follows.

[Aggregate replay](../site/calendar/review/mwl67.json) separates labeled and control dates. The misses list uses the mosque point after testing +5, with signed deltas recorded **before** the shift as calculation minus calendar. For 2026 those Maghrib misses only occur in the hypothetical replay. Run `node research/mwl67.mjs` with the pinned private transcription and sibling catalog. Run `node --test test/mwl67.test.mjs` with the built library and public results to verify predictions and count consistency without raw calendars.
