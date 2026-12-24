# Northern seasonal model · 2027

The library accepts one geographic point and calculates offline. The
experimental profile is separate from AzanAir’s official Diyanet source.
See [calculation rules](../docs/methods.md). No calendar records or
calibration offsets are included in the package.

## Clock comparison

We compared six local clock readings per date against archived annual
pages from [Diyanet](https://namazvakitleri.diyanet.gov.tr/). Each difference
is the shortest distance on a 24-hour clock. Event order was checked in
UTC separately. Calendar agreement cannot establish astronomical accuracy.

| Original points | Events | Exact | Within one minute | Largest difference |
|---|---:|---:|---:|---:|
| Initial 29 cities | 63,510 | 56,120 | 62,086 | 61 min |
| Eight additional cities | 17,520 | 14,178 | 17,130 | 11 min |
| Additional cities, March–December | 14,688 | 11,740 | 14,298 | 11 min |

The earlier 13-city comparison documents historical alternatives.
The first 29 cities informed the reference rule. The eight additions were
Thunder Bay, Kamloops, Regina, Dublin, Riga, Stavanger, Turku and Trondheim.
The winter rule was revised after inspecting Trondheim. The table above
uses the revised engine. Per-city results are on the Diyanet overview.

## Revised catalog

The revised draft replaces 27 points with calendar-derived estimates near
the named places. Each location still contains one coordinate pair.
Replaying all 37 cities gave 77,188 exact and 80,268 within one minute
out of 81,030. Of the 17,520 observations for the eight additional cities,
17,244 were exact and all were within one minute. These numbers include
calibration and reuse the benchmark year. They do not predict accuracy for
arbitrary GPS positions. Spokane lost 30 exact matches but remained within
one minute throughout. The original points above remain the baseline.

## Sensitivity to the point

In a separate experiment, January and February sunrise and sunset times
constrained a trial point near each location. At the astronomical threshold,
even a small latitude change can move the last dawn by one day. The derived
night fraction then changes for the whole season.

The initial fit matched 14,025 of 14,688 March–December readings within a
minute in the additional cities. Trondheim exposed a failure when winter
daylight was limited. We then excluded days where sunrise or sunset fell
within 151 minutes of noon when fitting, and enforced a five-hour minimum
day in the model. Reusing the same sample yielded 14,688 within a minute,
14,417 exact. This is a retrospective result. The revised fit also matched
384 of 384 readings from December 24–31, 2026 within a minute. A second
full year has not been validated.

Winnipeg remains in the raw results. In 2027 the archived calendar and
local zone disagree by about one hour on 127 days. See [Manitoba](https://www.gov.mb.ca/timechange/index.html)
and [IANA 2026e](https://www.iana.org/time-zones/releases/2026e).

## Catalog audit

Run after building, with a local JSON array of id, city, latitude, longitude
and timezone fields. The audit makes no network requests.

```sh
node research/catalog-year.mjs 2027 report.json locations.json
```

Of 8,489 public draft locations, 6,017 returned an ordered experimental
schedule for every date. 2,451 were outside the supported profile. Another
21 had unresolved dates (3,818 location-days). The stable MWL overnight
check completed all dates for 8,476 locations. Thirteen locations had 14
night collisions. The audit checks order across adjacent dates and the
local noon date. A profile rejected at the region gate is counted as
unsupported for the year. It does not measure agreement with local calendars.

## Sources and interpretation

- [2021 congress announcement](https://erzurum.diyanet.gov.tr/askale/sayfalar/contentdetail.aspx?ContentId=840&MenuCategory=Kurumsal) and [reported decisions](https://www.trthaber.com/haber/guncel/uluslararasi-namaz-vakitleri-kongresi-sona-erdi-612071.html)
- [2022 joint calendar statement](https://camiahaber.com/2022/12/08/igmg-din-istisare-kurulundan-ortak-takvim-aciklamasi/)
- [Observational study by Özdemir and Aşıkkaya](https://dergipark.org.tr/tr/download/article-file/410252)

The reference fraction, the 20-minute transition, the 60° boundary and
numerical cutoffs are empirical interpretations. They have not been
verified as Diyanet’s implementation.
