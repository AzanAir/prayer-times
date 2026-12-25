# High latitudes

[Research guide](README.md) · [Polar regions](../docs/methods.md#polar-regions)



Run `node research/high-latitudes.mjs` after building. These 2026 diagnostics
use the raw solar engine, MWL angles, standard Asr and a ten-minute Imsak
lead, before the library applies overnight recovery.

| Place | Isha after midnight | Isha at or after next Imsak | Days needing latitude substitution |
| --- | ---: | ---: | ---: |
| Tromsø | 86 | 1 | 130 |
| Longyearbyen | 139 | 3 | 248 |
| Helsinki | 61 | 0 | 0 |

Counts can overlap. A night crossing midnight can be valid. Inspect adjacent
UTC instants and estimation flags before scheduling. See the [policy notes](../docs/methods.md).
