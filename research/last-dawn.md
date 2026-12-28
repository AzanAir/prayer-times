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

## 2027 independent boundary replay

The [IGMG account, item 5](https://camiahaber.com/2022/12/08/igmg-din-istisare-kurulundan-ortak-takvim-aciklamasi/) describes using the last dawn. It does not specify these equations. We examined 225 archive positions at or north of 48.5° N. We used the coordinates attached to each comparison, including the separately reviewed Leningrad-region point for the Kirovsk timetable. No catalog point was moved.

At 223 positions a period without an 18° dawn occurred. [Skyfield with DE421](https://rhodesmill.org/skyfield/planets.html) found each nightly minimum around local solar midnight by quadratic refinement, then solved the morning solar-centre crossing on either side of the gap. PyEphem separately minimized altitude by ternary search on the four nights bracketing each gap. Both calculations used zero elevation and no atmospheric refraction. All 892 signs agreed. The maximum absolute crossing difference across 446 mornings was 1.491 seconds rounded up. Both use the same positions and angle. This checks the solar boundary, not the authority’s choice of reference night.

We held the seasonal algorithm fixed, including interpolation, horizons and the 18/16 scaling. Where a boundary changed, we replaced the newly missing dawn with an absent value and used the newly adjacent morning crossing. The control uses apparent declination at 00:00 UTC and the original transit. Its dates changed at five sites. The physical calculation changed dates at 51 sites, including 33 spring boundaries and 22 returns with four sites in both groups. The trials leave all civil clocks untouched.

| Model | Fajr gained | Fajr lost | Isha gained | Isha lost |
| --- | ---: | ---: | ---: | ---: |
| Fixed UTC declination from JPL | 12 | 312 | 38 | 302 |
| Local crossing, JPL | 228 | 3,932 | 217 | 3,797 |
| Local crossing, PyEphem | 228 | 3,932 | 217 | 3,797 |

Höshööt (5QKY5) gained 210 with zero losses. Ölgii (2DG4F) lost 219. Asia gained 210 and lost 1,606, with no change in Oceania. Globally, both physical calculations gave identical changes in the per-site counts. These results rule out a general switch on compatibility grounds. Choosing only the cities with gains after seeing their timetables would not be an independent test.

### Reproduce

Use the local DE421 file from skyfield-data 7.0.0, Skyfield 1.55, PyEphem 4.2.1, and the original 750-site comparison. The [JSON report](../site/calendar/review/last-dawn-jpl.json) records zero-based inclusive missing intervals, four signed angular distances above −18° in arcseconds, and PyEphem minus JPL in seconds for the adjacent crossings. The scripts do not contact Diyanet.

```sh
npm run build
python3 research/last-dawn-jpl.py "$DATA/de421.bsp" "$ARCHIVE/diyanet.jsonl" > "$CONTROL/edges-jpl.json"
python3 research/last-dawn-ephem.py "$CONTROL/edges-jpl.json" "$ARCHIVE/diyanet.jsonl" > "$CONTROL/edges-ephem.json"
node research/last-dawn-jpl.mjs "$ARCHIVE/diyanet.jsonl" "$CONTROL/edges-jpl.json" "$CONTROL/edges-ephem.json"
npm run build:site
```

## Coordinate precision and the seasonal boundary

[Clock and interval counts](../site/calendar/review/coordinate-precision.csv) · [Solar checks](../site/calendar/review/precision-edges.json)

In the Presidency's [Güncel Dinî Meseleler V proceedings](https://www2.diyanet.gov.tr/dinisleriyuksekkurulu/Documents/G%C3%9CNCEL%20D%C4%B0N%C4%B0%20MESELELER%20V.pdf), look up Adem Yılmaz's intervention for Fazilet Takvimi on the reference point for İstanbul. He describes his own choice in degrees and minutes. This is not a Diyanet specification for coordinate precision. We tested four alternative resolutions without deriving any coordinates from the clocks.

We rounded both coordinates to the nearest multiple, with ties away from zero. We kept each time zone, date, method and calendar fixed. The 750 sites and 273,587 days match the [updated annual sample](calendar-audit.md#annual-diyanet-exports-checked-on-28-december-2026). Each row compares 1,641,522 readings. The two interval metrics are separate and do not enter these totals.

| Step | Clocks moved | Exact matches lost | ±1 gained / lost | ±3 gained / lost |
|---|---:|---:|---:|---:|
| 1 arcsecond | 495 | 238 | 3 / 1 | 1 / 0 |
| 0.1 arcminute | 3,968 | 2,017 | 13 / 347 | 16 / 345 |
| 0.01 degree | 24,611 | 14,323 | 151 / 1,094 | 65 / 812 |
| 1 arcminute | 36,563 | 21,633 | 71 / 1,497 | 67 / 699 |

For Namir, rounding to one arcminute recovered 108 morning and 75 evening intervals within three minutes. The hour discrepancy remained on every date. At Klyuchi none of the four resolutions recovered a clock or either interval at three minutes. A seasonal boundary can amplify a small coordinate change. At Namir the model's last dawn changed from June 8 to June 9. At Bugt the return moved a day earlier. In contrast, the physical missing-dawn dates agreed between each original point and its rounded counterpart at all five Asian sites. Skyfield DE421 checked the local solar minimum on every night. PyEphem independently checked the signs of the four margins around the two boundaries. The results provide no basis to move a catalog point. Day indices in the JSON start at zero on January 1.

Run with the private reference file generated by annual-clock-refresh.py and the existing solar dependencies. Running the site build after the comparison refreshes its embedded counts.

```sh
node research/coordinate-precision.mjs "$PRIVATE/reference.json"
node research/precision-edges.mjs > "$PRIVATE/points.jsonl"
python3 research/last-dawn-jpl.py "$DATA/de421.bsp" "$PRIVATE/points.jsonl" > "$PRIVATE/edges.json"
python3 research/last-dawn-ephem.py "$PRIVATE/edges.json" "$PRIVATE/points.jsonl" > "$PRIVATE/ephem.json"
node research/precision-check.mjs "$PRIVATE/points.jsonl" "$PRIVATE/edges.json" "$PRIVATE/ephem.json"
npm run build:site
```

## First missing spring dawn · 2025–2028

[Independent solar evidence](../site/calendar/review/first-missing-solar.json) · [2027 calendar comparison and sensitivity tests](../site/calendar/review/first-missing.json)

The [IGMG account, points 3–6](https://camiahaber.com/2022/12/08/igmg-din-istisare-kurulundan-ortak-takvim-aciklamasi/) describes the last observable dawn as the basis for the missing period. It does not specify a numerical solver. The seasonal estimate fixes declination at 00:00 UTC. We checked the first date when that model has no spring morning crossing at −18° and the next date at the original comparison coordinates. This is a one-sided test. It does not detect cases where the model continues to give a dawn after crossings cease.

Skyfield with DE421 and PyEphem 4.2.1 independently minimized the altitude of the airless solar centre. Both gave the same sign relative to −18° for all 1,784 minima. There was no crossing on any of the 892 following mornings. The local solar diagnostic in the library withholds a time within one arcminute of the threshold. On the 32 reported crossings, the largest unrounded absolute difference from DE421 was 29.609 seconds. No definite absence contradicted a crossing. Withheld crossings are a subset of uncertain nights.

| Year | First missing dates | Physical crossings | Times returned | Uncertain | Withheld crossings |
|---|---:|---:|---:|---:|---:|
| 2025 | 223 | 24 | 10 | 34 | 14 |
| 2026 | 223 | 20 | 5 | 40 | 15 |
| 2027 | 223 | 27 | 12 | 32 | 15 |
| 2028 | 223 | 17 | 5 | 33 | 12 |

Only 2027 has a calendar comparison here. We replayed all 273,587 city-days at 750 sites using the refreshed annual sample. In a temporary build we inserted only the 12 reported crossings before computing the reference fraction. We left the autumn boundary and the time zones untouched. Daytime events retained identical UTC minutes.

| Event | ±1 gained | ±1 lost | ±3 gained | ±3 lost |
|---|---:|---:|---:|---:|
| Fajr | 111 | 1,278 | 12 | 1,162 |
| Isha | 99 | 1,233 | 0 | 1,105 |

All gains in the printed clocks were in Höshööt. In Namir, June 9 replaces June 8 as the reference and recovers 108 morning and 75 evening durations at three minutes. The hour discrepancy remains. In Klyuchi, the May 24 minimum was 522.73 arcseconds above the threshold, so this change cannot address its discrepancy.

We also stratified the test by the fixed model's angular shortfall (1, 10, 60 arcseconds or unrestricted) and whether its −16° evening crossing exists all year. The post hoc one-arcsecond filter with year-round evening crossings picked only Höshööt and Namir in 2027 and no site in any of the other three years. It cannot demonstrate generalization. Without the angular filter, the five sites with year-round evening crossings lost 214 previously matching clocks at one minute. We retained the original calendar rule.

After building the package, use the same private input as the coordinate test. The solar script only needs local files.

```sh
node research/first-missing.mjs "$PRIVATE/reference.json" "$PRIVATE/checks.json"
python3 research/first-missing-solar.py "$DATA/de421.bsp" "$PRIVATE/checks.json"
npm run build:site
node --test test/first-missing.test.mjs
```

## Klyuchi and the reference fraction

[Seven geographic probes](../site/calendar/review/klyuchi.json) · [Solar minima and crossings](../site/calendar/review/klyuchi-solar.json) · [Reference fraction replay](../site/calendar/review/dawn-fraction.json)

The absence of a dawn crossing on May 24 rules out extending the reference to that date. It does **not** establish the date or time used in the published schedule. We tested the two questions separately.

### Map centres

[GeoNames 1522573](https://www.geonames.org/1522573/klyuchi.html) matches 9QUML. [Yandex](https://yandex.kz/maps/ru/geo/klyuchi_auyly/53167660/) places the centre 495 m away and [1KZ](https://1kz.pro/kazakhstan/naselennye-punkty/akmolinskaya-oblast/shortandinskiy-rayon/klyuchi-shortandinskiy-rayon) gives a point 344 m away. All three produce 240/365 Fajr and 248/365 Isha matches at three minutes. The other four events each match 365 times. Switching from the catalog to the two alternatives loses 28 and 17 exact matches respectively.

The archived Diyanet city detail for 14887 gives 231° and 4,315 km. We checked a grid with 0.0005° spacing within 4 km of the catalog point. We used the [same two Earth models](#independent-signals-from-the-city-detail-service) as before. We retained only values that give both published integers by rounding **and** by truncation. For each model we selected the closest qualifying grid point on each side of the seasonal model's May 23 latitude threshold (about 51.50483° N), without fitting to prayer clocks. These are hypothetical probes. The grid counts are not probabilities.

| Earth model | South candidates | North candidates | South model date | North model date |
|---|---:|---:|---|---|
| Sphere | 892 | 1,086 | May 23 | May 22 |
| WGS84 | 473 | 1,166 | May 23 | May 22 |

The two northern examples match all 2,190 clocks within one minute but move 64 and 153 exact matches out of exact agreement. The two southern examples miss 243 and 244 at three minutes. Integer Qibla metadata cannot select a unique reference. Independently, DE421 and PyEphem found an airless −18° crossing at **every** point on May 23 and none on May 24. They agreed to within 0.1 s on the seven crossing times. The 00:00 UTC declination approximation can therefore change the model date even though the physical date remains unchanged.

### Keep the original point and transition dates

In the 750-location refreshed annual sample, 190 of 223 sites with a missing period shared the same first missing day in the model and DE421. We changed only the reference used to compute the fraction of the night at those 190 sites. We left the other 560 untouched, including 33 with different spring boundaries. We compared the original denominator of 273,587 city-days per event. The previous-day control uses that day's full fraction. The two physical controls replace only the reference dawn, retaining the model's sunrise and sunset.

| Reference | Scope | Fajr ±1 gained / lost | Isha ±1 gained / lost | Fajr ±3 gained / lost | Isha ±3 gained / lost |
|---|---|---:|---:|---:|---:|
| DE421 | Klyuchi | 2 / 0 | 2 / 0 | 11 / 0 | 44 / 0 |
| DE421 | Asia | 55 / 912 | 75 / 466 | 51 / 0 | 53 / 0 |
| DE421 | World | 180 / 2,496 | 220 / 1,720 | 192 / 98 | 221 / 15 |
| PyEphem | World | 180 / 2,496 | 220 / 1,719 | 192 / 98 | 221 / 15 |
| Previous day | Klyuchi | 127 / 0 | 119 / 0 | 125 / 0 | 117 / 0 |
| Previous day | World | 798 / 25,068 | 663 / 24,119 | 706 / 21,204 | 612 / 16,621 |

Moving the fraction back to May 22 reproduces Klyuchi at one minute. This does not identify a rule used by Diyanet. In Asia, using physical crossings adds 104 matches at three minutes but loses 1,378 previously matching readings at one minute. No option changes the production calculation.

Use the archived detail response and the independent solar inputs from the [boundary replay](#2027-independent-boundary-replay).

```sh
node research/klyuchi.mjs "$PRIVATE/reference.json" "$PRIVATE/detail-14887.json"
python3 research/klyuchi-solar.py "$DATA/de421.bsp"
node research/dawn-fraction.mjs "$PRIVATE/reference.json" "$CONTROL/edges-jpl.json" "$CONTROL/edges-ephem.json"
npm run build:site
node --test test/klyuchi.test.mjs
```

## Forecasting after a week of observed twilight

[Results, source links and normalised digests](../site/calendar/review/twilight-week.json) · [Calculation](../docs/regional-controls.md#seven-day-twilight-trial)

Four new 2027 Excel exports from [Klyuchi](https://namazvakitleri.diyanet.gov.tr/en-US/14887/prayer-time-for-klyuchi), [Bugt](https://namazvakitleri.diyanet.gov.tr/en-US/12434/prayer-time-for-bugt), [Aihui](https://namazvakitleri.diyanet.gov.tr/en-US/12422/aihui-heihe-prayer-times) and [Höshööt](https://namazvakitleri.diyanet.gov.tr/en-US/15485/prayer-time-for-hoshoot-olgiy) matched all 8,760 archived minutes. We also verified the previously refreshed [Namir](https://namazvakitleri.diyanet.gov.tr/en-US/15488/prayer-time-for-namir) export. These are source rechecks of the five Asian locations with duration errors above three minutes. The records do not add independent days.

Use the 17-export reference JSON from the annual clock comparison. The four additional workbooks are named by catalog ID in the same private directory. No raw timetable is embedded in the library.

```sh
python3 research/asia-twilight-refresh.py "$ARCHIVE/clock-refresh-2027" "$PRIVATE/reference.json" > "$PRIVATE/asia-sources.json"
node research/twilight-week.mjs "$PRIVATE/reference.json" "$PRIVATE/asia-sources.json"
```

For each of 223 sites in the northern missing-dawn sample we used the first seven days of that model period and evaluated only subsequent days through its final date. We excluded 163 unavailable records. The interval-only trial improved Fajr by 457 and Isha by 427 within one minute but lost seven previously matching Isha times in Ramenskoye. After seeing these losses we required agreement with the signed local clock error and limited corrections to the smaller supported magnitude. These results are retrospective. The alternative starting weeks overlap and cannot be summed.

| First input week | Sites | Tested days | Fajr gains ±1 | Isha gains ±1 | Fajr gains ±3 | Isha gains ±3 |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 223 | 16,123 | 457 | 451 | 376 | 344 |
| 2 | 220 | 14,570 | 380 | 388 | 332 | 307 |
| 3 | 213 | 13,052 | 338 | 331 | 286 | 265 |
| 4 | 198 | 11,609 | 273 | 285 | 249 | 229 |

No earlier exact or ±1, ±2 or ±3 matches were lost in these four bounded replays. In the first replay nine locations changed. Klyuchi gained all 52 subsequent Fajr and Isha readings within one minute. At Namir the common clock discrepancy remains and neither event matched within three minutes on the 19 subsequent dates. No Oceania site qualified. The results are conditional on having prior observations and do not replace the 750-location annual comparison.

## Forecast after the modelled return

Use the private 750-site JSON from annual-clock-refresh.py as REFS. Build the package first. Run `node research/return-global.mjs REFS`. The independent interpolation in return-week.mjs uses the same solar engine, a different loop and no printed target time. The return trial compares the rounded final-day anchor to the unadjusted 18° and 16° clocks, applying the existing 20-minute transition separately. Only the first summer week is used in the main replay. Later weeks overlap. The seven observations precede the anchor. All dates from the first returning dawn through December are scored. Forty-four sites at or above 60° are unchanged controls. The 179 eligible sites include the Leningrad comparison point for district 16010. Nine schedules changed. This is retrospective evidence for 2027 only.

For the separate display-clock study, run `python3 research/combined-noon.py REFS > ANCHORS` with PyEphem 4.2.1 and IANA 2026f, then `node research/combined-noon.mjs REFS ANCHORS`. The annual baseline must reproduce every threshold in the 17-export refresh. Exclude 1 January in all 272 locations and the first seven modelled missing mornings at 40 sites. Estimate the display offset from 1 January transit plus five minutes. Apply the Sydney summer dates only where the Australian January offset was +60. Subtract the inferred offset from observed clocks before the week trial, restore it solely for scoring printed hours. The last two stages use the summer trial and autumn interpolation. No stage is a civil time recommendation. [NSW lists the Northern Territory among jurisdictions without daylight saving](https://www.nsw.gov.au/about-nsw/daylight-saving). Do not apply a Sydney clock to Mandorah in the app.

## Local calendars outside the 2027 study

The [2026 comparison](../site/calendar/review/ditib-relay.json) includes [Frankfurt-Höchst](https://mawaqit.net/de/calendar/e682ae70-6cf7-47dc-95d3-a85f9cae13ce.pdf), [Herten](https://mawaqit.net/fr/calendar/ae3cdcbc-47aa-40f9-b4d5-d9a1023f4498.pdf), [Torcy](https://mawaqit.net/en/calendar/c1787162-b740-4d9b-878b-f644293f16dd.pdf) and [Weil am Rhein](https://www.tigweil.de/yearly-prayer-times?year=2026). Only the last page explicitly credits Diyanet. It supplied 104 days and its latitude never triggered the missing-dawn model. The MAWAQIT documents identify DİTİB mosques. Their clock settings and reference coordinates remain unverified. Use catalog points QSL95, UNQDL, 5XNFW and 372QN respectively. QSL95 is central Frankfurt, not the mosque or Höchst im Odenwald.

Save these editions as hoechst.pdf, herten.pdf, dit3.pdf and weil2026.html in a private folder. Check the SHA-256 values before comparing editions. The same link can supply a different calendar year. Use PyMuPDF and PyEphem 4.2.1 to run `python3 research/ditib-relay.py FOLDER > PRIVATE.json`, then `node research/ditib-relay.mjs PRIVATE.json`. Each February table repeats the last six clocks under an extra March 1 label. The parser verifies the duplication and takes March 1 from the March page. Friday service annotations are outside the six columns. Herten shows Fajr 30 minutes before sunrise on all 365 dates. Its meaning is uncertain. Torcy’s March page differs by exactly an hour for 181 of 186 clocks and by 59 minutes for five. Independently computed transit plus five minutes differs from printed noon by about an hour in March alone. We retained the entire page.

The research replay uses the same median and sign checks as the 2027 week trial. In Torcy the first seven days without modelled dawn were 13–19 June. The 30 June anchor shifted by −3 and +2 minutes. From 1 July through 31 December, 138 Fajr and 141 Isha matches became 184 each at one minute. No exact matches were lost. At three minutes both were already 184/184. Frankfurt and Herten had no adjustment. Only one active case in another year cannot establish annual transferability. No 2026 API or automatic correction follows from this comparison.

## When both rules fire

Run from the package root with an empty private output directory in WORK, the DE421 BSP in KERNEL and the archived 750 locations in REFS.

```sh
node research/combined-screen.mjs "$WORK/conflicts.json"
node research/combined-conflicts.mjs "$WORK" "$REFS"
python3 research/combined-conflicts.py "$KERNEL" "$WORK/windows.json"
(cd research && node combined-transition.mjs "$REFS")
node research/metadata.mjs
```

[Eight overlapping windows](../site/calendar/review/combined-conflicts.json) use absolute time against both ephemerides. [Aihui in 2027](../site/calendar/review/combined-control.json) is a separate printed-clock control. [The current replay](../site/calendar/review/combined-current.json) checks the frozen annual totals after accounting for the two date-line sites. See [interpretation](../docs/regional-controls.md#two-dawn-rules-in-the-same-year).
