# Atlanta | 30 March 2025 Fajr

Retain the four-minute discrepancy in the [printed timetable comparison](mwl67.md). The published value is genuine. It does not justify adjusting MWL or the location.

## Source check

The URL archived for 2025 returned HTTP 404 on 1 January 2027. The mosque's [working March 2025 PDF](https://alfarooqmasjid.org/site/assets/files/7272/ramadhan_2025_alfarooq_10_1_250227_211534.pdf) agrees with all 30 indexed timetable rows of the earlier copy. The indexed text identifies the MWL method and Shafi Asr adhan. That attribution is not legible in the rendered footer. A direct rendering confirms **06:07** in the Fajr adhan column on the last row, after **06:04** on Saturday. The sheet distinguishes the earlier suhoor cutoff and later iqamah from adhan. Its closing note makes the Ramadan dates provisional.

The mosque [announced on 29 March](https://alfarooqmasjid.org/blog/posts/eid-ul-fitr-announcement-1/) that Sunday, 30 March would be Eid al-Fitr. The printed day 30 was therefore outside the Ramadan actually observed there. This does not explain the four-minute difference or establish which Fajr time the mosque used that morning. Keep the date in the printed sample. No observed-adhan claim follows.

## Independent check

Local EDT, UTC−04 throughout. Use [PyEphem 4.2.1](https://rhodesmill.org/pyephem/rise-set.html) as in the [independent solar review](independent-solar.md). Start each search at 00:00 UTC, with pressure and elevation zero, horizon −18° and the next rising of the Sun's center. Times in the last column are rounded to the nearest second.

| March 2025 | Printed Fajr | MWL at mosque | MWL at JXUGZ | PyEphem at mosque |
|---|---:|---:|---:|---:|
| 24 | 06:12 | 06:12 | 06:12 | 06:11:50 |
| 25 | 06:10 | 06:10 | 06:10 | 06:10:22 |
| 26 | 06:09 | 06:09 | 06:09 | 06:08:54 |
| 27 | 06:07 | 06:07 | 06:08 | 06:07:25 |
| 28 | 06:06 | 06:06 | 06:06 | 06:05:57 |
| 29 | 06:04 | 06:04 | 06:05 | 06:04:27 |
| 30 | 06:07 | 06:03 | 06:03 | 06:02:58 |
| 31 | — | 06:01 | 06:02 | 06:01:29 |

On 30 March the two independent crossings at the mosque and catalog point were 06:02:58.17 and 06:03:02.72. Both round to 06:03. At the mosque, sunrise agrees exactly and Dhuhr, standard Asr, Maghrib with the stated delay and Isha each differ by one minute. Neither the tested coordinate change nor a common clock shift explains the isolated reversal. The reason for 06:07 remains unknown.

The replacement PDF's SHA-256 is `85aad03ef08485f4bbea3ceb0f3e02223a62e1b4873b14f8568982084fcddfbf`. The rendering, source PDF and independent replay script stay in the private archive.
