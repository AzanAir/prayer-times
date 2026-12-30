# Moonsighting comparison

## What the sources establish

[PrayerTimeAPI at eb4ea07](https://github.com/PrayerTimeResearch/PrayerTimeAPI/tree/eb4ea07ca2db86b46b2ef9ba7240f3d0b91f010d)
documents the service parameters. Method 0 pairs Hanafi Asr with General twilight,
1 pairs Hanafi with white twilight, 2 pairs standard Asr with red twilight,
and 3 selects Jafari. The Angular client in `src/app/app.component.ts` requests
and displays results. It does not expose the server calculation. Its host differs
from the README example on moonsighting.com. Browser timezone and asynchronous
geolocation can also affect initial requests. We used explicit coordinates,
timezone and method for each [provider calendar](https://www.moonsighting.com/pray.php).

Following the [repository move](https://community.islamic.network/d/140-removing-repositories-from-github),
we reviewed [Islamic Network's PHP library](https://1x.ax/islamic-network/libraries/prayer-times-moonsighting)
at `c6176f7498d714e0eda466a13c591181fff5f194`. Its Fajr and Isha classes return
intervals from sunrise and sunset. They cannot establish a full six-event timetable.
The four coefficients for each curve and the six linear segments with boundaries
0, 91, 137, 183, 229, 275 and 366 agree with the seasonal model in AzanAir.
See the repository's September 2015 booklet by Syed Khalid Shaukat, §§11–12,
pp. 24–26, and the [provider explanation](https://www.moonsighting.com/how-we.html).

The PHP base class constructs a solstice with the runtime clock, counts signed
whole days and adds 365 for non-positive differences. The anchor itself maps to
365 when the difference is zero. This can shift interpolation around the anchor
and leap years. We kept civil-day indexing with day zero on December 21 in the
north and June 21 in the south. PHP rounds the interval to minutes. AzanAir
retains seconds before final event rounding.

## Seasonal replay

Run the PHP harness with the external checkout as the working directory.
After building AzanAir, run the second command from the prayer-times directory.

    php /path/to/prayer-times/research/moonsighting-curves.php > /tmp/curves.csv
    node research/moonsighting-curves.mjs /tmp/curves.csv

Eight latitudes over 2026–2028 gave 8,768 samples per curve. Day indices agreed
in 4,224 cases in this run. Exact counts can depend on the PHP reference clock.
These comparisons round both intervals to whole minutes.

| Curve | Exact | Maximum absolute difference (min) |
| --- | ---: | ---: |
| Fajr | 8,122 | 1 |
| General | 7,876 | 1 |
| Ahmer | 7,900 | 1 |
| Abyad | 7,220 | 2 |

## Calendar replay

Each row covers all six events on every day of 2026. The London development
sample uses 51.521648, −0.1067255 in Europe/London. The independent Sydney
check uses −33.8688, 151.2093 in Australia/Sydney. Both references use method 2.
The [FAQ](https://www.moonsighting.com/faq_pt.html) supports the five-minute
Dhuhr and three-minute Maghrib margins. The middle London runs isolate the
effect of twilight choice while holding those margins constant.

| City and profile | Exact / 2,190 | Within one minute |
| --- | ---: | ---: |
| London default | 1,043 | 1,197 |
| London General with margins | 1,748 | 1,927 |
| London Abyad with margins | 1,667 | 1,825 |
| [London method 2](../site/calendar/moonsighting-2.csv) | 2,009 | 2,190 |
| Sydney default, raw | 1,024 | 1,089 |
| [Sydney method 2, raw](../site/calendar/moonsighting-sydney.csv) | 2,093 | 2,178 |
| Sydney default, local | 1,029 | 1,095 |
| [Sydney method 2, local](../site/calendar/moonsighting-sydney-local.csv) | 2,104 | 2,190 |

The raw Sydney residuals outside one minute were +59 to +60 minutes on April 4
and −60 minutes on October 3 (AzanAir minus provider). All twelve remain
in the totals. [NSW clock changes](https://www.nsw.gov.au/about-nsw/daylight-saving)
fall on April 5 and October 4 in 2026. The cause inside the provider is unknown.
Replay locally with saved provider data after building.

    node research/calendar-audit.mjs moonsighting /path/to/london-csv-directory
    node research/moonsighting-sydney.mjs /path/to/sydney-2026-method-2.html
    npm run build:site

### Independent local-clock check

We compared [Sydney 2026](https://www.timeanddate.com/time/change/australia/sydney?year=2026) with the [NSW guidance](https://www.nsw.gov.au/about-nsw/daylight-saving) and [Auckland 2027](https://www.timeanddate.com/time/change/new-zealand/auckland?year=2027) with [New Zealand’s published dates](https://www.govt.nz/browse/recreation-and-the-environment/daylight-saving/). Both printed schedules show the shift one calendar day early. Add 60 minutes to the reference on 4 April 2026 in Sydney and 3 April 2027 in Auckland. Subtract 60 on 3 October 2026 and 25 September 2027 respectively. The sign follows the local offset on that date minus the following date’s offset. There is no search for a shift that improves a score.

For all 730 dates, PyEphem 4.2.1 used zero pressure, the solar centre at −50′ and the [committee’s margins](https://www.moonsighting.com/how-we.html) of +5 minutes at transit and +3 at sunset. All three converted readings stayed within 34 seconds of this independent model. The six event times in each library profile retained their civil offsets. The one-minute Asr residual remains on both April dates. The [paired histograms](../site/calendar/review/moonsighting-clocks.json) retain both raw and local versions. A year of Auckland option 2 gave 2,088 exact matches and 2,190 within one minute after conversion. No other comparison inherits these adjustments.

    python3 research/moonsighting-clocks.py > "$CONTROL/solar-clocks.json"
    node research/moonsighting-clocks.mjs "$ARCHIVE" "$SYDNEY_HTML" "$CONTROL/solar-clocks.json"
    npm run build:site

## Regression scope

We compared complete default event objects against the pre-change build for
8,490 locations on 2026-03-20, 06-21, 09-22, 12-21 and 2028-02-29, plus every
day of 2027 for 578 locations at absolute latitude ≥55° and two controls.
All 254,150 default results matched. Neither profile lost a schedule.
In 118 location-days across 21 locations in the annual run, the preview changed
additional estimated events. At Murmansk the noon margin can make noon coincide
with Asr, requiring another proxy latitude to maintain event order.
The 55° N rule and 0.5° proxy search remain AzanAir policies. The provider
describes a 0.1° sunset search. Neither city establishes polar equivalence.
The opt-in profile is excluded from the default accuracy summary.

## Polar night

We downloaded one [annual table](https://www.moonsighting.com/pray.php)
per affected ID with year 2027, method 2, both=false, time=0, catalog
coordinates and IANA zone. We checked all 365 dates, weekdays and column
headings per file. After building, replay the privately saved ID.html files with

    node research/moonsighting-polar.mjs /path/to/21-tables site/calendar/moonsighting-polar

The [118-row audit](../site/calendar/moonsighting-polar.csv) records actual
latitude, both selected latitudes, Dhuhr-to-Asr gaps, signed clock differences
(AzanAir minus provider, in minutes, wrapped to the nearest day), and the change
in summed absolute error. Missing clocks are blank. We require strict UTC order
in the engine. A reference displaying only a wall clock cannot verify a day
offset. The [aggregates](../site/calendar/moonsighting-polar.json) use a
one-minute tolerance. The sample was selected for proxy changes and is not
representative of other locations.

All 118 cases had exactly five minutes between rounded solar noon and Asr.
The preview's five-minute allowance would make the two clocks equal. The
first valid latitude was a further 0.5° toward the equator in every case.
Fourteen previously used the actual latitude and 104 already used a proxy.
Both Fajr and sunrise flags must be distinguished when detecting substitution.

| Comparison | In tolerance | Total |
| --- | ---: | ---: |
| Default on changed days | 54 | 590 |
| Initial preview | 132 | 590 |
| Four-minute noon experiment at original latitude | 195 | 590 |
| Local polar twilight alone | 250 | 590 |
| Revised preview with local horizon and shadow | 432 | 590 |
| Default over 21 annual calendars | 17,219 | 40,193 |
| Initial preview over the same calendars | 33,833 | 40,193 |
| Revised preview over the same calendars | 37,258 | 40,193 |

The four-minute experiment reduced noon clearance to one minute and
departed from the published margin. We did not adopt it. The revised preview
keeps both local −18° crossings if the sun stays below the horizon and the
crossings surround the proxy sunrise and Maghrib. It applies only to the
nearest-latitude option. The initial preview can be reconstructed by resolving
the proxy directly. In the JSON, change compares the initial and revised
previews, nightSample and nightControl isolate their twilight results.
The 59 polar nights with no published sunrise or Maghrib yielded 118 matches
out of 118. On 530 additional nights, 1,055 of 1,060 matched. Five differences
increased on days with only one provider horizon entry. Kirkenes on Jan 15
and Nov 27, Kiruna on Jan 1 and Dec 11, and Kirovsk on Dec 29 account for
these exceptions. No initial preview match was lost to the twilight change.

Of 45,990 possible clocks, 5,797 were absent. We retained all available
readings including inconsistent pairs. On 57 of the 118 days the reference
Asr was at or before Dhuhr. On 33 days the gap was at most −2 minutes.
Even moving both clocks by one minute cannot preserve strict ordering on
those days. Thus 557/590 (94.41%) is an upper bound. For example, on
[Dec 21 in Rovaniemi](https://www.moonsighting.com/praytable.php?year=2027&tz=Europe/Helsinki&lat=66.507491&lon=25.696927&method=2&both=false&time=0)
the table lists 12:20 and 12:16. The revised profile loses 159 existing
matches over the year, including 27 on the 118 days. Keep it opt-in.

Where a local shadow is available between Dhuhr and Maghrib, the revised
preview uses it even if the horizon is estimated. This improved the Asr
count from 82 to 1,170 across 1,175 applicable rows. When a local horizon
exists, the engine first retries the entire local day with only the proxy
Asr. This improved the annual count by another 1,164. All 59 affected days
with published horizons used this narrower substitution. The CSV's
proxy_scope identifies these rows as asr. For day rows the local polar
twilight or shadow may still replace individual proxy events. The final
preview adds 3,425 matches over the initial preview without losing an
initial match. Some remaining errors increased in magnitude.

Summed absolute error decreased on 116 of 118 days. Both increases were in
Longyearbyen. The Feb 17 reference places Asr two minutes before Dhuhr, and
Oct 24 places it five minutes before. Isha was the biggest individual error.
The provider shows 16:37 and 17:07 respectively. The default yields 15:23
and 16:01, while the red-twilight preview yields 14:34 and 15:14. We did not
infer a city-specific correction. The total increases were 35 and 2 minutes.

Two Fajr sensitivity checks changed only the one-seventh night input. Using
the preceding sunset and current sunrise gave 37,952 annual matches but
lost one at Sveagruva on Sep 24 (−1 to +2 minutes). Using 24 hours minus
the current daylight duration gave 37,769. This is a proxy for the night
length and lacks a confirmed provider rule. Neither was adopted.

### Annual order and alternative latitude checks

[Annual counts for each of the 21 IDs](../site/calendar/moonsighting-polar-annual.csv)
keep every available clock. For the order check only, morning clocks more
than six hours after noon are read on the preceding day and evening clocks
more than six hours before noon on the following day. The observed wraps
were at least 595 minutes away from noon. This convention cannot verify
the provider's date offsets. Between slots i and j an ordered minute-level
schedule needs at least j − i minutes, including any intervening blank slots.
If even a two-minute widening of the published gap falls short, at least one
reading must miss. No row had two such pairs.

Of 344 rows with a sequence problem, 209 have an unavoidable Dhuhr–Asr
conflict and two an Asr–Maghrib conflict (Sveagruva Feb 14 and Narvik
Dec 5). The other 133 could in principle be reconciled within tolerance.
There are 2,935 misses, of which at least 211 are unavoidable. The annual
upper bound from order alone is 39,982/40,193 (99.48%). The tighter 94.41%
bound applies only to the 118 selected days. The separate ordered-day
diagnostic gives 35,849/38,131. It does not replace the primary denominator.

We tested one interpretation of the 2015 booklet, p. 26, with local
daylight strictly below six hours or above eighteen hours and both horizon
events available. Replacing Fajr and Isha with the full method-2 clocks at
60° N on the same meridian gave zero matches across 4,624 published clocks,
losing 1,516 Fajr and 2,133 Isha matches. This experiment uses AzanAir's
seasonal limits at 60° and does not establish how the server applies the rule.

### Independent check of all 2,935 misses

Generate private geometry input and publish only aggregate counts locally.

    node research/moonsighting-polar.mjs /path/to/21-tables site/calendar/moonsighting-polar /tmp/geometry.jsonl
    python3 research/moonsighting-geometry.py /tmp/geometry.jsonl > site/calendar/moonsighting-geometry.json

The geometry audit uses [PyEphem 4.2.1](https://rhodesmill.org/pyephem/rise-set.html)
with zero pressure and elevation. The Sun's centre crosses −50 arcminutes
at the model horizon, with three minutes added for Maghrib. Local twilight
uses −18° and standard Asr uses the noon shadow plus one object height,
requiring the centre to exceed 16 arcminutes. The independent computation
compares rounded UTC instants, then checks each allowable minute in the
location's time zone. This tests the chosen geometric convention. It cannot
determine religious policy, local terrain, or observed refraction.

| Clock | All misses | Estimated | Local | Local within 1 min of PyEphem | No clock within 1 min of both references |
| --- | ---: | ---: | ---: | ---: | ---: |
| Fajr | 935 | 933 | 2 | 2 | 2 |
| Sunrise | 365 | 28 | 337 | 337 | 118 |
| Dhuhr | 0 | 0 | 0 | 0 | 0 |
| Asr | 940 | 917 | 23 | 23 | 0 |
| Maghrib | 401 | 25 | 376 | 376 | 117 |
| Isha | 294 | 291 | 3 | 3 | 3 |
| Total | 2,935 | 2,194 | 741 | 741 | 240 |

Of the estimated misses, 638 Fajr-to-sunrise intervals and 113 Maghrib-to-Isha
intervals already agree to one minute despite the clock difference. No
standard local shadow satisfying the model was available in 823 of the 917
estimated Asr misses. The 741 local comparisons include 617 exact matches.
The 240 disjoint cases involve neither noon nor Asr. Adding just the 209
noon–Asr conflicts guarantees at least 449 misses on distinct readings.
We leave out the two Asr–Maghrib conflicts to avoid any possible double
count. With ordered events and the tested geometry within one minute,
at most 39,744 of 40,193 (98.88%) can match this provider sample.
A 99% target requires at least 39,792. This is a conditional upper bound,
not the achieved score or a universal limit on astronomical accuracy.

## Previous local night at minute precision

The [provider](https://www.moonsighting.com/how-we.html) discusses one seventh of the night. The rounding and guard conditions here are AzanAir experiments. Select `moonsightingProfile: "method-2-previous-night"` to try them. At 55° N and above, when using a local horizon, subtract one seventh of the interval from the preceding sunset to sunrise from that sunrise. Round the two crossings to minutes before computing the fraction. Keep the existing seasonal morning limit and leave missing sunsets and proxy horizons with method 2. Only Fajr and the related reminder change.

The [2027 comparison](../site/calendar/review/previous-night.json) improved from 5,578/6,513 to 6,269/6,513 dawns. Exact matches went from 2,603 to 4,059, although 234 individual exact matches became one minute apart. No match moved outside tolerance. Eleven changes exceeded 15 minutes near the start of midnight sun and the maximum was 122 minutes. At Sveagruva on September 24 the unrounded earlier trial lost a match, so this is a retrospective test, without independent calendar validation for another year.

For Dhuhr and Asr, 209 incompatible pairs exceed the total allowed errors of 76 + 76. Preserving every Dhuhr match allows at most 7,456/7,665 Asr matches. For sunrise and Maghrib, the 118 and 117 disjoint observations cap compatibility at 5,804/5,922 and 5,803/5,920 respectively under the same geometry. Missing clocks are excluded from each denominator.

In a [separate scheduling test](../site/calendar/review/night-stress.json), 578 northern sites over 2025–28 gave 844,458 location-days. When independently joining daily results, the old profile had 696 mornings at or before the previous Isha. The new one had 631, with no new conflicts. On the original 696 dates, the checked overnight API resolved 574 using method 2 and 628 using the new profile. The remaining 63 collisions and five unresolved dates were rejected. A single day's schedule cannot establish that the night is ordered.

Replay after generating the geometry file above. The final script combines the four private yearly files, exporting counts only.

```sh
node research/moonsighting-night.mjs /tmp/geometry.jsonl
for y in 2025 2026 2027 2028
do
  node research/night-stress.mjs "$y" "/tmp/night$y.json"
done
node research/night-summary.mjs /tmp/night202{5,6,7,8}.json
```

## Matching the provider option across six continents

We checked the [committee form](https://www.moonsighting.com/pray.php) and its [client](https://www.moonsighting.com/assets/js/apple_map.js). Each [2027 aggregate](../site/calendar/review/moonsighting-world.json) uses the catalog coordinates and named time zone from the response, the same Asr rule in both columns, 24-hour time, one Asr and 365 checked date labels. The [committee explanation](https://www.moonsighting.com/how-we.html) and [FAQ](https://www.moonsighting.com/faq_pt.html) describe the evening and noon margins. We compared the local implementation with the provider's output. This does not independently validate the provider's religious choices.

| Option | Asr and twilight | Cities | Within one minute per event |
| --- | --- | --- | --- |
| 0 | Hanafi, General | Berlin, Cape Town, Tokyo | 1,095/1,095 |
| 1 | Hanafi, white | Berlin, Cape Town, Tokyo | 1,095/1,095 |
| 2 | Standard, red | Same three plus Toronto, Lima and Auckland | 2,190/2,190 local (2,188 raw) |

All three previews use +5 minutes at noon and +3 at sunset. Each of the six events has the indicated denominator. All available ±1 matches were retained against the corresponding default. Six exact Isha matches moved one minute. Option 1 in Berlin prints 13 Isha times after midnight (17–29 June). We assigned them to the following day only when earlier than 03:00 and that row's Fajr, following a Maghrib at or after 18:00. Day offsets are not printed by the source.

On 3 April and 25 September Auckland differed by 59–60 minutes for every event. The [New Zealand government](https://www.govt.nz/browse/recreation-and-the-environment/daylight-saving/) gives the first Sunday in April and last Sunday in September. Pacific/Auckland changes on 4 April and 26 September in 2027. We retained both preceding days and converted only the reference clocks. Internal provider behavior is unknown.

After building, run `node research/moonsighting-world.mjs DIRECTORY` on private HTML inputs named `ms-ID-2027-N.html`, where N is the provider option. The JSON includes SHA-256 digests, counts and losses ordered exact, ±1, ±2 and ±3 minutes. The cities overlap across options. This is separate from London 2026 and the polar sample.

### Hanafi scheduling controls

Run `node research/moonsighting-hanafi-stress.mjs` then `node research/moonsighting-hanafi-check.mjs` after building. The [stress test](../site/calendar/review/moonsighting-hanafi-stress.json) covers four dates for 8,490 locations (20 March, 21 June, 22 September, 21 December 2027), plus the entire year for the 578 at absolute latitude ≥55°. The four dates overlap. The annual run checks 364 adjacent pairs per place and does not include 31 December 2026.

All three profiles returned ordered daily schedules. The same 177 adjacent pairs in each had Isha coinciding with or following the next Fajr. Only these conflicts were retested with [the checked overnight API](../site/calendar/review/moonsighting-hanafi-check.json). It returned a schedule for 145 under the default, 144 under option 0 and 127 under option 1. Treat all other cases as failures. On 24 June in Kemi (DM5WD), the preceding reconstructed sunset was 01:20 and estimated Isha 01:22. The three-minute margin would put Maghrib later than Isha, so both new profiles reject the sequence. Do not silently drop the margin or infer that polar calendars are validated. The calculator warns about overlaps on either side of the displayed day. It does not replace the displayed schedule.

## The 55° N boundary in 2026–28

The [committee explanation](https://www.moonsighting.com/how-we.html) discusses seasonal comparisons and a one-seventh night limit near 55° N. We checked which side includes the boundary using the [committee calculator](https://www.moonsighting.com/pray.php), option 2, one standard Asr, 24-hour time and Europe/London. Keep longitude at −1.627914°. Use Newcastle upon Tyne (2HJSG, 54.989692° N), then two synthetic probes at 55° and 55.01°. None of the catalog coordinates changed.

| Year | Fajr difference over 3 min | Isha difference over 3 min | Largest later Fajr | Largest earlier Isha |
|---|---:|---:|---:|---:|
| 2026 | 163/365 | 71/365 | 67 min | 25 min |
| 2027 | 163/365 | 72/365 | 66 min | 25 min |
| 2028 | 164/366 | 72/366 | 66 min | 25 min |

These are differences between provider clocks across the first step. Across the second step every provider clock stayed within a minute. The method-2 change between points agreed with the provider change within one minute for each event on all 1,096 dates in both comparisons. The [independent PyEphem control](../site/calendar/review/moonsighting-boundary-solar.json) uses the solar centre at −50 arcminutes, zero pressure and no timetable delays. Sunrise and sunset moved by at most five seconds per step. The sharp difference is consistent with the threshold used by the engine. This cannot identify the provider's internal implementation. Never round latitude to a whole degree before selecting the rule.

For the catalog-only comparison add Derry (B9XR4), Hamilton (6HGZV) and Edinburgh (4Z6EW) in 2027. Count Newcastle once per date and exclude both synthetic points. All 2,191 clocks per event match within one minute with method-2, including 29 February 2028. Within three minutes the general default matched 0 Dhuhr, 2,095 Maghrib and 668 Isha. Of previously exact matches, 32 Isha readings moved by a minute. Keep the profile explicit. The data do not establish equivalence for polar substitutions.

Save each annual table as ms-ID-YEAR-2.html with at55 and north55 as synthetic file IDs. Run after building with PyEphem 4.2.1. The [aggregates](../site/calendar/review/moonsighting-boundary.json) include source digests, exact counts, cumulative ±1/2/3 counts and losses. Synthetic points have their own flag.

```sh
node research/moonsighting-boundary.mjs "$ARCHIVE"
python3 research/moonsighting-boundary.py
```

## Local afternoon shadow and fixed declination

[Moonsighting](https://www.moonsighting.com/how-we.html) describes standard Asr as a shadow length of one object height plus the noon shadow. [PrayTimes](https://praytimes.org/docs/calculation) describes an hour-angle calculation. We tested whether keeping solar declination fixed at transit explains the afternoon discrepancies. This is a reconstruction. The source of the server calculation is unknown.

For noon elevation h, the one-length target altitude is atan(sin h / (cos h + sin h)). At fixed declination δ and latitude φ, the cosine of the hour angle is (sin(target) − sin φ sin δ) / (cos φ cos δ). Convert the hour angle in degrees to minutes with a factor of four and add it to transit. As a diagnostic only, continuing this expression below the horizon produced 7,032 exact matches and 7,665 within one minute in 2027. On 815 days the solar centre at transit was below the horizon. A numerical match gives no evidence that an object cast a local shadow there.

The optional `method-2-local-asr` trial starts with method 2. At 55° N and above it requires a local, non-substituted afternoon with the full solar disc above the modeled horizon. If the rounded moving and fixed clocks differ by exactly two minutes, it tests the intervening minute against the unrounded moving event. The limit is 60 seconds with unchanged UTC offset and strict Dhuhr–Asr–Maghrib order. Mark the result estimated and retain its signed adjustment. No reference clock enters this decision. Proxy Asr and all other events remain unchanged.

| Year and sites | Local ±1 before | Local ±1 trial | Estimated ±1 both | All ±1 trial |
| --- | ---: | ---: | ---: | ---: |
| 2027 · 21 | 6,638/6,661 | 6,661/6,661 | 87/1,004 | 6,748/7,665 |
| 2025 · 2 | 484/495 | 495/495 | 3/235 | 498/730 |
| 2026 · 2 | 474/494 | 494/494 | 5/236 | 499/730 |
| 2028 · 2 | 469/494 | 494/494 | 0/238 | 494/732 |

The extra years use the same two sites, [Longyearbyen](https://www.moonsighting.com/praytable.php?year=2028&tz=Arctic/Longyearbyen&lat=78.2186&lon=15.64007&method=2&both=false&time=0) and [Sveagruva](https://www.moonsighting.com/praytable.php?year=2028&tz=Arctic/Longyearbyen&lat=77.90029&lon=16.72006&method=2&both=false&time=0). Set year to 2025 or 2026 for the other checks. These are additional years at known locations. All 262 changed times were within 51 seconds of a moving-Sun [PyEphem](https://rhodesmill.org/pyephem/rise-set.html) calculation with zero pressure. No exact or tolerance matches were lost. All gains were from two minutes away, so ±2 and ±3 scores are unchanged. The [annual rows](../site/calendar/review/moonsighting-asr.json) include raw-file hashes. The local and estimated groups refer to the original event, before moving it.

Use the same 2027 HTML directory and geometry JSONL as above. Save the six additional responses as ID-YEAR.html. Keep the CSV private. The independent computation uses PyEphem 4.2.1.

    python3 research/moonsighting-asr.py "$GEOMETRY" > "$CONTROL/shadow.csv"
    node research/moonsighting-asr.mjs "$GEOMETRY" "$CONTROL/shadow.csv" "$POLAR" "$EXTRA"
    node research/moonsighting-asr-stress.mjs
    npm run build:site

The separate [catalog regression](../site/calendar/review/moonsighting-asr-stress.json) checks each date for 578 sites at absolute latitude ≥55° and four seasonal dates a year for the remaining 7,912 sites over 2025–28. Of 971,050 comparisons, only the 262 Asr readings at the two Svalbard points changed. The 696 existing Isha–Fajr overlaps in the annual runs remain. Use the checked overnight API when joining days. The calendar validation covers the changed events, not all 971,050 dates.

## Restored sunset

We compared the two opt-in overnight calculations against [method 2 in Tromsø](https://www.moonsighting.com/praytable.php?year=2027&tz=Europe/Oslo&lat=69.683661&lon=18.975338&method=2&both=false&time=0) and the other saved polar calendars. The first date must have a sunset but no sunrise and the following date must have a sunrise. We counted rejected calculations as misses when a reference was available. Of 27 printed sequences, eight were complete and strictly ordered under the shortest clock-gap interpretation. Printed clocks do not carry dates.

The [27 transitions](../site/calendar/review/moon-restored56.json) include 21 sites in 2027 and two of them in each of 2025, 2026 and 2028. The next printed Fajr was consistent within a minute with a seventh based on that printed row’s horizons, assuming a three-minute Maghrib margin. This is a diagnostic using printed times. The library uses the previous physical sunset and next sunrise without reading a calendar. In checked overnight mode both variants returned 25 ordered nights. Method 2 matched zero Fajr times at ±3 minutes. The previous-night trial matched 19, including five within a minute. Neither matched any of the 20 available Isha clocks within three minutes. The underlying daily API is unchanged.

A [separate scheduling scan](../site/calendar/review/short-night56.json) covered 42,369 location-days at 29 sites from 65° N in 2025–28. Of 104 transitions, 68 were ordered under both fractions, 23 only under the angle rule and 13 under neither. All 23 losses put the rounded seventh at or before Maghrib. We kept Isha unchanged. No general accuracy claim follows from this scan.

For the 7,665 polar days, let g be printed Asr minus printed Dhuhr in minutes and d be calculated method 2 Dhuhr minus printed Dhuhr. With fixed Dhuhr, strict ordering requires g − d + tolerance ≥ 1. At ±3 minutes 149 rows fail, limiting Asr to 7,516 matches. If both clocks can move, only g + 2 × tolerance < 1 is impossible by ordering alone. That affects 209 rows at ±1 but zero at ±3. This does not justify moving noon.

Replay with local inputs only. The geometry file comes from the polar replay above.

```sh
node research/moon-restored56.mjs "$primary" "$supplemental" > /tmp/restored.json
cmp /tmp/restored.json site/calendar/review/moon-restored56.json
node research/short-night56.mjs
node research/moonsighting-night.mjs /tmp/geometry.jsonl
```
