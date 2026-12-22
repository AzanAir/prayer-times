import SolarTime from "./vendor/adhan/SolarTime.js";
import { calendarDay } from "./ramadan.js";
export { isRamadanNight, type RamadanWindow } from "./ramadan.js";
import { CalculationParameters, Coordinates, HighLatitudeRule, Madhab, PolarCircleResolution, PrayerTimes } from "./vendor/adhan/Adhan.js";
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
  polar?: "nearest-latitude" | "nearest-day" | "unresolved" | "civil-day";
  highLatitude?: "angle" | "seventh" | "half";
  ramadanNight?: boolean;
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

export interface PrayerEvent {
  time: string;
  utcMinute: number;
  dayOffset: number;
  estimated: boolean;
}

export type PrayerEvents = Record<keyof PrayerSchedule, PrayerEvent>;

export function calculatePrayerTimes(options: PrayerOptions): PrayerSchedule {
  const events = calculatePrayerEvents(options);
  if (!sameDay(events)) throw new RangeError("local_prayer_outside_day");
  return {
    imsak: events.imsak.time, fajr: events.fajr.time, sunrise: events.sunrise.time,
    dhuhr: events.dhuhr.time, asr: events.asr.time, maghrib: events.maghrib.time, isha: events.isha.time,
  };
}

function sameDay(events: PrayerEvents) {
  return Object.values(events).every(event => event.dayOffset === 0);
}

/** Return dated events, including any previous or next civil day. */
export function calculatePrayerEvents(options: PrayerOptions): PrayerEvents {
  const { latitude, longitude, date, timezone, madhab = "standard" } = options;
  if (!Number.isFinite(latitude) || Math.abs(latitude) > 90 ||
      !Number.isFinite(longitude) || Math.abs(longitude) > 180) {
    throw new RangeError("Invalid coordinates");
  }
  if (madhab !== "standard" && madhab !== "hanafi") throw new RangeError("Invalid madhab");
  if (typeof options.method !== "string") throw new RangeError("Missing calculation method");
  const method = options.method.toLowerCase() as Method;
  const policy = policyFor(method);
  if (options.ramadanNight !== undefined && typeof options.ramadanNight !== "boolean") {
    throw new RangeError("Invalid Ramadan night flag");
  }
  const interval = method === "umm-al-qura" && options.ramadanNight ? 120 : policy.afterSunset;
  const seasonal = method === "moonsighting";
  const params = new CalculationParameters(
    seasonal ? "MoonsightingCommittee" : "Other",
    policy.fajr, policy.isha, interval, policy.maghribAngle,
  );
  const polar = options.polar ?? "nearest-latitude";
  switch (polar) {
    case "nearest-day": params.polarCircleResolution = PolarCircleResolution.AqrabYaum; break;
    case "nearest-latitude": params.polarCircleResolution = PolarCircleResolution.AqrabBalad; break;
    case "civil-day":
    case "unresolved": params.polarCircleResolution = PolarCircleResolution.Unresolved; break;
    default: throw new RangeError("Invalid polar policy");
  }
  switch (options.highLatitude ?? "angle") {
    case "angle": params.highLatitudeRule = HighLatitudeRule.TwilightAngle; break;
    case "seventh": params.highLatitudeRule = HighLatitudeRule.SeventhOfTheNight; break;
    case "half": params.highLatitudeRule = HighLatitudeRule.MiddleOfTheNight; break;
    default: throw new RangeError("Invalid high latitude rule");
  }
  params.madhab = madhab === "hanafi" ? Madhab.Hanafi : Madhab.Shafi;
  params.adjustments.dhuhr = policy.noonDelay ?? 0;
  params.adjustments.maghrib = policy.maghribDelay ?? 0;

  const start = calendarDay(date);

  const offset = offsetResolver(timezone);
  function local(utc: number) {
    const minutes = offset(utc);
    if (!Number.isInteger(minutes) || Math.abs(minutes) > 840) {
      throw new RangeError("Invalid UTC offset");
    }
    return utc + minutes - start / 60000;
  }
  function event(value: Date, estimated: boolean, delta = 0): PrayerEvent {
    const utcMinute = value.getTime() / 60000 + delta;
    const relative = local(utcMinute);
    const dayOffset = Math.floor(relative / 1440);
    const minute = relative - dayOffset * 1440;
    const two = (n: number) => String(n).padStart(2, "0");
    return { time: two(Math.floor(minute / 60)) + ":" + two(minute % 60),
      dayOffset, utcMinute, estimated };
  }

  function at(candidate: number): PrayerEvents | null {
    const point = new Coordinates(candidate, longitude);
    const compute = (shift: number) =>
      new PrayerTimes(point, new Date(start + shift * 86400000), params);
    let times = compute(0);
    if (!times.isValid) return null;
    const noon = local(times.dhuhr.getTime() / 60000);
    if (noon < 0 || noon >= 1440) times = compute(noon < 0 ? 1 : -1);
    if (!times.isValid) return null;
    const proxy = candidate !== latitude || times.substituted;
    const dawn = proxy || times.estimatedFajr;
    return {
      imsak: event(times.fajr, dawn, -10),
      fajr: event(times.fajr, dawn),
      sunrise: event(times.sunrise, proxy),
      dhuhr: event(times.dhuhr, proxy),
      asr: event(times.asr, proxy),
      maghrib: event(times.maghrib, proxy),
      isha: event(times.isha, proxy || times.estimatedIsha),
    };
  }

  const original = at(latitude);
  if (polar !== "civil-day") {
    if (!original) throw new RangeError("local_prayer_unresolved");
    return original;
  }
  // Existing one-day schedules cannot encode tomorrow's Isha. Search the
  // same meridian in half-degree steps, without relabelling a UTC instant.
  const fits = (events: PrayerEvents) => {
    const ordered = Object.values(events);
    return sameDay(events) && ordered.every((e, i) =>
      i === 0 || e.utcMinute > ordered[i - 1].utcMinute);
  };
  if (original && fits(original)) return original;
  if (Math.abs(latitude) < 48) throw new RangeError("local_prayer_outside_day");
  // If the solar engine could not produce a full day, a physical sunset
  // may still exist (e.g. tomorrow has no sunrise). Never move it earlier.
  const solar = original ? null : new SolarTime(new Date(start), new Coordinates(latitude, longitude));
  const sunset = solar && Number.isFinite(solar.sunset)
    ? start / 60000 + Math.round(solar.sunset * 60) : null;
  if (original && (original.maghrib.dayOffset !== 0 ||
      (original.isha.dayOffset !== 0 && !original.isha.estimated))) {
    throw new RangeError("local_prayer_outside_day");
  }
  for (let distance = 0.5; distance <= Math.abs(latitude) - 44.5; distance += 0.5) {
    const candidate = at(Math.sign(latitude) * Math.max(45, Math.abs(latitude) - distance));
    if (!candidate || !fits(candidate)) continue;
    if (!original) {
      if (sunset !== null && candidate.maghrib.utcMinute < sunset + (policy.maghribDelay ?? 0)) {
        throw new RangeError("local_prayer_outside_day");
      }
      return candidate;
    }
    // Substitute only the affected estimated twilight, never a real sunset
    // or a prescribed fixed interval. Leave the observed horizon intact.
    const adjusted = { ...original };
    if (original.isha.estimated && original.isha.dayOffset > 0) adjusted.isha = candidate.isha;
    if (original.fajr.estimated && original.imsak.dayOffset < 0) {
      adjusted.imsak = candidate.imsak;
      adjusted.fajr = candidate.fajr;
    }
    if (fits(adjusted)) return adjusted;
    throw new RangeError("local_prayer_outside_day");
  }
  throw new RangeError("local_prayer_unresolved");
}
