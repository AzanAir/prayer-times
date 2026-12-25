# Last dawn and reference coordinates · 2027

[Research guide](README.md) · [Türkçe özet](README.tr.md)

- [Thirteen locations](#thirteen-locations)
- [Independent signals from the city detail service](#independent-signals-from-the-city-detail-service)
- [Reference-night experiment](#reference-night-experiment)
- [New calendars and years](#new-calendars-and-years)
- [Replay](#replay)
- [Eleven estimated reference points · sensitivity only](#eleven-estimated-reference-points--sensitivity-only)
- [Does changing the last dawn date generalize?](#does-changing-the-last-dawn-date-generalize)

**Decision.** Keep the last physically occurring 18° dawn as the reference
and retain the catalog points. None of six alternative fractions matched
the current result across Europe. No city overrides or fitted coordinates
are used by the package. All results are comparisons with calendars.

## Thirteen locations

In the [445-place regional trial](profile-trial.md#clock-review), 13 places
account for all 3,889 readings outside one minute after clock alignment.
The table shows approximate distances from the catalog to the corresponding
[GeoNames](https://www.geonames.org/) record (CC BY 4.0), total annual
misses and a date-separated sensitivity test. A zero distance means that
the coordinates agree at the recorded precision. GeoNames was already a
catalog source, so matching it is a consistency check. It cannot establish
the reference used for prayer times.

| Place | GeoNames distance (km) | Annual misses | Mar–Dec catalog | Mar–Dec winter fit |
|---|---:|---:|---:|---:|
| [Hargeisa](https://www.geonames.org/57289/) | 0.25 | 2,190 | 1,836 | 0 |
| [Sevastopol](https://www.geonames.org/694423/) | 2.30 | 337 | 313 | 0 |
| [Bærum](https://www.geonames.org/3162212/) | 0 | 331 | 331 | 336 |
| [Klyuchi](https://www.geonames.org/1522573/) | 0 | 246 | 246 | 0 |
| [Kharkiv](https://www.geonames.org/706483/) | 0 | 227 | 227 | 0 |
| [Bugt](https://www.geonames.org/2038253/) | 0 | 214 | 214 | 214 |
| [Hoshoot](https://www.geonames.org/1515704/) | 0 | 210 | 210 | 0 |
| [Jastrzębie-Zdrój](https://www.geonames.org/3097391/) | 0 | 113 | 113 | 0 |
| [Valkeala](https://www.geonames.org/632669/) | 1.28 | 7 | 7 | 0 |
| [Amangeldy](https://www.geonames.org/1526335/) | 0 | 5 | 5 | 0 |
| [Karazhar](https://www.geonames.org/1523029/) | 0 | 4 | 4 | 0 |
| [Griesbachwinkl](https://www.geonames.org/2777985/) | 0 | 4 | 4 | 0 |
| [Surnadalsøra](https://www.geonames.org/3135356/) | 1.12 | 1 | 1 | 0 |

Bærum matches the municipality record. Sandvika, its administrative
center, is about 110 m away. Place names can refer to multiple settlements.
The GeoNames matches for Bugt, Klyuchi, Hoshoot and Jastrzębie-Zdrój
had prior calendar corroboration. The thirteen were selected after
reviewing residuals. The winter fit uses only January and February, with
six events and a ±0.60° latitude search at 0.0002° steps. The wider range
was chosen after Sevastopol hit the narrow search boundary. Longitude
is fitted from the mean offset at each latitude. March–December covers
1,836 readings per place. The fit reduces misses from 3,511 to 550 but
can imply geographically implausible locations.

## Independent signals from the city detail service

Diyanet’s [API guide, `6.3.6](https://awqatsalah.diyanet.gov.tr/files/56d83ac4-f7f5-4f6e-9b9e-b1ffeebf1b6a.pdf#page=10)
describes the city detail response. The first three responses were
reused. Ten additional responses were obtained once each, at least
15 seconds apart. All 13 returned a geographic Qibla angle and a
distance to the Kaaba in whole units, without latitude or longitude.
We matched each response to the archived location before comparison.

Each pair below gives **initial bearing in degrees / distance in km**.
We use the same target (21.4225° N, 39.8262° E) and spherical radius
(6,371 km) for both calculated columns. The final column measures the
separation between the catalog and fitted points. It does not measure a
known error in an official coordinate. The winter fit used only event
times. Neither the service bearing nor its distance was a fitting input.

| Place | City service | Catalog | Winter fit | Point separation |
|---|---:|---:|---:|---:|
| Hargeisa | 337° / 1,434 | 341.52° / 1,394.7 | 337.60° / 1,431.9 | 108.9 km |
| Sevastopol | 165° / 2,684 | 165.28° / 2,640.1 | 165.54° / 2,683.6 | 45.3 km |
| Amangeldy | 245° / 4,345 | 245.90° / 4,354.8 | 245.64° / 4,344.9 | 15.7 km |
| Griesbachwinkl | 130° / 3,755 | 130.82° / 3,762.9 | 130.66° / 3,754.7 | 14.1 km |
| Karazhar | 234° / 4,535 | 234.52° / 4,540.8 | 234.46° / 4,533.6 | 7.2 km |
| Bærum | 138° / 4,863 | 138.73° / 4,856.9 | 138.72° / 4,863.3 | 7.0 km |
| Kharkiv | 172° / 3,194 | 173.06° / 3,191.1 | 172.96° / 3,195.6 | 5.7 km |
| Surnadalsøra | 138° / 5,180 | 138.50° / 5,177.5 | 138.42° / 5,180.6 | 3.6 km |
| Hoshoot | 252° / 5,295 | 252.86° / 5,295.8 | 252.86° / 5,293.8 | 2.6 km |
| Jastrzębie-Zdrój | 141° / 3,682 | 141.83° / 3,679.4 | 141.86° / 3,681.0 | 2.5 km |
| Valkeala | 161° / 4,511 | 161.19° / 4,508.2 | 161.18° / 4,510.6 | 2.4 km |
| Klyuchi | 231° / 4,315 | 231.14° / 4,314.0 | 231.14° / 4,315.0 | 1.1 km |
| Bugt | 278° / 7,668 | 278.90° / 7,667.0 | 278.89° / 7,666.0 | 1.0 km |

### What the comparisons support

* The median absolute distance discrepancy falls from 2.90 km at the
  catalog points to 0.63 km at the fitted points on a sphere. With
  Vincenty’s inverse calculation on WGS84 it falls from 7.27 to 2.73 km.
  Eleven fitted points have smaller distance discrepancies in both models.
  Bugt and Hoshoot favor the catalog under the spherical calculation and
  the fit on WGS84. No conclusion about a different point follows for them.
* The largest spherical distance differences from the catalog occur in
  Sevastopol (43.9 km) and Hargeisa (39.3 km). Among the ten additional
  locations the largest is Amangeldy (9.8 km). Its fitted distance is
  within 0.1 km of the reported integer value on the sphere, and within
  1.8 km on WGS84. The angle alone is insufficient to separate the points.
* Dropping the fractional part of the unrounded fitted bearing matches
  the reported geographic angle at all 13 locations in both models.
  The spherical catalog bearings also match 11 of 13 under this test.
  The truncation check was exploratory. It does not establish a provider
  rounding policy or independently verify any exact location.

The Hargeisa web page labels 342° only as a Qibla angle. Its relationship
to the explicit geographic field is unknown. The service distance and
geographic angle are more consistent with the winter estimate. At
Sevastopol the distance is more informative than the bearing. These
observations support a different reference point but cannot establish
its exact coordinates, why it was chosen, or whether the same point was
used in both services. Keep all differences in the comparison.

### Reproduce the distance comparison

Run `node research/reference-distance.mjs reviewed-points.json` on a
private JSON array with one object per location. Use the public catalog
`id`, a `service` object with integer `angle` and `km`, and two pairs
`catalog` and `fit` in latitude, longitude order. Use the six-event
winter estimate from the wide sweep below. The script computes both
Earth models without network access. The service IDs and credentials
are not part of the research data distributed here.

## Reference-night experiment

The current model takes the ratio of sunset-to-dawn to sunset-to-sunrise
on the final day with a physical dawn. Only the fraction changes in this
experiment. The local solar events, transition dates, ramp and day limits
stay fixed. Of the 528 original records, 168 reach the missing-dawn
condition, including 128 in Europe. The Turkish model never takes this
branch. We compare raw Fajr and Isha clocks, including any clock mismatch.
The counts below cannot be added to the clock-aligned table above.

| Reference for the fraction | Europe exact / 93,440 | Europe outside ±1 | All 168 outside ±1 | Four new places outside ±1 |
|---|---:|---:|---:|---:|
| Last dawn, fractional minutes | 84,541 | 679 | 5,257 | 0 |
| Round reference clocks to minutes | 83,545 | 730 | 5,305 | 0 |
| One day earlier | 57,055 | 33,378 | 45,315 | 1,010 |
| Use preceding sunset | 79,241 | 799 | 5,373 | 1 |
| Sample at local mean midnight | 79,100 | 3,180 | 10,944 | 6 |
| Average last two fractions | 57,008 | 28,885 | 39,520 | 787 |
| Round reference latitude to 0.01° | 83,330 | 1,095 | 5,671 | 23 |

Using one day earlier removes the misses at Bugt, Kharkiv and Klyuchi,
but increases misses at 126 of 128 European points. At Bugt a diagnostic
0.004° northward shift changes the first missing dawn from June 15 to
June 14. At Bærum the winter estimate (59.9496° N, 10.4890° E) has
336 misses. Moving this **fitted** point another 0.003° north changes
the first missing dawn from April 23 to April 22 and eliminates them.
These are retrospective boundary probes, not location corrections.

## New calendars and years

Four [Diyanet annual calendars](https://namazvakitleri.diyanet.gov.tr/)
were reserved for a separate 2027 check, selected by latitude before
reading the clocks. All 8,760 readings agreed within one minute at the
unchanged catalog points. Exact counts were Valenton 1,978, Aschaffenburg
2,109, Bjørkelangen 2,070 and Radom 1,128 (7,285 total). These four do
not enter the earlier 445-place totals.

The archived 2026 Dellwig calendar still has 2,190 of 2,190 within one
minute. The other available 2026 controls cover winter only. No second
summer calendar for the 13 affected points was available. The 2026–2028
engine tests check chronological order and baseline equivalence, not
agreement with an authority in those years.

## Replay

Use Node 24 after building, with the [normalized inputs](site.md#calendar-agreement-and-coverage).
Each row must cover the entire year. Keep calendar inputs outside the repository.

```sh
node research/offset-sensitivity.mjs ../location-catalog/locations.json --wide residuals13.json
node research/dawn-replay.mjs ../location-catalog/locations.json initial78.json additional445.json controls5.json
node research/dawn-replay.mjs ../location-catalog/locations.json holdout4.json
node --test test/dawn-replay.test.mjs
```

The replay emits one JSON line per eligible place. Sum each variant’s
`exact` and `miss` fields, optionally filtering by `region`. Variant order
matches the table. The baseline must reproduce the built engine before
any alternative is scored. No replay script makes requests.

## Eleven estimated reference points · sensitivity only

We retained all 445 locations and all dates. For 11 of the 13 reviewed
places, the winter estimate was closer to the service's reported distance
to the Kaaba on both Earth models. We used the **unrounded** six-event
winter estimates for those 11 in a separate replay. Bugt, Hoshoot, and
the other 432 locations kept their catalog points. The clock adjustment
decisions were frozen from the original sample.

| Local clocks, 2027 | Readings | Catalog within ±1 min | Estimated points within ±1 min |
|---|---:|---:|---:|
| January–February, used for fitting | 157,530 | 157,152 | 157,530 |
| March–December | 817,020 | 813,509 | 816,260 |
| Full year | 974,550 | 970,661 (99.60%) | 973,790 (99.92%) |
| Eleven places alone, full year | 24,090 | 20,625 (85.62%) | 23,754 (98.61%) |

Full-year exact matches rose from 905,729 to 913,983. Without clock
alignment the within-one-minute count rose from 948,749 to 951,878
(97.35% to 97.67%). The 760 remaining aligned misses were in Bærum
(336), Bugt (214) and Hoshoot (210). Bærum had 331 misses before fitting,
and its maximum error rose from eight minutes to thirteen.

March–December was excluded from fitting, but the locations were selected
after inspecting annual differences. This is a retrospective comparison.
The points are not confirmed Diyanet coordinates. The published catalog
score and the calculator are unchanged.

Run after building, with the original normalized study and the private
input described under “Reproduce the distance comparison” above.

```sh
node research/reference-replay.mjs ../location-catalog/locations.json additional445.json reviewed-points.json
```

## Does changing the last dawn date generalize?

We varied latitude only for detecting the missing-dawn interval and
computing the reference fraction. Daily solar events still use the
original point. The probes are symmetric (±0.005°, half a hundredth of
a degree). In the 11-point sensitivity run only Bærum uses a winter fit
among these three. A date is the **last available** 18° dawn in 2027.

| Place | Baseline date | Outside ±1 min | North probe date / misses | South probe date / misses |
|---|---|---:|---|---|
| Bærum, Norway (winter fit) | Apr 22 | 336 | Apr 21 / 0 | Apr 22 / 335 |
| Bugt, China | Jun 14 | 214 | Jun 13 / 0 | Jun 14 / 212 |
| Hoshoot, Mongolia | Jun 10 | 210 | Jun 10 / 210 | Jun 11 / 8 |

All baseline misses here concern Fajr and Isha. The first returning
dawn stayed on Aug 22, Jun 30 and Jul 3 respectively. Bærum at its
catalog point still had 331 misses in both directions. The results
show sensitivity to the spring boundary. They do not identify
Diyanet’s exact coordinates or prove a different astronomical rule.

For the comparison below we restored **every catalog point**, including
Bærum. We pooled the 168 earlier eligible places and the four later
controls. Counts are raw Fajr and Isha readings outside one minute.

| Test | Europe (132) | All (172) |
|---|---:|---:|
| Current | 679 | 5,257 |
| Round latitude to 0.01° for both interval and fraction | 1,117 | 5,693 |
| North 0.005° | 1,237 | 5,921 |
| South 0.005° | 2,708 | 7,336 |

### Three additional calendars

We chose three previously unused locations close to the 18° threshold
before reading their [2027 calendars](https://namazvakitleri.diyanet.gov.tr/).
These are stress tests, excluded from all earlier totals.

| Place | Profile | Exact / 2,190 | Within ±1 min | Maximum |
|---|---|---:|---:|---:|
| Wittenberge | Experimental | 2,043 | 2,190 | 1 min |
| Hyvinkää | Experimental | 2,145 | 2,190 | 1 min |
| Namir | Regional research only | 0 | 0 | 66 min |

Rounding the latitude for both steps introduces 265 misses in Wittenberge
and 343 in Hyvinkää. In Namir the archive runs about an hour ahead of
Asia/Hovd. Subtracting 60 minutes as a diagnostic leaves 220 misses
(114 Fajr, 106 Isha, maximum six minutes). The south probe then moves
the last dawn from June 8 to June 9 and removes those residuals.
The hour adjustment alone fails our all-event clock check, so the raw
result stands. No production rule, timezone or catalog point changed.
We lack a second full summer for these locations.

Use the same dawn replay commands above, including the four controls
in the combined run. The new columns are edgeRounded, edgeNorth and
edgeSouth. Run the three new calendars separately. For the fitted
diagnostic use a temporary catalog copy with the 11 selected points
from reference-replay replaced by their unrounded winter estimates.
For the Namir diagnostic shift the six archived clocks back one hour
modulo 24 hours before replaying. Never use these inputs for scheduling.
