# Prayer time research

[Last dawn and the thirteen remaining locations](last-dawn.md)

[Regional profile trial and clock differences](profile-trial.md)

[Shared documentation site and data sources](site.md)

[2027 archive · 78 cities, raw and time-zone-aligned results](annual-2027.md)

[Summer cutoff tests and country classification](summer-cutoffs.md)

[Independent regional angle and summer boundary tests](regional-validation.md)

[Global validation and 12 new calendar comparisons](global-validation.md)

[Earlier seasonal study · 37 cities and catalog coverage](seasonal-validation.md)

[Calendar-free experiments and transfer across cities](calendar-free.md)

[European summer reconstruction and Türkiye coordinate bounds](seasonal.md)

[Interactive report](https://azanair.github.io/prayer-times/diyanet/comparison.html) · [Calculation guide](https://azanair.github.io/prayer-times/guide.html) · [Study locations](cities.json) · [Analysis](compare.mjs) · [AlAdhan migration sample](../docs/validation.md)

We measure how closely a calculation reproduces a published calendar. Agreement
alone cannot establish astronomical accuracy or determine local religious practice.
Use the published calendar when that calendar is the requirement.

## Earlier 13-city Diyanet study · 2027

We retained one public annual page per city locally. The sample covers 365
dates, 13 cities and six daily entries, for 28,470 observations. The city
selection is deliberate. It includes coastal and inland locations in Türkiye,
central European time zones, London and two northern capitals. It does not
represent every district or country.

| Region and model | Exact minute | Within ±1 min | Missing | Largest absolute difference |
| --- | ---: | ---: | ---: | ---: |
| Türkiye · adhan-js Turkey | 64.77% | 98.53% | 0 | 2 min |
| Türkiye · #244 | **90.65%** | **100%** | 0 | 1 min |
| Europe · adhan-js Turkey | 39.89% | 69.97% | 0 | 161 min |
| Europe · #244 extrapolation | 71.10% | 76.85% | 849 | 145 min |
| Europe · 16° and night limits | **80.46%** | **87.95%** | 0 | 22 min |

The baseline uses the vendored [adhan-js snapshot](../THIRD_PARTY_NOTICES.md)
with [PR 243](https://github.com/batoulapps/adhan-js/pull/243). The daily
solar model follows [issue 244](https://github.com/batoulapps/adhan-js/issues/244).
The #244 rows preserve the historical formula. The current opt-in API
uses the [calendar-free variants](calendar-free.md) labeled Meeus + seconds
in Türkiye and D = 88 in Europe. No city-specific fits ship in the library.

### Türkiye

The seven cities contribute 15,330 observations. The #244 model matched
91.03% in winter, 89.13% in summer and 91.46% during Ramadan. Across the
year, Fajr was later than the calendar 26 times and Maghrib earlier 215
times. Even a single minute can affect these two uses.

We estimated one clock correction per city from January alone. The mean
signed error in minutes divided by four gives an equivalent eastward shift
in degrees. This is a timing parameter, not a measured coordinate correction.
For February through December the exact rate rose from 90.75% to 96.07%.
Early Maghrib fell from 191 to 22 cases, but late Fajr increased from 23
to 51. The maximum error remained one minute. We kept this out of the
library. The test holds out dates within known cities, not new cities.

### Europe

We observed that the Turkish model often placed Isha several minutes late
in winter. In summer the Sun sometimes never reached the requested angle.
We tested a 16° evening angle with dawn and dusk limited to 21% and 18.5%
of the unadjusted night respectively. These fractions use the same day's
solar horizon before minute adjustments. They were chosen after inspecting
the sample and are **exploratory**. They do not describe an official rule.

| Period | Observations | Exact | Within ±1 min | Largest gap |
| --- | ---: | ---: | ---: | ---: |
| Winter | 3,240 | 92.19% | 100% | 1 min |
| Summer | 3,312 | 62.80% | 71.29% | 16 min |
| Ramadan | 1,044 | 93.87% | 100% | 1 min |
| DST transition dates | 72 | 86.11% | 94.44% | 14 min |

A complete set of values can still be unsuitable for scheduling. The next
test should use independent cities and a different year. Evaluate the onset
and end of the summer adjustments separately from winter angles.

## How much can calibration explain?

[Calibration code](calibration.mjs) · [Analysis entry point](compare.mjs)

| Evaluation | Entries | Exact | Within ±1 min | Maximum |
| --- | ---: | ---: | ---: | ---: |
| Türkiye · January point fit, February–December | 14,028 | 99.05% | 100% | 1 min |
| Europe · January point fit, February–December | 12,024 | 86.39% | 90.23% | 12 min |
| Europe · adaptive rule alone, full year | 13,140 | 82.02% | 90.94% | 12 min |
| Europe · first half fit, July–December | 6,624 | 93.58% | 96.38% | 10 min |
| Europe · weekly reconstruction, full year | 13,140 | 95.37% | 99.44% | 5 min |

**Point fit.** A rounded time supplies a one-minute interval. For each city
we minimize squared distance outside those intervals over latitude and
longitude. The search starts at the input point and moves less than 0.1°
per axis. No geographic record is overwritten. In Türkiye the February–December
baseline of 90.75% became 99.05%. Early Maghrib fell from 191 cases to 7
and late Fajr went from 23 to 24. A fitted point can absorb other effects,
so the result cannot establish which coordinates Diyanet used.

**Adaptive rule.** For European experiments we use 18° and 16° and limit
the distance from the adjusted horizon times. Let N be 24 hours minus the
adjusted daylight duration, in minutes. Let B be the positive part of the
midnight solar depression in degrees minus 18. The caps are 0.20N + 1.8B
for dawn and 0.18N + 1.25B for dusk. The constants are exploratory.

**First half fit.** Use January through June to fit a point. In Europe the
fit skips Fajr, sunrise and Isha from March through September. We estimate
residuals for these three events from spring dates whose modeled night
length is within nine minutes of the target. For July–December, using
the same European dates, the adaptive rule alone reached 83.54%, the
January point reached 89.15% and the spring fit reached 93.58%. The largest
remaining gap was Helsinki Fajr. Dhuhr, Asr and Maghrib each stayed within
one minute in all six cities. The Türkiye variant uses the point alone.

**Weekly reconstruction.** One set of anchors takes every seventh day from
January 1. Dates on this grid use a second grid starting January 4. Each
estimate excludes its target day, but it can use later observations. In
Europe we interpolate the residuals of the three sensitive events between
anchors. Türkiye uses the weekly fitted point alone. This measures calendar
reconstruction and cannot support a claim about future schedules.

These are date splits within the same cities. We inspected full-year
patterns while developing the rules. Independent validation requires
another year or unseen cities. No per-city fit is used in the public calculation API.

## Reproduce the report offline

Use Node.js 24 and the locked dependencies. Save the annual HTML for each
[city](cities.json) as `<id>.html` in a directory outside the repository.
The report links to the source pages, including [Istanbul](https://namazvakitleri.diyanet.gov.tr/en-US/9541/istanbul-prayer-times)
and [Berlin](https://namazvakitleri.diyanet.gov.tr/en-US/11002/berlin-prayer-times).
The site may change the dates it serves. You need a snapshot containing all
of 2027. The analysis never downloads data. Raw calendars are excluded.

```sh
npm ci
npm test
TZ=UTC node research/compare.mjs /path/to/annual-pages
node research/examples.mjs
```

Open `site/diyanet/comparison.html` locally. The self-contained static directory can also
be used as a GitHub Pages artifact. There is no automatic publishing workflow.

- The parser checks the city title, duplicate dates, six clock values, 365
  dates, the 29 printed Ramadan dates and DST transitions. Local civil
  minutes use the city's IANA zone at noon. The difference is calculated
  minute minus published minute. Values crossing midnight keep the day.
- Match rates include missing values in the denominator. The mean absolute
  error and maximum use available results only. The first slot compares
  Fajr against Diyanet Imsak with no ten-minute subtraction.
- Seasons are calendar quarters starting in December, March, June and
  September within 2027. Ramadan and clock-change subsets overlap seasons.
- Each result vector in `site/results.js` contains total, available, exact,
  within one minute, early, late, sum of absolute differences and maximum
  absolute difference. The six vectors follow timetable order.

## High latitudes

Run `node research/high-latitudes.mjs` after building. These 2026 diagnostics
use the raw solar engine, MWL angles, standard Asr and a ten-minute Imsak
lead, before the library applies overnight recovery.

| Place | Isha after midnight | Isha at or after next Imsak | Days needing latitude substitution |
| --- | ---: | ---: | ---: |
| Tromsø | 86 | 1 | 130 |
| Longyearbyen | 139 | 3 | 248 |
| Helsinki | 61 | 0 | 0 |

Counts can overlap. A night crossing midnight can be valid. Inspect adjacent
UTC instants and estimation flags before scheduling. See the [policy notes](../docs/methods.md).

Regenerate the method pages with `node research/pages.mjs` after building.
Run `node research/examples.mjs` to refresh the guide and profile examples.
The site uses only local assets. Its homepage is `site/index.html`.

## Browser calculator

Use Node.js 24 and esbuild 0.28.1 on PATH, or set ESBUILD to its executable.
Run `npm run build:site` to refresh the profile pages, examples and browser
bundle from the same package source. The calculator only reads a catalog
when a visitor selects a local file. See [the input schema](../docs/catalog.md).
