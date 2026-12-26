# Experimental Diyanet estimates

[Method settings](methods.md) · [Usage](diyanet.md) · [Sources](rules.md) · [Türkçe](seasonal-model.tr.md)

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

This section describes the daily model. In a northern polar year, the [seasonal-horizon option](rules.md#polar) of the world profile uses event-time solar positions instead.

- **Türkiye** uses Europe/Istanbul or Asia/Istanbul, with the original
  approximate bounds of 35.5–42.5° N and 25.5–45° E. Dawn and dusk use
  18° and 17°. Round to seconds, then to minutes.
- **Northern seasonal estimates** use other `Europe/*` zones, the supported
  Atlantic zones (Iceland, Faroe Islands, Azores, Madeira and Canary Islands)
  and `America/*` north of the equator and west of Greenwich. Pass an IANA
  zone matching the point. The library uses only the supplied coordinates.
  No calendar, location adjustments or network connection are required.
- **Asia** supports these country and time zone pairs — `CN` (`Asia/Shanghai`), `GE` (`Asia/Tbilisi`), `KZ` (`Asia/Almaty`, `Asia/Atyrau`, `Asia/Qyzylorda`, `Asia/Aqtau`, `Asia/Aqtobe`, `Asia/Qostanay`, `Asia/Oral`). China and Kazakhstan use the northern model. Georgia uses direct 17° Isha. These experimental estimates have limited calendar comparisons.

## Summer transition

At night the normal solar depression angles are 18° and 16°. If dawn
disappears, take the last spring day with a physical dawn. Divide the
sunset-to-dawn interval by the sunset-to-sunrise interval on that day.
One third of that fraction of each adjusted night sets the evening
interval. The morning interval is 18/16 as long. If dawn still occurs
and the annual minimum night depth is at most 22.18°, use the shortest
night instead. Above 22.18° retain direct solar times. This threshold
selects the northern summer transition independently of the Isha angle.

For each transition, move out from the estimated interval until the
astronomical time differs in the expected direction by at least 20 minutes.
Spread those 20 minutes linearly through the preceding day. Daily limits
use adjusted noon ±150 minutes in winter and ±570 minutes in summer.
At 60° N and above the summer estimate also respects June 21 bounds.
These empirical rules require a physical horizon. Polar dates may throw
`local_prayer_unresolved`. Outside the profile, expect
`turkey_experimental_unsupported_profile`.

AzanAir’s backend continues to use the published Diyanet schedule.

## Optional regional inputs

The [country-aware estimator](diyanet.md) requires a two-letter code.
Below a catalog country maximum of 45° N it selects 17° Isha. Other
groups retain the northern model. Older calls without a code keep their
previous behavior. Outside Türkiye an explicit profile takes precedence.

| Profile | Calculation |
|---|---|
| `solar-17` | Physical 18° dawn and 17° Isha |
| `solar-16` | Physical 18° dawn and 16° Isha |
| `seasonal-16` | Northern 16° model with the full summer transition even when physical dawn still occurs |

The solar profiles throw if a required angle is absent. The seasonal
override is intended for northern latitudes where the transition has been
verified. It cannot supply a missing polar horizon. No country or city is
inferred from a time zone. These overrides do not apply to Türkiye or to
the 21 standard methods.

The separate [world option](diyanet.md#opting-into-world-estimates) expands
country and zone coverage without overriding the Türkiye or northern rules.
