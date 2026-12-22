// Run after npm run build. This diagnostic intentionally inspects the raw
// solar engine before the public API enforces civil-day boundaries.
import {
  PrayerTimes, Coordinates, CalculationParameters, HighLatitudeRule, PolarCircleResolution,
} from "../dist/vendor/adhan/Adhan.js";

for (const [city, lat, lon, timeZone] of [
  ["Tromsø", 69.65, 18.955, "Europe/Oslo"],
  ["Longyearbyen", 78.22, 15.65, "Arctic/Longyearbyen"],
  ["Helsinki", 60.17, 24.94, "Europe/Helsinki"],
]) {
  const format = new Intl.DateTimeFormat("sv-SE", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
  });
  const point = new Coordinates(lat, lon);
  let previousIsha;
  let nextDayIsha = 0, overlaps = 0, substitutions = 0;
  // Include Jan 1 of the following year to check the last Isha.
  for (let n = 0; n <= 365; n++) {
    const date = new Date(Date.UTC(2026, 0, n + 1));
    const params = new CalculationParameters("Other", 18, 17);
    params.highLatitudeRule = HighLatitudeRule.TwilightAngle;
    const day = new PrayerTimes(point, date, params);
    if (!day.isValid) throw new Error("Unresolved schedule for " + city);
    if (previousIsha >= day.fajr.getTime() - 600000) overlaps++;
    if (n === 365) break;
    previousIsha = day.isha.getTime();
    if (format.format(day.isha) > date.toISOString().slice(0, 10)) nextDayIsha++;
    params.polarCircleResolution = PolarCircleResolution.Unresolved;
    if (!new PrayerTimes(point, date, params).isValid) substitutions++;
  }
  console.log({ city, nextDayIsha, overlaps, substitutions });
}
