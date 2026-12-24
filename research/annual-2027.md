# 2027 calendar agreement · experimental Diyanet

We replayed archived [Diyanet calendars](https://namazvakitleri.diyanet.gov.tr/)
against the offline estimate using the catalog country, coordinates and IANA
zone for each location. Duplicate city dates must have identical times and
count once. Each of 78 cities contributed 365 dates and six events per date.
The partial December 2026 sample is excluded. We compare local HH:mm using
the shortest absolute clock difference, checking event order separately.

| Sample | Events | Exact | Exactly 1 min | Within 1 min | Over 1 min | Max (min) |
|---|---:|---:|---:|---:|---:|---:|
| All | 170,820 | [161,239*](#winnipeg) | 9,581 | [170,820*](#winnipeg) | 0 | [1\*](#winnipeg) |
| Türkiye | 15,330 | 14,185 | 1,145 | 15,330 | 0 | 1 |
| United States and Canada | 50,370 | [47,238*](#winnipeg) | 3,132 | [50,370*](#winnipeg) | 0 | [1\*](#winnipeg) |
| Remaining cities | 105,120 | 99,816 | 5,304 | 105,120 | 0 | 1 |

### Winnipeg

\* [Manitoba kept UTC−5 on November 1, 2026](https://www.gov.mb.ca/timechange/index.html).
The raw maximum was **60 minutes**. All 762 differences above one minute
were in Winnipeg, consistent with the previous winter offset. Adding one hour
to the archived times for January 1–March 13 and November 7–December 31, 2027
yielded 749 exact matches and 13 one-minute differences. All statistics in starred rows
use that adjustment. The adjusted mean absolute difference was 0.056 minutes.
The calculation engine is unchanged.

| Raw archive | Exact | Within one minute | Over one minute | Max min |
|---|---:|---:|---:|---:|
| All | 160,490 (93.95%) | 170,058 (99.55%) | 762 | 60 |
| United States and Canada | 46,489 (92.30%) | 49,608 (98.49%) | 762 | 60 |

The raw mean absolute difference was 0.324 minutes.

This replay includes model development data and 28 winter-calibrated points.
The [summer threshold study](summer-cutoffs.md) predates the Reykjavík
coordinate revision. Using 49 winter dates to estimate its location gave
64.13543, −21.903489, about 393 m from the GeoNames locality. Exact matches
rose from 1,533 to 2,143 of 2,190. March–December alone had 1,790 exact
matches out of 1,836, all within one minute. This point is an estimate.
See [aggregate rows](../site/annual.js) for the city and event breakdown.
