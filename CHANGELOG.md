# Changelog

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
