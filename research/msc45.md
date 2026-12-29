# Committee options on the same cities and dates

The [committee timetable](https://www.moonsighting.com/pray.php) provides several Asr and twilight combinations. The [calculation notes](https://moonsighting.com/how-we.html) explain the shadow factors. The [annual table links, input hashes, scores and calculation digests](../site/calendar/review/msc45.json) identify every comparison. The [London](https://www.moonsighting.com/praytable.php?year=2028&tz=Europe/London&lat=51.521648&lon=-0.1067255&method=2&both=false&time=0) and [Kuala Lumpur](https://www.moonsighting.com/praytable.php?year=2028&tz=Asia/Kuala_Lumpur&lat=3.160318&lon=101.691466&method=2&both=false&time=0) 2028 leap-year tests add 732 dates and 13,176 event checks. All matched within one minute at the corresponding option.

We combined these with London 2026 and Berlin, Tokyo and Cape Town 2027. On each city-date we held Asr fixed between the default and the selected option. Options 0 and 1 use Hanafi Asr. Option 2 uses standard Asr. These are repeated measurements on 2,192 city-dates. Each option matched 2,192 out of 2,192 within one minute for each of the six events. The dates do not cover the polar region. The scores do not replace the default profile’s scores.

| Option | Twilight | Exact Isha | Earlier exact matches displaced | Exact Isha if the default is kept for changes of one minute | Within one minute with that rule |
|---|---|---:|---:|---:|---:|
| 0 | General | 2,081 | 0 | 2,081 | 2,192 |
| 1 | White | 2,074 | 3 | 1,856 | 2,188 |
| 2 | Red | 2,099 | 8 | 2,052 | 2,192 |

Keeping the default whenever the calculated instants were at most a minute apart restored all 11 exact matches. It introduced four discrepancies beyond one minute with option 1. No option or safeguard was promoted. The test makes no adjustment based on reference clocks.

After building, run `node research/msc45.mjs` with private annual files in `moon7` and `msc45` under the local swarm archive. The public tests reproduce the UTC prediction digests without needing the timetables.
