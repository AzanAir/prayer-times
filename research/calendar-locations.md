# Prayer Times · location sensitivity checks

These historical comparisons use selected candidate points and stable catalog IDs. They do not measure performance of the entire revised catalog.

### Distinguishing the last six namesakes

We compared the published Diyanet sunrise, noon and sunset for all 365 days
of 2027 with the experimental model in @azanair/prayer-times 0.2.0. We used
the first occurrence of each date, local offsets at noon and integer minutes.
The counts below are exact matches out of 1,095 before and after the move.
The results support the mapped settlements, without identifying an exact
calculation site. All six selected points are within one minute throughout
after the separate clock adjustment described below.

| ID | Previous | Selected | Geographic check |
|---|---:|---:|---|
| 3CSRP | 381 | 1,022 | Au ZH in Wädenswil. Seasonal day lengths place it near 47.24° N. |
| 7JTUW | 0 | 1,089 | Asbach in Pfarrkirchen. Nearby Lanzing matches 861. |
| LDKRW | 341 | 1,086 | Otyrar district. Northern Kok-Saray matches 300. |
| R42R9 | 566 | 1,064 | Settlement instead of the stream, both compared with the same clock adjustment. |
| R9ZLM | 119 | 1,051 | At-Bashy district. Kochkor matches 214. |
| WPX6X | 0 | 1,002 | Jayyl district in Chüy. Bash-Kara-Suu matches none. |

### Khoilik clock review (R42R9)

Keep Asia/Hovd at 49.30000° N, 89.71667° E. The
[IANA zone table](https://data.iana.org/time-zones/tzdb/zone1970.tab)
assigns Bayan-Ölgii to Asia/Hovd. The [2024b revision](https://lists.iana.org/hyperkitty/list/tz%40iana.org/message/OSNAR56SLKYIRPFPITFHKHLETBSTYOOS/)
removed Govi-Altai and Zavkhan from the zone description. It retained
Bayan-Ölgii. [Ölgii clock history](https://www.timeanddate.com/time/zone/%406619146)
shows UTC+7 throughout 2020–2029. Mongolia [repealed the summer-time
rule in 2017](https://legalinfo.mn/mn/detail/10968).

For the three-event comparison above we added 60 minutes to both modeled
Khoilik series only for analysis. Both unadjusted exact counts were zero.
The annual variation in day length is independent of that constant offset
and indicates 49.30° N. At the catalog longitude, independent solar noon
on 1 January 2027 is approximately 13:05 local time. The experimental
noon estimate including its margin is 13:09. The published reading is 14:09.

The full check used six events per day from the public Diyanet calendars
for 2027 and the internal experimental model with the default non-Türkiye
profile. Each range is published time minus modeled local time in minutes.
The signed differences for Khoilik were +60 on 2,121 readings and +61 on
69 readings. The difference persisted through all seasons.

| Location | Catalog zone | Minimum | Maximum |
|---|---|---:|---:|
| Khoilik | Asia/Hovd | +60 | +61 |
| Oygor | Asia/Hovd | +59 | +61 |
| Ölgii | Asia/Hovd | −1 | +1 |
| Ulaangom | Asia/Hovd | −1 | +1 |
| Ulaanbaatar | Asia/Ulaanbaatar | −1 | +1 |

The Khoilik publication is consistent with UTC+8 applied to this point.
The publisher's internal assignment is unknown. A blanket adjustment would
break other locations in the same zone. No time shift is applied in the
catalog. In a separate check using the public MWL event calculator, changing
only the zone to Asia/Ulaanbaatar moved every event one hour later and
pushed 78 events into the next civil day.

### Additional settlement checks

The full-catalog pass identified 50 more points where both a named
settlement and the [Diyanet calendar](https://namazvakitleri.diyanet.gov.tr/)
supported a move. The counts compare 365 dates in 2027, using sunrise,
noon and sunset at the same local offset for both candidates. They measure
calibration, not independent prediction accuracy. Santa Teresa retains
Australia/Darwin despite the seasonal difference in the archive.

| ID | Settlement and source | Latitude | Longitude | Exact before → after (1,095) |
|---|---|---:|---:|---:|
| EGEKF | [Oranienburg](https://www.geonames.org/2857129/) | 52.748 | 13.25194 | 350 → 1015 |
| EUH4K | [Bonn](https://www.geonames.org/2946447/) | 50.73438 | 7.09549 | 634 → 1083 |
| EKWN6 | [Nürnberg](https://www.geonames.org/2861650/) | 49.45421 | 11.07752 | 726 → 948 |
| X4PUU | [Santa Teresa](https://www.geonames.org/8219824/) | -24.1307 | 134.3733 | 428 → 526 |
| V83SD | [Salisbury](https://www.geonames.org/2062013/) | -34.76667 | 138.63333 | 861 → 1055 |
| 5QK8Z | [Gaisberg](https://www.geonames.org/2779015/) | 46.96667 | 14.41667 | 0 → 1073 |
| XYQYG | [Tielt](https://www.geonames.org/2785477/) | 50.9421 | 4.90505 | 552 → 1075 |
| K748M | [Brčko](https://www.geonames.org/3203521/) | 44.87162 | 18.8163 | 608 → 1039 |
| 9TNNJ | [Стара Загора](https://www.geonames.org/726848/) | 42.43205 | 25.64262 | 550 → 1057 |
| LATPG | [Ngozi](https://www.geonames.org/430569/) | -2.9075 | 29.8306 | 582 → 1048 |
| 5W4PG | [Rutana](https://www.geonames.org/433635/) | -3.9279 | 29.992 | 617 → 1060 |
| SXU3Z | [贵阳](https://www.geonames.org/1809461/) | 26.58333 | 106.71667 | 767 → 962 |
| 7JHLD | [爱辉区](https://www.geonames.org/2036973/) | 50.24413 | 127.49016 | 420 → 1023 |
| 6AVN6 | [河源](https://www.geonames.org/1786112/) | 23.73333 | 114.68333 | 791 → 1073 |
| JW9VJ | [会泽](https://www.geonames.org/1784337/) | 26.41571 | 103.2931 | 548 → 1073 |
| HUAQ5 | [鸡西](https://www.geonames.org/2036389/) | 45.29322 | 130.96217 | 563 → 1072 |
| 6M8RC | [汕尾](https://www.geonames.org/1795928/) | 22.78199 | 115.3475 | 478 → 1078 |
| WU4EE | [Jayapura](https://www.geonames.org/2082600/) | -2.53371 | 140.71813 | 597 → 1065 |
| 55YGC | [Padang](https://www.geonames.org/1633419/) | -0.94924 | 100.35427 | 655 → 1064 |
| CF9ZU | [Carrières-sous-Poissy](https://www.geonames.org/3028521/) | 48.94952 | 2.04068 | 382 → 1043 |
| 3LV4H | [Chichester](https://www.geonames.org/2653192/) | 50.83673 | -0.78003 | 819 → 1028 |
| Z4UEQ | [日立](https://www.geonames.org/2112708/) | 36.6 | 140.65 | 877 → 1075 |
| ZXB5J | [Obiliq](https://www.geonames.org/787534/) | 42.68694 | 21.07028 | 248 → 1088 |
| UA2Q5 | [ສາລະວັນ](https://www.geonames.org/1653334/) | 15.71652 | 106.41744 | 911 → 1050 |
| EAM4K | [Гостивар](https://www.geonames.org/790295/) | 41.79627 | 20.90799 | 663 → 1074 |
| 9NR94 | [Melaka](https://www.geonames.org/1734759/) | 2.196 | 102.2405 | 687 → 1064 |
| Z96BR | [قنا](https://www.geonames.org/350550/) | 26.16418 | 32.72671 | 658 → 1082 |
| 99C23 | [Батсүмбэр](https://www.geonames.org/2030068/) | 48.37062 | 106.74076 | 166 → 1020 |
| ZSH4V | [Булган](https://www.geonames.org/1515579/) | 46.9267 | 91.08782 | 682 → 1046 |
| XECSV | [Замын-Үүд](https://www.geonames.org/8468638/) | 43.7193 | 111.90777 | 817 → 1044 |
| VSUY9 | [کراچی](https://www.geonames.org/1174872/) | 24.8608 | 67.0104 | 678 → 1045 |
| XE8TC | [Cusco](https://www.geonames.org/3941584/) | -13.53188 | -71.96701 | 771 → 972 |
| UNZPJ | [Санкт-Петербург](https://www.geonames.org/498817/) | 59.93863 | 30.31413 | 576 → 1092 |
| 6EXGM | [Artigas](https://www.geonames.org/3443758/) | -30.40431 | -56.46926 | 0 → 1061 |
| GF8EU | [Waitākere](https://www.geonames.org/2179867/) | -36.85126 | 174.54477 | 561 → 1065 |
| FVJN8 | [شنقيط](https://www.geonames.org/2380519/) | 20.463 | -12.362 | 623 → 1053 |
| 5G9BP | [Duhok](https://www.geonames.org/96994/) | 36.86608 | 42.9879 | 816 → 1032 |
| 8ZS2P | [Avanos](https://www.geonames.org/322965/) | 38.715 | 34.84667 | 853 → 1060 |
| 2ZFHS | [Chula Vista](https://www.geonames.org/5336899/) | 32.64005 | -117.0842 | 576 → 1071 |
| EU6GD | [Daytona Beach](https://www.geonames.org/4152872/) | 29.21081 | -81.02283 | 711 → 1025 |
| ZFS3J | [Miramar](https://www.geonames.org/4164601/) | 25.98731 | -80.23227 | 685 → 1043 |
| TLCXC | [Columbus](https://www.geonames.org/4188985/) | 32.46098 | -84.98771 | 587 → 1063 |
| 4DSSB | [Las Vegas](https://www.geonames.org/5506956/) | 36.17497 | -115.13722 | 612 → 982 |
| 2SZ5R | [Oklahoma City](https://www.geonames.org/4544349/) | 35.46756 | -97.51643 | 771 → 1040 |
| 4JBSD | [Austin](https://www.geonames.org/4671654/) | 30.26715 | -97.74306 | 692 → 1070 |
| DKJ5L | [Texas City](https://www.geonames.org/4736134/) | 29.38385 | -94.9027 | 751 → 1034 |
| 8MLHB | [St. Catharines](https://www.geonames.org/6155721/) | 43.17126 | -79.24267 | 906 → 1068 |
| 8553R | [Kabataş](https://www.geonames.org/744958/) | 40.75 | 37.45 | 411 → 1062 |
| U6DSF | [Altınova](https://www.geonames.org/752042/) | 40.69495 | 29.50986 | 588 → 1078 |
| 24CGJ | [کندوز](https://www.geonames.org/1135689/) | 36.72895 | 68.857 | 701 → 1073 |

### Darh Obası (KVNCX)

The archived Diyanet schedule appears to use a different reference point.
At the village, experimental sunrise, noon and sunset were 13–15 minutes
later than the archived published times across 32 days from 21 December 2026.
The catalog represents the village. It does not adjust published times.

## Earlier checks against catalog 1.0.0

## Six pairs

| IDs | Geographic decision | 2027 exact matches, in ID order |
|---|---|---:|
| D777A / J7TC3 | Use separate Akkol settlements in [Talas, Zhambyl](https://www.gov.kz/org/zhambyl-talas/press/article/details/175981?lang=kk) and [Ekibastuz, Pavlodar](https://www.gov.kz/org/pavlodar-ekibastuz-akkol). Both moved. | 1,060 / 1,047 |
| 9AEZF / QU2TK | Move [Shenggeldi](https://www.gov.kz/memleket/entities/qonaev-shengeldi?lang=kk) to Almaty Region. Keep Almaty city. | 1,053 / 1,023 |
| 7G83P / SXHWY | Move [Guangxi Pingxiang](https://www.geonames.org/1798655/) to the southern border city. Retain the point near [Jiangxi Pingxiang](https://www.geonames.org/1798654/). | 1,050 / 0 |
| AKV3C / U3YA6 | Keep Hamm city. Move the Marl entry to [Marl-Hamm](https://www.geonames.org/11611460/). The [municipal codes](https://recht.nrw.de/system/files/VA/16818-29081-gv2-3anlage.pdf#page=6) distinguish Marl from Haltern am See. | 1,013 / 868 |
| HWYEZ / YZTQK | Move the Bern entry to [Rüti bei Büren](https://www.ruetibeibueren.ch/portrait/zahlen/). Keep [Rüti ZH](https://www.rueti.ch/rueti/willkommen.html/10). | 1,057 / 1,055 |
| FA8J3 / ZEGYR | Keep Ekibastuz. Move Maykain to [Mayqayyng](https://www.geonames.org/1521048/). The other namesake matched only 288 events exactly. | 1,047 / 1,024 |

For Jiangxi, 137 readings differed by one minute and 958 by two. Moving
the city about 46 km west to fit the calendar would lack geographic support.
For Marl, the Hamm point in Haltern matched 1,057 events exactly. Both
candidates stayed within a minute. We used the municipality in the label.

## Three additional records

- **QK8QG** retains [Horst, Heinsberg](https://www.geonames.org/2898668/).
  The available 32 days (21 December 2026 through 21 January 2027) match
  96 of 96 readings exactly, compared with 77 for Horst, Hückelhoven.
  Both remain within one minute. The full-year page was unavailable.
- **AXHY6** retains the [Mabula farm](https://mapcarta.com/14307502)
  (1,041 exact) over the lodge (888 exact). Both match within one minute.
  This identifies our chosen reference, not a confirmed official site.
- **K4NCS** moves to the [regional reference for Amur Oblast](https://assets.publishing.service.gov.uk/media/5a80956940f0b62305b8bffb/Russia-Administrative_Divisions.pdf#page=2)
  at 54° N, 128° E. This is not the regional capital. At the archived
  UTC+8 offset, 1,061 events match exactly and the rest within one minute.
  [Local time](https://www.consultant.ru/document/cons_doc_LAW_114656/b2707989c276b5a188e63bc41e7bcbcc18723de8/)
  is UTC+9 in 2027. Applications should use Asia/Yakutsk.

## Method and scope

The geographical cross-check compares sunrise, noon and sunset with
[calendar pages](https://namazvakitleri.diyanet.gov.tr/). Each full year
contains 365 dates and 1,095 clock readings per place. We used the solar
calculation directly, including for regions outside the public experimental
profile. All selected points except Jiangxi matched within one minute at
the comparison offsets. Calendar agreement alone cannot verify identity.
These samples are separate from the six-event, 78-city study.
