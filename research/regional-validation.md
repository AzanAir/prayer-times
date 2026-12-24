# Testing the regional Isha angle and summer transition

We selected ten new places and froze the predictions before requesting
their calendars. Nine annual tables for 2027 were available from
[Diyanet](https://namazvakitleri.diyanet.gov.tr/). The Monaco request
returned HTTP 500 and was not repeated. The results below exclude it.
No coordinates were fitted for the scores.

## Winter angle

The predictor selects 16° if the northernmost point in the catalog's
country group reaches 45° N, otherwise 17°. January and December provided
62 Isha minus Dhuhr intervals per place. Subtraction cancels a shared
clock offset. All 558 predictions were within one minute and the other
angle matched none. Five groups were absent from the previous study:
Romania, Andorra, Russia, Malta and Slovenia.

Together with the [earlier study](global-validation.md), all 70 places in
30 groups agree with this classification. The highest catalog maximum
among the 17° groups is 44.117760° and the lowest among the 16° groups is
45.052791°. Any cutoff above the former and at or below the latter
produces identical classifications. The data do not establish an official
45° rule. Catalog coverage and the definition of a country group matter.

## Summer transition

Among the seven 16° places, we predicted full seasonal adjustment from
44.25° north. May through July supplied 184 Fajr and Isha readings per
place. The counts below are within one minute. Both 17° places were
excluded from this comparison.

| Place | Latitude | Winter angle | Predicted summer | Direct 16° | Seasonal 16° |
|---|---:|---:|---|---:|---:|
| Andorra la Vella | 42.504294 | 17° | Direct | — | — |
| Birkirkara | 35.896208 | 17° | Direct | — | — |
| Forlì | 44.221770 | 16° | Direct | 184 | 96 |
| Medgidia | 44.246235 | 16° | Direct | 184 | 95 |
| Ovidiu | 44.258136 | 16° | Seasonal | 184 | 94 |
| Kingston, Ontario | 44.263277 | 16° | Seasonal | 184 | 97 |
| Sestri Levante | 44.272637 | 16° | Seasonal | 184 | 91 |
| Cherkessk | 44.283781 | 16° | Seasonal | 184 | 91 |
| Koper | 45.540428 | 16° | Seasonal | 53 | 184 |

The switch predicted only three of seven profiles correctly. In a separate
sensitivity check we varied latitude in 0.00025° steps and looked for a
single longitude compatible with all rounded sunrise and sunset clocks.
Kingston could lie below the proposed switch. Ovidiu, Sestri Levante and
Cherkessk remained above it under this model. These are model estimates,
not published reference coordinates.

## Annual replay

| Calculation | Exact | Within one minute |
|---|---:|---:|
| Existing defaults | 17,993 / 19,710 | 18,849 / 19,710 |
| Frozen 45° and 44.25° predictions | 18,440 / 19,710 | 19,347 / 19,710 |

Cherkessk and the earlier Ravenna observation bracket a possible common
switch above 44.283781° and at or below 44.414220°. A retrospective
44.30° switch brings all 19,710 readings within one minute. It was chosen
after observing the data, so it has no independent validation here.
Neither cutoff is applied automatically.

For offline replay, build the library and import `validateRegion` from
[regional-validation.mjs](regional-validation.mjs). Supply a point with
latitude, longitude, IANA timezone and country maximum latitude (`maxLat`),
and a year of chronological records with ISO date and six local clocks
in Fajr, sunrise, Dhuhr, Asr, Maghrib, Isha order. The scorer checks every
date and UTC sequence. It is intended for non-Türkiye samples where both
physical angles exist throughout the year.
