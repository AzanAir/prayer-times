# Independent solar review, 2027

All 750 locations were checked for all 365 ephemeris dates. No provider
time was used as an astronomical reference. The UTC date labels the solar
cycle at the given longitude, so a rise can have a negative minute and a
set can be later than minute 1440. A separate public API check confirmed
strict UTC event order across 1,642,500 civil-date clocks.

## Reference calculation

Use [PyEphem 4.2.1](https://rhodesmill.org/pyephem/rise-set.html) at sea
level with pressure zero. For each UTC midnight in days, start the next
transit search at midnight minus longitude / 360. Use the previous rising
and next setting around that transit with use_center=True. Reject events
more than 0.51 days from transit. Use −50 arcminutes for rise and set,
−18° for dawn and −16° for evening. These are geometric comparisons before
clock margins, rounding, night rules and civil offsets. See the
[USNO definitions](https://aa.usno.navy.mil/faq/RST_defs).

For a standard shadow, take the arctangent of 1 / (1 + cotangent of
noon altitude). Require positive noon altitude and a target above 16
arcminutes. The reference tests include both hemispheres, a date-line
case and separate rise-only and set-only days. For grazing polar test
fixtures, solve the altitude crossing using PyEphem geocentric apparent
right ascension and declination and local sidereal time. This matches the
engine's omission of solar parallax. Run the tests after building with
`node --test test/independent-solar.test.mjs test/world.test.mjs`.

## Raw engine results

The annual sweep below uses the observer-centred reference. P95 and maximum
are absolute differences in minutes where both engines found an event.
Presence disagreements are counted separately.

| Event | Paired | P95 | Maximum | Presence disagreements |
| --- | ---: | ---: | ---: | ---: |
| Transit | 273750 | 0.014 | 0.017 | 0 |
| Rise | 271957 | 0.021 | 1.311 | 2 |
| Set | 271957 | 0.035 | 1.341 | 2 |
| Dawn | 255858 | 0.028 | 2.422 | 10 |
| Evening | 260768 | 0.042 | 2.179 | 5 |
| Shadow | 272838 | 0.026 | 0.052 | 1 |

Of the 19 horizon and twilight disagreements, 16 changed classification
when omitting parallax in the reference. The remaining three minima were
within one arcsecond of the target. The Harstad shadow on January 16 was
0.26645° against a 0.26667° threshold. Atmospheric variability, local
terrain and religious interpretation are outside this comparison.

## Northern horizon trial

On 26 northern points with missing crossings, the previous daily model
and the revised event-time engine had these P95 errors in minutes before
estimation. The samples differ slightly because some crossings appear or
disappear. Values for a missing event are never assigned a zero error.

| Event | Daily | Event-time |
| --- | ---: | ---: |
| Transit | 0.201 | 0.014 |
| Rise | 2.407 | 0.113 |
| Set | 6.018 | 0.127 |
| Dawn | 0.993 | 0.059 |
| Evening | 8.091 | 0.076 |
| Shadow | 2.515 | 0.036 |

Only the opt-in northern seasonal-horizon policy changed. The 5-hour
limits, June bounds and interpolation remain estimates. An astronomical
reference cannot validate a clock for a missing solar event. The
[AMJA discussion](https://www.amjaonline.org/fatwa/en/21730/polar-prayer-times-fasting)
describes alternative estimation principles. The ordinary seasonal policy
retains its legacy daily approximation for comparison.

The external archive supplied 1,641,522 clocks after excluding 163
incomplete days. Within one minute, the old trial had 1,597,692 and the
new trial had 1,582,322. This historical run includes the former Kirovsk mismatch.
All 724 other locations were unchanged. Both seasonal and nearest-latitude
replays matched their pre-change outputs on the same inputs.
