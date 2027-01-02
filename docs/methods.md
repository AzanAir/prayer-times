# Calculation profiles

[Quick start](../README.md) · [Türkçe](methods.tr.md) · [Polar regions](#polar-regions) · [Overnight events](#overnight-trial) · [Diyanet model](seasonal-model.md)

Angles are degrees below the horizon. A duration in the Isha column starts
at sunset. Delays in the last column are added to the named event.

| Slug | Fajr | Isha | Other rules |
| --- | ---: | ---: | --- |
| mwl | 18° | 17° | |
| isna | 15° | 15° | |
| egypt | 19.5° | 17.5° | |
| umm-al-qura | 18.5° | 90 min | 120 min on designated Ramadan evenings |
| karachi | 18° | 18° | |
| tehran | 17.7° | 14° | Maghrib at 4.5° |
| gulf | 19.5° | 90 min | |
| kuwait | 18° | 17.5° | |
| qatar | 18° | 90 min | |
| singapore | 20° | 18° | Optional upward rounding and Dhuhr +1 min |
| france | 12° | 12° | |
| russia | 16° | 15° | |
| moonsighting | 18° | 18° | Seasonal twilight bounds |
| dubai | 18.2° | 18.2° | Dhuhr and Maghrib +3 min · Sunrise −3 min |
| jakim | 18° | 18° | Dhuhr +1 min, Kelantan Isha 17° |
| tunisia | 18° | 18° | Africa/Tunis with TN or no country adds 7 min to Dhuhr and 2 to Maghrib |
| algeria | 18° | 17° | Maghrib +3 min in Africa/Algiers unless another country is supplied |
| kemenag | 20° | 18° | Prayers +2 min, sunrise −2 min |
| morocco | 19° | 17° | Dhuhr and Maghrib +5 min · Sunrise −2 min |
| portugal | 18° | 80 min | Dhuhr +5 min, Maghrib +3 min, Isha 77 min after Maghrib |
| jordan | 18° | 18° | Maghrib +5 min |

JAKIM and Kemenag take whole seconds before rounding prayers up and sunrise down. A time with zero whole seconds stays on its minute. See the [Malaysian dawn checks](regional-controls.md#malaysian-dawn-rounding). For JAKIM, `jakimRegion: "kelantan"` changes only the Isha angle. The library never infers a state from the point. Calculations use your coordinates and may differ from zone timetables.

These are AzanAir profile conventions. Published local schedules may add
seasonal or administrative adjustments. The caller supplies Ramadan evening boundaries.
Authority-supplied calendars such as Diyanet are outside the package.

## From solar position to local time

1. Compute transit and horizon crossings at zero observer height above the
   horizon. Sunrise and sunset use a solar altitude of −50 arcminutes.
2. Use declination at transit to find the noon shadow. Asr adds one object
   length for standard or two for Hanafi. The hour-angle solver iterates to
   locate the crossing.
3. For angle-based twilight, cap the night portion at angle divided by 60.
   Moonsighting uses the upstream seasonal rules. The default AqrabBalad
   fallback searches toward the equator when the original day is unresolved.
   A fallback time can therefore be an estimate at a different latitude.
4. Apply the profile delays and round to the nearest minute except for JAKIM and Kemenag. Subtract ten
   minutes from Fajr for Imsak. Resolve the UTC offset at each event.

The calculation tracks the local date of solar noon across the international
date line. The dated API retains events outside that local day. Local clock
strings alone do not disambiguate a repeated minute during a time change.

## Ramadan

Umm al-Qura uses 120 minutes after sunset when ramadanNight is true, otherwise
90 minutes. All other profiles ignore the flag. The helper isRamadanNight takes
a local civil date and an explicit 29- or 30-night interval. firstEvening is
inclusive and eidEve is exclusive. The application owns the calendar and any
corrections. No moon sighting is inferred.

The [King Fahd Complex 1448 timetable](https://qurancomplex.gov.sa/files/prayer-calendar-1448-makkah.pdf#page=9) prints the 120-minute interval from 8 February to 8 March 2027 inclusive. The projected evening window in the API example starts and ends one day earlier. To compare printed rows use the interval shown for that row. For reminders, check the local announcement before choosing the first and last evenings. The [2023 Health Ministry calendar](https://www.moh.gov.sa/Documents/small.pdf#page=2) shows 90 minutes even during Ramadan in the six cities checked.

## Polar regions

The dated API retains Unix minutes, local HH:mm and signed dayOffset. The
estimated flag marks twilight substitutions and events from a substitute day
or latitude. A fixed interval is a method rule. It has no astronomical claim.

- polar defaults to nearest-latitude. Alternatives are nearest-day and
  unresolved (reject if no complete solar solution). highLatitude accepts
  angle, seventh or half. Moonsighting keeps its own seasonal policy for daily results. The overnight reconstruction below has a separate rule.
- civil-day is an explicit compatibility estimate for single-day devices.
  At absolute latitudes of at least 48° it searches in half-degree steps toward
  45° on the same meridian. If the original solar schedule exists it replaces
  only an estimated twilight that crossed midnight. If no complete schedule
  exists, it uses the first fitting proxy day, rejecting an earlier Maghrib
  when a physical sunset can still be computed. It never wraps a fixed interval.
  Unrepresentable cases throw. This is an AzanAir policy, not an authority ruling.

Compare adjacent UTC instants before scheduling across days. In particular,
a next-day Isha can conflict with the next Imsak. A local time alone cannot
identify a unique instant during a daylight-saving fold.

## Overnight trial

calculateOvernightEvents selects the civil-day policy first. On an incompatible
evening it retains the actual next-day UTC instant. If missing sunrise forced
a whole-day proxy, recover the physical sunset and use the night ending at
the following physical sunrise for estimated twilight. Validate consecutive
events across rows before use. If the civil-day search fails, the resolver first retries
the actual coordinates without a proxy. Tests include Nuuk, Naknek and
Inuvik. Some short nights still have no ordered solution. This policy
does not establish local religious practice.

When a missing sunrise forced a proxy and the physical sunset returns, the
overnight APIs use `highLatitude` for the reconstructed night. Moonsighting
normally uses 18/60 here. With `method-2-previous-night` at or above 55° N,
the angle setting instead uses the rounded previous night’s seventh for
Fajr subject to its seasonal limit, only if it preserves or delays dawn
and keeps it between Isha and sunrise. Explicit seventh and half settings
remain separate. Isha keeps its original rule. See the [transition checks](https://github.com/AzanAir/prayer-times/blob/main/research/moonsighting.md#restored-sunset).

## Checking the night ending on a date

`calculateCheckedOvernightEvents(options, previousRamadanNight)` is an
opt-in alternative to `calculateOvernightEvents`. The boolean describes
the previous evening. The ordinary `options.ramadanNight` still describes
the requested evening. The time zone resolver must cover both dates.

The result contains `events` and `imsakAtFajr`. If only the ten-minute
advance reminder overlaps the preceding Isha, the Imsak field carries
Fajr and the flag is true. Consumers should avoid scheduling two alerts
at that instant. An actual Isha–Fajr collision throws
`local_prayer_night_collision`. An invalid daytime sequence throws
`local_prayer_unresolved`. The check leaves fixed Isha intervals intact.
Call it on the next date to check the night starting this evening.

For the four explicit General and white Moonsighting profiles above 60° N,
the checked API can retain a last physical sunrise before midnight sun.
Use the default nearest latitude and high latitude settings. If the estimated
Isha reaches that sunrise, the rounded seventh is under five minutes and
the next sunset is absent, allow five minutes at each end of the local
night. At ten minutes or less the check fails with
`local_prayer_night_collision`. For an 11–20 minute night, schedule only
one alert when `imsakAtFajr` is true. Adjacent prayer times can be as
little as one minute apart. Check the local authority. Use the same
checked API for both dates. Daily and unchecked calls retain their
existing reminder policy. [Transition results](https://docs.azanair.com/research?lang=en#moon121).

## Experimental Diyanet estimates

[Spring forecasts](regional-controls.md#spring-forecast) use `calculateDiyanetSpringTrial` with the immediately preceding seven calendar dates. Summer and autumn use the first seven days without modelled dawn.

[Seven-day twilight trial](regional-controls.md#seven-day-twilight-trial) uses caller-supplied observations for a separate historical estimate.

Use the [country-aware guide](diyanet.md) for examples. The [seasonal model](seasonal-model.md) covers solar angles, transition limits, unsupported profiles and errors.

### Optional regional inputs

See the [regional profile table](seasonal-model.md#optional-regional-inputs) for `solar-17`, `solar-16` and `seasonal-16`.

## Moonsighting Committee

Seasonal Fajr and Isha limits follow the date at the prayer location, even when the solar calculation starts on the previous UTC day. In [Waitangi](https://docs.azanair.com/research?lang=en#moonDateStudy), 385 of 2,190 times still differ by over one minute after reviewing the clocks. The cause remains unconfirmed.

The [Moonsighting FAQ](https://www.moonsighting.com/faq_pt.html) describes a 0.1° search for sunset at fixed longitude in §1.2. AzanAir defaults to a 0.5° search for a valid daily schedule. Its default coordinate profile applies neither the five-minute Dhuhr margin nor the three-minute Maghrib margin in §§3.1 and 5.1. See the [method comparison](https://docs.azanair.com/methods/moonsighting?lang=en).

In version 0.7.0, 25 exact catalog IDs use the committee’s five-minute Dhuhr and three-minute Maghrib margins in 2026–30. They keep General twilight and the selected Asr. Point calculations and explicit profiles are unchanged. `catalogProfile: "standard"` · [Research](https://docs.azanair.com/research?lang=en#moon88)

During polar day, the explicit General (general-standard, method-0) and white (white-standard, method-1) profiles use the local one- or two-shadow Asr when it falls between Dhuhr and Maghrib and differs from the nearest-latitude estimate by more than one minute. Smaller differences retain the estimate and its flag. The default profile is unchanged.

For standard Asr with General twilight and both margins, set `method: "moonsighting"` and `moonsightingProfile: "general-standard"`. This preview uses the [Adhan Moonsighting parameters](https://github.com/batoulapps/adhan-js/blob/42f9e64c00b32866485fad369bb74edf4e03674b/src/CalculationMethod.ts). It adds five minutes at noon and three at sunset. It requires standard Asr and never selects a profile based on country. See [the Canadian checks](regional-controls.md#canadian-ramadan-calendars).

In version 0.7.0, [option 1 with both Asr columns](https://www.moonsighting.com/praytable.php?year=2024&tz=Europe/London&lat=51.521648&lon=-0.1067255&method=1&both=true&time=0) supports `moonsightingProfile: "white-standard"` with standard Asr. [Option 2 with both columns](https://www.moonsighting.com/praytable.php?year=2024&tz=Europe/London&lat=51.521648&lon=-0.1067255&method=2&both=true&time=0) supports `moonsightingProfile: "red-hanafi"` with `madhab: "hanafi"`. Both keep the +5/+3 minute margins. Choose the twilight rule independently of the shadow factor. Across six cities and 2,192 days in 2024–26, the printed Isha columns differ by more than three minutes on 2,088 days. For a missing polar horizon the local Asr check uses the selected shadow length. On [21 June 2026 in Tromsø](https://www.moonsighting.com/praytable.php?year=2026&tz=Europe/Oslo&lat=69.683661&lon=18.975338&method=2&both=true&time=0) this gives 19:30 for Hanafi and 17:58 for standard Asr. A substituted Asr can still differ from the printed time in polar winter.

Print both Asr columns in [option 0](https://www.moonsighting.com/praytable.php?year=2026&tz=Europe/London&lat=51.521648&lon=-0.1067255&method=0&both=true&time=0). For General twilight compare Asr(S) with `general-standard` and Asr(H) with `method-0`. In London in 2026 the default Isha was within one minute on 365/365 days against General twilight and 102/365 against red twilight. With the same Asr choice only Isha changes between the two calendars.

For provider [options 0 and 1](https://www.moonsighting.com/pray.php), use
`method: "moonsighting", madhab: "hanafi"` and select `moonsightingProfile: "method-0"`
for General twilight or `"method-1"` for white twilight. Both add five minutes
at noon and three at sunset. Each needs an explicit Hanafi selection. Keep the
Isha day offset when the printed clock passes midnight. The three 2027 cities
tested for both options were Berlin, Cape Town and Tokyo. Polar use is unverified.

Keep full latitude precision. At 55° N the one-seventh night rule starts. Near Newcastle, moving from 54.989692° to 55° at fixed longitude changed the [committee calendar](https://www.moonsighting.com/pray.php) by up to 67 minutes at Fajr and 25 minutes at Isha across 2026–28. The apparent horizon changed by at most five seconds. This is a rule boundary.

Set `method: "moonsighting", moonsightingProfile: "method-2"` for the
experimental option with standard Asr, red twilight (Ahmer), Dhuhr +5 minutes
and Maghrib +3 minutes. Omit the option for the original General twilight
profile with no such margins. The option rejects Hanafi Asr and other methods.
Polar and seasonal fallback rules remain specific to AzanAir. Include this
option in cache keys. [Sources and calendar comparisons](https://docs.azanair.com/methods/moonsighting?lang=en#calendar).

With nearest-latitude resolution, method 2 uses the two local −18° crossings
in polar night when they bracket the proxy sunrise and Maghrib. In the
explanation, these twilight events have `polarSubstitution: false`. Sunrise
and Maghrib remain estimates. [118-day review](https://docs.azanair.com/methods/moonsighting?lang=en#polar-en).

Version 0.7.0 also checks local −18° crossings for `general-standard`, `method-0`, `white-standard` and `method-1` with nearest-latitude resolution. Both local horizon events must be absent and both crossings must bracket the estimated sunrise and Maghrib. If northern latitude minus solar declination exceeds 90°50′ at both ephemeris endpoints, use both local crossings. If only one endpoint qualifies and the criterion holds at solar transit, the default high-latitude rule uses the matching crossing alone. The opening endpoint controls Fajr and the closing endpoint controls Isha. This conservative boundary is an AzanAir choice. The default without an explicit profile keeps its previous estimates.

For those four profiles above 60° N with default polar and high-latitude settings, a failed local day can keep its own horizon and use a substitute Asr alone. We require solar declination below −18° and both local crossings on the preceding, current and following solar days. The local schedule with that Asr must pass the existing spacing and order checks. In that case only Asr carries the polar substitution flag. Twilight times can still be seasonal estimates. These winter guards are AzanAir choices.

For these four explicit profiles, local short nights under the default high-latitude and polar settings use the preceding sunset to the current sunrise. Northern latitude plus the minimum declination at three adjacent UTC midnights must exceed 84°. Compute one seventh using the rounded UTC crossings. Apply the existing seasonal limit and keep the original result if the difference is at most one minute or the proposed dawn leaves less than five minutes to sunrise. Only Fajr and the reminder change. The optional `precedingNightMinutes` explanation records the interval. Use the checked overnight API to detect conflicts with the preceding Isha.

A separate Isha check applies to those profiles above 60° N with local horizons and the same default settings. If seasonal Isha falls at or after the next sunrise and a seventh of the rounded sunset-to-sunrise interval rounds to five minutes, use five minutes after sunset. This leaves two minutes after Maghrib with its three-minute margin. The optional `followingNightMinutes` field records the interval. This is an AzanAir rounding decision. Verify very short intervals with the local authority.

If the rounded seventh is even shorter, the two physical crossings around the night must exist. For Fajr the prior schedule must also use local horizons. For Isha an estimated next morning is allowed only if the old Isha also reaches the scheduled Fajr and the new Isha precedes its reminder. The rounded night must exceed 20 minutes to fit two five-minute intervals and the ten-minute advance reminder in strict order. When seasonal Isha reaches sunrise, use sunset plus five minutes. When seasonal Fajr reaches back to sunset under the preceding-night conditions above, use sunrise minus five minutes. The affected estimates carry `minimumTwilightMinutes: 5`. This is an AzanAir safeguard for the four profiles above. It cannot resolve every transition to a substituted horizon. For explicit Moonsighting profiles using the nearest latitude, check the Fajr explanation for `localSunriseUtcMinute`. This indicates that a substituted morning reaches or passes physical sunrise. Consult a local authority. An overnight order check alone does not detect this condition. [Calendar checks](https://docs.azanair.com/research?lang=en#moon118).

On a partly substituted day with continuous civil twilight, a proxy Fajr can follow an actual local sunrise. The same four profiles can retain the real sunrise and estimate Fajr one seventh of the preceding local night earlier, with a five-minute minimum. The previous sunset must be local, the night longer than 20 minutes and the reminder strictly later than Isha. Look for `restoredLocalSunrise` on all three morning explanations. Evening estimates remain separate. [Transition checks](https://docs.azanair.com/research?lang=en#moon120).

The same red preview retains the local horizon if substituting Asr alone
produces a valid day. Under midnight sun it uses the local shadow time
when it falls strictly between Dhuhr and Maghrib.

## Singapore preview

For the fixed Singapore calendar comparison point in 2023–27, [calculateSingaporeTimetableTrial({date})](regional-controls.md#singapore-calendar-trial) selects the published fasting dates automatically. It also tests a separate 2025 Asr convention.

`method: "singapore"` uses nearest-minute rounding by default. Adding `singaporeProfile: "upward"` rounds each clock including sunrise up when seconds remain and adds one minute to Dhuhr. Other methods reject this option. Against the 2025–2027 [MUIS calendars](https://www.muis.gov.sg/resources/islamic-calendar/), 6,542 of 6,570 clocks were within one minute. This tests the Adhan JS convention. MUIS has not been established as the source of that rounding rule.

## Optional regional trials

- On confirmed local Ramadan fasting days only, set `singaporeProfile: "upward-iftar"`. This adds one minute to Maghrib on top of the upward profile. Use `"upward"` otherwise. Fasting dates differ from Ramadan evenings.
- `regionalProfile: "doha"` applies only to `qatar` with standard Asr. Shift Fajr −1, Dhuhr and Asr +1, Maghrib and Isha +3 minutes. Imsak remains ten minutes before Fajr and Isha stays 90 minutes after Maghrib.
- In Africa/Tunis with TN or no country the Tunisia method adds seven minutes to Dhuhr and two to Maghrib. Use `regionalProfile: "tunisia-solar"` to omit both. The explicit `tunis` option still applies them once with standard Asr in Africa/Tunis. See [the institute comparison](regional-controls.md#tunisia).
- In the Algeria method, `Africa/Algiers` with omitted country or `DZ` adds three minutes to Maghrib. Other zones and custom offset functions keep sunset. Force either behavior with `regionalProfile: "algeria-3"` or `"algeria-sunset"`. The margin applies once. See [the two calendars](regional-controls.md#algeria).
- For 2025–26 version 0.7.0 adjusts Maghrib alone at the exact catalog records for Kairouan (6B3BY) and Bizerte (JL2RS). It uses a horizon dip for 68 m and 3 m respectively. INM has not confirmed this formula. Use `catalogProfile: "standard"` for point times.
- For the separate [INM site study](regional-controls.md#tunisia-site-trial), use `calculateTunisiaTimetableTrial({date, site})` with `gafsa`, `kairouan` or `bizerte` in 2025–26. Version 0.7.0 also covers Gafsa in 2027 and accepts an optional `madhab` of `standard` (default) or `hanafi`. Coordinates are fixed to the institute point.
- `regionalProfile: "tunisia-2"` adds only the evening margin and leaves noon at transit.
- `calculateJakim2027Trial({date, area})` Choose WLY01, WLY02, MLK01, SWK08, KTN01, KTN02, JHR02, SBH07, TRG01, PLS01, PNG01, JHR03, JHR04, KDH01, NGS03, PHG02, PRK02, PRK05, PRK06, SBH01, SBH04, SWK02, SWK04, SWK06 or one of the nine [Selangor districts](regional-controls.md#selangor-and-federal-areas-in-2027) explicitly. The former SGR01 cannot designate a single district. The optional `eSolatZone` checks the district against the 2027 Selangor export. For Klang use `area: "klang", eSolatZone: "SGR08"`. Its 2026 code SGR03 would select Petaling. SWK codes identify e-Solat exports. See the [2027 Sarawak state numbers](regional-controls.md#sarawak-in-2027).
- `calculateJakim2027CatalogTrial({date, location})` returns `{area, events}` for [29 verified catalog entries](regional-controls.md#selangor-and-federal-areas-in-2027) in 2027. Use the original record. Klang dawn is two minutes later than printed on October 20 and November 18.
- `calculateJakimCatalogTrial({date, location})` returns `{zone, events}` for 31 reviewed Malaysian catalog records in 2025 and 2026. Earlier coverage starts in 2014 for Kuala Lumpur, 2018 for Labuan (except August 2018), 2022 for Kota Bharu and 2023 for Klang, Sungai Petani and Kulim. Pass the original record. The trial rejects changed coordinates, country or time zone. See [KDH02 for Sungai Petani](regional-controls.md#kedah-monthly-asr) and [KDH05 for Kulim, `365FH`](regional-controls.md#kulim-catalog-comparison).
- `calculateMunichTimetableTrial({date, madhab})` compares the [Al-Ummah calendar](regional-controls.md#munich-mwl-trial) at the Munich catalog point, December 2026 through 2028. Supply the Asr choice explicitly.
- `calculateLondonTimetableTrial({date, madhab})` estimates the [local M25 timetable](regional-controls.md#london-inside-the-m25) for 2023–32. Choose `standard` (default) or `hanafi`. Times use Europe/London and an empirical twilight model. The general MWL method is unchanged.
- The option `jakimIshaZone: "KTN01" | "KTN02"` changes only Isha for a confirmed Kelantan zone. It requires `method: "jakim"`, `countryCode: "MY"`, `timezone: "Asia/Kuala_Lumpur"` and 2018–27 (except 2021 for KTN02). Do not combine it with `jakimRegion`. For all six zone times use the [zone functions](regional-controls.md#kelantan-isha).
- In version 0.7.0, pass a coordinate object and explicitly set `catalogProfile: "local"` to select an Isha station in the reviewed interiors of Kota Bharu and Jeli. This requires `method: "jakim"`, `countryCode: "MY"`, `Asia/Kuala_Lumpur` and dates in 2022–27. Only Isha changes. Explicit `jakimRegion` and `jakimIshaZone` take priority. Standard, omitted and out-of-scope point calls retain their previous behavior. Include the profile in cache keys. If GPS uncertainty reaches a boundary, check the zone with [JAKIM](https://www.e-solat.gov.my/) before choosing it.
- `calculateJakimHistoricalZone({date, zone})` supports WLY01 in 2014–26, WLY02 in 2018–26 except August 2018, KTN01–02 in 2018–26 (except 1–23 April 2020 in KTN02), and KDH02, KDH05 and SGR01–03 in 2023–26 plus SGR01 in 2018–21. SGR01 excludes 2022. The [2019 Fajr transition](regional-controls.md#malaysia-in-2019) from 20° to 18° takes effect on 29 November in SGR01. WLY01 and WLY02 use 30 November. The Labuan catalog record is `SLKGC`. On 28 November, SGR01 returns 05:43 while e-Solat lists 05:51. Only at the Bukit Jugra summit in SGR03 in 2026, add `site: "bukit-jugra-summit"` for sunrise one minute earlier and Maghrib one minute later. Twenty additional codes cover 2025–26 (MLK01, SWK08, JHR02, SBH07, PLS01, TRG01, PNG01, JHR03, JHR04, KDH01, NGS03, PHG02, PRK02, PRK05, PRK06, SBH01, SBH04, SWK02, SWK04, SWK06). WLY01 and SGR01 use a proxy for Tanjung Rhu. SGR02 and SGR03 use one western reference and two eastern map points. Other years and zones throw. See [the controls](regional-controls.md).
- `calculateJakimZoneEvents({date, points, jakimRegion})` takes a nonempty array of latitude/longitude points. It uses Malaysian local time, standard Asr, earliest sunrise and latest starts. Optionally select `jakimRegion: "kelantan"`. Supply the reference points explicitly.

- `diyanetDawnTransition: "moving-sun"` tests a different reference night fraction with the experimental world and seasonal settings. It may change dawn and night at 48° ≤ latitude < 60° N. Only the 2027 calendars were compared. [Study](regional-controls.md#moving-sun-reference-night).
- `diyanetDawnTransition: "moving-sun-first"` · If the moving Sun changes the reference ratio, the trial uses that rule alone for the year. Otherwise it tries the pre-midnight rule. Keep the date offset on a dawn before midnight. A physical −18° crossing may be absent. [2027](regional-controls.md#moving-sun-first)
- `diyanetDawnTransition: "pre-midnight"` requires the experimental world profile and seasonal estimates. Preserve the previous date on a modelled dawn before midnight. A physical −18° crossing may still be absent.
- The optional `calculateMoroccoCatalogTrial({date, location, model: "elevation-sunrise"})` compares the standard sunrise with an estimate based on elevation. It requires no earlier calendar times and keeps all other standard events. Limited to the 15 reviewed locations in October–December 2026.
- The optional `calibrated-sunrise` model uses the eastern horizon inferred from 1–7 October 2026 at 15 reviewed cities. From 8 October through 9 January 2027 it keeps the elevation result within 60 seconds of that unrounded estimate. Only sunrise can change. [Study](regional-controls.md#morocco)
- `calculateMoroccoTimetableTrial({date, latitude, longitude, observations})` estimates sunrise and Maghrib after seven consecutive GMT observations at the same point. It keeps default times within 60 seconds of each unrounded fit. See [Morocco](regional-controls.md#morocco).
- `fitMoroccoHorizon({latitude, longitude, observations})` estimates local dips from seven consecutive GMT dates. Supply `date`, `sunriseGMT` and `maghribGMT` in chronological order. See [the trial](regional-controls.md#morocco).
- `moroccoHorizon: {east, west}` supplies local timetable depressions in degrees. No values are inferred from the location. See [regional controls](regional-controls.md).
- `calculateDohaTimetableTrial({date, madhab})` compares printed Doha times from 1 January 2025 through 9 December 2026. Only Dhuhr changes from 26 June 2025. [Noon comparison](regional-controls.md#doha-printed-noon).
- `calculateDawatDhuhrTrial({date, site})` estimates Dhuhr for eight Pakistani perpetual timetables. See [site codes and dates](regional-controls.md#dawat-e-islami-dhuhr).
- `calculateAmmanTimetableTrial({date, madhab})` studies Amman/Zarqa, not the entire Jordan profile. In development, optional Hanafi Asr affects only the afternoon. Calendar scores use standard Asr. [Two-point validation](regional-controls.md).

### Lisbon calendar experiment

The optional [Moscow calendar trial](regional-controls.md#moscow-calendar-trial) uses `calculateMoscowTimetableTrial({date})` for two Ramadan samples in 2020–21 and January 2025 through December 2026. Version 0.7.0 also covers 1 January 2020–31 January 2027. Its year-specific limits leave the Russia method unchanged.

For the [Kingston 2024–26 trial](regional-controls.md#kingston-calendar-trial) use `calculateKingstonTimetableTrial({date})`. It can move Fajr and the preceding imsak reminder together by one minute. This retrospective option is specific to the mosque. With `guard: "dual"`, only whole minutes within 60 seconds of both the JPL DE421 and PyEphem 15° crossings are eligible. Omit the option for the original trial.

Use `calculateLisbonTimetableTrial({date})` for [the 2026–27 Lisbon study](regional-controls.md#lisbon-dawn-trial). The Portugal method remains unchanged.

### Previous-night Moonsighting trial

Select `moonsightingProfile: "method-2-previous-night"` explicitly with standard Asr. From 55° N the trial uses one seventh of the night from the previous local sunset to the current sunrise, both rounded to minutes, subject to the morning seasonal limit. Proxy horizons and absent previous sunsets keep method 2. Include this value in cache keys. Use `calculateCheckedOvernightEvents` across dates. In 2025–28 it still rejected 68 of the 696 conflict dates examined. Never schedule an unresolved night.

### Moonsighting local Asr trial

For Hanafi Asr and red twilight, version 0.7.0 offers `moonsightingProfile: "red-hanafi-local-asr"` with `madhab: "hanafi"`. This applies the same checks below using two shadows. Across seven Arctic calendars, 287 local results moved one minute and 163 more were within one minute of the printed Asr(H). There was no change at ±3. The [Longyearbyen 2027 calendar](https://www.moonsighting.com/praytable.php?year=2027&tz=Arctic/Longyearbyen&lat=78.2186&lon=15.64007&method=2&both=true&time=0) places Asr(H) at least five minutes after Isha on 21 dates. Such pairs cannot accommodate Maghrib between them even with ±3 minutes on both clocks.

With standard Asr, `moonsightingProfile: "method-2-local-asr"` enables a separate trial from 55° N. It compares a real local shadow with the hour angle at fixed noon declination. When the rounded results differ by exactly two minutes, the trial takes their midpoint only within 60 seconds of the moving-Sun result, strictly between Dhuhr and Maghrib and with the same UTC offset. Changed events carry `estimated: true`. The trial never moves a borrowed Asr. It does not include the previous-night adjustment.

### Ocean County Asr trial

For the [Ocean County timetable trial](regional-controls.md#ocean-county-asr), use `calculateOceanCountyTimetableTrial({date})` only at the Toms River mosque for 2025–27. Only Asr can move by one minute. Changed results are marked estimated. Continue using the ordinary ISNA method at other locations.
