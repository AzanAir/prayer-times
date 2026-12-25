# Using a location catalog

[Quick start](../README.md) · [Türkçe](catalog.tr.md) · [API](api.md)

The calculation API accepts decimal coordinates, an IANA time zone, a
local date and a method. Keep district identifiers in your application.
If your catalog stores integer E7 coordinates, divide by 10,000,000 once.

```ts
import { calculatePrayerEvents } from "@azanair/prayer-times";

const place = { latitude: 41.007107, longitude: 28.972182, timezone: "Europe/Istanbul" };
const events = calculatePrayerEvents({ ...place, date: "2027-03-15", method: "mwl" });
```

The [browser calculator](https://azanair.github.io/prayer-times/calculator.html)
also accepts local UTF-8 JSON arrays of up to 20,000 locations in a 5 MB
file. Each row has a five-character AzanAir string `id`, a display label `city`, and the three
fields shown in `place`. The ID is only used for local selection.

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

## Integrated local lookup

The current AzanAir catalog adds an uppercase two-letter `countryCode`.
Build the index once. Pass a location ID and the date and method as follows.

```js
import { createCatalogCalculator } from "@azanair/prayer-times";
import { locations, createCountryLookup } from "@azanair/location-catalog";

const countryAt = createCountryLookup(locations);
const calculate = createCatalogCalculator(locations, countryAt);
const day = calculate("STK4J", {
  date: "2027-06-21",
  method: "diyanet-experimental",
});
console.log(day.isha.time); // 23:44
```

For ID-only use, omit the lookup callback. You can also pass a point with
latitude, longitude and IANA timezone in place of the ID. An explicit code
wins. For experimental Diyanet a missing code triggers the supplied lookup
and an unresolved country raises an error. Other methods need no lookup.
The location catalog's `country.mjs` supports exact coordinates and optional
local GeoJSON polygons. Supply your own map for coordinates outside the catalog.
