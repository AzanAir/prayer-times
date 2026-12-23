# Using a location catalog

Each district needs a latitude and longitude in decimal degrees, an IANA
time zone, and a local date for the calculation. Do not divide signed E7
coordinates more than once. Divide each integer by 10,000,000 to obtain
decimal degrees. Keep the original district ID separate from its display name.

The browser calculator can open a UTF-8 JSON array locally. It accepts a
maximum of 20,000 locations in a file of up to 5 MB. For example,

```json
[
  {"id":9541,"city":"Istanbul","latitude":41.007107,"longitude":28.972182,"timezone":"Europe/Istanbul"}
]
```

Use the coordinates and timezone with an explicit method. A catalog
alone does not identify a religious authority or prescribe an Asr rule.
A published calendar requires an independent source. Do not replace it
with the experimental Diyanet model when data is missing.

## Scheduling

Use dated UTC minutes for notification ordering. Keep the local date
offset for display. If a day ends after midnight, check the following
day's first event. A fixed interval after sunset may extend beyond the
next dawn. A short night may leave no room for an early reminder.

When events overlap, reject the affected schedule and show its status.
Do not shorten the interval, move a real sunset, or infer a new method.
A location that passes in one year may need a new review after changes to
coordinates, time zones, method settings or Ramadan dates.
