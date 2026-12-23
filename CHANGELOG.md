# Changelog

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
