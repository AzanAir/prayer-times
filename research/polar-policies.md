# Northern prayer policy comparison

After building, run the offline research driver with a catalog, the 25
northern calendar records, one Longyearbyen record and the independent
[2027 solar sweep](independent-solar.md).

```sh
node research/polar-policies.mjs locations.json northern.json longyearbyen.json solar.csv > replay.csv
```

The solar file has no header. Its fields are ID, date, transit, sunrise,
sunset, morning −18°, evening −16° and shadow in UTC minutes relative to
the date. Leave missing crossings blank. The driver also accepts optional
local trial modules as file URLs exposing experimentalMinutes with the
same signature as the built engine. Keep these private inputs out of the
package. Absent archive dates remain in the order and continuity checks
but have empty reference and delta columns.

The seven built-in comparisons include the two world seasonal policies,
the existing nearest latitude search, the closest complete solar day
within 183 days (future first for ties) and three twilight limits from
[PrayTimes](https://praytimes.org/docs/calculation). The last three share
the horizon trial's sunrise, midday, afternoon and sunset. They limit
dawn and evening by the adjacent sunset-to-rise interval in UTC, using
estimated anchors when necessary. These are engineering comparisons.
[AMJA](https://www.amjaonline.org/fatwa/en/21730/polar-prayer-times-fasting)
discusses different approaches for missing twilight and absent daylight.

Score absolute delta at most one minute, mean absolute delta, maximum,
UTC order, jumps and departures from physical sunset separately. Count
orderError, shortDay and earlySet only once per day. Use one row per
event for jump. Exclude the development location MQ97H and ambiguous
pair NMV5Q from the primary comparison. Keep both in separate tables.

On 51,924 clocks at 24 locations, seasonal matched 51,515 within a minute
and seasonal-horizon matched 36,959. The private prior trial used the
daily approximation with the preceding sunset for the last dawn and
extended autumn interpolation when sunrise was present at crossover.
It matched 51,765. Removing the autumn cap entirely matched 51,743
and reduced the largest 2026–2030 UTC change from 39 to 12 minutes
across all 26 locations. The prior trial lost 75 matches in Longyearbyen
compared with seasonal. The calendar informed candidate selection.
Test unseen years before adopting a new policy. No runtime default changed.
