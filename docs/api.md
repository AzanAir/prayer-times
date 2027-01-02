# Prayer Times API and examples

[Quick start](../README.md) · [Türkçe](api.tr.md) · [Ramadan](#ramadan-and-overnight-events) · [Diyanet](#experimental-diyanet-estimates) · [Calculation trace](#explain-a-calculation)

## API

- `date` is the requested local day in `YYYY-MM-DD` form. Supply the civil date directly.
- `latitude` and `longitude` are decimal degrees, north and east positive.
- `timezone` accepts an IANA zone supported by the host's Intl data. To pin
  your own transition rules, pass a function from Unix minutes to integer
  minutes east of UTC. It may receive instants on adjacent UTC days.
  For Cuba, the library corrects the cancelled November 2026 clock change on older hosts through March 14, 2027. Custom offset functions are unchanged. [IANA 2026f](https://www.iana.org/time-zones/releases/2026f)
  The library also detects stale Canadian and Moroccan offsets in older Intl data. It applies the 2026 changes in Winnipeg, Edmonton, Inuvik, Vancouver, Casablanca and El Aaiun. Updated hosts keep their own rules. [IANA](https://www.iana.org/time-zones/releases)
- `method` accepts a [profile slug](methods.md) or its uppercase form.
  Import `methods` to enumerate slugs and `isMethod` to validate a canonical slug.
- `madhab` defaults to `"standard"`. Use `"hanafi"` for the double shadow rule.

The seven result fields contain local 24-hour `HH:mm` strings. For stable methods, Imsak is ten
minutes before Fajr. Use Fajr when you need the dawn prayer time.

Invalid inputs and unresolved events raise a RangeError. A schedule that crosses
the civil-day boundary raises `local_prayer_outside_day`. Applications should
handle this case explicitly, especially at high latitudes.

## Validation after rounding

The library checks all six UTC minutes after adjustments and rounding. For ties, the selected polar policy tries the next latitude or day and marks substitute events as `estimated`. Use `polar: "unresolved"` to disallow substitution. Failure to establish increasing order raises `local_prayer_unresolved`. Noon on another local date raises `local_prayer_outside_day`. The reminder is excluded from the six events.

For notifications use `calculateCheckedOvernightEvents(options, previousRamadanNight)`. This checks both schedules and the intervening night. Isha at or after the next Fajr raises `local_prayer_night_collision`. When only the reminder overlaps, `imsakAtFajr` is true and one notification suffices.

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

This example uses evening dates. [Printed Ramadan rows](methods.md#ramadan) can differ by one day.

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

The [2027 comparison](https://docs.azanair.com/accuracy?lang=en) used
`diyanetProfile: "world"` and `polar: "seasonal"` for 750 places. Of
1,641,522 readings, 1,483,215 matched exactly and 1,599,745 were within
one minute without clock adjustments. We excluded 163 missing days.
See [polar transition examples](diyanet.md#polar-transitions).

The earlier 2027 archive comparison covers 78 cities. See `research/annual-2027.md` in the source tree.
After aligning Winnipeg winter times to UTC−5, 161,239 of 170,820 readings
matched exactly and all were within one minute. The report includes raw results. These results include calibrated points.

The earlier study compared 37 cities. With unmodified catalog points, the
eight additional cities matched within one minute for 17,130 of 17,520
events. The winter fitting experiment is documented separately and is
never applied by the library. See [model limits](methods.md) and
the earlier study in `research/seasonal-validation.md` in the source tree.

### Check the −18° crossing

In the experimental world profile, `polar: "seasonal"` with `diyanetDawnTransition: "moving-sun"` enables the [reference night trial](regional-controls.md#moving-sun-reference-night) for Fajr and Isha. Select at most one transition option. The default stays unchanged.

`diyanetDawnTransition: "moving-sun-first"` · If the moving Sun changes the reference ratio, the trial uses that rule alone for the year. Otherwise it tries the pre-midnight rule. Keep the date offset on a dawn before midnight. A physical −18° crossing may be absent. [2027](regional-controls.md#moving-sun-first)

`diyanetDawnTransition: "autumn-dawn"` requires `diyanet-experimental`, `diyanetProfile: "world"` and `polar: "seasonal"`. It extends some northern autumn Fajr transitions on top of `moving-sun-first`. The default is unchanged. [2027 comparison](https://docs.azanair.com/research?lang=en#autumnStudy)

Under the same conditions, the option `diyanetDawnTransition: "autumn-retain-close"` keeps `moving-sun-first` when rounded UTC dawn estimates differ by at most one minute. Otherwise it uses `autumn-dawn`. It retained 22 exact matches displaced by the earlier trial in 2027. Overall it matched 15 fewer dawns within one minute than `autumn-dawn`, with the same three-minute count. Defaults are unchanged.

Use `inspectDiyanetIsha(options)` with the same world and seasonal settings for the evening. It returns the unchanged Isha estimate and the descending solar centre crossing at the regional depression (`angle` is 16 or 17 degrees). Add `solar.dayOffset` to the input date before displaying the local time. A crossing after midnight belongs to the next civil date. If absent or uncertain, `solar` is null. Neither inspection requires earlier timetables.

`inspectDiyanetDawn` requires world mode and seasonal estimates. The pre-midnight trial is optional. The returned `estimate` is the unchanged Fajr event. `depth` is the modelled maximum solar depression in degrees near local solar midnight. When `status` is `"crossing"`, `solar` contains the separate geometric clock with its UTC minute and day offset. For `"absent"` or `"uncertain"` it is null. Within one arcminute of tangency, the inspection retries with interpolated DE421 declination when the entire search window fits in 2025–36. The retry withholds a clock within one arcsecond of tangency. Outside that coverage the original one-arcminute guard remains. Use the calendar date together with the day offset. Both readings below fall on 14 July.

```ts
import { inspectDiyanetDawn } from "@azanair/prayer-times";

const result = inspectDiyanetDawn({
  date: "2027-07-15", latitude: 50.24413, longitude: 127.49016,
  countryCode: "CN", timezone: "Asia/Shanghai",
  diyanetProfile: "world", polar: "seasonal",
  diyanetDawnTransition: "pre-midnight"
});
console.log(result.estimate.time, result.solar?.time, result.solar?.dayOffset);
// 23:58 23:55 -1
```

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
`npm install /path/to/azanair-prayer-times-0.7.0.tgz`.

## Research

The [Diyanet overview](https://docs.azanair.com/diyanet/)
covers the experimental model. In the source checkout open
`site/diyanet/index.html` for the 78-city comparison in English or Turkish.
The earlier 13-city study remains in `site/diyanet/comparison.html`.
Both reports use local aggregates and require no provider requests.


[Published archives and release notes](https://github.com/AzanAir/prayer-times/releases)
