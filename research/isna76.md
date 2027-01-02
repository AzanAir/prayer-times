# ISNA · Cleveland 2027 and the Kingston publication gap

The [Islamic Centre of Kingston](https://kingstonmuslims.ca/prayer-timings/) specifies 15° for both twilight events. Its public directory linked twelve 2026 monthly sheets when checked on 1 January 2027. We found no published 2027 Kingston series. No missing Kingston days were scored.

[First Cleveland Masjid](https://firstclevelandmasjid.org/prayer-times) publishes its own calculated adhan times. We took the January through December 2027 print pages as a new year at an already studied centre. Each page identified the North American 15°/15° configuration, standard Asr, 41.4676° N, 81.5876° W and zero local adjustments. We checked month, day, weekday, all six ordered columns and both America/New_York clock changes on 14 March and 7 November. Congregation times were excluded.

[Jan](https://firstclevelandmasjid.org/prayer-times/print?month=2027-01) · [Feb](https://firstclevelandmasjid.org/prayer-times/print?month=2027-02) · [Mar](https://firstclevelandmasjid.org/prayer-times/print?month=2027-03) · [Apr](https://firstclevelandmasjid.org/prayer-times/print?month=2027-04) · [May](https://firstclevelandmasjid.org/prayer-times/print?month=2027-05) · [Jun](https://firstclevelandmasjid.org/prayer-times/print?month=2027-06) · [Jul](https://firstclevelandmasjid.org/prayer-times/print?month=2027-07) · [Aug](https://firstclevelandmasjid.org/prayer-times/print?month=2027-08) · [Sep](https://firstclevelandmasjid.org/prayer-times/print?month=2027-09) · [Oct](https://firstclevelandmasjid.org/prayer-times/print?month=2027-10) · [Nov](https://firstclevelandmasjid.org/prayer-times/print?month=2027-11) · [Dec](https://firstclevelandmasjid.org/prayer-times/print?month=2027-12)

| Cleveland 2027 dawn | Exact | Within ±1 min | Previous exact lost | More than 60 s from either solar reference |
|---|---:|---:|---:|---:|
| Ordinary ISNA | 357 | 365 | 0 | 0 |
| Kingston printed estimate transferred | 180 | 321 | 177 | 120 |
| Austin 55-second rule transferred | 296 | 365 | 65 | 0 |

For Kingston's print formula we reflected the evening −15° crossing about solar transit, rounded up and limited the delay to two minutes relative to ordinary dawn. The [Austin comparison](isna45.md) uses nearest-minute reflection and limits the delay to 55 seconds after the computed morning crossing. Neither calculation used earlier published clocks. All transfer tests used the Cleveland point and date.

[PyEphem](https://rhodesmill.org/pyephem/rise-set.html) at zero pressure and [DE421](https://ssd.jpl.nasa.gov/planets/eph_export.html) through Skyfield independently located the rising solar centre at −15°. They agreed within 0.159 seconds and each matched 359 published minutes exactly and all 365 within one minute. Ordinary ISNA dawn stayed within 30.702 seconds of both. The Kingston transfer reached 123.160 seconds and the Austin transfer reached 53.684 seconds.

Across six events the ordinary profile matched all 2,190 readings within one minute. Exact counts in Fajr, sunrise, Dhuhr, Asr, Maghrib and Isha order were 357, 365, 0, 130, 365 and 347. This institution publishes a generated schedule that may share software with other sources. It provides a transfer check, not evidence for Kingston in 2027 or an association-wide calendar. Neither transferred adjustment improved Cleveland, so the ordinary calculation remains unchanged.

The local archive holds the captured pages and replay scripts. Its SHA-256 manifest digest is `f1f0b2ead37a831a932e52ab471d3ca27a50157f31c400031dd4fc6fd6bba4e7`. Raw clocks remain private.
