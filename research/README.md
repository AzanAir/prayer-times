# Policy questions before release

These are research notes. They do not change the calculation defaults.

## High latitudes

Run `npm run build` and `node research/high-latitudes.mjs`. For 2026, MWL
and standard Asr, the current polar resolver produces the following results.

| Place | Isha after midnight | Isha at or after next Imsak | Days needing latitude substitution |
| --- | ---: | ---: | ---: |
| Tromsø | 86 | 1 | 130 |
| Longyearbyen | 139 | 3 | 248 |
| Helsinki | 61 | 0 | 0 |

Counts can overlap. A night crossing midnight can be valid. A collision with
the next Imsak needs separate review. Imsak here is ten minutes before Fajr.

Propose an opt-in API for dated events with UTC instants, local day offsets
and estimation flags. Keep the current strict API for consumers requiring
same-day events. Test ordering against adjacent days before publication.
Distinguish missing twilight from missing sunrise or sunset. Preserve observed
horizon events when available. Compare estimates with regional timetables
before choosing a polar policy. A sudden change of reference latitude can
produce large jumps. See the [International Astronomical Center study](https://astronomycenter.net/latitude.html?l=en).

## Ramadan nights

[Adhan's method guide](https://github.com/batoulapps/adhan-js/blob/main/METHODS.md)
describes an extra 30 minutes for Umm al-Qura in Ramadan. Propose a caller-supplied
Ramadan-night flag based on the local evening, with 90 minutes normally and
120 during Ramadan. A versioned calendar should mark the first included evening
and first excluded evening explicitly. Support confirmed date corrections
and refresh affected future schedules. Test both 29- and 30-day months,
the two boundary evenings and midnight crossings. Keep other profiles unchanged
unless a separate authority rule is verified.
