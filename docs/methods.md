# Calculation profiles

Angles are degrees below the horizon. A duration in the Isha column starts
at sunset. Delays in the last column are added to the named event.

| Slug | Fajr | Isha | Other rules |
| --- | ---: | ---: | --- |
| mwl | 18° | 17° | |
| isna | 15° | 15° | |
| egypt | 19.5° | 17.5° | |
| umm-al-qura | 18.5° | 90 min | Same interval all year |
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
seasonal or administrative adjustments. No Ramadan override is inferred.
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
date line. It cannot represent an event outside that local day. Local clock
strings alone do not disambiguate a repeated minute during a time change.
