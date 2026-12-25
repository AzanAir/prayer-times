# Global validation

[Research guide](README.md) · [Türkçe özet](README.tr.md)

- [What the tests measure](#what-the-tests-measure)
- [Date line](#date-line)
- [Independent comparison against Diyanet](#independent-comparison-against-diyanet)
- [Coverage results](#coverage-results)
- [Follow-up on regional Isha conventions](#follow-up-on-regional-isha-conventions)

## What the tests measure

The offline sweep checks six consecutive UTC instants per local date,
including the transition from the preceding December 31, and the civil
date of solar noon. An exception interrupts the sequence. A successful
row says nothing about agreement with a published calendar. Unsupported
experimental profiles are counted separately.

Use a fresh output directory for each build and dataset. Each file
contains exceptions for a batch of up to 20 locations, with counts and
the first affected date per failure type. A zero-length array means all
checks in that batch passed. The input is a JSON array with unique
identifiers and latitude, longitude and IANA timezone fields.

```sh
npm run build
node research/global-audit.mjs /tmp/annual-2027 locations.json 2027 all
node research/global-audit.mjs /tmp/annual-core locations.json 2024,2025,2026,2028,2029,2030 core
```

The all-method run covers the 21 standard methods and the experimental
profile. The core run covers MWL and the experimental profile. These tests
use the default school and night rules. Ramadan boundaries are tested
separately. No calendar lookup occurs during calculation.

## Date line

A polar fallback used the input date as the UTC ephemeris date even when
the regular calculation had shifted solar noon to another UTC date.
Near the date line this could place sunrise after noon. The fallback now
aligns the solar transit with the requested local date before deriving
sunset and the following sunrise. In Uelen this removed 13 ordering
failures in 2027. Short nights can still trigger the separate ten-minute
pre-dawn guard in other years.

## Independent comparison against Diyanet

We selected eight new locations, then four additional locations to
check a possible difference in the Isha angle. We compared the current
catalog positions against the annual tables on the
[Diyanet website](https://namazvakitleri.diyanet.gov.tr/). We did not fit
the points to these calendars. The unit is a single local clock reading,
using the shorter distance around a 24-hour clock.

| 2027 sample | Readings | Exact | Within one minute | Maximum (min) |
|---|---:|---:|---:|---:|
| Madrid | 2,190 | 1,566 | 1,825 | 9 |
| Denver | 2,190 | 2,100 | 2,190 | 1 |
| Halifax | 2,190 | 1,724 | 2,080 | 17 |
| Edinburgh | 2,190 | 1,691 | 2,190 | 1 |
| Lisbon | 2,190 | 1,779 | 1,825 | 8 |
| Reykjavík | 2,190 | 1,533 | 2,148 | 2 |
| Boston | 2,190 | 2,043 | 2,190 | 1 |
| Barcelona | 2,190 | 1,730 | 1,825 | 9 |
| Palermo | 2,190 | 2,072 | 2,190 | 1 |
| Tirana | 2,190 | 1,562 | 1,825 | 10 |
| Marseille | 2,190 | 1,886 | 2,190 | 1 |
| Sarajevo | 2,190 | 1,807 | 2,190 | 1 |
| Total | 26,280 | 21,493 | 24,668 | 17 |

A separate December 24–31, 2026 check yielded 484 exact and 544 within
one minute out of 576 readings. Eight days do not establish full-year
transfer. The earlier [37-city comparison](seasonal-validation.md)
includes fitted coordinates and is reported separately.

### Why the Isha angle stayed unchanged

For Madrid, Lisbon, Barcelona and Tirana, the 16° model missed all 1,460
Isha readings by more than one minute. At 17° all 1,460 were within one
minute. Palermo, Marseille and Sarajevo showed the reverse pattern on
all 1,095 nights. Latitude alone does not explain the split. Calendar
agreement alone cannot establish the authority's chosen rule. The
calculation has no city-specific exceptions.

Halifax accounted for 110 additional readings outside one minute at
dawn and nightfall. Reykjavík accounted for the other 42, all two minutes
away. The holdout is geographically selective and cannot establish a
worldwide accuracy rate.

## Coverage results

The 2027 audit used 8,489 catalog rows and a separate sample of 2,541
GeoNames locations. The sets may overlap. The sample combined populated
directional extremes, a settlement near the bounding-box center, capitals
and the largest reported population per country or territory. It included
US states and selected subdivisions of Canada, Russia, Brazil, Australia,
China and India. It is not population weighted.

| Dataset | MWL complete | MWL exceptions | Experimental complete | Experimental exceptions | Outside experimental scope |
|---|---:|---:|---:|---:|---:|
| Catalog, 2027 | 8,476 | 13 | 6,017 | 21 | 2,451 |
| World sample, 2027 | 2,533 | 8 | 1,070 | 27 | 1,444 |
| World sample, 2024–2030, location-years | 17,708 | 79 | 7,490 | 189 | 10,108 |

Across all profiles, 35 catalog locations and 56 world sample locations
had at least one exception or ordering problem in 2027, excluding
unsupported profiles. A separate diagnostic replay of 29 affected MWL
locations over seven years preserved all six events in order when the
pre-dawn reminder was excluded from the collision check. On 151 nights
the gap was only one to ten minutes. The default guard remains in place.
Other methods with a fixed delay after sunset can place Isha after the
next Fajr. Suppressing a reminder would not resolve those cases.

## Follow-up on regional Isha conventions

We compared January and December 2027 Isha minus Dhuhr against the same
interval calculated at 16° and 17°. This cancels an offset shared by both
clocks. The full-year comparison still uses all six local clock readings.
The [2022 joint calendar statement](https://camiahaber.com/2022/12/08/igmg-din-istisare-kurulundan-ortak-takvim-aciklamasi/)
describes 16° Isha. It does not specify a complete country mapping.

We tested whether the northernmost catalog point for a country reaches
45° N. We predicted 16° for that group, 17° otherwise. Before downloading
the eight additional calendars we recorded 16° for Dubrovnik, Belgrade
and Naples and 17° for Podgorica, Sofia, Athens, Skopje and Porto.
All eight predictions matched the winter intervals. This is a catalog
proxy, sensitive to omissions and overseas territories. It is not a
verified Diyanet decision rule.

For the 16° group we separately tested full seasonal transitions from
44.5° north. Ordinary solar angles were used below that latitude.
Türkiye retained its existing model. All 17,520 readings for the eight
new places were within one minute, including Belgrade. The previous
12-city sample improved from 24,668 to 26,238 within one minute out of
26,280. The 37-city benchmark was unchanged.

The independent boundary check disproved a universal 44.5° switch.
Zadar (44.12°) matched direct angles. Ravenna (44.41°) had 102 readings
outside one minute under that rule. A separate replay with a full
transition removed all 102. Montélimar (44.55°) matched the full
transition. No automatic switch was added during that trial. See the [subsequent archive replay](summer-cutoffs.md) for the current model.
Callers can opt into a verified profile via the [method guide](../docs/methods.md).

The new checked overnight function was replayed on the 29 MWL sites
flagged in 2024–2030. It identified the same 151 short nights as the
diagnostic run and left the six events in order. This opt-in path does
not change current client schedules.

Vicenza (45.55°) also matched the full transition. Across the four
boundary checks the preselected rule yielded 8,658 of 8,760 readings
within one minute. Across all 61 locations in 25 country groups it
yielded 132,684 of 133,590, versus 128,939 with default settings.
The winter angle predictions matched all 3,782 noon-to-Isha intervals
within one minute. The total includes development samples and is not
an estimate of out-of-sample worldwide accuracy.
