# @azanair/prayer-times

Calculate a day of prayer times from a Gregorian date, coordinates and a time
zone. Runs offline in Node.js, browsers and Workers. The ESM package ships
TypeScript declarations and has no runtime dependencies.

**Local alpha.** This package is private and has no registry release. Use Node.js
24 for development. Run `npm ci`, then `npm test` and `node examples/london.mjs`.
To use it in another project, run `npm pack` here and install the resulting
archive with `npm install /path/to/azanair-prayer-times-0.1.0-alpha.4.tgz`.

## One day in London

```ts
import { calculatePrayerTimes } from "@azanair/prayer-times";

const day = calculatePrayerTimes({
  date: "2026-06-01",
  latitude: 51.5074,
  longitude: -0.1278,
  timezone: "Europe/London",
  method: "mwl",
  madhab: "hanafi",
});

console.log(day.asr); // "18:31"
```

| Imsak | Fajr | Sunrise | Dhuhr | Asr | Maghrib | Isha |
| --- | --- | --- | --- | --- | --- | --- |
| 02:21 | 02:31 | 04:49 | 12:58 | 18:31 | 21:08 | 23:19 |

## API

- `date` is the requested local day in `YYYY-MM-DD` form. Supply the civil date directly.
- `latitude` and `longitude` are decimal degrees, north and east positive.
- `timezone` accepts an IANA zone supported by the host's Intl data. To pin
  your own transition rules, pass a function from Unix minutes to integer
  minutes east of UTC. It may receive instants on adjacent UTC days.
- `method` accepts a [profile slug](docs/methods.md) or its uppercase form.
  Import `methods` to enumerate slugs and `isMethod` to validate a canonical slug.
- `madhab` defaults to `"standard"`. Use `"hanafi"` for the double shadow rule.

The seven result fields contain local 24-hour `HH:mm` strings. Imsak is ten
minutes before Fajr. Use Fajr when you need the dawn prayer time.

Invalid inputs and unresolved events raise a RangeError. A schedule that crosses
the civil-day boundary raises `local_prayer_outside_day`. Applications should
handle this case explicitly, especially at high latitudes.

## How it works

The [calculation notes](docs/methods.md) describe the method parameters, polar
fallback and limits. [Validation](docs/validation.md) explains the test sample
and why exact agreement with a published timetable can vary.

The astronomy engine derives from [Batoul Apps adhan-js PR 243](https://github.com/batoulapps/adhan-js/pull/243).
See [third-party notices](THIRD_PARTY_NOTICES.md) for attribution and the MIT
license. AzanAir contributions are covered by the [MIT license](LICENSE).

[AlAdhan](https://aladhan.com/calculation-methods) provided the method reference
and archived calendars used for [validation](docs/validation.md). This package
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

Use calculatePrayerEvents for overnight schedules and estimation flags.
See [method policies](docs/methods.md) for highLatitude and polar options.
