# Southall and Moscow · five same-date comparisons

[Counts and prediction digests](../site/calendar/review/north46.json) compare the library default with the existing London and Moscow timetable trials. Each score uses the same dates, local clock, prayer-start column and inclusive three-minute tolerance. The study leaves both defaults and the primary score unchanged.

| Place and event | Default | Local trial | Gained | Lost | Earlier exact matches displaced |
|---|---:|---:|---:|---:|---:|
| Southall Fajr | 0/31 | 31/31 | 31 | 0 | 0 |
| Southall sunrise | 2/31 | 31/31 | 29 | 0 | 0 |
| Southall Dhuhr | 0/31 | 31/31 | 31 | 0 | 0 |
| Southall Isha | 0/31 | 31/31 | 31 | 0 | 0 |
| Moscow Fajr | 14/30 | 30/30 | 16 | 0 | 0 |

## London

[Darussalam, December 2026](https://www.darussalamcentre.org/prayer-times?month=12&year=2026) describes 18° and 17° at the mosque. We used the UB2 5NS postcode centroid, 51.497428° N, 0.399292° W. [East London Mosque](https://www.eastlondonmosque.org.uk/prayer-times-and-calendar-explained) explains the M25 common timetable, including an earlier sunrise for coverage. The [London study](calendar-audit.md) found the same 186 December start times at all three publishers, including [MWL London](https://www.mwllo.org.uk/prayer-times-2/). Shared times cannot establish how each site generated its data. Use the London trial only for the local calendar. Applying the full trial displaced 20 exact December Asr matches despite retaining all within one minute.

We checked additional Darussalam tables for [January](https://www.darussalamcentre.org/prayer-times?month=1&year=2026), [April](https://www.darussalamcentre.org/prayer-times?month=4&year=2026), [July](https://www.darussalamcentre.org/prayer-times?month=7&year=2026) and [October](https://www.darussalamcentre.org/prayer-times?month=10&year=2026). These are additional publisher checks within the year used to fit London. They cannot establish accuracy in a new year.

| 123 days | Fajr | Sunrise | Dhuhr | Isha |
|---|---:|---:|---:|---:|
| MWL | 0 | 12 | 0 | 0 |
| London trial | 122 | 120 | 122 | 120 |

The October exceptions outside three minutes occur on 5, 10 and 26 October. On 26 October the six signed differences range from −100 to −28 minutes. A uniform one-hour shift cannot explain that pattern across the [UK clock change](https://www.gov.uk/when-do-the-clocks-change). We counted every date. A separate [January 2027](https://www.darussalamcentre.org/prayer-times?month=1&year=2027) snapshot placed Asr after Maghrib on all 31 dates. We report that failed check separately and leave that month unscored. The site can change.

## Moscow

The [DUM RF Ramadan 2021 calendar](https://dumrf.ru/img/ramadan2021/ramadan2021time.pdf) moves Fajr one minute earlier per day from 24 April through 12 May. This fitted pattern accounts for the improved Fajr score. The full trial displaces three previously exact Isha matches within one minute.

For each of [2025](https://www.dummo.ru/files/praytime2025.pdf) and 2026 ([April](https://new.dumrf.ru/storage/2026/04/03/595d073fd7d3adac547c4f330ac8fc52e2b9f2a7.png), [May](https://dumrf.ru/img/namaz/05.jpg)) we applied the 2021 spring rule to 13 April–12 May using that year's solar anchor. Both the default and the transferred rule matched 0/30 mornings each year. The [year-specific reconstruction](../docs/regional-controls.md#moscow-calendar-trial) matched 30/30 each year. Those calendars informed the fit. This evidence does not establish an effective date for a permanent rule or separate the Ramadan policy from the year. Keep the existing date limits.

## Reproduction

Run `npm run build` then `node research/north46.mjs` with the local archive. The extra monthly snapshots are stored in `test-data/private/swarm/north46/months.json`, keyed by month with the weekday, day and all 11 printed time columns. Only prayer starts enter the comparison. Run `node --test test/north46.test.mjs` to reproduce the prediction digests and check the published aggregates without raw calendars.
