# Testing the summer transition near 44° N

[Research guide](README.md) · [Türkçe özet](README.tr.md)

- [2027 holdout](#2027-holdout)
- [What remains uncertain](#what-remains-uncertain)
- [Separate country classification check](#separate-country-classification-check)
- [Archive-wide replay of the 22.20° hypothesis](#archive-wide-replay-of-the-2220-hypothesis)
- [Residuals and limitations](#residuals-and-limitations)

The earlier [regional comparison](regional-validation.md) ruled out the
44.25° switch. Before reading eight new annual calendars we recorded three
latitude cutoffs and two solar-depth cutoffs. The coordinates remained
fixed. All eight places were in groups using the 16° winter convention.
All 496 January and December noon-to-Isha intervals were within one minute
at 16°. The source was the [Diyanet annual calendar](https://namazvakitleri.diyanet.gov.tr/).

## 2027 holdout

We scored the 92 days from May through July for Fajr and Isha together.
A profile wins by matching more of those 184 clock readings within one
minute. Full-year results use all six local times and check UTC order.

| Place | Latitude °N | Minimum night depth ° | Direct matches | Seasonal matches |
|---|---:|---:|---:|---:|
| Gračac | 44.297765 | 22.26534 | 184 | 92 |
| Savona | 44.309589 | 22.25351 | 184 | 89 |
| Augusta, Maine | 44.332712 | 22.23039 | 184 | 88 |
| Cernavodă | 44.339570 | 22.22353 | 184 | 88 |
| Barrie | 44.353668 | 22.20944 | 184 | 87 |
| Rodez | 44.359094 | 22.20401 | 184 | 88 |
| Cuneo | 44.386982 | 22.17612 | 89 | 184 |
| Stayner | 44.418330 | 22.14477 | 84 | 184 |

| Start the seasonal profile when | Profiles correct | Exact times | Within one minute out of 17,520 |
|---|---:|---:|---:|
| Previous default | 6/8 | 16,215 | 17,325 |
| Latitude ≥ 44°18′ | 3/8 | 15,898 | 17,040 |
| Latitude ≥ 44°20′ | 5/8 | 16,066 | 17,231 |
| Latitude ≥ 44°24′ | 7/8 | 16,274 | 17,425 |
| Minimum depth ≤ 22.25° | 4/8 | 15,991 | 17,135 |
| Minimum depth ≤ 22.20° | 8/8 | 16,338 | 17,520 |

## What remains uncertain

The model computes night depth as 90° minus latitude minus the solar
declination. Taking the minimum across 2027 makes the 22.20° rule
equivalent to a latitude of approximately 44.36310°. Any single switch
above 44.359094° and up to 44.386982° fits these eight catalog points.
This sample cannot establish whether the calendar uses a fixed latitude,
solar depth or another convention.

As a sensitivity check, we scanned ±0.15° around each point in 0.00025°
steps and required a single longitude compatible with all 730 rounded
sunrise and sunset readings. For Barrie the compatible latitude range was
44.37817°–44.38042° and for Rodez it was 44.36509°–44.36584°. Both would
cross the candidate cutoff even though the direct model fits their
twilight times better. These inferred ranges depend on the solar model.
They are not official coordinates. No location or summer rule was changed.

## Separate country classification check

With a supplied country code the experimental calculation selects 17°
Isha below a country group maximum of 45° N. At or above it the existing
northern model is retained. The classification is generated from the
complete local catalog, grouping labels by code before taking maxima.
The data use XK for Kosovo. Catalog groups for Chechnya and Crimea use
RU and UA respectively. The historical Netherlands Antilles label in
this snapshot covers Curaçao. Review the mapping before regenerating.

```sh
node research/build-country-groups.mjs ../location-catalog/locations.json
```

On the previous 70 locations, the count within one minute rose from
147,788 to 151,803 of 153,300. Only Isha changed, in 11 places. No
location lost matches within one minute. This is a retrospective replay.
Of 8,489 catalog rows, 6,038 were inside the experimental region and
2,451 were outside it. The 595 changed locations passed 217,175 daily
ordering checks in 2027. That catalog sweep measures consistency rather
than agreement with an official calendar.

## Archive-wide replay of the 22.20° hypothesis

We deduplicated the local annual tables by location and date, checking
that repeated clocks agreed. We used one catalog point per location and
its country code. Türkiye and the 17° groups retained their defaults.
For the 16° groups we compared the country-aware default with a selection
made once per location and year. We used `seasonal-16` if
`minimumNightDepth(year, latitude) <= 22.20` and `solar-16` otherwise.
The [research implementation](summer-trial.mjs) scans each UTC day.
The comparison uses the six local clock readings and checks UTC order
separately. No coordinates or per-city adjustments were fitted in this run.

| Archive | Readings | Default exact | Trial exact | Default ±1 min | Trial ±1 min |
|---|---:|---:|---:|---:|---:|
| 2027, 78 complete years of city data | 170,820 | 159,303 | 159,880 | 169,128 | 170,016 |
| December 2026, 8–9 days per city | 3,822 | 3,567 | 3,567 | 3,774 | 3,774 |

In 2027 the trial gained 888 readings within one minute across Halifax,
Belgrade, Montélimar, Ravenna, Vicenza, Koper, Cuneo and Stayner. No
location's exact or one-minute count fell. Of 804 readings outside one
minute, 762 were in Winnipeg (up to 60 minutes) and 42 in Reykjavík
(two minutes). All 48 December 2026 outliers were in Winnipeg.

This replay includes previously calibrated points and the eight places
used to compare cutoffs. The December sample cannot validate a second
summer. This study initially led to a 22.20° cutoff. A [six-location follow-up](profile-trial.md#threshold-replay) moved the experimental default to 22.18°. A second replay of all archived clocks reproduced the trial counts. The explicit solar and seasonal overrides remain available.

## Residuals and limitations

**Reykjavík.** The current catalog position produced 42 differences of two
minutes (38 dawn, four Isha). At the local GeoNames settlement point
64.13548° N, 21.89541° W, 2,088 of 2,190 readings matched exactly and
all were within one minute. Independently, 49 January–February dates
with unclipped sunrise and sunset constrained a trial position near
64.13543° N, 21.90349° W. On March–December dates alone, 1,790 of 1,836
readings matched exactly and all were within one minute. This supports
coordinate sensitivity. It does not identify an official reference point.
The catalog and engine contain no city-specific correction.

**Winnipeg.** On January 1–March 13 and November 7–December 31, 2027,
all six estimates were 59 or 60 minutes later than the archived clocks.
The local IANA 2026e runtime reports UTC−05:00 throughout the year.
[Manitoba's time change notice](https://www.gov.mb.ca/timechange/index.html)
confirms that the province did not schedule the November 2026 rollback.
The discrepancy is consistent with the older winter offset in the
archive. Keep the IANA offset, avoid changing the solar calculation,
and report these 762 differences in the unfiltered comparison.
