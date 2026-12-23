# Validation

Run `npm test` to compile the package and test the public exports. The test
suite covers all 21 methods and both shadow rules, the PR 243 London regression,
fixed intervals, bad input, date-line handling, fractional offsets and daylight
saving transitions. The CI matrix varies the host time zone.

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

The 2027 Diyanet study uses 13 cities and 28,470 observations. It compares
the published dawn slot to Fajr. The AlAdhan archive above compares Imsak.
Do not pool these two samples. The research directory in the source tree
contains the analysis, a browser report and the input specification.
