# Egypt · full-year Cairo control

The [Egyptian General Survey Authority monthly table](https://www.esa.gov.eg/monthlymwaket.aspx) returned twelve 2027 sheets when we selected Cairo (القـاهـرة) and each month, one at a time. The form does not provide a permanent link to a selected month or a year selector. The Gregorian date in each row determines the year. This test is separate from the December 2026 two-day sample of 19 cities.

We retained the catalog point 35Z5Y (30.079694° N, 31.323437° E) and the existing Egypt profile without calibration. We checked each Arabic column label, morning and afternoon markers, ascending event order and every Gregorian date. The daily offset was UTC+3 for the 182 dates from 30 April through 28 October and UTC+2 for the remaining 183 dates. The [Cairo clock changes](https://www.timeanddate.com/time/change/egypt/cairo?year=2027), Python zoneinfo and the library agreed across both transitions.

PyEphem 4.2.1 independently calculated the geometric solar centre without atmospheric refraction. Use −19.5° at dawn, −50′ for sunrise and sunset, meridian transit, one extra unit of shadow relative to transit, and −17.5° for Isha. [Egyptian Dar al-Ifta](https://www.dar-alifta.org/ar/Fatwa/Details/13816/فتوى-دار-الإفتاء-المصرية-في-توقيت-الفجر) specifically supports the dawn angle. The angle pair and event definitions are described in [the Egypt method article](../site/methods/egypt.html). The ephemeris comparison checks the geometry under those assumptions. It cannot establish the exact coordinates or rounding procedure used by ESA.

| Event | Library exact | PyEphem exact | Both within one minute |
|---|---:|---:|---:|
| Fajr | 285 | 286 | 365 |
| Sunrise | 311 | 312 | 365 |
| Dhuhr | 299 | 298 | 365 |
| Asr | 297 | 293 | 365 |
| Maghrib | 270 | 267 | 365 |
| Isha | 292 | 287 | 365 |
| All | 1,754 | 1,743 | 2,190 |

The largest difference between a rounded library minute and an unrounded PyEphem instant was 31.197 seconds. No clock adjustments were applied. This is a seasonal check at one city, and other locations still require independent year-round controls.

## Reproduction

Use the local HTML captures cairo1.html through cairo12.html with july.html for month 7. The script checks the normalized data and independent crossings against their recorded digest. No network request is made during replay.

```sh
npm run build
python3 research/season45.py
node research/season45.mjs
node --test test/season45.test.mjs
```

[Monthly results by event and UTC offset](../site/calendar/review/season45.json)
