# Changelog

## 0.7.0 (2027-01-02)

- Extend the optional London M25 trial to 2023 for both Asr choices. Preserve the 2024–32 results and default MWL method.

- Extend the optional Moscow timetable trial to all 2,588 dates from 1 January 2020 through 31 January 2027. Add `mode: "retain-close"` and a selectable Asr convention. January 2023 and August–December 2023–24 retain point Isha. Earlier supported dates, Russia defaults and automatic schedules are unchanged.

- Add `calculateDawatDhuhrTrial` for eight Dawat-e-Islami timetable sites in Pakistan. It returns an estimated Dhuhr only. The Karachi method and catalog defaults stay unchanged.

- Extend the opt-in Tunisia GPS profile to reviewed cells in Oued Ailou, Gafsa for 2025–27. Default point and ID results are unchanged.

- Update the opt-in Moonsighting overnight check before midnight sun. Some physically impossible nights now throw `local_prayer_night_collision` even if an earlier version returned a schedule. Honor `imsakAtFajr` to avoid duplicate alerts. Daily calculations are unchanged by this check.

- Preserve local sunrise on eligible Moonsighting polar transitions and keep estimated Fajr before it. The calculator warns when the substituted morning still falls after physical sunrise.

- Keep estimated Moonsighting Isha and Fajr inside very short local nights when the seasonal fallback crosses the opposite horizon. This affects the General and white profiles under the default polar and high-latitude settings. Refresh cached schedules for these profiles.

- When a coordinate caller explicitly requests the local catalog profile, select the JAKIM Isha station in verified parts of Kota Bharu and Jeli in 2022–27. Keep default point calls, ID routing and manual selections unchanged.

- At the transition into or out of polar night, check morning and evening separately for explicit Moonsighting General and white profiles. Keep the opposite estimate when only one side qualifies.

- Keep local horizons on eligible northern winter days when only Asr needs a substitute latitude in explicit General and white Moonsighting profiles.

- In explicit General and white Moonsighting profiles, correct seasonal Isha at or beyond sunrise when the local night’s rounded seventh is five minutes. Expose the night duration and warn about the two-minute gap after Maghrib.

- Use the preceding local night for Fajr during continuous civil twilight in explicit General and white Moonsighting profiles. Preserve the seasonal bound, close results and a five-minute gap before sunrise. Explanations include the preceding night's duration when this rule is used.

- Use local 18° crossings on northern polar nights in explicit Moonsighting General and white profiles where both crossings enclose the estimated sunrise and Maghrib. Keep the existing nearest-latitude estimates at the seasonal boundary.

- Add an optional Amman sunrise-only trial for 2025–27. Keep all other city times and the selected Asr rule.

- Add `suggestJakimIshaZone` for selected interior areas of Kota Bharu and Jeli. The finer grid retains the same boundary margin on two district maps. It never changes a calculation or overrides a manual selection.

- Refresh cached Tunisia Maghrib schedules for catalog IDs 6B3BY and JL2RS in 2025–26. Coordinate inputs and manual profiles remain unchanged.

- Refresh cached Moonsighting catalog schedules for 25 reviewed points in 2026–30. Local ID calculations now add five minutes to Dhuhr and three to Maghrib. Explicit profiles, point inputs and `catalogProfile: "standard"` are unchanged.

- Add 2021 to explicit Kelantan historical zone estimates. Keep the KTN02 Isha-only restriction and catalog choices unchanged.

- Restore local polar Asr in the explicit Moonsighting General and white twilight profiles when the nearest-latitude estimate differs by more than one minute and prayer order is preserved.

- Extend the historical Kelantan option to 2020 with the 24 April Fajr transition. KTN02 excludes 1–23 April because the archive conflicts with the announced date.

- Support the 2018–19 Kelantan schedules in `calculateJakimHistoricalZone` with 19° Fajr and 17° Isha. Catalog behavior and manual choices are unchanged.

- Extend the optional London M25 trial to 2024. The 2025–32 schedules and the default MWL method are unchanged.

- Add the optional Morocco `calibrated-sunrise` trial for 15 catalog points from 8 October 2026 through 9 January 2027. It retains the elevation result within 60 seconds of the October fit. Automatic selection is unchanged.

- Add an optional Doha timetable comparison for 1 January 2025 through 9 December 2026. It shifts only Dhuhr from the start of Muharram 1447. Catalog and Qatar defaults are unchanged.

- Allow manual Hanafi Asr in the optional Amman timetable trial. Keep standard Asr by default and show separate ministry, Iftaa and newspaper comparisons in Research.

- Add the optional `red-hanafi-local-asr` trial for local two-shadow events from 55° N. It preserves estimated polar Asr and other events.

- Fix local Hanafi Asr during polar daylight in the development-only `red-hanafi` profile. The local shadow and its explanation now use the selected factor of two. Other prayer times and standard Asr are unchanged.

- Support the alternate Asr column on Moonsighting white and red twilight timetables with the optional `white-standard` and `red-hanafi` profiles. Existing profiles keep their Asr requirements.

- Extend the optional INM Gafsa trial to 2027. The three Tunisia trial sites now accept standard or Hanafi Asr. Existing defaults and catalog IDs are unchanged.

- Extend the verified KTN01 Isha rule to 2018–21 at Kota Bharu (PLL9H). Explicit Isha selection also covers KTN02 in 2018–20. Refresh cached Kota Bharu schedules for those earlier years. Full zone schedules and explicit point settings are unchanged.

- Add the optional `autumn-retain-close` Diyanet world trial and compare regional time and location uncertainties. Existing profiles and location IDs are unchanged.

- Add an optional Munich timetable comparison for December 2026 through 2028 with explicit Asr selection. General MWL settings, catalog coordinates and automatic schedules are unchanged.

- Add an explicit Kelantan Isha choice for 2022–27. The calculator also accepts 24 reviewed e-Solat codes directly for 2027. Selangor still requires the district. Existing GPS, catalog and manual region selections stay unchanged.

- Use terrain elevation for Morocco sunrise at 15 verified catalog points from 1 October 2026 through 9 January 2027. Refresh cached sunrise times for these IDs only. Explicit horizons, point calls and `catalogProfile: "standard"` keep their previous results. [Coverage](docs/catalog.md#local-rules-by-id).
- The calculator displays local and coordinate times together when they differ and generates code for the selected calculation.

## 0.6.0 (2027-01-01)

- Apply the previous-night Moonsighting trial to Fajr after a restored polar sunset. Only the opt-in overnight calculation changes. Recalculate cached trial mornings and their reminders. The calculator now exposes the previous-night and local Asr trials separately.

- Extend the optional London M25 timetable trial to 2025 for both Asr choices. Existing 2026–32 results and the general MWL method are unchanged.

- Apply local rules when calculating by verified catalog ID for Doha (Qatar method, 2025–26), Gafsa (Tunisia horizon, 2025–27) and Kota Bharu (JAKIM Isha, 2022–27). Explicit profiles and GPS calls stay unchanged. Set `catalogProfile: "standard"` to keep point results. Refresh affected cached schedules. See [catalog coverage](docs/catalog.md#local-rules-by-id).

- Add an optional `elevation-sunrise` model for the Moroccan catalog trial from 1 October 2026 through 9 January 2027. The default calendar replay and standard calculation are unchanged.

- Extend the optional WLY02 historical and Labuan catalog calculations to 334 verified days in 2018. August remains unsupported because the published columns conflict.

- Extend the opt-in WLY01 historical and Kuala Lumpur catalog calculations to 2014–17. Retain the three one-hour discrepancies in the 2015 comparison.

- Add the opt-in `autumn-dawn` transition for experimental Diyanet world seasonal calculations. Keep defaults unchanged.

- Use the location’s civil date for Moonsighting seasonal twilight limits when the solar calculation crosses a UTC date boundary. Document the remaining Waitangi differences.

- Correct the solar sample date in the experimental Diyanet world profile for western longitudes using the preceding UTC clock day and 17° Isha. The 2027 catalog changes only in Nuku‘alofa and Apia. In the reviewed comparison, 1,519 events become exact and 53 move from exact to one minute apart.
- Extend explicit historical JAKIM support to 2018 in WLY01 and SGR01, including the Kuala Lumpur catalog trial. SGR01 still excludes 2022.

- Add the opt-in Moonsighting `general-standard` profile with General twilight, standard Asr, five minutes after solar noon and three after sunset. Existing profiles, ISNA and location selection stay unchanged.

- Add KDH05 for Kulim (`365FH`) in the opt-in JAKIM catalog and historical zone trials for 2023–26. This brings 2025–26 coverage to 31 catalog locations. The estimate keeps the later Fajr and falls back to daily Asr near a rounding boundary. The calculator flags known two-minute differences.

- Add KDH02 for 2023–26 to the explicit JAKIM historical zone calculation and the catalog trial for Sungai Petani. Asr uses an estimated monthly adjustment. Point calculations and automatic selection stay unchanged.

- Add `inspectDiyanetIsha` to compare the world seasonal estimate with the descending solar crossing at the regional angle. No schedule changes.

- Extend the opt-in JAKIM catalog trial to 2019–24 for Kuala Lumpur and Labuan, 2022–24 for Kota Bharu and 2023–24 for Klang. Keep the point calculation and the 2027 area selection unchanged.

- Add the optional moving-sun-first Diyanet world transition. It uses only one rule per season and preserves the existing defaults.

- Refine borderline solar crossings in dawn inspection and the optional southern last-dawn trial within the 2025–36 declination grid. Preserve complete schedules and the default calendar.

- Extend the Singapore timetable trial to 2023 with MUIS fasting dates. Keep the 2025 Asr adjustment confined to 2025.

- Add 2025 support for twenty more JAKIM zone codes. Extend the optional catalog trial to 2025 for the same 29 reviewed records. Keep 2027 district selection separate.
- Add the optional moving-sun transition to the experimental world seasonal profile. The default and pre-midnight choices are unchanged.
- Extend the explicit SGR01 estimate to 2019–21. Keep 2022 unsupported. For 2019, the opt-in Fajr calculation switches from 20° to 18° on 29 November in SGR01 and 30 November in WLY01 and WLY02. On 28 November, SGR01 follows the official transition date and returns 05:43, eight minutes earlier than e-Solat. Point estimates stay unchanged.

## 0.5.0 (2026-12-28)

Recalculate cached schedules and review notifications for Algeria, Tunisia, Dubai, Morocco, JAKIM and Kemenag. Default changes are documented below. Experimental estimates require explicit selection.

- Add the Austin 2024–25 printed Fajr comparison and an optional independent spring onset for the 2027 Diyanet forecast. Keep ISNA and Diyanet defaults unchanged.
- Fix the guide bibliography on narrow and wide screens. Link the original Kemenag timetable separately from the archived test input.

- Add the optional Moonsighting `method-2-local-asr` comparison for local shadows at high northern latitudes. Preserve all estimated Asr times and existing profiles.

- Add `calculateMoroccoCatalogTrial` for the 15 matched catalog cities in October–December 2026. The historical replay uses earlier local horizon estimates and leaves the default method unchanged.

- Add `calculateDiyanetSpringTrial` for one-day forecasts using the preceding seven local observations during the northern 2027 spring transition. Default calculations are unchanged.

- Add `estimateDiyanetPrintedOffset` to measure a shared 2–5 minute timetable difference over seven consecutive 2027 dates. This diagnostic never changes a prayer time or a time zone.

- Add `calculateDiyanetReturnTrial` for the autumn transition after the 2027 northern week trial below 60° N. It requires seven earlier observations and leaves default calculations untouched.

- Add `calculateDiyanetWeekTrial` for retrospective 2027 northern twilight estimates using seven earlier observations from a single local timetable. The default world calculation is unchanged.

- Add `calculateTunisiaTimetableTrial` for the Gafsa, Kairouan and Bizerte INM points in 2025–26. This optional comparison leaves the Tunisia method and catalog unchanged.

- Add `calculateLondonTimetableTrial` for the M25 area in 2026–32. The explicit local estimate supports both Asr rules and leaves the general MWL method unchanged.

- Extend explicit KTN01 and KTN02 historical zone calculations to 2022–25. The 2026 and 2027 results, coordinate defaults and catalog mappings are unchanged.

- Add the opt-in `calculateMoroccoTimetableTrial` for predictions after seven consecutive days of local GMT observations. It preserves default sunrise and Maghrib independently when within one minute of the unrounded local estimate.

- Validate an optional Selangor `eSolatZone` against the explicitly selected 2027 district in `calculateJakim2027Trial`. Existing district calculations are unchanged. Klang uses SGR08 in 2027, while SGR03 now returns Petaling.

- Add an opt-in southern twilight trial for incomplete world seasonal schedules with local sunrise and sunset. Complete schedules and defaults are unchanged.

- Add `inspectDiyanetDawn` to compare a world seasonal estimate with a separately computed −18° crossing. The inspection preserves date offsets and withholds uncertain solar times. Existing estimates are unchanged.

- Extend the opt-in Malaysian 2027 preview to 24 e-Solat zone codes and nine Selangor districts. `calculateJakim2027CatalogTrial` supports 29 reviewed catalog records, including Kangar. Only the 2027 Perlis trial adds the eastern point for sunrise. The 2026 trial is unchanged.

- Support explicit Moonsighting Hanafi previews `method-0` (General) and `method-1` (white twilight). Both require `madhab: "hanafi"`. Existing defaults and option 2 are unchanged.

- Add an optional Doha evening preview. It moves only Maghrib and Isha three minutes later in Asia/Qatar. The Qatar default and full Doha preview are unchanged.

- Add `estimateKingstonPrintedFajr` to compare the 2026 Kingston print estimate with ordinary ISNA Fajr. This diagnostic leaves prayer and fasting schedules unchanged.

- Add `fitMoroccoHorizon` for estimating the optional local horizons from a week of GMT observations. The default Morocco method is unchanged.

- Add 13 Malaysian zones to the 2026 historical calculation. The optional `calculateJakimCatalogTrial` checks 29 catalog records against their reviewed zones. Default JAKIM calculations and catalog records are unchanged.

- Add an optional `guard: "dual"` to calculateKingstonTimetableTrial for 2024–26. It checks allowed minutes against two independent solar calculations. Default ISNA times and the original Kingston trial stay unchanged.

- Algeria now adds three minutes to Maghrib in Africa/Algiers when the country is DZ or unspecified. Select `regionalProfile: "algeria-sunset"` for the previous behavior. The explicit `algeria-3` override still applies once.

- Add an optional Singapore timetable trial with local fasting dates for 2024–27 and a separate 2025 afternoon estimate. Keep the point calculation and both existing Singapore profiles unchanged.

- Add an optional Moscow calendar trial for 670 historical dates. Keep Russia defaults unchanged and report cross-year limits separately.

- Add a historical Kingston, Ontario trial for 2024–26. It limits Fajr movement to one minute and keeps the general ISNA calculation unchanged.

- Extend the WLY01 and WLY02 studies back to 2020 and SGR01–03 to 2023. Support the explicit Bukit Jugra summit instruction for SGR03 in 2026. Add nine other 2026-only zones. Preserve city defaults.

- Tunisia now adds seven minutes at Dhuhr and two at Maghrib in Africa/Tunis when country is TN or unspecified. Select `regionalProfile: "tunisia-solar"` for the previous behavior. The explicit `tunis` and evening-only `tunisia-2` options remain available.

- Add calculateOceanCountyTimetableTrial for the local Toms River schedule in 2025–27. Preserve ISNA defaults and flag only adjusted Asr times.

- Add calculateJakim2027Trial for the 2027 WLY01, WLY02 and nine Selangor district calendars. Require an explicit area.

- Add the opt-in Moonsighting method-2-previous-night trial using the preceding local sunset for high-latitude dawns.

- Add calculateLisbonTimetableTrial for the 2026–27 Lisbon calendars. The Portugal default is unchanged.

- Add calculateAmmanTimetableTrial for the local Amman/Zarqa comparison.

- Add opt-in trials for the pre-midnight return of Diyanet dawn and separate effective Morocco horizon angles. Keep original calendars and all default profiles unchanged.

- Add calculateJakimHistoricalZone for explicitly selected Malaysian zone calendars through 2026.
- Add per-prayer research tables, Diyanet regional coverage, regional controls for Doha, Algeria, Tunisia and Singapore fasting days, and calculateJakimZoneEvents for caller-supplied points.

- Add the optional Singapore upward-rounding profile with one extra minute at noon. Keep nearest-minute rounding as the default. Report regional samples and independent checks separately for the 22 profiles.

- Add an optional Moonsighting method 2 profile with standard Asr, red
  twilight, five minutes after solar noon and three after sunset. Existing
  calls keep their earlier results. Include the option in calendar cache keys.
  The preview preserves local −18° crossings during polar night when both
  surround the borrowed horizon. Overnight calculations use its sunset margin.

- Dubai reports sunrise three minutes earlier and Morocco two minutes earlier.
  These timetable allowances leave solar geometry and twilight bounds unchanged.
  Recompute cached schedules for both profiles.

- JAKIM now uses 18° Fajr, a one-minute Dhuhr allowance and optional `jakimRegion: "kelantan"` for 17° Isha.
- JAKIM and Kemenag round prayers up and sunrise down. Kemenag adds two minutes to prayers and subtracts two minutes from sunrise. Recompute cached schedules for both profiles.

## 0.4.0 (2026-12-27)

- Breaking change. Removed the experimental `seasonal-horizon` option.
  For northern polar estimates, explicitly choose `polar: "seasonal"` with
  `diyanetProfile: "world"` and review the resulting schedules. Existing
  seasonal calculations and defaults are unchanged.

## 0.3.0 (2026-12-27)

- Use event-time solar positions, separate rise and set checks and the previous evening for the last dawn in the opt-in northern seasonal-horizon trial.

- Add opt-in seasonal and seasonal-horizon polar estimates for the experimental world profile. Existing defaults and latitude substitution stay unchanged.

- Detect outdated 2026 Canadian and Moroccan clock rules before applying the IANA offset changes.

- Allow explicit nearest-latitude estimates on unresolved world dates. Each substituted event exposes proxyLatitude.

- Apply the IANA 2026f Cuba correction for November 2026 through March 2027 on hosts that still apply the cancelled clock change.

- Add opt-in `diyanetProfile: "world"` for catalog country and zone pairs, with civil-date handling across the international date line. These offline estimates can differ from the published calendar.

- Validate final UTC minutes and local noon by default. Skip tied polar candidates and fail explicitly if the selected policy cannot resolve the day. Support experimental CN, KZ and Asia/Tbilisi estimates with matching country codes. Regenerate country groups from stable catalog codes.

## 0.2.2 (2026-12-25)

- Update documentation links and the npm homepage to docs.azanair.com. Prayer calculations and the public API are unchanged.

## 0.2.1

- Add English and Turkish quick starts, API examples, method guides and validation notes.
- Update the npm description and search keywords.
- Improve the responsive documentation and navigation. Prayer calculations and the public API are unchanged.

## 0.2.0

- Add country-aware offline estimates and the checked overnight API.
- Apply the experimental 22.18° seasonal threshold and document rule sources.
- Compare 78 cities with both raw and time-zone-aligned results.
- Keep catalog and map data outside the runtime package.

## 0.1.0

- Added optional calculation traces for all 21 stable methods, with per-event rounding and substitution flags.
- Added a bilingual browser calculator, local catalog import and a solar geometry illustration.
- Kept the Diyanet model experimental and documented annual and winter validation limits.

## 0.1.0-beta.2

- Added `diyanet-experimental` and kept `turkey-experimental` as an alias.
- Switched Turkish estimates to Meeus solar terms with rounding to seconds before minutes.
- Added year-aware European transitions with D = 88 and a bilingual comparison site.

## 0.1.0-beta.1

- Added the opt-in Türkiye model from issue 244 and an offline calendar study.
- Recovered additional overnight schedules in Nuuk, Naknek and Inuvik.

- Added explicit Ramadan nights, dated events and selectable high-latitude policies.

- Added 21 calculation profiles, standard and Hanafi Asr, and separate Imsak and Fajr.
- Added IANA zones and an offset callback for applications with pinned zone rules.
- Based solar calculations on adhan-js PR 243 with UTC calendar access.
