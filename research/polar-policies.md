# Northern prayer policy comparison

The retired horizon implementation stays in the v0.3.0 tag. For historical
runs, build that tag in a separate checkout and point the research driver
to the resulting local module. Only the horizon comparison loads that
version. The remaining public policies use the current build.

After building, run the offline research driver with a catalog, the 25
northern calendar records, one Longyearbyen record and the independent
[2027 solar sweep](independent-solar.md).

```sh
export AZANAIR_HORIZON_MODULE=/path/to/v0.3.0/dist/index.js
node research/horizon-check.mjs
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
event for jump. Exclude the development location MQ97H from the primary comparison.
The driver skips the Leningrad Kirovsk calendar in this polar study.
Its archive key NMV5Q refers to a different town in Murmansk Oblast.
Use the [world replay](world-coverage.md) for district 16010. Rebuild
the solar file for the same catalog points before comparing policies.

In the original study before the Bodø and Murmansk revisions,
on 51,924 clocks at 24 locations, seasonal matched 51,515 within a minute
and seasonal-horizon matched 36,959. The private prior trial used the
daily approximation with the preceding sunset for the last dawn and
extended autumn interpolation when sunrise was present at crossover.
It matched 51,765. Removing the autumn cap entirely matched 51,743
and reduced the largest 2026–2030 UTC change from 39 to 12 minutes
across all 26 locations. The prior trial lost 75 matches in Longyearbyen
compared with seasonal. The calendar informed candidate selection.
Test unseen years before adopting a new policy. No runtime default changed.

## Latitude sensitivity before 0.4.0

Using the daily seasonal model at Narvik, Sveagruva and Longyearbyen,
we swept latitude ±0.2° in 0.001° steps and longitude ±1° in 0.01°
steps, varying one coordinate at a time for 2024–2032. The civil zone
and solar date were fixed. A longitude change moved unrounded events by
four minutes per degree, without moving the transition date.

For the northern 18° dawn threshold, the model's limiting latitude on a
given day equals 72° minus that day's solar declination. For October 9
this was 78.1877° in 2026, 78.0954° in 2027 and 78.3832° in 2028.
In the 2027 sweep near Sveagruva, moving north by 0.001° across this
threshold shifted the return from October 29 to 30. The modeled October 29
dawn changed by 36 minutes. The actual catalog point is roughly 22 km
south of that threshold. These numbers describe the model and do not
establish an official latitude cutoff.

At 68–69° N, pairing dawn with the preceding adjusted evening instead
of the same day's evening brought 24 reviewed Narvik discrepancies
within one minute, but lost 60 previously matching times in 10,314
observations across the band. Holding the final interpolated value
one extra day helped Sveagruva, the only sampled site at 75–78° N.
Applied to all 25 northern sites this lost three matches. There was
insufficient independent evidence to adopt either rule.
