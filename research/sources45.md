# Additional May observations for Jordan and leap-year software controls

The [Ministry of Awqaf’s indexed 2026 calendar](https://www.awqaf.gov.jo/ebv4.0/root_storage/ar/eb_list_page/%D8%A7%D9%84%D8%AA%D9%82%D9%88%D9%8A%D9%85_2026_%D9%83%D8%A7%D9%85%D9%84_-%D9%85%D8%B6%D8%BA%D9%88%D8%B7.pdf#page=126) shows Amman and Zarqa together. We read the first entry in each time column when the index merged adjacent rows. Direct retrieval of the scan timed out. The index and the previously recorded May 12 row agree in every column. Of the 31 dates, 30 extend the earlier 96-date comparison.

| Within one minute | Fajr | Sunrise | Dhuhr | Asr | Maghrib | Isha |
|---|---:|---:|---:|---:|---:|---:|
| May 2026 default, 31 days | 31 | 0 | 31 | 31 | 4 | 31 |
| May 2026 Amman trial, 31 days | 31 | 29 | 31 | 31 | 29 | 31 |
| Combined local trial, 126 days | 125 | 124 | 125 | 126 | 117 | 126 |

The local trial runs 9–10 minutes later than the index at sunrise on May 15 and 16 and at Maghrib on May 14 and 15. All four entries remain in the comparison. No earlier exact or one-minute match in the May sample was lost. Independent [PyEphem](https://rhodesmill.org/pyephem/rise-set.html) calculations with the same horizon and trial margins agreed with all 186 trial predictions within one minute. This does not resolve the printed cells.

The [Athens MWL](https://api.aladhan.com/v1/calendar/2028?latitude=37.988579&longitude=23.728541&method=3&school=0&timezonestring=Europe%2FAthens) and [Manama Gulf](https://api.aladhan.com/v1/calendar/2028?latitude=26.219616&longitude=50.581836&method=8&school=0&timezonestring=Asia%2FBahrain) comparisons use AlAdhan’s software for 2028. We checked every returned date, location, time zone, angle or interval, standard shadow rule and zero offsets. Five events matched on every day. Asr matched on 330 of 366 days in Athens and 365 of 366 in Manama. PyEphem matched all 4,392 library times to within one minute. We found no evidence that these software tables represent the relevant religious authorities’ official schedules. The two comparisons remain separate from local calendars.

After building, run `python3 research/sources45.py` with PyEphem 4.2.1 followed by `node research/sources45.mjs` with the archived sources. [Results with source digests](../site/calendar/review/sources45.json).
