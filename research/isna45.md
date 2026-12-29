# ISNA · applying one Austin rounding limit to six centres

**Question.** Can a single adjustment improve the morning timetable without losing any previously exact minute? We reused the [six-centre comparison](../docs/regional-controls.md#isna-dawn-forecasts-from-previous-calendars) and added 149 coordinate-bearing [Austin 2024](https://austinmosque.org/wp-content/uploads/2024/01/Monthly-prayer-times-Sep-24.pdf) dates. The [2025 Austin](https://austinmosque.org/wp-content/uploads/2025/01/Sep-2025.pdf) dates were already included. The 2,822 distinct centre-days are repeated controls rather than new observations.

For each civil date use only the site and date. Compute both −15° crossings and solar transit. Reflect evening twilight about transit and round to the nearest minute. Delay the ordinary morning result by one minute only when the reflected minute is later and the new minute lies at most 55 seconds after the morning crossing. At Austin, verify parity with the existing historical estimate. Score against the printed timetable and separately measure distance from the DE421 and PyEphem airless crossings. No prior printed minute enters the calculation.

| Centre | Days | Default ±1 | 55 s ±1 | Lost exact |
|---|---:|---:|---:|---:|
| [Austin](../docs/regional-controls.md#austin-print-comparison-for-2024-and-2025) | 297 | 288 | 297 | 0 |
| [Kingston](https://kingstonmuslims.ca/prayer-timings/) | 973 | 761 | 860 | 0 |
| [Ocean County](https://icocnj.org/prayer-times/calendar?month=9&year=2027) | 1,095 | 1,095 | 1,095 | 176 |
| [Cleveland](https://firstclevelandmasjid.org/prayer-times) | 365 | 365 | 365 | 64 |
| [London, Ontario](https://islamiccentre.ca/prayer-times/) | 31 | 31 | 31 | 0 |
| [Oakbrook Terrace](https://icnachicago.org/wp-content/uploads/2026/03/APRIL-TIME-TABLE-2026.pdf) | 61 | 61 | 61 | 0 |
| Combined | 2,822 | 2,601 | 2,709 | 240 |

No previous ±1 match was lost. Exact agreement fell from 1,661 to 1,566. Every adjusted minute stayed within 55.057 seconds of both independent solar calculations. This combination does not justify a default change.

Holding the mirror rule fixed, each eligible date changes once as the allowed delay grows from zero to 60 seconds. Sorting these thresholds gives an exact ordering for this sample without choosing a grid. The first loss of an exact match in Ocean County at 30.072384 seconds precedes the first ±1 gain in Kingston at 30.080282 seconds. Decimal precision describes the computed ordering only. Repeating the test with the larger distance from the two independent crossings instead gives the same ordering on different dates, at 28.965 and 29.361 seconds respectively. There is no single limit in this family that gains a ±1 match and preserves every exact match across the six centres.

Within Austin and Kingston alone, a separate sweep in whole seconds from 30 to 60 last preserved all exact matches at 57 seconds, matching 1,164 of 1,270 within one minute. This is a retrospective subgroup result. No such restriction was applied in the six-centre comparison.

## Reproduction

Use the private archive of timetable extracts and independent solar crossings. The script pins each input by its digest.

```sh
npm run build
node research/isna45.mjs test-data/private/swarm
node --test test/isna45.test.mjs
```

[Results and threshold sensitivities](../site/calendar/review/isna45.json)
