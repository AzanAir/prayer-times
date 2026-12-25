# Regional profile trial · 2027

[Research guide](README.md) · [Türkçe özet](README.tr.md)

- [Same-place comparison](#same-place-comparison)
- [Separating clocks from angles](#separating-clocks-from-angles)
- [Threshold replay](#threshold-replay)
- [Clock review](#clock-review)
- [Other regions and years](#other-regions-and-years)
- [Polar and overnight checks](#polar-and-overnight-checks)
- [Reproduction](#reproduction)

This offline study reuses the [annual archive](annual-2027.md) and the
[additional sample](site.md#calendar-agreement-and-coverage). The follow-up revises the experimental
threshold without changing coordinates or zones. Rates use raw local clocks
unless explicitly described as a sensitivity check.

## Same-place comparison

For each country with a catalog point at or north of 45° N, try 16° Isha
and the current 22.18° summer transition. Elsewhere try 17° Isha. Keep the
Türkiye calculation unchanged. Compare with fixed 17° and fixed 16° on
the same 51 complete calendars. Fajr uses 18° before seasonal adjustments.
Each place contributes 2,190 readings. The percentage includes exact matches.

| Sample | Places | Fixed 17° within 1 min | Trial within 1 min |
|---|---:|---:|---:|
| China | 17 | 31,025 (83.33%) | 37,230 (100%) |
| Kazakhstan | 26 | 47,095 (82.71%) | 56,935 (99.99%) |
| Mongolia | 8 | 12,146 (69.33%) | 15,330 (87.50%) |
| Total | 51 | 90,266 (80.82%) | 109,495 (98.03%) |

Fixed 16° alone reaches 107,620 (96.36%). The combined trial increases
exact matches from 82,527 to 99,632. A further 31 calendars in these
countries lack at least one fixed-profile day. The trial completes all
31, with 56,266 of 67,890 readings within one minute. Four more Russian
files also become complete. The trial covers 445 additional records,
including 227 supported by the API. The 78 initial records are disjoint.
Across all 305 supported records the script checks every event clock
against the API. The initial seven Turkish and 48 European records retain
14,185 and 99,816 exact matches respectively, all within one minute.

## Separating clocks from angles

A block needs all six signed archive-minus-model differences to lie
within one minute of the same multiple of 60 on every included date.
An hour-shaped residual alone cannot establish the correct civil zone.
All dates are inclusive. The runtime used IANA 2026e.

* Georgia. Gagra and Gali use Europe/Moscow (UTC+3) in the catalog.
  All 4,380 clocks are 59–61 minutes ahead in the archive, consistent
  with Asia/Tbilisi (UTC+4). The three Asia/Tbilisi records agree within
  one minute. These observations cannot decide which clock residents use.
* Mongolia. Five Asia/Hovd records show +60 minutes, one Asia/Ulaanbaatar
  record shows −60, and other records in the same zones lack that shift.
  Shifting all records in either zone would introduce errors.
* Australia. Four of 11 records, in Australia/Darwin, Australia/Perth and
  Australia/Brisbane, show +60 minutes on January 1–April 3 and October
  3–December 31. This matches the extra seasonal hour in Australia/Sydney
  compared with each zone's own July offset. The other seven Australian
  records agree without adjustment. Across Oceania, 28,458 of 32,850
  clocks agree within one minute. The four seasonal shifts account for
  all 4,392 other readings. Keeping the same locations and removing the
  seasonal difference in analysis alone gives 32,850 of 32,850.
* The 170 additional Asian records give 354,101 of 372,300 within one
  minute (95.11%). Removing just the eight full-year hour shifts in
  analysis gives 371,621 (99.82%). The remaining 679 differences are all
  dawn (350) or Isha (329). This is a retrospective diagnostic.

The largest remaining Asian difference is eight minutes. At Bakyrly the minimum night
depth is 22.1953°. Disabling the transition removes 97 misses there.
The follow-up below tests all six affected locations.

### Is the threshold or the reference point responsible?

The historical 22.20° and 22.19° cutoffs correspond to 44.36310° N
and 44.37310° N. Only two relevant catalog points fall between them.
At Bakyrly 103 readings on 59 dates change, of which 97 move inside
the one-minute tolerance. The catalog matches the local GeoNames record
(44.36778, 67.76667). At Smederevska Palanka 105 readings on 59 dates
change by up to 14 minutes. The catalog point is 540 m from the GeoNames
locality. Both points for that town fall between the cutoffs. The follow-up confirms 99 fewer misses there.

A least-squares fit to January and February alone, using the six direct
16° Isha profile readings, suggests 44.3615, 67.75968 near Bakyrly. At
22.20° this point gives 1,440 exact and 1,470 within a minute for
March–October. At the catalog point, 22.20° gives 1,316 exact and
1,373 within one minute. At 22.19° the same point gives 1,401 exact and
1,470 within one minute. Using only sunrise, noon and sunset in the
winter fit instead gives latitude 44.3635, just across the cutoff.
Minute-level clocks cannot reliably distinguish these hypotheses.
The original [eight-site study](summer-cutoffs.md) does not discriminate
between the thresholds either. The trial points stay out of the catalog.

## Threshold replay

The 22.18° experimental default is inferred from 2027 clocks. It is
not an official Diyanet rule. We scanned the 8,489 catalog points for
the change in seasonal profile. All six affected points had a complete
[Diyanet calendar](https://namazvakitleri.diyanet.gov.tr/). Bakyrly
belongs to the 445-place research trial only. The other five are
supported by the public estimator and were tested separately. The
first three informed the proposed threshold. The last three were
checked after selecting it. Each row counts readings outside one minute.

| Place | 22.20° | 22.19° | 22.18° |
|---|---:|---:|---:|
| Bakyrly | 97 | 0 | 0 |
| Smederevska Palanka | 99 | 0 | 0 |
| Mali Zvornik | 98 | 98 | 0 |
| Pierrelatte | 98 | 98 | 0 |
| Saint-André-de-Rosans | 102 | 102 | 0 |
| Pierre | 97 | 97 | 0 |
| Total | 591 | 395 | 0 |

All 13,140 readings are now within one minute at unchanged coordinates, including 12,388 exact matches.
The last three calendars alone account for 297 fewer misses. The 78
original controls and the 227 additional API records did not change.
The same six catalog points change profile in 2026 and 2028. We have
not validated those years against six corresponding annual calendars.
The 22.19° alternative affects two points in 2026 and 2027, three in 2028.

### Why the reference point matters

Fit a solar reference point using only January and February 2027 at the
catalog time zone. Keep the 22.20° rule. Test the other 306 days
(1,836 events per point). Counts below are readings outside ±1 minute.
These locations were selected because errors were already known.

| Place | Catalog | Six-event winter fit | Sunrise, noon and sunset fit |
|---|---:|---:|---:|
| Bugt | 214 | 214 | 211 |
| Klyuchi | 246 | 0 | 0 |
| Karazhar | 4 | 0 | 0 |
| Amangeldy | 5 | 0 | 0 |
| Bakyrly | 97 | 0 | 98 |
| Hoshoot | 210 | 0 | 0 |
| Hargeisa | 1,836 | 0 | 0 |

In Bugt a diagnostic move of 0.004° north shifts the first day without
astronomical dawn from June 15 to June 14. This changes the reference
night and eliminates the 214 misses. This post-hoc check illustrates
a discontinuity. It does not validate moving the point.

Hargeisa’s catalog position (9.56122, 44.06693) lies about 0.25 km from
[GeoNames Hargeysa](https://www.geonames.org/57289/). The six-event fit
(9.5685, 45.05978) lies about 109 km east of the catalog point. A
four-minute offset and one degree of longitude have almost the same
effect here. The archived clocks do not establish which caused the
difference. Preserve the geographic point and the raw discrepancy.

The archived page shows 342° for Horgeisa. A later city detail check
returned 337° for the geographic Qibla angle and 1,434 km for the Kaaba
distance. These are more consistent with the winter estimate. See the
[reference-point audit](last-dawn.md#independent-signals-from-the-city-detail-service).
All 15 African records remain included.

## Clock review

The view marked ¹ uses the time people see at the catalog point. It adjusts
only the comparison copy of the archived clocks. The archive pages do not
identify the provider’s internal time-zone rules. The following inferences
describe a 2027 snapshot under IANA 2026e and may change with later rules.

| Sample | Raw exact | Local exact | Raw within 1 min | Local within 1 min |
|---|---:|---:|---:|---:|
| 305 supported | 621,973 | 626,792 | 661,788 | 666,930 |
| 445 regional | 884,911 | 905,729 | 948,749 | 970,661 |
| 183 fixed solar | 345,741 | 349,919 | 372,764 | 377,156 |

The samples overlap. Never add their counts. In the 445-place trial,
Asia moves from 354,101 to 371,621 within one minute and Oceania from
28,458 to 32,850. Europe is unchanged. The fixed solar sample does not
qualify for the Mongolian adjustment because the six-event test fails.

* [Manitoba](https://www.gov.mb.ca/timechange/index.html) retained UTC−5
  in November 2026. Winnipeg’s 762 affected readings fit the older winter
  clock. See the [original comparison](annual-2027.md#winnipeg).
* [NSW Government](https://www.nsw.gov.au/about-nsw/daylight-saving)
  confirms that Queensland, Western Australia and the Northern Territory
  do not use daylight saving. The catalog matches those rules in Croydon
  (Q), Welshpool, Alice Well and Mandorah.
* The [IANA zone notes](https://lists.iana.org/hyperkitty/list/tz%40iana.org/message/OSNAR56SLKYIRPFPITFHKHLETBSTYOOS/)
  put Bayan-Ölgii in Asia/Hovd (UTC+7). The local GeoNames records for
  Beleu, Boro Burgaasa, Oygor, Soog and Uliast all map to that province.
  [Jargalant at the catalog coordinates](https://mapcarta.com/16406024)
  is in Töv, in Asia/Ulaanbaatar (UTC+8). The archive resembles the other
  offset in each case. The reason for the assignments is unknown.
* [Georgia’s official UTC+4](https://airnav.ge/eaip/2025-10-02-000000/pdf/UG-GEN-2.1.pdf)
  aligns with the archive. Local clock reports for [Gagra](https://time.is/Gagra)
  and [Gali](https://time.is/Gali) support UTC+3. This is a distinction
  between official and observed practice, with no evidence of an obsolete rule.

[The research check](clock-review.mjs) requires an entire 365-day series
of six readings per day. Each signed difference must agree with the
reviewed offset within one minute, including dates with zero shift.
A single failure excludes that entire location from adjustment. The
replay emits the eligible records under `review`. No correction is applied
by the published calculation API or by the backend.

## Other regions and years

The trial covers 16 South American records (35,040 of 35,040 within one
minute) and 15 African records (30,660 of 32,850). All African misses are
in Hargeisa. The archive is four minutes earlier 2,156 times and three
minutes earlier 34 times. One degree east in a sensitivity test removes
the difference within one minute. A nearly constant shift is compatible
with several causes. It does not justify moving the catalog point.

The separate 2026 Dellwig calendar has 1,849 exact matches and all 2,190
within one minute. Partial 2026 dates from the original study have 3,574
exact and 3,774 within one minute out of 3,822. No other full year in this
sample independently validates the Asian or Australian findings.

## Polar and overnight checks

Replaying the same 21 polar exceptions gives 3,825, 3,818 and 3,838
unresolved location-days in 2026, 2027 and 2028. These are structural
checks without reference clocks. For the 13 MWL locations flagged in
2027, the opt-in checked overnight calculation moves an early reminder
to Fajr 11, 17 and 14 times respectively. It checks every previous night,
including reminders missed by the ordinary path. It resolves all dates
in 2026 and 2027. On June 22, 2028 in Kemi, the next sunset and sunrise
round to 01:23 and 01:25. Maghrib and Isha both round to 01:23. The
checked path rejects the ordering. Four strictly ordered minute readings
cannot fit between those endpoints. A fabricated minute would mask this.

## Reproduction

Build first. Use the complete catalog and the normalized private array
described in [site maintenance](site.md#calendar-agreement-and-coverage). Include
the 35 additional valid calendars excluded by the earlier calculation.
Keep the invalid file and the 2026 calendar separate. Run the same script
on the initial 78 full-year records as a control. Use a matching 2027
catalog-year report for the edge replay. No script fetches calendars.

```sh
node research/profile-trial.mjs additional.json ../location-catalog/locations.json
node research/profile-trial.mjs controls.json ../location-catalog/locations.json
node research/threshold-check.mjs additional.json ../location-catalog/locations.json
node research/edge-replay.mjs year.json ../location-catalog/locations.json
```

The samples were inspected during development. Their agreement measures
these archives only. No trial result authorizes a new region in the API.
