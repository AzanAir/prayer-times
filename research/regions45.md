# Calendar transfer in Doha, Moscow and Kairouan

## Qatar

The [Qatar Calendar House directory](https://mail.qatarch.com/dar-releases) lists the wall calendars for [Rabi I](https://mail.qatarch.com/public/uploads/orginal/documents/3%29%20Rabia%20I%201448.pdf), [Rabi II](https://mail.qatarch.com/public/uploads/orginal/documents/4%29%20Rabia%20II%201448.pdf) and [Jumada I](https://mail.qatarch.com/public/uploads/orginal/documents/5%29%20Jumada%20I%201448.pdf) in 1448. We checked weekday, Gregorian date and the six positionally extracted clocks on each of 89 dates. All 30 days of Rabi II already occur in the initial comparison, with identical values in all six columns. Removing them leaves 14 August–11 September and 12 October–10 November 2026. These 59 new dates bring the combined sample to 296 distinct dates including [the existing 237](../docs/regional-controls.md#doha-evening-preview).

At NPZJS the default matched 211 of 354 within a minute. The evening-only option matched 329, with no lost exact matches. The full Doha option matched all 354, moving one previously exact Fajr. At the two alternative city points every new evening pair matched for both rounding choices, but their earlier losses remain in the original comparison. The three points are alternative calculations of one sample.

PyEphem computed the setting solar centre at −50 arcminutes with atmospheric pressure set to zero. At each point the largest difference from the library was below a second. Rounding this independent setting time to nearest plus three minutes or rounding upward plus two minutes each gave 59/59 within one minute at every point. Isha always followed Maghrib by 90 minutes in these sheets. These results do not establish the publisher’s coordinates or margin.

## Russia

The [Moscow Region 2025 calendar](https://www.dummo.ru/files/praytime2025.pdf) and [the 2026 monthly series](../site/calendar/review/moscow-timetable.json) cover 365 dates each. We reconstructed both [trial policies](../docs/regional-controls.md#moscow-calendar-trial) and checked all six outputs against their own year’s library trial. We then held the actual solar date fixed and transferred only the adjacent year’s declination sampling and summer night-fraction schedule. Asr retained the ordinary shadow geometry.

| Calendar | Own-year trial ±1 | Adjacent policy ±1 | Fajr losses | Maghrib losses | Isha losses |
|---|---:|---:|---:|---:|---:|
| 2025 | 2,190 | 2,123 | 26 | 0 | 41 |
| 2026 | 2,190 | 2,129 | 17 | 2 | 42 |

These are retrospective trial comparisons. The losses preclude treating either fitted year as a rule for a new calendar.

## Tunisia

At Kairouan we checked the INM [prayer starts](https://www.meteo.tn/horaire_gouvernorat/2024-06-21/357/630) and [solar table](https://www.meteo.tn/lever_coucher_gouvernorat/2024-06-21/357/630) on 20 March, 21 June, 23 September and 21 December 2024. The agency returned 35.677° N, 10.097° E on all eight requests. Use Sobh for Fajr and the solar table for sunrise.

The default matched 16 of 24 readings within one minute. Applying the [2025 trial](../docs/regional-controls.md#tunisia-site-trial) with the 68 m horizon correction to dawn, sunrise, sunset and evening twilight matched 24, including 22 exact. Applying the 2026 sunset-only rule matched 18. Neither alternative lost an existing exact or one-minute match. Four additional dates cannot establish a full-year rule. The 2024 comparison is research only and does not expand the public trial’s date range.

## Reproduction

The private directory uses q3.pdf, q4.pdf and q5.pdf for the Qatar originals, ruRegion.csv and ru2026.csv for the annual Moscow extracts, and kYYYY-MM-DD.json and sYYYY-MM-DD.json for the INM prayer and solar responses respectively. Replace the ISO date in the links above for each date. The normalized extracts and source sheets stay local.

```sh
npm run build
python3 research/regions45.py
node research/regions45.mjs
node --test test/regions45.test.mjs
```

[Six-event counts and independent checks](../site/calendar/review/regions45.json) report Fajr, sunrise, Dhuhr, Asr, Maghrib and Isha in that order. The baseline for Moscow is the own-year trial. The other two baselines are defaults.
