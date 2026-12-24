# Offline Diyanet estimates

[Which sources support each rule?](rules.md)

[Türkçe](diyanet.tr.md) · [Calculation policies](methods.md)

Use the dedicated entry point when you know the country. It requires a
country code in TypeScript and at runtime. It does not retrieve the
[official calendar](https://namazvakitleri.diyanet.gov.tr/).

```ts
import { calculateDiyanetEstimate } from "@azanair/prayer-times";

const day = calculateDiyanetEstimate({
  date: "2027-06-21",
  latitude: 40.43489,
  longitude: -3.678245,
  timezone: "Europe/Madrid",
  countryCode: "ES",
});
console.log(day.isha.time, day.isha.dayOffset); // 23:44 0
```

## Choosing inputs

Use the local Gregorian date, decimal degrees (west and south negative),
the IANA time zone for that point and its two-letter country code. The
country must describe the location even if the device uses another region.

The calculator fills the code for recognized AzanAir catalog groups.
For GPS, use the country returned by a trusted device address lookup or
a local point-in-polygon lookup against a country boundary dataset. A
nearby city can be across a border. The package does not include global
boundaries or send coordinates to a geocoder.

## Selection and compatibility

The country groups are frozen at build time from the complete catalog.
A group whose northernmost record is below 45° N uses 17° Isha. Otherwise
it keeps the northern 16° model and existing seasonal behavior. For
example, Spain uses 17° and Italy uses the northern model even in Sicily.
Türkiye retains its existing 17° calculation and second-first rounding.
This is an empirical classification. The 16° model uses the full seasonal transition when the annual minimum solar depression at night is at most 22.18°. This threshold is separate from the Isha angle.

For an existing integration add `countryCode` to
`calculatePrayerEvents({ ...point, method: "diyanet-experimental" })`.
Omitting it keeps legacy behavior (23:36 for the Madrid example). Outside
Türkiye a verified explicit `diyanetProfile` overrides country selection.
Use `solar-16` or `solar-17` for direct angles and `seasonal-16` for the
full summer transition. Direct angles can be absent at high latitudes.

## Reading events

The six events are `fajr`, `sunrise`, `dhuhr`, `asr`, `maghrib` and
`isha`. For this method `imsak` equals `fajr`. Schedule it only once.
All events are estimates. Display `time` with its local `dayOffset`
(1 means tomorrow). Use `new Date(day.isha.utcMinute * 60000)` to
schedule the instant. Check the next day's dawn against the preceding
night using UTC minutes.

Missing or unknown codes raise a RangeError. TR requires a Türkiye
time zone and vice versa. For other countries the caller is responsible
for matching coordinates, code and time zone. The code does not expand
[regional coverage](methods.md). Handle unavailable polar dates explicitly.
