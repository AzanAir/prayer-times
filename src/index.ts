import { catalogCalculator, type CatalogLocation, type CountryLookup } from "./catalog.js";
export type { CatalogLocation, CatalogOptions, CountryLookup } from "./catalog.js";
import { countryIshaAngle, worldIshaAngle } from "./country.js";
import { experimentalMinutes, type DiyanetProfile } from "./turkey.js";
import SolarTime from "./vendor/adhan/SolarTime.js";
import { calendarDay } from "./ramadan.js";
export { isRamadanNight, type RamadanWindow } from "./ramadan.js";
import { CalculationParameters, Coordinates, HighLatitudeRule, Madhab, PolarCircleResolution, PrayerTimes } from "./vendor/adhan/Adhan.js";
import { policyFor, type Method } from "./methods.js";
import { offsetResolver, type OffsetResolver } from "./timezone.js";

export { methods, isMethod, type Method } from "./methods.js";
export type { OffsetResolver } from "./timezone.js";

type ExperimentalMethod = "diyanet-experimental" | "turkey-experimental";

function isExperimental(method: string): method is ExperimentalMethod {
  return method === "diyanet-experimental" || method === "turkey-experimental";
}

export interface PrayerOptions {
  /** Gregorian YYYY-MM-DD in the requested time zone. */
  date: string;
  latitude: number;
  longitude: number;
  timezone: string | OffsetResolver;
  method: Method | Uppercase<Method> | ExperimentalMethod;
  polar?: "seasonal" | "nearest-latitude" | "nearest-day" | "unresolved" | "civil-day";
  highLatitude?: "angle" | "seventh" | "half";
  ramadanNight?: boolean;
  /** Optional two-letter catalog country code for experimental Diyanet. */
  countryCode?: string;
  /** Experimental override. "world" requires a catalog country and zone pair. */
  diyanetProfile?: DiyanetProfile | "world";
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
  /** Present only for explicit world-profile latitude substitution. */
  proxyLatitude?: number;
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

function assertOrdered({ fajr, sunrise, dhuhr, asr, maghrib, isha }: PrayerEvents) {
  const events = [fajr, sunrise, dhuhr, asr, maghrib, isha];
  if (events.some((event, i) => i > 0 && event.utcMinute <= events[i - 1].utcMinute))
    throw new RangeError("local_prayer_unresolved");
}

function validateSchedule(events: PrayerEvents) {
  if (events.dhuhr.dayOffset !== 0) throw new RangeError("local_prayer_outside_day");
  assertOrdered(events);
  return events;
}

/** Return dated events, including any previous or next civil day. */
export function calculatePrayerEvents(options: PrayerOptions): PrayerEvents {
  return validateSchedule(computeEvents(options));
}

/** Index a local catalog once, then calculate by ID or by geographic point. */
export function createCatalogCalculator(
  locations: readonly CatalogLocation[],
  countryAt?: CountryLookup,
) {
  return catalogCalculator(calculatePrayerEvents, locations, countryAt);
}

export interface DiyanetEstimateOptions {
  date: string;
  latitude: number;
  longitude: number;
  timezone: string;
  countryCode: string;
  /** World mode can opt into northern seasonal estimates or a substitute latitude. */
  polar?: "seasonal" | "nearest-latitude" | "unresolved";
  diyanetProfile?: DiyanetProfile | "world";
}

/** Country-aware offline estimate. Does not fetch Diyanet's official calendar. */
export function calculateDiyanetEstimate(options: DiyanetEstimateOptions): PrayerEvents {
  if (options.countryCode === undefined) throw new RangeError("Missing Diyanet country code");
  return calculatePrayerEvents({ ...options, method: "diyanet-experimental" });
}

export interface PrayerExplanation {
  /** Time after twilight/polar resolution, before offsets and rounding. */
  baseUtcMs: number;
  adjustmentMinutes: number;
  roundingMs: number;
  solarDepressionDegrees: number | null;
  sunsetIntervalMinutes: number | null;
  shadowLengths: number | null;
  polarSubstitution: boolean;
  twilightLimited: boolean;
}

export type PrayerExplanations = Record<keyof PrayerEvents, PrayerExplanation>;

/** Explain the 21 stable profiles. A trace always describes the selected event,
 * including civil-day schedules assembled from more than one latitude. */
export function explainPrayerEvents(options: PrayerOptions): {
  events: PrayerEvents; details: PrayerExplanations;
} {
  if (isExperimental(options.method)) throw new RangeError("experimental_explanation_unavailable");
  const trace = new WeakMap<PrayerEvent, PrayerExplanation>();
  const events = validateSchedule(computeEvents(options, trace));
  const details = {} as PrayerExplanations;
  for (const key of Object.keys(events) as (keyof PrayerEvents)[]) {
    const entry = trace.get(events[key]);
    if (!entry) throw new Error("missing_prayer_explanation");
    details[key] = entry;
  }
  return { events, details };
}

// SolarTime labels a UTC ephemeris day. Across the date line its transit
// may belong to a different civil day, including during polar fallback.
function localSolarDay(start: number, point: Coordinates, offset: OffsetResolver) {
  let ms = start;
  let solar = new SolarTime(new Date(ms), point);
  const noon = Math.round(solar.transit * 60);
  const local = noon + offset(ms / 60000 + noon);
  if (local < 0 || local >= 1440) {
    ms += local < 0 ? 86400000 : -86400000;
    solar = new SolarTime(new Date(ms), point);
  }
  return { ms, solar };
}

function computeEvents(options: PrayerOptions, trace?: WeakMap<PrayerEvent, PrayerExplanation>): PrayerEvents {
  const { latitude, longitude, date, timezone, madhab = "standard" } = options;
  if (!Number.isFinite(latitude) || Math.abs(latitude) > 90 ||
      !Number.isFinite(longitude) || Math.abs(longitude) > 180) {
    throw new RangeError("Invalid coordinates");
  }
  if (madhab !== "standard" && madhab !== "hanafi") throw new RangeError("Invalid madhab");
  if (typeof options.method !== "string") throw new RangeError("Missing calculation method");
  if (isExperimental(options.method)) return experimentalEvents(options);
  if (options.diyanetProfile !== undefined) throw new RangeError("Invalid Diyanet profile");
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
    const events = {
      imsak: event(times.fajr, dawn, -10),
      fajr: event(times.fajr, dawn),
      sunrise: event(times.sunrise, proxy),
      dhuhr: event(times.dhuhr, proxy),
      asr: event(times.asr, proxy),
      maghrib: event(times.maghrib, proxy),
      isha: event(times.isha, proxy || times.estimatedIsha),
    };
    if (trace) {
      // Replay only when requested. Preserve the selected date and polar policy.
      const rawParams = Object.assign(new CalculationParameters("Other"), params);
      rawParams.rounding = "none";
      const raw = new PrayerTimes(point, times.date, rawParams);
      for (const key of Object.keys(events) as (keyof PrayerEvents)[]) {
        const dawnSlot = key === "imsak" || key === "fajr";
        const baseKey = key === "imsak" ? "fajr" : key;
        const adjustmentMinutes = key === "imsak" ? -10 : params.adjustments[baseKey];
        const adjusted = raw[baseKey].getTime() + (key === "imsak" ? -600000 : 0);
        const twilightLimited = dawnSlot ? raw.estimatedFajr : key === "isha" && raw.estimatedIsha;
        const solarDepressionDegrees = twilightLimited ? null :
          dawnSlot ? policy.fajr : key === "isha" ? policy.isha ?? null :
          key === "sunrise" ? 50/60 : key === "maghrib" ?
          (raw.maghrib.getTime() - adjustmentMinutes * 60000 === raw.sunset.getTime()
            ? 50/60 : policy.maghribAngle ?? null) : null;
        trace.set(events[key], {
          baseUtcMs: adjusted - adjustmentMinutes * 60000,
          adjustmentMinutes, roundingMs: events[key].utcMinute * 60000 - adjusted,
          solarDepressionDegrees, sunsetIntervalMinutes: key === "isha" ? interval ?? null : null,
          shadowLengths: key === "asr" ? (madhab === "hanafi" ? 2 : 1) : null,
          polarSubstitution: proxy, twilightLimited,
        });
      }
    }
    return events;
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
  const horizon = original ? null : localSolarDay(start, new Coordinates(latitude, longitude), offset);
  const sunset = horizon && Number.isFinite(horizon.solar.sunset)
    ? horizon.ms / 60000 + Math.round(horizon.solar.sunset * 60) : null;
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

/**
 * Preserve compatible civil schedules, retaining real overnight evenings
 * where a single-day schedule would move sunset earlier. Pair both sides
 * of a short night even when the caller requests just the second date.
 */
export function calculateOvernightEvents(options: PrayerOptions): PrayerEvents {
  return validateSchedule(overnightEvents(options, true));
}

const polarOptions = new Set<NonNullable<PrayerOptions["polar"]>>([
  "seasonal", "nearest-latitude", "nearest-day", "unresolved", "civil-day",
]);

function validatePolarOption(options: PrayerOptions) {
  if (options.polar !== undefined && !polarOptions.has(options.polar))
    throw new RangeError("Invalid polar policy");
}

function overnightEvents(options: PrayerOptions, checkReminder: boolean): PrayerEvents {
  if (isExperimental(options.method)) return calculatePrayerEvents(options);
  validatePolarOption(options);
  const civil = { ...options, polar: "civil-day" as const };
  const start = calendarDay(options.date);
  const zone = offsetResolver(options.timezone);
  function resolve(input: PrayerOptions) {
    try {
      return { events: calculatePrayerEvents(input), overnight: false };
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
      if (error.message === "local_prayer_unresolved") {
        // A same-date proxy search can fail even with a valid local solar row.
        // Prefer that row. If there is no local row, retain the proxy flag and
        // only reconstruct a night when the actual sunset exists.
        try {
          return { events: calculatePrayerEvents({ ...input, polar: "unresolved" }), overnight: false };
        } catch (missing) {
          if (!(missing instanceof RangeError) || missing.message !== "local_prayer_unresolved") throw missing;
        }
        const events = calculatePrayerEvents({ ...input, polar: "nearest-latitude" });
        const { solar } = localSolarDay(calendarDay(input.date), new Coordinates(input.latitude, input.longitude), zone);
        return { events, overnight: Number.isFinite(solar.sunset) };
      }
      if (error.message !== "local_prayer_outside_day") throw error;
      return { events: calculatePrayerEvents({ ...input, polar: "nearest-latitude" }), overnight: true };
    }
  }
  const today = resolve(civil);
  const result = today.events;
  if (Math.abs(options.latitude) < 48) return result;
  const policy = policyFor(options.method.toLowerCase() as Method);
  const point = new Coordinates(options.latitude, options.longitude);
  const toEvent = (utcMinute: number, estimated: boolean): PrayerEvent => {
    const local = utcMinute + zone(utcMinute) - start / 60000;
    const time = new Date(local * 60000).toISOString().slice(11, 16);
    return { time, utcMinute, dayOffset: Math.floor(local / 1440), estimated };
  };
  function night(civilStart: number) {
    const { ms, solar: evening } = localSolarDay(civilStart, point, zone);
    const morning = new SolarTime(new Date(ms + 86400000), point);
    const sunset = ms / 60000 + evening.sunset * 60;
    const sunrise = ms / 60000 + 1440 + morning.sunrise * 60;
    const duration = sunrise - sunset;
    if (!Number.isFinite(sunset) || !Number.isFinite(duration) || duration <= 0) {
      throw new RangeError("local_prayer_unresolved");
    }
    const portion = (angle: number) => options.highLatitude === "seventh" ? 1/7 :
      options.highLatitude === "half" ? 1/2 : angle / 60;
    const interval = options.method.toLowerCase() === "umm-al-qura" && options.ramadanNight
      ? 120 : policy.afterSunset;
    const isha = Math.round(sunset + (interval ?? duration * portion(policy.isha!)));
    const fajr = Math.round(sunrise - duration * portion(policy.fajr));
    return { sunset: Math.round(sunset), sunrise: Math.round(sunrise), isha, fajr };
  }
  // With no sunrise on the first day after midnight sun, the library's
  // whole-day proxy can place sunset before the first physical sunset.
  if (today.overnight && result.maghrib.estimated) {
    const n = night(start);
    if (policy.maghribAngle) throw new RangeError("local_prayer_unresolved");
    result.maghrib = toEvent(n.sunset + (policy.maghribDelay ?? 0), false);
    result.isha = toEvent(n.isha, !policy.afterSunset);
  }
  if (result.fajr.estimated && !policy.afterSunset) {
    const yesterday = start - 86400000;
    const prior = resolve({ ...civil, date: new Date(yesterday).toISOString().slice(0, 10) });
    if (prior.overnight && prior.events.maghrib.estimated) {
      const n = night(yesterday);
      if (checkReminder && n.fajr - 10 <= n.isha) throw new RangeError("local_prayer_night_collision");
      result.sunrise = toEvent(n.sunrise, false);
      result.fajr = toEvent(n.fajr, true);
      result.imsak = toEvent(n.fajr - 10, true);
    }
  }
  return result;
}

/**
 * Opt-in check for the night ending on options.date. The prior evening
 * may have a different Ramadan status. Never shorten fixed Isha intervals.
 * When only the advance reminder collides, use Fajr in the Imsak slot.
 */
export function calculateCheckedOvernightEvents(
  options: PrayerOptions,
  previousRamadanNight: boolean,
): { events: PrayerEvents; imsakAtFajr: boolean } {
  if (typeof previousRamadanNight !== "boolean") {
    throw new RangeError("Missing previous Ramadan night flag");
  }
  const start = calendarDay(options.date);
  const yesterday = new Date(start - 86400000).toISOString().slice(0, 10);
  const previous = { ...options, date: yesterday, ramadanNight: previousRamadanNight };
  const prior = validateSchedule(overnightEvents(previous, false));
  const events = validateSchedule(overnightEvents(options, false));
  const { fajr } = events;
  if (prior.isha.utcMinute >= fajr.utcMinute) {
    throw new RangeError("local_prayer_night_collision");
  }
  const imsakAtFajr = events.imsak.utcMinute <= prior.isha.utcMinute;
  if (imsakAtFajr) events.imsak = { ...fajr };
  return { events, imsakAtFajr };
}

// Reuse a single zone formatter during annual runs. The offset is still
// evaluated at each UTC event, including on clock-change days.
let experimentalZone: { zone: string; resolve: OffsetResolver } | undefined;
// Only use reviewed catalog zones. Never infer a country from an Asian zone.
const regionalZones = new Map([
  ["CN", new Set(["Asia/Shanghai"])],
  ["GE", new Set(["Asia/Tbilisi"])],
  ["KZ", new Set(["Asia/Almaty", "Asia/Atyrau", "Asia/Qyzylorda", "Asia/Aqtau",
    "Asia/Aqtobe", "Asia/Qostanay", "Asia/Oral"])],
]);

function experimentalEvents(options: PrayerOptions): PrayerEvents {
  const { timezone, latitude, longitude } = options;
  const turkey = timezone === "Europe/Istanbul" || timezone === "Asia/Istanbul";
  const european = typeof timezone === "string" && (timezone.startsWith("Europe/") ||
    ["Atlantic/Reykjavik", "Atlantic/Faroe", "Atlantic/Azores", "Atlantic/Madeira",
     "Atlantic/Canary", "Atlantic/Faeroe"].includes(timezone));
  const code = typeof options.countryCode === "string" ? options.countryCode.toUpperCase() : "";
  const regional = typeof timezone === "string" && longitude > 0 && regionalZones.get(code)?.has(timezone);
  const world = options.diyanetProfile === "world";
  const supported = turkey
    ? latitude >= 35.5 && latitude <= 42.5 && longitude >= 25.5 && longitude <= 45
    : world || (latitude > 0 && (regional || european || (typeof timezone === "string" &&
        timezone.startsWith("America/") && longitude < 0)));

  validatePolarOption(options);
  const seasonal = options.polar === "seasonal" ? options.polar : undefined;
  if (!world && seasonal) throw new RangeError("Invalid world polar policy");
  if (world && !seasonal && options.polar !== undefined && options.polar !== "unresolved" &&
      options.polar !== "nearest-latitude") throw new RangeError("Invalid world polar policy");
  let profile = options.diyanetProfile === "world" ? undefined : options.diyanetProfile;
  if (world && options.countryCode === undefined) throw new RangeError("Missing Diyanet country code");
  if (profile !== undefined && (turkey ||
      (profile !== "solar-16" && profile !== "solar-17" && profile !== "seasonal-16"))) {
    throw new RangeError("Invalid Diyanet profile");
  }
  const wrongRegion = !world && (code === "CN" || code === "KZ") && !regional;
  if (!supported || wrongRegion || (options.madhab ?? "standard") !== "standard" ||
      options.highLatitude !== undefined || (options.ramadanNight ?? false) !== false) {
    throw new RangeError("turkey_experimental_unsupported_profile");
  }
  if (typeof timezone !== "string") throw new RangeError("turkey_experimental_unsupported_profile");
  if (options.countryCode !== undefined) {
    const angle = world ? worldIshaAngle(options.countryCode, timezone) : countryIshaAngle(options.countryCode);
    if ((options.countryCode.toUpperCase() === "TR") !== turkey) {
      throw new RangeError("Diyanet country does not match Türkiye profile");
    }
    // Only the Isha convention is selected here. The summer transition
    // remains independent, and explicit profiles retain precedence.
    if (!turkey && profile === undefined && angle === 17) profile = "solar-17";
  }
  const start = calendarDay(options.date) / 60000;
  if (experimentalZone?.zone !== timezone)
    experimentalZone = { zone: timezone, resolve: offsetResolver(timezone) };
  const offset = experimentalZone.resolve;
  // West longitudes with an eastern civil date (e.g. Samoa) need the
  // preceding UTC solar day. Recompute the Sun, not just the clock label.
  let day = start / 1440;
  if (world) {
    const transit = start + Math.round(720 - 4 * longitude);
    day -= Math.floor((transit + offset(transit) - start) / 1440);
  }
  let minutes: number[];
  let proxyLatitude: number | undefined;
  try {
    minutes = experimentalMinutes(day, latitude, longitude, turkey, profile, seasonal);
  } catch (error) {
    if (!world || turkey || options.polar !== "nearest-latitude" ||
        !(error instanceof RangeError) || error.message !== "local_prayer_unresolved") throw error;
    // Keep longitude, date, and country angle. Require all six solar events
    // at a single latitude, without borrowing another country's calendar.
    const solar = profile === "solar-17" ? "solar-17" : "solar-16";
    let distance = 1;
    for (;;) {
      proxyLatitude = Math.sign(latitude) * Math.max(0, Math.abs(latitude) - distance++);
      try {
        minutes = experimentalMinutes(day, proxyLatitude, longitude, false, solar);
        break;
      } catch (candidate) {
        if (!proxyLatitude || !(candidate instanceof RangeError) ||
            candidate.message !== "local_prayer_unresolved") throw candidate;
      }
    }
  }
  const [fajr, sunrise, dhuhr, asr, maghrib, isha] =
    minutes.map((utcMinute) => {
      const minute = utcMinute + offset(utcMinute) - start;
      const dayOffset = Math.floor(minute / 1440);
      return { utcMinute, time: new Date(minute * 60000).toISOString().slice(11, 16),
        dayOffset, estimated: true, ...(proxyLatitude === undefined ? {} : { proxyLatitude }) };
    });
  return { imsak: { ...fajr! }, fajr: fajr!, sunrise: sunrise!, dhuhr: dhuhr!,
    asr: asr!, maghrib: maghrib!, isha: isha! };
}
