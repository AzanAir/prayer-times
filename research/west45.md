# France and Portugal · provenance and geographic transfer

## France

The [UOIF-labelled page](https://www.uoif-online.com/horaires-de-prieres/) describes a 12° calculation performed in the browser. A label and the domain name alone do not authenticate a published six-event timetable from Musulmans de France. We could not verify an additional association-issued calendar for a specific site and season. The [existing comparison](../site/methods/france.html) remains a software comparison.

## Portugal

[Comunidade Islâmica de Lisboa](https://www.comunidadeislamica.pt/) links to [the Portuguese schedule directory](https://www.hsalah.info/), which identifies CIL as the verifier. We tested four additional catalog points with 2027 first. The 2026 sheets were then checked without changing either candidate. Each table covers 365 civil dates.

| City | Catalog ID | First comparison | Earlier-year check |
|---|---|---|---|
| Porto | HTB7Q | [2027](https://irp.cdn-website.com/cce0f1db/files/uploaded/porto_2027.pdf) | [2026](https://irp.cdn-website.com/cce0f1db/files/uploaded/porto_2026.pdf) |
| Faro | S92GG | [2027](https://irp.cdn-website.com/cce0f1db/files/uploaded/faro_2027.pdf) | [2026](https://irp.cdn-website.com/cce0f1db/files/uploaded/faro_2026.pdf) |
| Funchal | C7WAM | [2027](https://irp.cdn-website.com/cce0f1db/files/uploaded/funchal_2027.pdf) | [2026](https://irp.cdn-website.com/cce0f1db/files/uploaded/funchal_2026.pdf) |
| Ponta Delgada | R6JP5 | [2027](https://irp.cdn-website.com/cce0f1db/files/uploaded/pdelgada_2027.pdf) | [2026](https://irp.cdn-website.com/cce0f1db/files/uploaded/pdelgada_2026.pdf) |

Check city, month, day, weekday and number of columns. Select Zuhr five minutes after Zawal and the final Isha (80 minutes after sunset) instead of the alternative 12° column. The final Isha consistently follows published Maghrib by 77 minutes. Moon-phase timestamps in the margin are ignored. Use Europe/Lisbon, Atlantic/Madeira and Atlantic/Azores at the respective points.

For Fajr, transfer the [Lisbon trial](../docs/regional-controls.md#lisbon-dawn-trial) formula using each city's own solar geometry. Round the reflected evening −18° crossing upward and limit the estimate to whole minutes within one minute of the computed morning crossing. The second version only allows a delay relative to default and limits the new minute to 55 seconds after that crossing. Neither variant takes a previous day's clock as input. We verified distances from an independent PyEphem solar-centre crossing at −18° with atmospheric pressure set to zero.

| Year | Default ±1 | Lisbon transfer ±1 | Prior ±1 lost | Delay only ±1 | Prior ±1 lost | Prior exact lost with delay only |
|---|---:|---:|---:|---:|---:|---:|
| 2027 | 1,257 | 1,425 | 10 | 1,421 | 0 | 25 |
| 2026 | 1,278 | 1,426 | 9 | 1,424 | 0 | 23 |

The delay-only version gained 310 matches over 2,920 mornings and stayed within 54.943 seconds of the separate calculation. It moved 48 previously exact minutes. The Lisbon transfer lost 19 matches, 18 at Ponta Delgada. Even with the delay-only change, Porto still missed 24 dates in 2027 and 21 in 2026. Other events also differ in the Azores, including 36 Maghrib readings and their linked Isha times. The schedule points are not confirmed as the publisher's coordinates. We retained the public method unchanged.

## Replay

Place the four 2027 files under the local west45 archive as porto.pdf, faro.pdf, funchal.pdf and pdelgada.pdf. Append 26 before the extension for the earlier files. The extractor pins all eight PDF digests.

```sh
npm run build
python3 research/west45.py
node research/west45.mjs
node --test test/west45.test.mjs
```

[Six-event results by year and city](../site/calendar/review/west45.json) give counts for exact, ±1, ±2 and ±3 minutes. The independent physical comparison and two research candidates cover Fajr only.
