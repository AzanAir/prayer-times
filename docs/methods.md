# Calculation profiles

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
| singapore | 20° | 18° | |
| france | 12° | 12° | |
| russia | 16° | 15° | |
| moonsighting | 18° | 18° | Seasonal twilight bounds |
| dubai | 18.2° | 18.2° | Dhuhr and Maghrib +3 min |
| jakim | 20° | 18° | |
| tunisia | 18° | 18° | |
| algeria | 18° | 17° | |
| kemenag | 20° | 18° | |
| morocco | 19° | 17° | Dhuhr and Maghrib +5 min |
| portugal | 18° | 80 min | Dhuhr +5 min, Maghrib +3 min, Isha 77 min after Maghrib |
| jordan | 18° | 18° | Maghrib +5 min |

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
4. Apply the profile delays and round to the nearest minute. Subtract ten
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

## Polar regions

The dated API retains Unix minutes, local HH:mm and signed dayOffset. The
estimated flag marks twilight substitutions and events from a substitute day
or latitude. A fixed interval is a method rule. It has no astronomical claim.

- polar defaults to nearest-latitude. Alternatives are nearest-day and
  unresolved (reject if no complete solar solution). highLatitude accepts
  angle, seventh or half. Moonsighting keeps its own seasonal policy.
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

## Experimental Diyanet estimates

Use `diyanet-experimental` or its compatibility alias `turkey-experimental`.
The 21 stable methods, `methods` and `isMethod` stay unchanged. Standard
Asr and a named time zone are required. High-latitude overrides and the
Ramadan evening adjustment do not apply. Both dawn fields contain Fajr,
with no ten-minute subtraction. Each event is marked estimated.

The model extends the [daily solar hypothesis in adhan-js issue 244](https://github.com/batoulapps/adhan-js/issues/244).
At 00:00 UTC it uses the vendored Meeus equations for geometric solar
longitude and corrected obliquity. Both regions use a horizon altitude
of −0.833°, a seven-minute lead at sunrise, five minutes added at noon,
four at Asr and seven at sunset.

- **Türkiye** uses Europe/Istanbul or Asia/Istanbul, with the original
  approximate bounds of 35.5–42.5° N and 25.5–45° E. Dawn and dusk use
  18° and 17°. Round to seconds, then to minutes.
- **Europe** uses other Europe/* zones and Atlantic zones for Iceland,
  the Faroe Islands, the Azores, Madeira and the Canary Islands. Supply
  a zone matching the point. No country boundary database is bundled.
  The normal angles are 18° and 16°. If the Sun never reaches −18° during
  part of the year, the model uses 18/88 of the adjusted night before
  sunrise and 16/88 after Maghrib for that period. It limits sunrise using
  the latest Maghrib of that year minus 19 hours and interpolates across
  the transition weeks. Round directly to minutes. Dates without a
  resolvable physical horizon can throw `local_prayer_unresolved`.

The European thresholds are empirical. The model was tested against six
European cities outside Türkiye for 2027. It is not an official timetable.
The library does not fetch calendar data or use per-city fitting at runtime.
The experimental option is never selected by the official Diyanet backend.
