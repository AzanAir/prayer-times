# Offline Diyanet estimates

[Which sources support each rule?](rules.md)

[Türkçe](diyanet.tr.md) · [Calculation policies](methods.md)

Use the dedicated entry point when you know the country. It requires a
country code in TypeScript and at runtime. It does not retrieve the
[official calendar](https://namazvakitleri.diyanet.gov.tr/).

```ts
import { calculateDiyanetEstimate } from "@azanair/prayer-times";

const day = calculateDiyanetEstimate({
  date: "2027-06-21",
  latitude: 40.43489,
  longitude: -3.678245,
  timezone: "Europe/Madrid",
  countryCode: "ES",
});
console.log(day.isha.time, day.isha.dayOffset); // 23:44 0
```

## Choosing inputs

Use the local Gregorian date, decimal degrees (west and south negative),
the IANA time zone for that point and its two-letter country code. The
country must describe the location even if the device uses another region.

The calculator fills the code for recognized AzanAir catalog groups.
For GPS, use the country returned by a trusted device address lookup or
a local point-in-polygon lookup against a country boundary dataset. A
nearby city can be across a border. The package does not include global
boundaries or send coordinates to a geocoder.

## Selection and compatibility

The country groups are frozen at build time from the complete catalog.
A group whose northernmost record is below 45° N uses 17° Isha. Otherwise
it keeps the northern 16° model and existing seasonal behavior. For
example, Spain uses 17° and Italy uses the northern model even in Sicily.
Türkiye retains its existing 17° calculation and second-first rounding.
This is an empirical classification. The 16° model uses the full seasonal transition when the annual minimum solar depression at night is at most 22.18°. This threshold is separate from the Isha angle.

For an existing integration add `countryCode` to
`calculatePrayerEvents({ ...point, method: "diyanet-experimental" })`.
Omitting it keeps legacy behavior (23:36 for the Madrid example). Outside
Türkiye a verified explicit `diyanetProfile` overrides country selection.
Use `solar-16` or `solar-17` for direct angles and `seasonal-16` for the
full summer transition. Direct angles can be absent at high latitudes.

## Reading events

The six events are `fajr`, `sunrise`, `dhuhr`, `asr`, `maghrib` and
`isha`. For this method `imsak` equals `fajr`. Schedule it only once.
All events are estimates. Display `time` with its local `dayOffset`
(1 means tomorrow). Use `new Date(day.isha.utcMinute * 60000)` to
schedule the instant. Check the next day's dawn against the preceding
night using UTC minutes.

Missing or unknown codes raise a RangeError. TR requires a Türkiye
time zone and vice versa. For other countries the caller is responsible
for matching coordinates, code and time zone. See [regional pairs](seasonal-model.md) for supported Asian zones. Handle unavailable polar dates explicitly.

## Opting into world estimates

Pass `diyanetProfile: "world"` to try the same country rule across the
catalog’s six inhabited continents. The default regional scope is unchanged.

```ts
const capeTown = calculateDiyanetEstimate({
  date: "2027-12-22",
  latitude: -33.92584,
  longitude: 18.42322,
  timezone: "Africa/Johannesburg",
  countryCode: "ZA",
  diyanetProfile: "world",
});
```

With `calculatePrayerEvents` or the catalog calculator also set
`method: "diyanet-experimental"`. Only country and zone pairs present in
the catalog are accepted. Callers must still check the coordinates.
Türkiye retains its existing boundaries and rounding. The northern
model uses the same catalog threshold. Southern locations use direct
18° dawn and 17° Isha. Where the required solar events do not occur,
expect `local_prayer_unresolved`. On the international date line the
UTC clock anchor places noon on the requested local date. For the world
17° model at western longitudes where this anchor falls on the previous
UTC day, we evaluate the Sun at 00:00 UTC on the requested date, near solar
noon. This affects Nuku‘alofa and Apia in the 2027 catalog. It preserves
[Samoa’s skipped date](https://mcil.gov.ws/wp-content/uploads/2023/10/International-Date-Line-Act-2011.pdf#page=2)
and does not change time zones. See [the date-line check](regional-controls.md#date-line-check).

Every returned event is an estimate. The expanded 2027 comparison covers
750 locations across 204 country or territory codes. Nuuk and Inuvik
have incomplete schedules. The comparison retains 273,587 observed days. Some differences exceed an hour. Use the published
calendar when agreement matters.

### Optional estimates for polar dates

In the world profile, `polar: "nearest-latitude"` takes effect only on
unresolved dates. The search moves one degree at a time toward the equator,
keeping date, longitude, time zone and the country's Isha angle. It uses
the first latitude with six ordered solar events for the entire schedule.
Each event then exposes `proxyLatitude`. Ordinary days omit that field.

Omitting the policy or choosing `polar: "unresolved"` preserves the error
on unresolved dates. Proxy sunrise and sunset describe the substitute
latitude. Large changes between days are possible. Label substitutions
and check adjacent nights before scheduling notifications.

For the northern 16° model, `diyanetProfile: "world", polar: "seasonal"`
opts into an experimental reconstruction for years with a missing sunrise
or sunset. It can change **any date in that year**, including dates with
a physical horizon. It uses the original latitude. Sunrise and sunset can
be synthetic even without a `proxyLatitude`. A missing or tied Asr is placed
one minute after noon to keep events ordered. The model can still return
`local_prayer_unresolved`. See [assumptions and limits](rules.md#polar).

## Polar transitions

The 20-day autumn limit can cause a sudden change when the model returns
to astronomical dawn. In Sveagruva on 29 October 2027, the estimate was
05:00 and the published time was 05:21. In Narvik, the largest difference
in 2027 was four minutes. The model uses the same rules in both places.
Check the published local calendar before scheduling alerts on these dates.

### Southern summer trial

For a southern point using 17° Isha, set `diyanetProfile: "world"`, `polar: "seasonal"` and `diyanetSouthernTwilight: "last-dawn"` with the country code. Complete schedules take precedence. If the schedule fails but sunrise, noon, Asr and sunset exist, the trial keeps those local events and solves both twilight crossings at their actual times. Missing or uncertain crossings receive estimates. It cannot supply a missing local horizon.

For Punta Arenas, Ushuaia and Río Gallegos in 2025–28 this recovered 840 schedules, including 210 in 2027. With refined solar declination, all 107 evening crossings matched both references within one rounded minute. This does not establish calendar agreement. [Twelve-year sensitivity check](regional-controls.md#southern-summer). Check local published times.

### Moving Sun reference night

With `calculateDiyanetEstimate`, choose `diyanetProfile: "world"`, `polar: "seasonal"` and `diyanetDawnTransition: "moving-sun"` to try a different summer reference ratio at 48° ≤ latitude < 60° N. It requires no timetable entries, location ID or Qibla metadata. Calendar evidence for changed times covers four sites in 2027 only. [Rule and limitations](regional-controls.md#moving-sun-reference-night).

`diyanetDawnTransition: "moving-sun-first"` · If the moving Sun changes the reference ratio, the trial uses that rule alone for the year. Otherwise it tries the pre-midnight rule. Keep the date offset on a dawn before midnight. A physical −18° crossing may be absent. [2027](regional-controls.md#moving-sun-first)

`diyanetDawnTransition: "autumn-dawn"` requires `diyanet-experimental`, `diyanetProfile: "world"` and `polar: "seasonal"`. It extends some northern autumn Fajr transitions on top of `moving-sun-first`. The default is unchanged. [2027 comparison](https://docs.azanair.com/research?lang=en#autumnStudy)

Under the same conditions, the option `diyanetDawnTransition: "autumn-retain-close"` keeps `moving-sun-first` when rounded UTC dawn estimates differ by at most one minute. Otherwise it uses `autumn-dawn`. It retained 22 exact matches displaced by the earlier trial in 2027. Overall it matched 15 fewer dawns within one minute than `autumn-dawn`, with the same three-minute count. Defaults are unchanged.
