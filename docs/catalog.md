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

The [browser calculator](https://docs.azanair.com/calculator)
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

## Local rules by ID

Since 0.6.0, `createCatalogCalculator` defaults to `catalogProfile: "local"` when you supply an ID. The ID, coordinates, country and time zone must match the reviewed catalog record. This does not select a method or change default GPS calculations.

| ID and method | Dates | Local change |
|---|---|---|
| NPZJS · `qatar` | 2025–26 | Round theoretical sunset up to the whole minute, add two minutes for Maghrib, then 90 for Isha. Both events carry the estimated flag. |
| PLL9H · `jakim` | 2018–27 | Use KTN01 only for Isha at Kota Bharu. |
| 26TG9 · `tunisia` | 2025–27 | Estimate Fajr, sunrise, Maghrib and Isha using a 314 m horizon model. The ten-minute reminder follows Fajr. |
| 6B3BY, JL2RS · `tunisia` | 2025–26 | Apply the local horizon estimate only to Maghrib. |
| 25 IDs · `moonsighting` | 2026–30 | Without an explicit profile, use General twilight with +5 minutes at Dhuhr and +3 at Maghrib. Preserve the selected Asr. |
| 15 IDs · `morocco` | 2026-10-01 to 2027-01-09 | Use the earlier sunrise from the standard and elevation estimates. Explicit `moroccoHorizon` takes precedence. |

Morocco IDs · 5P88B, 9QC9C, ARHAC, BLT56, F6MV7, FGXVG, FJV9Y, GCXB9, HD6VH, J59XG, JDRFN, JPJKX, SLED5, YGSDP, ZELAG.

At Gafsa all 192 times on [32 sampled dates](regional-controls.md#gafsa-catalog) were within one minute of INM. Other dates remain unverified.

At Doha, both evening times matched the [Qatar Calendar House timetable](https://www.qatarch.com/) within one minute on 708 dates. The other 22 dates use the same estimate without direct verification. This is an empirical model. In version 0.7.0, 3,651 of 3,652 Kota Bharu Isha times in 2018–27 matched [JAKIM KTN01](https://www.e-solat.gov.my/portalassets/www2/solat.php?kod=KTN01&lang=BM) within one minute.

Use `calculate("NPZJS", {date:"2026-12-01", method:"qatar", catalogProfile:"standard"})` for the original point calculation. Explicit `regionalProfile` or `jakimRegion` selections take precedence. Default calls with a geographic point, other IDs, other methods or dates outside these ranges retain their previous behavior. Include the ID and profile in schedule cache keys and refresh affected dates when upgrading.

The calculator shows the coordinate and local times side by side when they differ. Select **Coordinates only** to keep the point calculation. Editing coordinates clears the city selection. The generated code follows your choice. For Kota Bharu in 2026, 315 of 365 Isha times at the catalog coordinates matched the JAKIM KTN01 calendar within three minutes. The local rule matched all 365 at the same point, including 339 exact matches. This comparison excludes KTN02.

## Gafsa GPS

In development, explicit `catalogProfile: "local"` with `tunisia`, `TN`, `Africa/Tunis` and no regional override uses the 314 m horizon estimate inside reviewed Oued Ailou cells for 2025–27. Coordinates are preserved. INM has not confirmed this formula. Use `standard` if GPS uncertainty crosses the boundary.

## GPS and JAKIM Isha

In version 0.7.0, pass a coordinate object and explicitly set `catalogProfile: "local"` to select an Isha station in the reviewed interiors of Kota Bharu and Jeli. This requires `method: "jakim"`, `countryCode: "MY"`, `Asia/Kuala_Lumpur` and dates in 2022–27. Only Isha changes. Explicit `jakimRegion` and `jakimIshaZone` take priority. Standard, omitted and out-of-scope point calls retain their previous behavior. Include the profile in cache keys. If GPS uncertainty reaches a boundary, check the zone with [JAKIM](https://www.e-solat.gov.my/) before choosing it.

```ts
import { createCatalogCalculator } from "@azanair/prayer-times";

const calculate = createCatalogCalculator([]);
const events = calculate(
  { latitude: 5.7025, longitude: 101.8432,
    countryCode: "MY", timezone: "Asia/Kuala_Lumpur" },
  { date: "2026-06-15", method: "jakim", catalogProfile: "local" }
);
```
