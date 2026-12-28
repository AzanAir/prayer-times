# Validation

## Regional target

Each comparable clock counts once. The threshold is the ceiling of 0.99 times the observation count. Exact minutes, ±1 minute and complete six-clock days are distinct measures. For the Diyanet automatic selection in Türkiye and Germany, 107,064 of 107,310 clocks were within one minute. The 750-location sample is reported separately. Local calendars, software comparisons and astronomical controls have separate denominators.

[API](api.md) · [Türkçe](validation.tr.md) · [Research reports](https://github.com/AzanAir/prayer-times/tree/main/research)

Run `npm test` to compile the package and test the public exports. The test
suite covers all 21 methods and both shadow rules, the PR 243 London regression,
fixed intervals, bad input, date-line handling, fractional offsets and daylight
saving transitions. The CI matrix varies the host time zone.

## Published timetables

[Calendar comparisons](https://docs.azanair.com/accuracy?lang=en) covers 21 standard methods and the experimental Diyanet profile. Select a method to inspect individual prayers, sample dates, publisher and counts. Missing observations are excluded. The samples differ in size and source, so percentages cannot rank methods.

## Offline migration sample

The migration check uses 84 previously saved monthly calendars from June and
December 2026. A single location represents each method. Both Asr rules are
included, so the five other events repeat. The six compared fields are Imsak,
Sunrise, Dhuhr, Asr, Maghrib and Isha. The archive is external to this package.

| Comparison | Result |
| --- | ---: |
| Identical to the pre-extraction AzanAir engine | 15,372 / 15,372 |
| Identical to archived AlAdhan minutes | 14,573 / 15,372 |
| Within one minute of archived AlAdhan | 15,360 / 15,372 |
| Largest difference from archived AlAdhan | 2 minutes, Asr |

These checks measure compatibility for the sample. They cannot establish
astronomical accuracy, year-round availability or agreement with local
authorities. Review high-latitude and Ramadan policy before relying on a
specific timetable.

## Annual study

The earlier 2027 Diyanet study used 13 cities and 28,470 observations. It compares
the published dawn slot to Fajr. The AlAdhan archive above compares Imsak.
Do not pool these two samples. The research directory in the source tree
contains the analysis, a browser report and the input specification.

## Additional winter checks

We verified archived signed 32-day windows and excluded all 13 cities in
the annual study. The opt-in Diyanet estimates used the original locations.

| Sample | Dates covered | Exact | Within one minute |
| --- | --- | ---: | ---: |
| 74 districts in Türkiye | 14 Dec 2026 – 21 Jan 2027 | 13,490 / 14,208 | 14,208 / 14,208 |
| 9 other European districts | 12 Dec 2026 – 19 Jan 2027 | 1,526 / 1,728 | 1,728 / 1,728 |

These winter observations cannot validate summer transitions. The 13
American windows in the local archive used calculated profiles, so none
qualified for an official Diyanet comparison. The experimental model
continues to reject unsupported regions.

## Annual integration audit

The following figures describe the historical beta.2 input set. For the current catalog count, check the [catalog manifest](https://github.com/AzanAir/location-catalog/blob/main/manifest.json).

The 2027 beta.2 replay included 8,529 districts, 21 local methods and two
Asr rules. It also checked 1,529 historical inputs separately. Of 358,218
district/method/Asr combinations, 338,194 passed civil-day checks,
19,250 more passed with overnight support and 774 had at least one exception
across 40 districts. This is coverage under a specific client's rules. It
does not guarantee local-authority agreement. See [catalog usage](catalog.md).
