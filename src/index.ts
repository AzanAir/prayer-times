import { CalculationParameters, Coordinates, HighLatitudeRule, Madhab, PrayerTimes } from "./vendor/adhan/Adhan.js";
import { policyFor, type Method } from "./methods.js";
import { offsetResolver, type OffsetResolver } from "./timezone.js";

export { methods, isMethod, type Method } from "./methods.js";
export type { OffsetResolver } from "./timezone.js";

export interface PrayerOptions {
  /** Gregorian YYYY-MM-DD in the requested time zone. */
  date: string;
  latitude: number;
  longitude: number;
  timezone: string | OffsetResolver;
  method: Method | Uppercase<Method>;
  madhab?: "standard" | "hanafi";
}

export interface PrayerSchedule {
  imsak: string;
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

function calendarDay(date: string): number {
  if (typeof date !== "string" || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date)) {
    throw new RangeError("Expected YYYY-MM-DD");
  }
  const instant = new Date(date + "T00:00:00Z");
  if (!Number.isFinite(instant.getTime()) || instant.toISOString().slice(0, 10) !== date) {
    throw new RangeError("Invalid calendar date");
  }
  return instant.getTime();
}

/** Return local HH:mm values. Throws if the schedule cannot fit the requested civil day. */
export function calculatePrayerTimes(options: PrayerOptions): PrayerSchedule {
  const { latitude, longitude, date, timezone, madhab = "standard" } = options;
  if (!Number.isFinite(latitude) || Math.abs(latitude) > 90 ||
      !Number.isFinite(longitude) || Math.abs(longitude) > 180) {
    throw new RangeError("Invalid coordinates");
  }
  if (madhab !== "standard" && madhab !== "hanafi") throw new RangeError("Invalid madhab");
  if (typeof options.method !== "string") throw new RangeError("Missing calculation method");
  const method = options.method.toLowerCase() as Method;
  const policy = policyFor(method);
  const seasonal = method === "moonsighting";
  const params = new CalculationParameters(
    seasonal ? "MoonsightingCommittee" : "Other",
    policy.fajr, policy.isha, policy.afterSunset, policy.maghribAngle,
  );
  if (!seasonal) params.highLatitudeRule = HighLatitudeRule.TwilightAngle;
  params.madhab = madhab === "hanafi" ? Madhab.Hanafi : Madhab.Shafi;
  params.adjustments.dhuhr = policy.noonDelay ?? 0;
  params.adjustments.maghrib = policy.maghribDelay ?? 0;

  const start = calendarDay(date);
  const coordinates = new Coordinates(latitude, longitude);
  const offset = offsetResolver(timezone);
  function local(utc: number) {
    const minutes = offset(utc);
    if (!Number.isInteger(minutes) || Math.abs(minutes) > 840) {
      throw new RangeError("Invalid UTC offset");
    }
    return utc + minutes - start / 60000;
  }
  function calculate(shift: number) {
    const result = new PrayerTimes(coordinates, new Date(start + shift * 86400000), params);
    if (!result.isValid) throw new RangeError("local_prayer_unresolved");
    return result;
  }

  // The transit for a civil day near the date line can occur on a different UTC date.
  let times = calculate(0);
  const noon = local(times.dhuhr.getTime() / 60000);
  if (noon < 0 || noon >= 1440) times = calculate(noon < 0 ? 1 : -1);

  function clock(event: Date, delta = 0) {
    const minute = local(event.getTime() / 60000 + delta);
    if (minute < 0 || minute >= 1440) throw new RangeError("local_prayer_outside_day");
    const two = (n: number) => String(n).padStart(2, "0");
    return two(Math.floor(minute / 60)) + ":" + two(minute % 60);
  }
  return {
    imsak: clock(times.fajr, -10), fajr: clock(times.fajr), sunrise: clock(times.sunrise),
    dhuhr: clock(times.dhuhr), asr: clock(times.asr),
    maghrib: clock(times.maghrib), isha: clock(times.isha),
  };
}
