## Prayer Times 0.5.0

**Refresh cached prayer times and review scheduled alerts** if you use any of the six updated methods.

- Algeria in Africa/Algiers adds 3 minutes to Maghrib. Tunisia in Africa/Tunis adds 7 minutes to Dhuhr and 2 minutes to Maghrib. These local defaults require the matching country or no country. Use `algeria-sunset` and `tunisia-solar` as regional profiles for the previous behavior.
- Dubai reports sunrise 3 minutes earlier and Morocco 2 minutes earlier.
- JAKIM uses 18° for Fajr and adds a minute at Dhuhr. Kelantan’s 17° Isha requires explicit selection. Kemenag adds 2 minutes to prayers and subtracts 2 from sunrise. Both methods round prayers up and sunrise down.

The [research dashboard](https://docs.azanair.com/research?lang=en) compares 22 methods by event and region. It separates published observations, missing data and experimental comparisons. The 2027 Diyanet sample includes 750 locations and 273,587 observed days. Agreement with a calendar does not establish a universal accuracy rate.

New optional comparisons include Malaysian zones, local timetables, Moonsighting profiles and Diyanet twilight forecasts. The ISNA and Diyanet defaults remain unchanged. Review [scope and limitations](https://github.com/AzanAir/prayer-times/blob/v0.5.0/docs/regional-controls.md) before selecting a trial.

Install with `npm install @azanair/prayer-times@0.5.0`.

[Changelog](https://github.com/AzanAir/prayer-times/blob/v0.5.0/CHANGELOG.md) · [Türkçe](https://github.com/AzanAir/prayer-times/blob/v0.5.0/README.tr.md)
