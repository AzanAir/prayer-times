> Historical experiment. See [current seasonal validation](seasonal-validation.md).

[Research guide](README.md) · [Türkçe özet](README.tr.md)

- [Türkiye](#türkiye)
- [Europe](#europe)
- [Reproduction](#reproduction)
- [Summer twilight, isolated from daytime events](#summer-twilight-isolated-from-daytime-events)

# Predicting times without a local timetable

[Interactive comparison](https://azanair.github.io/prayer-times/diyanet/comparison.html) · [Calculations](blind.mjs) · [Offline analysis](compare.mjs)

Each calculation uses the original catalog coordinates. We distinguish
a formula selected after studying the six cities from a transfer test
that fits parameters on five cities and scores the sixth. Neither model
uses the target calendar when calculating times. The published calendar
is needed for scoring. We inspected this sample while designing the models.
No result establishes Diyanet's official policy or performance in other years.

## Türkiye

We tested 15,330 times for seven cities in 2027. We separately checked 14,208
times in 74 other Turkish districts using archived, signed 32-day windows.
The windows fall between 14 December 2026 and 21 January 2027. The districts
are disjoint, but the second sample covers winter only.

| Variant | Annual exact | Winter exact | Annual late dawn | Annual early Maghrib |
| --- | ---: | ---: | ---: | ---: |
| Daily #244 | 13,896 | 13,391 | 26 | 215 |
| Geometric longitude, corrected tilt | 13,915 | 13,403 | 19 | 220 |
| Geometric longitude, mean tilt | 13,912 | 13,418 | 22 | 220 |
| Apparent longitude, corrected tilt | 13,820 | 13,261 | 16 | 235 |
| #244 with 50′ horizon | 13,895 | 13,392 | 26 | 211 |
| Geometric longitude, corrected tilt and 50′ horizon | 13,913 | 13,405 | 19 | 217 |
| #244 rounded to seconds first | 13,979 | 13,478 | 30 | 204 |
| Geometric longitude, corrected tilt and seconds first | **13,997** | **13,490** | 23 | 203 |

The detailed variants use the vendored adhan-js Meeus equations at 00:00
UTC. We retain the same event angles, adjustments and daily transit
calculation so that the comparison isolates the changed solar terms.
Changing the horizon from 0.833° to 50′ had little effect.

Rounding to seconds first changes the minute threshold from 30 to 29.5
seconds. Truncating seconds before rounding leaves the original threshold
unchanged. Always rounding down or up gave just 43.14% or 56.86% exact
respectively. The stronger combined result, 91.30% versus 90.65%, does
not prove a specific rounding convention. A small clock bias can have
the same effect. All tested variants stayed within one minute.

On the other 74 districts, the combined result rose from 94.25% to 94.95%.
Early Maghrib fell from 139 to 129 cases, while late dawn rose from 14 to
20. The package defaults remain unchanged. The earlier 99.05% result
required [January point fitting](README.md) for each target city.

## Europe

Use 18° and 16° angles outside the summer transitions. In the central period
without an 18° dawn, let N be the same-date night estimate in minutes,
1,440 + adjusted sunrise − adjusted Maghrib. Fajr precedes adjusted sunrise
by 18N/D minutes and Isha follows adjusted Maghrib by 16N/D minutes.
We test a lower bound for sunrise equal to the latest adjusted Maghrib
of the year minus 19 hours on the UTC axis. This enforces at least five
hours for N during that period. It primarily affects Helsinki. Removing
this constraint increased the maximum absolute difference from 5 to 10
minutes for the fixed D = 89 model.

The outer boundaries are crossings of modeled solar midnight depression.
We interpolate UTC clock minutes linearly between each crossing and the
first or last day without an 18° dawn. For the shared formula, x is latitude
in degrees minus 52. The exploratory thresholds in degrees follow below.

| Event | Spring | Autumn |
| --- | ---: | ---: |
| Dawn | 26.75 − 0.15x | 27.5 − 0.07x |
| Isha | 26 | 25.75 − 0.10x |

These rounded coefficients and the tested denominators were chosen after
examining the sample. The formula has no city IDs or per-city adjustments.
It is scoped to the six study locations and 2027.

| Model | Exact | Within ±1 min | Maximum |
| --- | ---: | ---: | ---: |
| Earlier fixed control | 81.59% | 90.03% | 10 min |
| Shared thresholds, D = 88 | 82.98% | 93.12% | 6 min |
| Shared thresholds, D = 89 | 83.37% | 91.79% | 5 min |
| Shared thresholds, D = 90 | 82.01% | 90.69% | 6 min |
| Other five cities, mean D and latitude-based thresholds | 82.61% | 90.20% | 7 min |
| Other five cities, latitude-based D and thresholds | 81.32% | 88.12% | 7 min |

The transfer test estimates D and the four crossing angles using only
the other cities' [seasonal diagnostics](seasonal.md). It repeats the split
for all six targets. The latitude regressions use a slope and intercept.
The control with mean D and mean angles reached 82.72% exact but missed
by up to 12 minutes. Predicting the angles from latitude reduced that
worst error. The choice of loss matters. D = 88 had more results within
one minute, while D = 89 had the smallest maximum among the shared rules.

### June through August

With D = 89, all six slots together reached 68.09% exact and 79.02% within
one minute. The two difficult slots need their own denominators.

| Event | Exact | Within ±1 min | Maximum |
| --- | ---: | ---: | ---: |
| Dawn | 92 / 552 (16.67%) | 35.51% | 5 min |
| Isha | 136 / 552 (24.64%) | 39.86% | 5 min |

### Can a single D put every dawn within one minute?

For 21 June, take modeled adjusted sunrise R, printed dawn T and the
unrounded night N. To allow a one-minute difference after rounding, the
continuous prediction must lie within 1.5 minutes of T. Thus D must lie
between 18N/(R − T + 1.5) and 18N/(R − T − 1.5), with ties relaxed.

Paris requires 92.69–95.95 and Stockholm requires 83.24–87.14. These
intervals do not intersect. One shared D cannot satisfy this target under
the tested horizon model. Even nearby latitudes differ. Berlin requires
90.75–94.18, Amsterdam 86.00–89.06. A different model could produce
different bounds. The [weekly replay](seasonal.md) achieves a one-minute
maximum using local observations across the year.

## Reproduction

Follow the [offline study instructions](README.md). The annual analysis
prints each model's total, available, exact, within one minute, early, late,
sum of absolute errors, maximum absolute error, late dawn and early Maghrib.
The secondary winter sample is a separate internal verification using
signed archives. The source calendars are excluded from this repository.

## Summer twilight, isolated from daytime events

The annual rate includes four other events. Restricting the six European
cities to Fajr and Isha in June–August 2027 gives 1,104 observations. The
fixed D = 88 rule matched 219 exactly and 536 within one minute. Choosing
D on the other five cities instead reduced coverage within one minute to
415 and raised the maximum error from six to eight minutes.

We then used June in each city to select D from 80 to 100 in steps of
0.5. We ranked candidates by one-minute coverage, then absolute error,
maximum error and exact matches. We froze each choice for July and August.

| July–August twilight | Exact | Within one minute | Maximum |
| --- | ---: | ---: | ---: |
| Shared D = 88 | 141 / 744 | 364 / 744 | 6 min |
| Local June fit | 377 / 744 | 631 / 744 | 4 min |

This is a time split within a previously explored sample. It requires a
local calendar and does not establish a transferable rule. This historical comparison uses D = 88. Run `node research/summer.mjs /path/to/annual-pages` for
the city results and the in-sample diagnostic.
