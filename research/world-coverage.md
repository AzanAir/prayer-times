# World estimates and 2027 calendar comparison

The [annual export check](calendar-audit.md#annual-diyanet-exports-checked-on-28-december-2026) supersedes the original comparison for five districts. The [paired CSV](../site/calendar/review/annual-clock-refresh.csv) retains both versions. The study below uses the original archive.

The opt-in [world profile](../docs/diyanet.md#opting-into-world-estimates)
uses the same country rule across six continents. The default regional
estimator retains its existing scope. No city-specific correction, provider
ID, or downloaded calendar is part of the estimator.

## Reproduce locally

After `npm run build`, use local files only. The first command checks March 20,
June 21, September 23 and December 22. The second checks every day. Add
private reference files to either command for the separate annual comparison.

```sh
node research/world-coverage.mjs ../location-catalog/locations.json
node research/world-coverage.mjs --annual ../location-catalog/locations.json
node research/world-coverage.mjs ../location-catalog/locations.json controls.json valid.json observed.json
```

[Country totals](world-coverage-2027.csv) correspond to the third command.
The continent assignment follows [the existing study](continent-groups.mjs),
including Türkiye in Asia and Russia in Europe. The catalog contains 204
country or territory codes. 170 have multiple locations. There are no
Antarctic rows. Multiple points can refer to districts of one city.

## Calculation coverage

All 8,490 locations were attempted. With Harstad and Posio updated,
the four dates produced 33,911 schedules and 49 explicit failures. For each existing successful country-aware result
the integration test compares the full event object with world mode.

In the original annual run before those corrections, across all 3,098,850 location-days, 3,093,616 resolved. 8,461 locations
resolved every day. The remaining 29 accounted for 5,234 missing schedules
where required solar events or seasonal estimates could not be resolved.
No successful dawn preceded or coincided with the last successful Isha.
These checks concern calculation behavior. No accuracy or annual agreement
can be inferred from them.

## Calendar comparison

The local archives held 78 controls, 445 further locations and 184 additional
rows. All 85 overlapping annual schedules agreed on all 365 days. The replay
compared six clocks per day for the resulting 622 distinct locations,
including previously studied examples. It covers 101 country or territory
codes, 67 with multiple points. There is no calendar comparison for 103 codes.
The annual table takes precedence where Santa Teresa’s shorter monthly table differs. Two Turkish-language tables were parsed by full civil date. The observations are neither random nor independent of earlier calibration.

| Region | Codes with multiple locations / all | Locations | Resolved on all four dates | Codes with a reference | Reference locations | Clocks within one minute / compared |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Africa | 45 / 51 | 402 | 402 | 12 | 20 | 41,610 / 43,800 |
| Asia | 45 / 51 | 2,241 | 2,241 | 30 | 223 | 459,432 / 488,370 |
| Europe | 42 / 47 | 4,344 | 4,319 | 40 | 288 | 628,679 / 630,720 |
| North America | 21 / 30 | 816 | 815 | 9 | 54 | 117,498 / 118,260 |
| Oceania | 5 / 13 | 266 | 266 | 3 | 18 | 33,930 / 39,420 |
| South America | 12 / 12 | 421 | 418 | 7 | 19 | 41,610 / 41,610 |

Of 1,362,180 clock comparisons, 1,233,453 matched exactly and 1,322,759 were
within one minute including exact matches. The absolute difference wraps at
midnight because reference rows supply clock labels. This metric cannot
establish event dates. Fields for clock differences in the CSV apply only
where `clocks` is positive.

The maximum difference of 134 minutes occurred at dawn in Aihui, Heihe
on July 14. The other five events were within one minute. That pattern
does not justify moving the coordinates or changing the time zone.
Australia, Canada, Georgia and Mongolia had maximum differences near an
hour. The [earlier trial](profile-trial.md) discusses clock conventions.
No time zone was inferred from the reference clocks.

## Supplemental points

The world test also exercises a second geographic point for 31 of the 34
single-location codes using GeoNames cities500. These include six Asian
and four European codes. Districts count as distinct points. For VA, PN
and NU the file supplied no second qualifying settlement in the same zone
with at least 500 residents and at least 1 km separation. Of 11,315
additional location-days, 11,045 resolved. Upernavik accounted for all
270 unresolved days. These fixtures have no Air IDs and are excluded
from both the catalog totals and the calendar comparison.

## Additional offline checks

The reference extension adds twelve complete local annual tables. The Namir
calendar diverges by about an hour. Raw metrics include it. A malformed
Galena table with invalid clock labels remains excluded. A separate set of
verified short windows supplied 2,872 location-days at 83 additional points
in Germany and Türkiye. All 17,232 UTC minutes were within one minute,
16,242 exact. These windows span December 2026 and January 2027 and are
excluded from the annual metrics.

Run the following after building, using the same private inputs as above.

```sh
node research/world-coverage.mjs --annual --nearest-latitude ../location-catalog/locations.json controls.json valid.json observed.json
node research/calendar-differences.mjs ../location-catalog/locations.json controls.json valid.json observed.json
```

The optional latitude search supplied the 5,234 missing schedules. The
shortest interval from Isha to the next Fajr among the 29 affected points
was 64 minutes. The largest day-to-day change of a UTC event clock was
99 minutes. This tests ordering only. No annual calendar in the sample
covers those 29 points.

The second command reports signed minute differences (estimate minus
reference) for days with at least one absolute difference above one minute.
Of 7,678 such days, 5,308 at 18 locations had all six clocks shifted in
one direction by 59–61 minutes. For 221 days only dawn diverged. The
remaining 2,149 days include mixed effects. No shift is subtracted.

At Aihui, the 38 dawn outliers run from July 13 through August 19.
The fixed-declination calculation agreed with the calendar within one
minute on the 37 flagged dates starting July 14. It gave no time on July 13.
Both [PyEphem](../site/calendar/review/returning-dawn.json) and
[DE421](../site/calendar/review/returning-dawn-jpl.json) found no physical
−18° crossing on the nights preceding July 13 and 14. The first rising
crossing was at 23:55 on July 14 local time for the July 15 morning. The alternative column
is diagnostic only, evaluated on flagged dawns where a regional profile
is available. A blank signifies no comparison. Selecting the closer
value after seeing the calendar would bias the measured score.

For new reference locations with unresolved solar dates the differences
report emits an `unresolved` row with blank minute differences. These
rows do not count as matches. The annual coverage report records them
under `missingDays`. The latitude substitution run remains separate.

## Expanded 2027 comparison with seasonal polar estimates

The earlier 622-location sample above is retained for comparison. Add 102
complete calendars and the 308 usable dates at Nuuk. The only allowed gap
in the partial archive is May 31 through July 26, inclusive. The source
truncated the Maghrib field on those dates. The replay excludes all six
clocks on those 57 dates and reports them as excludedDays.

```sh
node research/world-coverage.mjs --seasonal ../location-catalog/locations.json controls.json valid.json prior184.json annual.json nuuk-partial.json
```

All 204 codes contributed 725 distinct points, 264,568 days and 1,587,408
clocks. Using the same observations, nearest-latitude scored 1,544,246
within a minute. Seasonal scored 1,545,942, including 1,437,741 exact.
Only Longyearbyen changed. The 2027 calendar informed model development
and is not independent validation. On February 11 one previously exact
proxy Isha moved from 18:49 to 18:50. No former match within a minute
fell outside that interval. See the [polar trial](../docs/rules.md#polar).

The archive still differs from the civil clock at Havana after March 13.
[IANA 2026f](https://www.iana.org/time-zones/releases/2026f) keeps Havana
at UTC−4 until November 7. We retained the raw differences. Alternative
city points reduced the number of differences above one minute in Prague
and Tallinn but increased them in Abuja. We did not relocate catalog points.

## Northern follow-up with 25 additional calendars

The counts below describe the earlier daily approximation. See the
[independent solar review](independent-solar.md) for the revised horizon
trial and the new 750-location replay.

After building, run the following command using the private northern
archive. The script checks the 2027 dates and UTC order. It expects
either a full year or the documented Inuvik gap from May 1 to August 14,
where 106 Maghrib cells were truncated. Exact and one-minute counts are
computed on the same 54,114 clocks. Longyearbyen is outside this sample.

```sh
node research/polar-reference.mjs ../location-catalog/locations.json polar2027/annual.json
```

| Reference before catalog corrections | Seasonal | Seasonal with horizon test |
| --- | ---: | ---: |
| Catalog, all 25 pairings | 50,771 | 50,932 |
| Catalog, excluding the Kirovsk mismatch | 50,714 | 50,875 |
| Harstad town point alone (2,190 clocks) | 2,189 | 2,190 |
| Posio town point alone (2,190 clocks) | 2,179 | 2,189 |

The longer autumn transition prevented 178 misses and introduced 17.
Of the latter, ten were in Bodø, three each in Harstad and Posio, and
one in Narvik. No schedule changed across the original 725 locations.
The new calendars informed the trial and cannot validate it independently.

The angular depth of the last physical dawn at the catalog points is
only 0.0095° beyond 18° at Harstad and 0.0048° at Posio. At the
[Harstad](https://www.geonames.org/3153823/harstad.html) and
[Posio](https://www.geonames.org/640893/posio.html) settlement points,
that day no longer reaches 18°. The model uses the previous night,
changing the fraction transferred throughout summer. The revised catalog uses those settlement points. The actual Diyanet
calculation points remain unverified.

The [Murmansk region Kirovsk](https://www.geonames.org/548391/) and
[Leningrad region Kirovsk](https://www.geonames.org/548392/kirovsk.html)
are different towns. The [Diyanet 16010 calendar](https://namazvakitleri.diyanet.gov.tr/en-US/16010/prayer-time-for-kirovsk)
uses the Leningrad comparison point in [the replay](calendar-point.mjs).
The archive retains its original lookup key NMV5Q. Include the official
district URL in this record so the replay can verify the source. No saved
catalog ID is assigned to the Leningrad point.

On 27 December 2026 the provider showed astronomical sunrise at 09:58,
sunset at 15:55 and the solar Qibla alignment at 12:00. An independent
PyEphem calculation gave 09:58, 15:56 and 12:00 for Leningrad. At the
catalog point in Murmansk Oblast the Sun stayed below the horizon.
Both towns use Europe/Moscow. This distinguishes the towns without
assuming the provider's exact coordinates.

### Current replay with reviewed Bodø and Murmansk points

The raw 2027 comparison uses 749 catalog points plus the Leningrad
reference. We checked 273,587 location-days. The two gaps below remain
excluded. The catalog coverage pass still tests NMV5Q at its own position.

| Policy | Exact | Within one minute | Total |
| --- | ---: | ---: | ---: |
| seasonal | 1,483,215 | 1,599,745 | 1,641,522 |
| seasonal-horizon | 1,461,167 | 1,584,419 | 1,641,522 |

Relative to the 0.3.0 and 1.4.0 replay, the Kirovsk correction accounts
for 2,133 and 2,129 additional matches within one minute respectively.
The two geographic changes alone add 98 matches for seasonal. For
seasonal-horizon they gain 69 and lose 101. Settlement selection uses
geographic evidence independently of that score.

### Historical replay after Harstad and Posio

Set up the [historical build](polar-policies.md) and pass `--seasonal-horizon` to `world-coverage.mjs` before the catalog path.
Supply the original archives, the partial Nuuk calendar and the northern
archive together. The only allowed gaps are the 57 dates in Nuuk and 106
in Inuvik. The polar reference script also replays the historical points.

| Sample | Clocks | Seasonal within one minute | Horizon within one minute |
| --- | ---: | ---: | ---: |
| Original 725 | 1,587,408 | 1,545,942 | 1,545,942 |
| Additional 25 | 54,114 | 51,572 | 51,750 |
| All 750 | 1,641,522 | 1,597,514 | 1,597,692 |

Those historical totals include the former Kirovsk mismatch. Removing it leaves
1,597,635 of 1,639,332 clocks within one minute under the horizon trial.
Agreement with the calendar is separate from calculation correctness.

With the horizon policy fixed, the two point changes brought 818
additional clocks within a minute without losing any previously within
tolerance. Of the original 17 dawn regressions between policies, six
now match exactly. At Bodø the 22-day interpolation puts dawn two
minutes early on September 20–29. In Narvik the 21-day interpolation
puts dawn three minutes late on October 5. The seasonal policy limits
both transitions to 20 days. On the revised catalog the horizon trial
gains 189 clocks and loses 11 against seasonal. That trial is now available only for historical research.
