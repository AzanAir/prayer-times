# Prayer Times API and examples

[Quick start](../README.md) · [Türkçe](api.tr.md) · [Ramadan](#ramadan-and-overnight-events) · [Diyanet](#experimental-diyanet-estimates) · [Calculation trace](#explain-a-calculation)

## API

- `date` is the requested local day in `YYYY-MM-DD` form. Supply the civil date directly.
- `latitude` and `longitude` are decimal degrees, north and east positive.
- `timezone` accepts an IANA zone supported by the host's Intl data. To pin
  your own transition rules, pass a function from Unix minutes to integer
  minutes east of UTC. It may receive instants on adjacent UTC days.
- `method` accepts a [profile slug](methods.md) or its uppercase form.
  Import `methods` to enumerate slugs and `isMethod` to validate a canonical slug.
- `madhab` defaults to `"standard"`. Use `"hanafi"` for the double shadow rule.

The seven result fields contain local 24-hour `HH:mm` strings. For stable methods, Imsak is ten
minutes before Fajr. Use Fajr when you need the dawn prayer time.

Invalid inputs and unresolved events raise a RangeError. A schedule that crosses
the civil-day boundary raises `local_prayer_outside_day`. Applications should
handle this case explicitly, especially at high latitudes.

## How it works

The [calculation notes](methods.md) describe the method parameters, polar
fallback and limits. [Validation](validation.md) explains the test sample
and why exact agreement with a published timetable can vary.

The astronomy engine derives from [Batoul Apps adhan-js PR 243](https://github.com/batoulapps/adhan-js/pull/243).
See [third-party notices](../THIRD_PARTY_NOTICES.md) for attribution and the MIT
license. AzanAir contributions are covered by the [MIT license](../LICENSE).

[AlAdhan](https://aladhan.com/calculation-methods) provided the method reference
and archived calendars used for [validation](validation.md). This package
contains no AlAdhan implementation or calendar archive and makes no API requests.

## Ramadan and overnight events

```ts
import { calculatePrayerEvents, isRamadanNight } from "@azanair/prayer-times";

const date = "2027-02-07";
const events = calculatePrayerEvents({
  date, latitude: 21.4225, longitude: 39.8262, timezone: "Asia/Riyadh",
  method: "umm-al-qura",
  // Example projected dates. Supply the confirmed local evenings when known.
  ramadanNight: isRamadanNight(date, { firstEvening: "2027-02-07", eidEve: "2027-03-08" }),
});
console.log(events.isha.time, events.isha.dayOffset, events.isha.utcMinute);
```

Use `calculatePrayerEvents` for dated results. The opt-in
`calculateOvernightEvents` policy can recover a physical sunset when the
civil-day calculation fails. Check adjacent rows before scheduling alerts.
See [method policies](methods.md) for highLatitude and polar options.

## Experimental Diyanet estimates

[Rule sources](rules.md) · [Kural kaynakları](rules.tr.md)

[Country-aware usage guide](diyanet.md) · [Türkçe kullanım kılavuzu](diyanet.tr.md)

```ts
import { calculateDiyanetEstimate } from "@azanair/prayer-times";

const day = calculateDiyanetEstimate({
  date: "2027-06-21",
  latitude: 52.524932,
  longitude: 13.407032,
  timezone: "Europe/Berlin",
  countryCode: "DE",
});
console.log(day.isha.time, day.isha.estimated); // 22:52 true
```

This opt-in method uses one coordinate pair and an IANA zone. Türkiye uses
Meeus solar terms and second-first rounding. The northern seasonal profile
uses the last astronomical dawn, a linear twilight transition and minimum
day and night lengths. The alias `turkey-experimental` remains available.
Use Diyanet’s published calendar when official times are required.

The 2027 archive comparison covers 78 cities. See `research/annual-2027.md` in the source tree.
After aligning Winnipeg winter times to UTC−5, 161,239 of 170,820 readings
matched exactly and all were within one minute. The report includes raw results. These results include calibrated points.

The earlier study compared 37 cities. With unmodified catalog points, the
eight additional cities matched within one minute for 17,130 of 17,520
events. The winter fitting experiment is documented separately and is
never applied by the library. See [model limits](methods.md) and
the earlier study in `research/seasonal-validation.md` in the source tree.

## Explain a calculation

```ts
import { explainPrayerEvents } from "@azanair/prayer-times";

const { events, details } = explainPrayerEvents({
  date: "2027-03-15", latitude: 41.007107, longitude: 28.972182,
  timezone: "Europe/Istanbul", method: "mwl"
});
console.log(events.fajr.time, details.fajr.solarDepressionDegrees); // 05:45 18
```

All 21 stable profiles support this optional API. The base instant includes
any twilight limit, polar substitution or fixed interval. It precedes the
profile’s minute offset and rounding. Each event satisfies
`baseUtcMs + adjustmentMinutes * 60000 + roundingMs === utcMinute * 60000`.
Imsak uses the Fajr base minus a ten-minute reminder. A null solar depression
means no angle was used for that event. Check `polarSubstitution`,
`twilightLimited` and the event’s `estimated` flag before displaying a time.
The Diyanet experiment and overnight recovery do not provide this trace.

## Local catalog

[Catalog inputs and limitations](catalog.md) explains how to pass a
location list to the calculator. This package contains no district database.


## Install from source

Use Node.js 24 for development. Run `npm ci`, `npm test` and
`node examples/london.mjs`. To install the built package in another project,
run `npm pack` and install the archive with
`npm install /path/to/azanair-prayer-times-0.2.1.tgz`.

## Research

The [Diyanet overview](https://azanair.github.io/prayer-times/diyanet/)
covers the experimental model. In the source checkout open
`site/diyanet/index.html` for the 78-city comparison in English or Turkish.
The earlier 13-city study remains in `site/diyanet/comparison.html`.
Both reports use local aggregates and require no provider requests.


[Download v0.2.1](https://github.com/AzanAir/prayer-times/releases/download/v0.2.1/azanair-prayer-times-0.2.1.tgz) · [Release notes](https://github.com/AzanAir/prayer-times/releases/tag/v0.2.1)
