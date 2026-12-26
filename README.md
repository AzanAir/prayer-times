# @azanair/prayer-times

**English** · [Türkçe](README.tr.md)

[![npm](https://img.shields.io/npm/v/@azanair/prayer-times)](https://www.npmjs.com/package/@azanair/prayer-times)
[![Tests](https://github.com/AzanAir/prayer-times/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/AzanAir/prayer-times/actions/workflows/test.yml)
[![Code license](https://img.shields.io/badge/Code-MIT-176b61)](LICENSE)

Calculate local prayer times for a date, coordinates and time zone. Choose from 21 methods. Works offline in Node.js, browsers and Workers.

[Try the calculator](https://docs.azanair.com/calculator?lang=en) · [Compare methods](https://docs.azanair.com/compare?lang=en) · [Learn how it works](https://docs.azanair.com/guide?lang=en)

## Install

```sh
npm install @azanair/prayer-times
```

Use Node.js 22.12 or later. This ESM package includes TypeScript declarations and has no runtime dependencies.

**Upgrading to 0.3.0** — Handle `local_prayer_unresolved` for unordered events and `local_prayer_outside_day` for noon outside the selected local day. The [experimental world profile and polar estimates](docs/diyanet.md) require explicit selection. Estimated sunrise and sunset can differ from physical crossings.

## One day in London

Use the Muslim World League (MWL) method and the Hanafi Asr rule for 1 June 2026.

```ts
import {
  calculatePrayerTimes,
} from "@azanair/prayer-times";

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

| Event | Local time |
| --- | --- |
| Imsak reminder | 02:21 |
| Fajr | 02:31 |
| Sunrise | 04:49 |
| Dhuhr | 12:58 |
| Asr | 18:31 |
| Maghrib | 21:08 |
| Isha | 23:19 |

**Use `fajr` for the dawn prayer.** In all 21 standard methods, `imsak` is a reminder 10 minutes earlier.

## Which function should I use?

- **Daily timetable** — `calculatePrayerTimes` returns local `HH:mm` strings. It throws if an event falls outside the requested day.
- **Notifications** — `calculatePrayerEvents` includes the day offset and UTC minute. Check adjacent days when a time crosses midnight.
- **Inspect a result** — `explainPrayerEvents` shows angles, adjustments and rounding.
- **Experimental Diyanet model** — `calculateDiyanetEstimate` produces estimates. For official times, use [Diyanet’s calendar](https://namazvakitleri.diyanet.gov.tr/).

## Explore further

- [API, Ramadan, polar regions and errors](docs/api.md)
- [Diyanet usage](docs/diyanet.md) and [rule sources](docs/rules.md)
- [All 21 methods](docs/methods.md) and [location catalog inputs](docs/catalog.md)
- [Calendar comparison](https://docs.azanair.com/accuracy?lang=en) and [research guide](https://github.com/AzanAir/prayer-times/tree/main/research)

Code is licensed under [MIT](LICENSE). See [calculation engine credits and licenses](THIRD_PARTY_NOTICES.md).

## Project

[Releases](https://github.com/AzanAir/prayer-times/releases) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)
