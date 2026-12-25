# Why do European summer times diverge?

[Research guide](README.md) · [Türkçe özet](README.tr.md)

- [What the entries show](#what-the-entries-show)
- [A model that explains the pattern](#a-model-that-explains-the-pattern)
- [What the score means](#what-the-score-means)
- [Can one coordinate pair explain every Turkish minute?](#can-one-coordinate-pair-explain-every-turkish-minute)

This is a reconstruction of six 2027 calendars, not an official description
of Diyanet practice. The [offline experiment](seasonal.mjs) and
[report](https://azanair.github.io/prayer-times/diyanet/comparison.html) use the same local snapshots as the
[annual study](README.md). No calibration is applied to the library or backend.

## What the entries show

We estimated the dates when the Sun never reaches 18° below the horizon
using the daily solar model and an effective point fitted for each city.
The following diagnostics use the full sample to describe the pattern.
These points are model parameters, not verified Diyanet coordinates.

| City | No 18° dawn | Days | 16° dusk still possible | Ratio compatible |
| --- | --- | ---: | ---: | ---: |
| Berlin | May 19 – Jul 26 | 69 | 21 | 69 |
| Helsinki | Apr 22 – Aug 22 | 123 | 12 | 118 |
| Paris | Jun 13 – Jul 1 | 19 | 19 | 19 |
| Amsterdam | May 19 – Jul 25 | 68 | 22 | 68 |
| London | May 23 – Jul 21 | 60 | 26 | 60 |
| Stockholm | Apr 24 – Aug 19 | 118 | 13 | 118 |

Let A be the printed interval from Imsak to sunrise and B the interval
from Maghrib to Isha. If the underlying durations are proportional to
18 and 16, four independently rounded times permit |8A − 9B| ≤ 17 minutes.
452 of 457 city-days satisfy this necessary condition. This check alone
cannot identify the algorithm. All five exceptions occur in Helsinki.
In Paris the evening angle remains possible throughout these 19 days.
A fallback triggered only when the evening angle is unavailable misses
the joint change in the two slots.

## A model that explains the pattern

1. Outside the transition periods, compute dawn at 18° and dusk at 16°.
2. In the central period above, define N as 1,440 minutes plus adjusted
   sunrise minus adjusted Maghrib on the same UTC axis. Estimate A = 18N/D
   and B = 16N/D. Fit the common scale by the median of normalized intervals.
   The fitted D ranges from about 85.6 to 94.0. Berlin and Amsterdam have
   similar latitudes but visibly different coefficients.
3. Interpolate the unrounded clock minute linearly over each shoulder.
   The inner boundary is the first or last day without an 18° dawn. Fit
   separate outer boundaries for dawn and dusk, in eighth-day increments.
   The fit penalizes errors beyond half a minute. It also uses a small
   squared-error term to settle near ties.
4. When at least three central observations show sunrise more than 0.8
   minutes later than modeled, interpolate lower bounds for sunrise and
   dawn across these anchors. This handles a plateau seen in Helsinki.
   The reason for that plateau is unknown.

## What the score means

| Experiment | Dates scored | Exact | Within ±1 min | Maximum |
| --- | --- | ---: | ---: | ---: |
| Fixed parameters, no local fit | All year | 81.59% | 90.03% | 10 min |
| Fit January–June, mirror spring night length in autumn | July–December | 93.77% | 96.44% | 11 min |
| Weekly reconstruction | All year | 97.45% | 100% | 1 min |
| Weekly reconstruction | June–August | 96.26% | 100% | 1 min |

The fixed control uses D = 90 and 27°/26° midnight depression at the
outer boundaries. These thresholds were chosen after inspecting the sample.
The forward experiment uses no observations after June to fit parameters.
It cannot recover the autumn boundary reliably.

In the weekly experiment, fit on every seventh day starting January 1.
For targets on this grid, fit on a separate grid starting January 4.
Each prediction excludes its own date. This yields 12,805 exact entries
among 13,140. During summer, 505 of 552 dawn times and 510 of 552 dusk
times match exactly. Of these summer observations, 34 dawn estimates were
late and 27 dusk estimates were early. Each missed by one minute.

Repeating the fit for all seven anchor weekdays and scoring only the six
other weekdays gives 76,754 exact matches across 78,840 repeated comparisons.
Every absolute difference was at most one minute. These are repeated tests
of the same 13,140 entries. The model was developed after inspecting this
year. Weekly reconstruction needs local observations across the year,
including later dates. A different year remains untested.

## Can one coordinate pair explain every Turkish minute?

The [interval test](rounding.mjs) uses the original #244 formula. Let P
be unrounded noon at longitude zero and T the printed UTC minute. A fixed
east longitude λ must satisfy |P − T − 4λ| ≤ 0.5 every day. The spread
of P − T cannot exceed one minute. We allow both endpoints.

| City | Required noon adjustment spread (seconds) | Incompatible constraint |
| --- | ---: | --- |
| Ankara | 59.115 | Latitude |
| Antalya | 60.457 | Longitude |
| Diyarbakır | 59.829 | Latitude |
| Erzurum | 60.221 | Longitude |
| Istanbul | 60.024 | Longitude |
| Kütahya | 60.231 | Longitude |
| Trabzon | 60.733 | Longitude |

For the two remaining cities we allow the full longitude interval from
noon for each individual event. With nonnegative solar declination, the
hour angle of a negative solar altitude increases with northern latitude.
Invert the possible unrounded intervals for dawn, sunrise, sunset and dusk
over 35.5°–42.5°. Ankara requires both ≥39.939835° and ≤39.938789°.
Diyarbakır requires both ≥37.918642° and ≤37.905467°. Even the relaxed
intervals are disjoint.

The conclusion applies to this formula, fixed coordinates, adjustments,
nearest-minute rounding and the archived calendar. It does not identify
the cause of residual sub-minute differences. All 15,330 Turkish entries
were already within one minute at catalog coordinates. See the [January
fit](README.md) for a date-separated test.
