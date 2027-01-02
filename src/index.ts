import { gafsaInterior } from "./gafsa-grid.js";
import { interiors } from "./kelantan-grid.js";
import { moroccoCatalog } from "./morocco-catalog.js";
import { londonSolar, londonTwilight } from "./london.js";
import { refinedCrossing } from "./dawn-crossing.js";
import { kingstonWindow } from "./kingston-window.js";
import { catalogCalculator, type CatalogLocation, type CountryLookup } from "./catalog.js";
export type { CatalogLocation, CatalogOptions, CountryLookup } from "./catalog.js";
import { countryIshaAngle, worldIshaAngle } from "./country.js";
import { missingModelDawn, experimentalMinutes, southernTwilight, type DiyanetProfile } from "./turkey.js";
import { shadowLength } from "./vendor/adhan/Madhab.js";
import Astronomical from "./vendor/adhan/Astronomical.js";
import { dayOfYear, MIN_PRAYER_GAP_MS } from "./vendor/adhan/DateUtils.js";
import TimeComponents from "./vendor/adhan/TimeComponents.js";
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
  /** Explicit state selection. Never infer it from Malaysian coordinates. */
  jakimRegion?: "kelantan";
  /** Opt in to Kelantan zone Isha only (2018–27 except KTN02 in 2021). The caller must confirm the zone. */
  jakimIshaZone?: "KTN01" | "KTN02";
  /** Provider options 0/1 require Hanafi Asr (General/white twilight), 2 standard Asr (red). For dual-column tables, select general-standard, white-standard or red-hanafi to use the other Asr column. The local-asr trials use the corresponding shadow factor. */
  moonsightingProfile?: "general-standard" | "white-standard" | "red-hanafi" | "red-hanafi-local-asr" | "method-0" | "method-1" | "method-2" | "method-2-previous-night" | "method-2-local-asr";
  /** Singapore preview. Round every event up and delay Dhuhr by one minute. */
  // Use upward-iftar only on a locally confirmed day of Ramadan fasting.
  singaporeProfile?: "upward" | "upward-iftar";
  /** Morocco study only. Effective east and west horizon dips in degrees. */
  moroccoHorizon?: { east: number; west: number };
  /** Algeria uses +3 in Africa/Algiers unless another country is supplied. Tunisia uses +7/+2 in Africa/Tunis under the same condition.
   * Use algeria-sunset or tunisia-solar to omit local margins. */
  regionalProfile?: "algeria-3" | "algeria-sunset" | "tunisia-2" | "tunisia-solar" | "tunis" | "doha" | "doha-evening";
  /** Optional two-letter catalog country code for experimental Diyanet, Algeria and Tunisia. */
  countryCode?: string;
  /** Experimental override. "world" requires a catalog country and zone pair. */
  diyanetProfile?: DiyanetProfile | "world";
  /** Opt-in seasonal trials. Moving-sun-first falls back to pre-midnight only at the original ratio. Autumn trials extend polar dawn. Retain-close preserves one-minute ties. */
  diyanetDawnTransition?: "pre-midnight" | "moving-sun" | "moving-sun-first" | "autumn-dawn" | "autumn-retain-close";
  /** Optional southern 18°/17° trial. Only fills missing twilight with a local horizon. */
  diyanetSouthernTwilight?: "last-dawn";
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

function zoneAtInterior(latitude: number, longitude: number) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return undefined;
  const x = Math.floor(longitude * 400), y = Math.floor(latitude * 400);
  // Runs are ordered by latitude, then by their disjoint longitude intervals.
  let low = 0, high = interiors.length;
  while (low < high) {
    const mid = (low + high) >>> 1;
    const [line, left, right, zone] = interiors[mid]!;
    if (line < y || (line === y && right < x)) low = mid + 1;
    else if (line > y || left > x) high = mid;
    else return zone === 1 ? "KTN01" : "KTN02";
  }
  return undefined;
}

/** Advisory only. Confirm with JAKIM before passing the result as jakimIshaZone.
 * Covers interior cells of Kota Bharu and Jeli, not entire districts. */
export function suggestJakimIshaZone(options: PrayerOptions): "KTN01" | "KTN02" | undefined {
  if (options.method?.toLowerCase() !== "jakim" || options.timezone !== "Asia/Kuala_Lumpur" ||
      (options.countryCode !== undefined && options.countryCode !== "MY") ||
      options.jakimRegion !== undefined || options.jakimIshaZone !== undefined) return undefined;
  const zone = zoneAtInterior(options.latitude, options.longitude);
  if (!zone || !supportsKelantanIsha(zone, options.date)) return undefined;
  calendarDay(options.date);
  return zone;
}

// The single-event archive extends beyond the complete zone schedules.
// In 2021 KTN02 the station displaced an existing one-minute match.
function supportsKelantanIsha(zone: "KTN01" | "KTN02", date: string) {
  return typeof date === "string" && /^(201[89]|202[0-7])-/.test(date) &&
    !(zone === "KTN02" && date.startsWith("2021-"));
}

// Exact catalog controls for the committee margins. See research/moon88.md, moon99.md and moon112.md.
const moonPoints: Readonly<Record<string, readonly [string, string, number, number]>> = {
  "25W9J": ["ZA","Africa/Johannesburg",-33.92584,18.42322],
  "2HJSG": ["GB","Europe/London",54.989692,-1.627914],
  "4RYBE": ["GB","Europe/London",55.860766,-4.268234],
  "4Z6EW": ["GB","Europe/London",55.944321,-3.242511],
  "5ACS4": ["AU","Australia/Sydney",-33.868633,151.209421],
  "5U7J7": ["MY","Asia/Kuala_Lumpur",3.160318,101.691466],
  "5ZFPR": ["GB","Europe/London",51.521648,-0.1067255],
  "65ZLG": ["KE","Africa/Nairobi",-1.28333,36.81667],
  "6HGZV": ["GB","Europe/London",55.778175,-4.061008],
  "6Y6XR": ["NZ","Pacific/Auckland",-36.849193,174.764111],
  "7YLHL": ["CA","America/Toronto",43.64877,-79.38171],
  "7Z46E": ["DE","Europe/Berlin",52.519932,13.3746841],
  "A9PTY": ["US","America/New_York",40.68295,-73.9708],
  "BJU89": ["TR","Europe/Istanbul",41.007107,28.972182],
  "B9XR4": ["GB","Europe/London",54.992132,-7.296416],
  "DRCYF": ["GH","Africa/Accra",5.545935,-0.210089],
  "D8F7Q": ["FI","Europe/Helsinki",60.16952,24.9411049],
  "JK84T": ["PE","America/Lima",-12.049141,-77.021217],
  "LUCDZ": ["EC","America/Guayaquil",-0.22985,-78.52495],
  "P2VDL": ["BR","America/Sao_Paulo",-23.570533,-46.663713],
  "U7V3B": ["IE","Europe/Dublin",53.363305,-6.2637401],
  "VBB49": ["PH","Asia/Manila",14.6042,120.9822],
  "W5QDP": ["SE","Europe/Stockholm",59.330254,18.0382365],
  "XPNZV": ["JP","Asia/Tokyo",35.695126,139.75391],
  "Y6DE7": ["ID","Asia/Jakarta",-6.182283,106.839426],
};

// ID alone is insufficient. Coordinates require an explicit local profile.
function localCatalogEvents(id: string | undefined, input: PrayerOptions): PrayerEvents {
  if (id === undefined) {
    // A conservative subset of Oued Ailou. Keep the supplied point and
    // use the same local calendar model as the verified Gafsa city ID.
    if (input.countryCode === "TN" && input.timezone === "Africa/Tunis" &&
        input.method.toLowerCase() === "tunisia" && input.regionalProfile === undefined &&
        /^202[5-7]-/.test(input.date)) {
      const x = Math.floor(input.longitude * 4000), y = Math.floor(input.latitude * 4000);
      if (gafsaInterior.some(([line, left, right]) => line === y && left! <= x && x <= right!)) {
        return tunisiaHorizon(calculatePrayerEvents(input), input.date, input.latitude, input.longitude, 314, false);
      }
    }
    if (input.countryCode === "MY" && /^202[2-7]-/.test(input.date)) {
      const zone = suggestJakimIshaZone(input);
      if (zone) return calculatePrayerEvents({ ...input, jakimIshaZone: zone });
    }
    return calculatePrayerEvents(input);
  }
  const { date, latitude, longitude, countryCode, timezone } = input;
  if (input.method.toLowerCase() === "moonsighting" && input.moonsightingProfile === undefined &&
      date >= "2026-01-01" && date <= "2030-12-31" && Object.hasOwn(moonPoints, id)) {
    const [country, zone, lat, lon] = moonPoints[id];
    if (countryCode === country && timezone === zone && latitude === lat && longitude === lon) {
      // Keep General twilight and the caller's Asr choice. Never select red
      // or white twilight from the comparison calendar.
      return calculatePrayerEvents({
        ...input, moonsightingProfile: input.madhab === "hanafi" ? "method-0" : "general-standard",
      });
    }
  }
  if (id === "PLL9H" && input.method.toLowerCase() === "jakim" && input.jakimRegion === undefined && input.jakimIshaZone === undefined &&
      countryCode === "MY" && timezone === malaysiaCatalog.PLL9H[3] &&
      latitude === malaysiaCatalog.PLL9H[1] && longitude === malaysiaCatalog.PLL9H[2] &&
      supportsKelantanIsha("KTN01", date)) {
    return calculatePrayerEvents({ ...input, jakimIshaZone: "KTN01" });
  }
  const events = calculatePrayerEvents(input);
  if (input.method.toLowerCase() === "morocco" && input.moroccoHorizon === undefined &&
      countryCode === "MA" && timezone === "Africa/Casablanca" &&
      date >= moroccoStart && date <= moroccoElevationEnd && Object.hasOwn(moroccoCatalog, id)) {
    const key = id as keyof typeof moroccoCatalog;
    const [lat, lon] = moroccoCatalog[key];
    if (latitude === lat && longitude === lon) return elevationSunrise(key, input, events);
  }
  if (id === "NPZJS" && countryCode === "QA" && timezone === "Asia/Qatar" &&
      latitude === 25.251557 && longitude === 51.564826 &&
      input.method.toLowerCase() === "qatar" && input.regionalProfile === undefined &&
      /^202[56]-/.test(date)) {
    // At the Doha point a uniform three-minute delay loses winter matches.
    // Round the physical crossing upwards before applying the local margin.
    const start = calendarDay(date);
    const solar = new SolarTime(new Date(start), new Coordinates(latitude, longitude));
    const shift = localAdjustment(date, timezone);
    const maghrib = shift({ utcMinute: start / 60000 }, Math.ceil(solar.sunset * 60) + 2);
    return validateSchedule({ ...events, maghrib, isha: shift(maghrib, 90) });
  }
  // The Ramadan sheets independently check sunset, not the five other prayers.
  if (countryCode === "TN" && timezone === "Africa/Tunis" && input.method.toLowerCase() === "tunisia" &&
      input.regionalProfile === undefined && /^202[56]-/.test(date)) {
    const height = id === "6B3BY" && latitude === 35.6781 && longitude === 10.09633 ? 68 :
      id === "JL2RS" && latitude === 37.27442 && longitude === 9.87391 ? 3 : undefined;
    if (height !== undefined) {
      const adjusted = tunisiaHorizon({ ...events }, date, latitude, longitude, height, true);
      return adjusted.maghrib.utcMinute === events.maghrib.utcMinute ? events : adjusted;
    }
  }
  if (id === "26TG9" && countryCode === "TN" && timezone === "Africa/Tunis" &&
      latitude === 34.425 && longitude === 8.78417 &&
      input.method.toLowerCase() === "tunisia" && input.regionalProfile === undefined &&
      /^202[5-7]-/.test(date)) {
    // The SAT elevation is a model input, not a measured skyline.
    return tunisiaHorizon(events, date, latitude, longitude, 314, false);
  }
  return events;
}

/** Index a local catalog once, then calculate by ID or by geographic point. */
export function createCatalogCalculator(
  locations: readonly CatalogLocation[],
  countryAt?: CountryLookup,
) {
  return catalogCalculator(calculatePrayerEvents, locations, localCatalogEvents, countryAt);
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
  /** Opt-in seasonal trials. Moving-sun-first falls back to pre-midnight only at the original ratio. Autumn trials extend polar dawn. Retain-close preserves one-minute ties. */
  diyanetDawnTransition?: "pre-midnight" | "moving-sun" | "moving-sun-first" | "autumn-dawn" | "autumn-retain-close";
  /** Optional southern 18°/17° trial. Only fills missing twilight with a local horizon. */
  diyanetSouthernTwilight?: "last-dawn";
}

/** Country-aware offline estimate. Does not fetch Diyanet's official calendar. */
export function calculateDiyanetEstimate(options: DiyanetEstimateOptions): PrayerEvents {
  if (options.countryCode === undefined) throw new RangeError("Missing Diyanet country code");
  return calculatePrayerEvents({ ...options, method: "diyanet-experimental" });
}

/**
 * Research-only estimate of a shared printed-minus-local difference, in minutes.
 * Null means the observations do not support a stable two-to-five-minute gap.
 * Never apply this to prayer times, location coordinates or timezone offsets.
 */
export function estimateDiyanetPrintedOffset({
  latitude, longitude, countryCode, timezone, observations,
}: Pick<DiyanetEstimateOptions, "latitude" | "longitude" | "countryCode" | "timezone"> & {
  observations: readonly {
    date: string; sunrise: string; dhuhr: string; maghrib: string;
  }[];
}): number | null {
  if (!Array.isArray(observations) || observations.length !== 7)
    throw new RangeError("Expected seven consecutive printed dates");
  const minute = (text: string) => {
    if (typeof text !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(text))
      throw new RangeError("Expected printed HH:mm");
    return Number(text.slice(0, 2)) * 60 + Number(text.slice(3));
  };
  let previous: number | undefined;
  const rows = Array.from(observations, row => {
    if (!row) throw new RangeError("Missing printed observation");
    const day = calendarDay(row.date);
    if (!row.date.startsWith("2027-") || (previous !== undefined && day - previous !== 86400000))
      throw new RangeError("Expected consecutive 2027 dates");
    previous = day;
    const local = calculateDiyanetEstimate({
      date: row.date, latitude, longitude, countryCode, timezone,
      diyanetProfile: "world", polar: "seasonal",
    });
    return (["sunrise", "dhuhr", "maghrib"] as const).map(key =>
      (minute(row[key]) - minute(local[key].time) + 2160) % 1440 - 720);
  });
  const medians = [0, 1, 2].map(i => rows.map(row => row[i]).sort((a, b) => a - b)[3]);
  const gap = medians[1];
  if (Math.abs(gap) < 2 || Math.abs(gap) > 5 || medians.some(m => m !== gap)) return null;
  return rows.every(row => row.every(d => Math.abs(d - gap) <= 1)) ? gap : null;
}

/**
 * Research-only forecast inside the 2027 northern missing-dawn period.
 * The caller supplies one week from the same public calendar and point.
 * No lookup, civil-time correction or change to the world profile.
 */
export function calculateDiyanetWeekTrial(options: DiyanetWeekOptions): PrayerEvents {
  return twilightWeek(options, false);
}

/** Forecast the spring transition from the immediately preceding seven local dates.
 * Requires the same 2027 world calendar and point, with verified local clocks.
 * Never infer a timezone from a twilight residual.
 */
export function calculateDiyanetSpringTrial(options: DiyanetWeekOptions & { onset?: "independent" }): PrayerEvents {
  if (options.onset !== undefined && options.onset !== "independent")
    throw new RangeError("Invalid spring onset");
  return twilightWeek(options, true, options.onset === "independent");
}

type DiyanetWeekOptions = Pick<DiyanetEstimateOptions, "date" | "latitude" | "longitude" | "countryCode" | "timezone"> & {
  observations: readonly {
    date: string; fajr: string; sunrise: string; maghrib: string; isha: string;
  }[];
};

function twilightWeek({
  date, latitude, longitude, countryCode, timezone, observations,
}: DiyanetWeekOptions, spring: boolean, independent = false): PrayerEvents {
  if (!Array.isArray(observations) || observations.length !== 7)
    throw new RangeError("Expected seven consecutive calendar dates");
  const point = { latitude, longitude, countryCode, timezone };
  const estimate = (day: string) => calculateDiyanetEstimate({
    ...point, date: day, diyanetProfile: "world", polar: "seasonal",
  });
  const result = estimate(date);
  const target = calendarDay(date);
  if (!date.startsWith("2027-") || latitude <= 0 || countryCode.toUpperCase() === "TR")
    throw new RangeError("Expected a northern 2027 world calendar");
  const minute = (value: string) => {
    if (typeof value !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value))
      throw new RangeError("Expected local HH:mm");
    return Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
  };
  const span = (end: string, start: string) => (minute(end) - minute(start) + 1440) % 1440;
  const difference = (a: string, b: string) => (span(a, b) + 720) % 1440 - 720;
  const median = (a: number[]) => a.sort((x, y) => x - y)[3];
  let previous: number | undefined;
  const week = Array.from(observations, row => {
    if (!row) throw new RangeError("Missing calendar observation");
    const day = calendarDay(row.date);
    if (!row.date.startsWith("2027-") || day >= target ||
        (previous !== undefined && day - previous !== 86400000))
      throw new RangeError("Expected seven consecutive earlier dates");
    previous = day;
    const base = estimate(row.date);
    const am = span(row.sunrise, row.fajr), pm = span(row.isha, row.maghrib);
    if (am === 0 || pm === 0 || am >= 720 || pm >= 720 || minute(row.sunrise) >= minute(row.maghrib))
      throw new RangeError("Invalid calendar intervals");
    return {
      night: span(base.sunrise.time, base.maghrib.time),
      durations: [am - span(base.sunrise.time, base.fajr.time), pm - span(base.isha.time, base.maghrib.time)],
      clocks: [difference(base.fajr.time, row.fajr), difference(row.isha, base.isha.time)],
    };
  });
  if (spring) {
    const day = target / 86400000;
    const missing = (d: number) => missingModelDawn(d, latitude, longitude);
    if (latitude >= 60 || previous !== target - 86400000 ||
        worldSolarDay(day * 1440, longitude, offsetResolver(timezone)) !== day)
      throw new RangeError("Expected the preceding week below 60 degrees on the same solar date");
    // Up to 60 days before the first missing dawn and its first seven days.
    // Once the first seven observations exist, the summer trial takes over.
    let first = day - 6;
    while (first <= day + 60 && !missing(first)) first++;
    if (first > day + 60 || missing(first - 1) || !missing(first + 7))
      throw new RangeError("Outside the spring transition");
    let shifts = [0, 1].map(i => {
      const duration = median(week.map(r => r.durations[i]));
      const clock = median(week.map(r => r.clocks[i]));
      return duration * clock > 0 ? Math.sign(duration) * Math.min(Math.abs(duration), Math.abs(clock)) : 0;
    });
    if (shifts[0] * shifts[1] <= 0 || shifts.some(v => Math.abs(v) < 2 || Math.abs(v) > 10)) {
      if (!independent) return result;
      // Use this only before the paired signal is strong enough. Both horizons
      // must agree on each recent day to reject shared clock offsets.
      const recent = week.slice(-2);
      if (recent.some(r => r.clocks.some((clock, i) => Math.abs(clock - r.durations[i]) > 1))) return result;
      shifts = [0, 1].map(i => {
        const sign = Math.sign(recent[1].clocks[i]);
        if (!recent.every(r => sign * r.clocks[i] >= 2 && sign * r.clocks[i] <= 10 &&
                               sign * r.durations[i] >= 2 && sign * r.durations[i] <= 10)) return 0;
        return recent[1].clocks[i];
      });
      if (shifts[0] * shifts[1] < 0 || !shifts.some(Boolean)) return result;
    }
    const shift = localAdjustment(date, timezone);
    const fajr = shifts[0] ? shift(result.fajr, -shifts[0]) : result.fajr;
    const isha = shifts[1] ? shift(result.isha, shifts[1]) : result.isha;
    return validateSchedule({ ...result, imsak: fajr, fajr, isha });
  }
  // In the northern summer the missing period is contiguous. Check both ends.
  for (const ms of [calendarDay(observations[0].date), target]) {
    if (!missingModelDawn(ms / 86400000, latitude, longitude))
      throw new RangeError("Outside the missing-dawn period");
  }
  const scale = median(week.map(r => r.night));
  const shifts = [0, 1].map(i => {
    const duration = median(week.map(r => r.durations[i] * scale / r.night));
    const clock = median(week.map(r => r.clocks[i] * scale / r.night));
    return duration * clock > 0 ? Math.sign(duration) * Math.min(Math.abs(duration), Math.abs(clock)) : 0;
  });
  if (shifts[0] * shifts[1] <= 0 || shifts.some(v => Math.abs(v) < 2)) return result;
  const night = span(result.sunrise.time, result.maghrib.time);
  const [morning, evening] = shifts.map(v => Math.round(v * night / scale));
  if (Math.max(Math.abs(morning), Math.abs(evening)) > 10)
    throw new RangeError("Calendar shift outside the twilight trial");
  const shift = localAdjustment(date, timezone);
  return validateSchedule({
    ...result, imsak: shift(result.imsak, -morning), fajr: shift(result.fajr, -morning),
    isha: shift(result.isha, evening),
  });
}

/**
 * Research only. Continue the northern 2027 week trial after dawn returns.
 * The ordinary seasonal profile and its civil clock stay independent.
 */
export function calculateDiyanetReturnTrial({
  date, latitude, longitude, countryCode, timezone, observations,
}: Parameters<typeof calculateDiyanetWeekTrial>[0]): PrayerEvents {
  const point = { latitude, longitude, countryCode, timezone };
  const estimate = (day: string) => calculateDiyanetEstimate({
    ...point, date: day, diyanetProfile: "world", polar: "seasonal",
  });
  const result = estimate(date);
  const target = calendarDay(date) / 86400000;
  if (!date.startsWith("2027-") || latitude <= 0 || latitude >= 60 ||
      !Array.isArray(observations) || observations.length !== 7 || !observations[6])
    throw new RangeError("Expected seven observations and a northern 2027 return below 60 degrees");
  let end = calendarDay(observations[6].date) / 86400000;
  if (!observations[6].date.startsWith("2027-") || end >= target ||
      !missingModelDawn(end, latitude, longitude))
    throw new RangeError("Expected an earlier week without modelled dawn");
  while (end < target && missingModelDawn(end + 1, latitude, longitude)) end++;
  if (end >= target) throw new RangeError("Dawn has not returned");
  const edge = new Date(end * 86400000).toISOString().slice(0, 10);
  const offset = offsetResolver(timezone);
  if ([end, target].some(d => worldSolarDay(d * 1440, longitude, offset) !== d))
    throw new RangeError("Return trial requires matching civil and solar dates");
  const previous = estimate(edge);
  const trial = calculateDiyanetWeekTrial({ ...point, date: edge, observations });
  const shift = localAdjustment(date, timezone);
  function adjust(key: "fajr" | "isha", slot: 0 | 5, sign: 1 | -1) {
    if (previous[key].utcMinute === trial[key].utcMinute) return result[key];
    const anchor = trial[key].utcMinute - end * 1440;
    for (let n = 1; n <= 100; n++) {
      const day = end + n;
      const solar = experimentalMinutes(day, latitude, longitude, false, "solar-16")[slot] - day * 1440;
      if (sign * (solar - anchor) < 20) continue;
      const utc = target < day
        ? target * 1440 + Math.round(anchor + sign * 20 * (target - end) / (n - 1))
        : experimentalMinutes(target, latitude, longitude, false, "solar-16")[slot];
      const delta = utc - result[key].utcMinute;
      return delta ? shift(result[key], delta) : result[key];
    }
    throw new RangeError("Unresolved twilight return");
  }
  const fajr = adjust("fajr", 0, 1);
  return validateSchedule({ ...result, imsak: fajr, fajr, isha: adjust("isha", 5, -1) });
}

/** Compare a world seasonal estimate to the rising −18° crossing before local solar noon.
 * This diagnostic never replaces the prayer time. The solar clock may be on the previous date.
 */
export function inspectDiyanetDawn(options: DiyanetEstimateOptions) {
  if (options.diyanetProfile !== "world" || options.polar !== "seasonal")
    throw new RangeError("Dawn inspection requires world seasonal estimates");
  return inspectLocalTwilight(options, "fajr", calculateDiyanetEstimate(options).fajr);
}

/** Compare Isha with the descending crossing after local solar noon.
 * The country rule selects 16° or 17°. No substitute latitude or seasonal adjustment
 * is applied to the separate solar clock, which can fall on the following date.
 */
export function inspectDiyanetIsha(options: DiyanetEstimateOptions) {
  if (options.diyanetProfile !== "world" || options.polar !== "seasonal")
    throw new RangeError("Isha inspection requires world seasonal estimates");
  const estimate = calculateDiyanetEstimate(options).isha;
  const angle = worldIshaAngle(options.countryCode, options.timezone);
  return { ...inspectLocalTwilight(options, "isha", estimate, angle), angle };
}

function inspectLocalTwilight(options: DiyanetEstimateOptions, key: "fajr" | "isha",
                              estimate: PrayerEvent, ishaAngle?: 16 | 17) {
  const start = calendarDay(options.date) / 60000;
  const offset = offsetResolver(options.timezone);
  const day = worldSolarDay(start, options.longitude, offset);
  const { status, depth, crossing } = refinedCrossing(day, options.latitude, options.longitude, key, ishaAngle);
  if (crossing === null) return { estimate, status, depth, solar: null };
  const utcMinute = Math.round(crossing);
  const local = utcMinute + offset(utcMinute) - start;
  const solar = { utcMinute, dayOffset: Math.floor(local / 1440),
    time: new Date(local * 60000).toISOString().slice(11, 16) };
  return { estimate, status, depth, solar };
}

function worldSolarDay(start: number, longitude: number, offset: OffsetResolver) {
  const transit = start + Math.round(720 - 4 * longitude);
  return start / 1440 - Math.floor((transit + offset(transit) - start) / 1440);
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
  /** Rounded local sunset-to-sunrise duration evaluated for the preceding-night rule. */
  precedingNightMinutes?: number;
  /** Local sunset to the following sunrise for a rounded Isha seventh. */
  followingNightMinutes?: number;
  /** A seventh was shorter than the minimum and the seasonal fallback crossed the night. */
  minimumTwilightMinutes?: number;
  /** Physical sunrise when substituted Fajr reaches or passes it. Check locally. */
  localSunriseUtcMinute?: number;
  /** A physical dawn-side crossing was retained on a partly substituted day. */
  restoredLocalSunrise?: boolean;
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

/**
 * Fit the optional Morocco timetable horizons to one week of GMT observations.
 * Use the same coordinates for predictions. No local civil time conversion or
 * city lookup is performed. Outputs are estimates, not terrain measurements.
 */
export function fitMoroccoHorizon({
  latitude, longitude, observations,
}: {
  latitude: number;
  longitude: number;
  observations: readonly { date: string; sunriseGMT: string; maghribGMT: string }[];
}): { east: number; west: number } {
  if (!Number.isFinite(latitude) || Math.abs(latitude) > 90 ||
      !Number.isFinite(longitude) || Math.abs(longitude) > 180)
    throw new RangeError("Invalid coordinates");
  if (!Array.isArray(observations) || observations.length !== 7)
    throw new RangeError("Expected seven consecutive GMT dates");
  const point = new Coordinates(latitude, longitude);
  function minute(clock: string) {
    if (typeof clock !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(clock))
      throw new RangeError("Expected GMT HH:MM");
    return Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));
  }
  let previous: number | undefined;
  const rows = Array.from(observations, row => {
    if (!row) throw new RangeError("Missing GMT observation");
    const day = calendarDay(row.date);
    if (previous !== undefined && day - previous !== 86400000)
      throw new RangeError("Expected seven consecutive GMT dates");
    previous = day;
    const east = minute(row.sunriseGMT), west = minute(row.maghribGMT);
    if (east >= west) throw new RangeError("Expected sunrise before Maghrib");
    return { solar: new SolarTime(new Date(day), point), east, west };
  });
  function fit(evening: boolean) {
    const samples = rows.map(row => {
      const target = evening ? row.west : row.east;
      const model = (dip: number) => 60 * row.solar.hourAngle(-50 / 60 - dip, evening) + (evening ? 1.8 : -1);
      const limits = [model(0), model(3)];
      if (!limits.every(Number.isFinite) || target < Math.min(...limits) - 0.5 ||
          target > Math.max(...limits) + 0.5)
        throw new RangeError("GMT observation outside the Morocco horizon model");
      let lo = 0, hi = 3;
      for (let i = 0; i < 30; i++) {
        const mid = (lo + hi) / 2;
        if ((model(mid) < target) === evening) lo = mid;
        else hi = mid;
      }
      return { model, target, dip: (lo + hi) / 2 };
    });
    const result = samples.reduce((sum, s) => sum + s.dip, 0) / samples.length;
    if (samples.some(s => Math.abs(Math.round(s.model(result)) - s.target) > 1))
      throw new RangeError("Inconsistent Morocco horizon observations");
    return result;
  }
  return { east: fit(false), west: fit(true) };
}

/** Local Morocco timetable experiment. Use seven preceding GMT observations
 * from this point. Keep each default within one minute of the unrounded fit.
 * The result uses Africa/Casablanca civil time and standard Asr. */
export function calculateMoroccoTimetableTrial({
  date, latitude, longitude, observations,
}: Parameters<typeof fitMoroccoHorizon>[0] & { date: string }): PrayerEvents {
  const moroccoHorizon = fitMoroccoHorizon({ latitude, longitude, observations });
  if (calendarDay(date) <= calendarDay(observations[6].date))
    throw new RangeError("Morocco prediction must follow all seven observations");
  return guardedMorocco(date, latitude, longitude, moroccoHorizon);
}

// SRTM30m at each validated catalog point via Open Topo Data, metres.
// These are terrain elevations, not measured angles of the local skyline.
const moroccoElevations: Record<keyof typeof moroccoCatalog, number> = {
  "5P88B": 372, "9QC9C": 25, "ARHAC": 32, "BLT56": 342, "F6MV7": 540, "FGXVG": 553, "FJV9Y": 457, "GCXB9": 90, "HD6VH": 29, "J59XG": 32, "JDRFN": 51, "JPJKX": 804, "SLED5": 124, "YGSDP": 532, "ZELAG": 13
};

const moroccoStart = "2026-10-01";
const moroccoElevationEnd = "2027-01-09";

function elevationSunrise(id: keyof typeof moroccoCatalog, input: PrayerOptions, events: PrayerEvents): PrayerEvents {
  const height = moroccoElevations[id];
  const dip = Math.acos(6371000 / (6371000 + height)) * 180 / Math.PI;
  const { sunrise } = calculatePrayerEvents({ ...input, moroccoHorizon: { east: dip, west: 0 } });
  return sunrise.utcMinute < events.sunrise.utcMinute ? validateSchedule({ ...events, sunrise }) : events;
}

/** Historical Habous trials. The elevation model needs no calendar input.
 * Calibrated sunrise uses the first week of October 2026 only after that week.
 * Both sunrise models leave the other five standard Morocco events intact. */
export function calculateMoroccoCatalogTrial({ date, location, model = "calendar" }: {
  date: string;
  location: CatalogLocation;
  model?: "calendar" | "elevation-sunrise" | "calibrated-sunrise";
}): PrayerEvents {
  calendarDay(date);
  const first = model === "calibrated-sunrise" ? "2026-10-08" : moroccoStart;
  const last = model === "calendar" ? "2026-12-31" : moroccoElevationEnd;
  if (date < first || date > last)
    throw new RangeError(`Morocco catalog trial requires ${first} through ${last}`);
  if (!location || typeof location.id !== "string" || !Object.hasOwn(moroccoCatalog, location.id))
    throw new RangeError("Unsupported Morocco catalog location");
  const [latitude, longitude, firstEast, firstWest, east, west] = moroccoCatalog[location.id as keyof typeof moroccoCatalog];
  if (location.countryCode !== "MA" || location.timezone !== "Africa/Casablanca" ||
      location.latitude !== latitude || location.longitude !== longitude)
    throw new RangeError("Morocco catalog location mismatch");
  if (model === "elevation-sunrise" || model === "calibrated-sunrise") {
    const point = { date, latitude, longitude, timezone: "Africa/Casablanca", method: "morocco" } as const;
    const terrain = elevationSunrise(location.id as keyof typeof moroccoCatalog, point, calculatePrayerEvents(point));
    if (model === "elevation-sunrise") return terrain;
    const fitted = explainPrayerEvents({ ...point, moroccoHorizon: { east, west: 0 } });
    const { baseUtcMs, adjustmentMinutes } = fitted.details.sunrise;
    const difference = baseUtcMs + adjustmentMinutes * 60000 - terrain.sunrise.utcMinute * 60000;
    return Math.abs(difference) > 60000
      ? validateSchedule({ ...terrain, sunrise: fitted.events.sunrise })
      : terrain;
  }
  if (model !== "calendar") throw new RangeError("Unknown Morocco catalog model");
  if (date === "2026-10-01")
    return calculatePrayerEvents({ date, latitude, longitude, timezone: "Africa/Casablanca", method: "morocco" });
  // Only past information is available. Replace the first-day fit once a week is complete.
  const horizon = date < "2026-10-08" ? { east: firstEast, west: firstWest } : { east, west };
  return guardedMorocco(date, latitude, longitude, horizon);
}

function guardedMorocco(date: string, latitude: number, longitude: number,
  moroccoHorizon: { east: number; west: number }): PrayerEvents {
  const point = { date, latitude, longitude, timezone: "Africa/Casablanca", method: "morocco" } as const;
  const events = calculatePrayerEvents(point);
  const fitted = explainPrayerEvents({ ...point, moroccoHorizon });
  for (const key of ["sunrise", "maghrib"] as const) {
    const { baseUtcMs, adjustmentMinutes } = fitted.details[key];
    const unrounded = baseUtcMs + adjustmentMinutes * 60000;
    if (Math.abs(events[key].utcMinute * 60000 - unrounded) > 60000)
      events[key] = fitted.events[key];
  }
  return validateSchedule(events);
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

function computeEvents(options: PrayerOptions, trace?: WeakMap<PrayerEvent, PrayerExplanation>, restoreMorning = true): PrayerEvents {
  const { latitude, longitude, date, timezone, madhab = "standard" } = options;
  if (!Number.isFinite(latitude) || Math.abs(latitude) > 90 ||
      !Number.isFinite(longitude) || Math.abs(longitude) > 180) {
    throw new RangeError("Invalid coordinates");
  }
  if (madhab !== "standard" && madhab !== "hanafi") throw new RangeError("Invalid madhab");
  if (typeof options.method !== "string") throw new RangeError("Missing calculation method");
  const horizonDips = options.moroccoHorizon;
  if (horizonDips !== undefined &&
      (options.method.toLowerCase() !== "morocco" || !horizonDips ||
       ![horizonDips.east, horizonDips.west].every(d => Number.isFinite(d) && d >= 0 && d <= 3)))
    throw new RangeError("Invalid Morocco horizon");
  if (options.regionalProfile !== undefined &&
      !((options.method.toLowerCase() === "qatar" && options.regionalProfile === "doha" && madhab === "standard") ||
        (options.method.toLowerCase() === "qatar" && options.regionalProfile === "doha-evening" &&
          timezone === "Asia/Qatar" && (options.countryCode === undefined || options.countryCode === "QA")) ||
        (options.method.toLowerCase() === "algeria" && (options.regionalProfile === "algeria-3" || options.regionalProfile === "algeria-sunset")) ||
        (options.method.toLowerCase() === "tunisia" && options.regionalProfile === "tunis" &&
          options.timezone === "Africa/Tunis" && madhab === "standard") ||
        (options.method.toLowerCase() === "tunisia" && (options.regionalProfile === "tunisia-2" || options.regionalProfile === "tunisia-solar")))) {
    throw new RangeError("Invalid regional profile");
  }
  if (options.singaporeProfile !== undefined &&
      (options.method.toLowerCase() !== "singapore" || (options.singaporeProfile !== "upward" && options.singaporeProfile !== "upward-iftar"))) {
    throw new RangeError("Invalid Singapore profile");
  }
  const previousNight = options.moonsightingProfile === "method-2-previous-night";
  const hanafiAsrTrial = options.moonsightingProfile === "red-hanafi-local-asr";
  const standardAsrTrial = options.moonsightingProfile === "method-2-local-asr";
  const localAsr = standardAsrTrial || hanafiAsrTrial;
  const redHanafi = options.moonsightingProfile === "red-hanafi" || hanafiAsrTrial;
  const method2 = options.moonsightingProfile === "method-2" || previousNight || standardAsrTrial;
  const white = options.moonsightingProfile === "method-1" || options.moonsightingProfile === "white-standard";
  const red = method2 || redHanafi;
  const standardProfile = method2 || options.moonsightingProfile === "general-standard" || options.moonsightingProfile === "white-standard";
  const hanafiProfile = options.moonsightingProfile === "method-0" || options.moonsightingProfile === "method-1" || redHanafi;
  if (options.moonsightingProfile !== undefined &&
      (options.method.toLowerCase() !== "moonsighting" ||
       !(standardProfile && madhab === "standard" || hanafiProfile && madhab === "hanafi"))) {
    throw new RangeError("Invalid Moonsighting profile");
  }
  if (options.jakimRegion !== undefined &&
      (options.method.toLowerCase() !== "jakim" || options.jakimRegion !== "kelantan")) {
    throw new RangeError("Invalid JAKIM region");
  }
  if (options.jakimIshaZone !== undefined) {
    const { jakimIshaZone: zone, ...point } = options;
    if ((zone !== "KTN01" && zone !== "KTN02") || options.method.toLowerCase() !== "jakim" ||
        timezone !== "Asia/Kuala_Lumpur" || options.countryCode !== "MY" ||
        options.jakimRegion !== undefined || !supportsKelantanIsha(zone, date))
      throw new RangeError("Invalid JAKIM Isha zone or scope");
    // Reject a conflict with a known record. Never choose a zone by proximity.
    const known = Object.values(malaysiaCatalog).find(([,lat,lon]) => lat === latitude && lon === longitude);
    if (known && known[0] !== zone) throw new RangeError("JAKIM Isha zone conflicts with catalog point");
    const events = computeEvents(point, trace);
    const [[lat, lon]] = date.startsWith("2027-") ? malaysia2027[zone] : malaysia2026[zone];
    const reference = computeEvents({
      date, latitude: lat, longitude: lon, timezone, method: "jakim", jakimRegion: "kelantan",
    }, trace);
    // Keep the explanation for the actual 17° crossing at the reference point.
    return { ...events, isha: reference.isha };
  }
  if (options.diyanetSouthernTwilight !== undefined &&
      (options.diyanetSouthernTwilight !== "last-dawn" || options.method !== "diyanet-experimental" ||
       options.diyanetProfile !== "world" || options.polar !== "seasonal" || latitude >= 0 ||
       options.diyanetDawnTransition !== undefined))
    throw new RangeError("Invalid southern twilight trial");
  if (options.diyanetDawnTransition !== undefined &&
      ((options.diyanetDawnTransition !== "pre-midnight" && options.diyanetDawnTransition !== "moving-sun" &&
        options.diyanetDawnTransition !== "moving-sun-first" && options.diyanetDawnTransition !== "autumn-dawn" &&
        options.diyanetDawnTransition !== "autumn-retain-close") ||
       options.method !== "diyanet-experimental" ||
       options.diyanetProfile !== "world" || options.polar !== "seasonal"))
    throw new RangeError("Invalid Diyanet dawn transition");
  if (isExperimental(options.method)) return experimentalEvents(options);
  if (options.diyanetProfile !== undefined) throw new RangeError("Invalid Diyanet profile");
  const method = options.method.toLowerCase() as Method;
  const policy = policyFor(method, options);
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
  params.adjustments.fajr = policy.fajrAdjustment ?? 0;
  params.adjustments.asr = policy.asrDelay ?? 0;
  params.adjustments.sunrise = policy.sunriseAdjustment ?? 0;
  params.adjustments.dhuhr = policy.noonDelay ?? 0;
  params.adjustments.maghrib = policy.maghribDelay ?? 0;

  if (red) {
    params.shafaq = "ahmer";
  } else if (white) {
    params.shafaq = "abyad";
  }
  if (options.singaporeProfile) {
    params.upwardRounding = true;
  }
  params.directionalRounding = !!policy.directionalRounding;
  if (policy.ikhtiyat) {
    const margin = policy.ikhtiyat;
    params.adjustments = { fajr: margin, sunrise: -margin, dhuhr: margin,
      asr: margin, maghrib: margin, isha: margin };
  }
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
    let retainHorizon = red && polar === "nearest-latitude";
    const compute = (shift: number) => {
      const effective = seasonal && shift
        ? Object.assign(new CalculationParameters("MoonsightingCommittee"), params, { seasonalDayOffset: -shift })
        : params;
      return new PrayerTimes(point, new Date(start + shift * 86400000), effective, retainHorizon);
    };
    let times = compute(0);
    if (!times.isValid) return null;
    const noon = local(times.dhuhr.getTime() / 60000);
    if (noon < 0 || noon >= 1440) times = compute(noon < 0 ? 1 : -1);
    if (!times.isValid) return null;
    // In deep northern winter an unavailable Asr shadow need not replace
    // real horizon crossings. Stay clear of one-sided polar transitions.
    if (!red && options.moonsightingProfile !== undefined && latitude > 60 &&
        times.substituted && polar === "nearest-latitude" && (options.highLatitude ?? "angle") === "angle") {
      const ms = times.date.getTime();
      const solar = new SolarTime(times.date, point);
      if (solar.solar.declination < -18 && Number.isFinite(solar.sunrise + solar.sunset) &&
          [-1, 1].every(day => {
            const adjacent = new SolarTime(new Date(ms + day * 86400000), point);
            return Number.isFinite(adjacent.sunrise + adjacent.sunset);
          })) {
        retainHorizon = true;
        times = compute((ms - start) / 86400000);
      }
    }
    const proxy = candidate !== latitude || times.substituted;
    const dawn = proxy || times.estimatedFajr;
    const events = {
      imsak: event(times.fajr, dawn, -10),
      fajr: event(times.fajr, dawn),
      sunrise: event(times.sunrise, proxy),
      dhuhr: event(times.dhuhr, proxy),
      asr: event(times.asr, proxy || times.substitutedAsrOnly),
      maghrib: event(times.maghrib, proxy),
      isha: event(times.isha, proxy || times.estimatedIsha),
    };
    if (trace) {
      // Replay only when requested. Preserve the selected date and polar policy.
      const rawParams = Object.assign(new CalculationParameters("Other"), times.calculationParameters);
      rawParams.rounding = "none";
      const raw = new PrayerTimes(point, times.date, rawParams, retainHorizon);
      for (const key of Object.keys(events) as (keyof PrayerEvents)[]) {
        const dawnSlot = key === "imsak" || key === "fajr";
        const baseKey = key === "imsak" ? "fajr" : key;
        const adjustmentMinutes = params.adjustments[baseKey] + (key === "imsak" ? -10 : 0);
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
          polarSubstitution: proxy || (key === "asr" && times.substitutedAsrOnly), twilightLimited,
        });
      }
    }
    // Separate effective horizons for a local timetable. They describe the
    // calendar, not surveyed terrain. Keep twilight, noon and Asr unchanged.
    if (horizonDips) {
      if (proxy) throw new RangeError("Morocco horizon requires local crossings");
      const { ms, solar } = localSolarDay(start, point, offset);
      for (const key of ["sunrise", "maghrib"] as const) {
        const evening = key === "maghrib";
        const depression = 50 / 60 + (evening ? horizonDips.west : horizonDips.east);
        const baseUtcMs = ms + Math.round(solar.hourAngle(-depression, evening) * 3600000);
        if (!Number.isFinite(baseUtcMs)) throw new RangeError("Morocco horizon requires local crossings");
        const adjustmentMinutes = evening ? 1.8 : -1;
        const adjusted = baseUtcMs + adjustmentMinutes * 60000;
        const rounded = Math.round(adjusted / 60000) * 60000;
        events[key] = event(new Date(rounded), true);
        trace?.set(events[key], {
          baseUtcMs, adjustmentMinutes, roundingMs: rounded - adjusted,
          solarDepressionDegrees: depression, sunsetIntervalMinutes: null, shadowLengths: null,
          polarSubstitution: false, twilightLimited: false,
        });
      }
    }
    // Outside the explicit previous-night trial, use the preceding night
    // only for General and white under continuous civil twilight.
    const shortNight = !red && options.moonsightingProfile !== undefined &&
      polar === "nearest-latitude" && (options.highLatitude ?? "angle") === "angle" && latitude > 60;
    if ((previousNight || shortNight) && latitude >= 55 && !proxy) {
      const { ms, solar } = localSolarDay(start, point, offset);
      const date = new Date(start);
      // If the seasonal fallback crosses the opposite horizon, keep the
      // five-minute minimum at both ends. Leave room for the ten-minute
      // reminder. Use the actual crossings bracketing this night.
      const minimum = MIN_PRAYER_GAP_MS / 60000;
      const canUseMinimum = (night: number, direction: -1 | 1) => {
        if (!Number.isFinite(night) || night <= 2 * minimum + 10 || Math.round(night / 7) >= minimum) return false;
        const adjacent = compute((ms - start) / 86400000 + direction);
        if (!adjacent.isValid) return false;
        if (!adjacent.substituted) return true;
        // A missing sunset tomorrow may move the entire morning to a proxy.
        // Our local sunset and tomorrow's physical sunrise still exist.
        // Only repair a collision, leaving the proxy reminder strictly later.
        if (direction !== 1) return false;
        const dawn = adjacent.fajr.getTime() / 60000;
        const sunset = events.maghrib.utcMinute - (policy.maghribDelay ?? 0);
        return events.isha.utcMinute >= dawn && sunset + minimum < dawn - 10;
      };
      // A raw seventh just below five minutes can invoke the seasonal
      // fallback after sunrise. Check the same rounded horizons as Fajr.
      if (shortNight && events.isha.estimated) {
        const set = events.maghrib.utcMinute - (policy.maghribDelay ?? 0);
        const rise = ms / 60000 + 1440 + Math.round(new SolarTime(new Date(ms + 86400000), point).sunrise * 60);
        const floor = events.isha.utcMinute >= rise && canUseMinimum(rise - set, 1);
        const seventh = floor ? minimum : (rise - set) / 7;
        const rounded = Math.round(seventh);
        if (events.isha.utcMinute >= rise && rounded * 60000 === MIN_PRAYER_GAP_MS &&
            set + rounded > events.maghrib.utcMinute) {
          events.isha = event(new Date((set + rounded) * 60000), true);
          trace?.set(events.isha, {
            baseUtcMs: (set + seventh) * 60000, adjustmentMinutes: 0,
            roundingMs: (set + rounded) * 60000 - (set + seventh) * 60000,
            solarDepressionDegrees: null, sunsetIntervalMinutes: null, shadowLengths: null,
            polarSubstitution: false, twilightLimited: true, followingNightMinutes: rise - set,
            ...(floor ? { minimumTwilightMinutes: minimum } : {}),
          });
        }
      }
      const sunset = new SolarTime(new Date(ms - 86400000), point).sunset;
      const minutes = 1440 + Math.round(60 * solar.sunrise) - Math.round(60 * sunset);
      // Conservative lower bound for the Sun at local midnight.
      const continuous = latitude + Math.min(solar.prevSolar.declination,
        solar.solar.declination, solar.nextSolar.declination) > 84;
      if ((previousNight || continuous) && minutes > 0 && minutes < 1440) {
        const rise = new Date(ms + Math.floor(solar.sunrise * 3600) * 1000);
        const limit = Astronomical.seasonAdjustedMorningTwilight(
          latitude, dayOfYear(date), date.getUTCFullYear(), rise);
        const floor = shortNight && events.fajr.utcMinute <= events.sunrise.utcMinute - minutes &&
          canUseMinimum(minutes, -1);
        const intervalMs = floor ? MIN_PRAYER_GAP_MS : Math.round(minutes * 60000 / 7);
        const baseUtcMs = Math.max(limit.getTime(), events.sunrise.utcMinute * 60000 - intervalMs);
        const rounded = Math.round(baseUtcMs / 60000) * 60000;
        const retainClose = shortNight && Math.abs(rounded / 60000 - events.fajr.utcMinute) <= 1;
        const gap = events.sunrise.utcMinute * 60000 - rounded;
        if (!retainClose && gap >= (shortNight ? MIN_PRAYER_GAP_MS : 1)) {
          for (const key of ["fajr", "imsak"] as const) {
            const adjustmentMinutes = key === "imsak" ? -10 : 0;
            events[key] = event(new Date(rounded), true, adjustmentMinutes);
            trace?.set(events[key], {
              baseUtcMs, adjustmentMinutes, roundingMs: rounded - baseUtcMs,
              solarDepressionDegrees: null, sunsetIntervalMinutes: null, shadowLengths: null,
              polarSubstitution: false, twilightLimited: true, precedingNightMinutes: minutes,
              ...(floor ? { minimumTwilightMinutes: minimum } : {}),
            });
          }
        }
      }
    }
    // The local shadow depends on the selected Asr column, independently of twilight.
    if (options.moonsightingProfile !== undefined && times.substituted && polar === "nearest-latitude") {
      const { ms, solar } = localSolarDay(start, point, offset);
      // A missing evening can force a whole-day proxy even when sunrise
      // still exists. Keep the actual crossing if the previous local Isha
      // leaves room for both the reminder and a seventh of the night.
      if (restoreMorning && shortNight && candidate === latitude &&
          latitude + Math.min(solar.prevSolar.declination, solar.solar.declination,
            solar.nextSolar.declination) > 84 && Number.isFinite(solar.sunrise)) {
        const riseMs = ms + Math.floor(solar.sunrise * 3600) * 1000;
        const rise = Math.round(riseMs / 60000);
        if (events.fajr.utcMinute >= rise && rise < events.dhuhr.utcMinute) {
          const yesterday = new Date(start - 86400000).toISOString().slice(0, 10);
          // The prior evening is independent of its own morning correction.
          const prior = computeEvents({ ...options, date: yesterday }, undefined, false);
          const night = rise - prior.maghrib.utcMinute + (policy.maghribDelay ?? 0);
          const minimum = MIN_PRAYER_GAP_MS / 60000;
          const portion = Math.max(minimum, night / 7);
          const dawnMs = rise * 60000 - Math.round(portion * 60000);
          const fajr = Math.round(dawnMs / 60000);
          if (!prior.maghrib.estimated && night > 2 * minimum + 10 && night < 1440 &&
              prior.isha.utcMinute < fajr - 10) {
            for (const key of ["sunrise", "fajr", "imsak"] as const) {
              const horizon = key === "sunrise";
              const baseUtcMs = horizon ? riseMs : dawnMs;
              const adjustmentMinutes = key === "imsak" ? -10 : 0;
              const rounded = (horizon ? rise : fajr) * 60000;
              events[key] = event(new Date(rounded), !horizon, adjustmentMinutes);
              trace?.set(events[key], {
                baseUtcMs, adjustmentMinutes, roundingMs: rounded - baseUtcMs,
                solarDepressionDegrees: horizon ? 50/60 : null, sunsetIntervalMinutes: null,
                shadowLengths: null, polarSubstitution: false, twilightLimited: !horizon,
                restoredLocalSunrise: true,
                ...(!horizon ? { precedingNightMinutes: night } : {}),
                ...(!horizon && night / 7 < minimum ? { minimumTwilightMinutes: minimum } : {}),
              });
            }
          }
        }
      }
      if (trace && candidate === latitude) {
        const rise = ms / 60000 + Math.round(solar.sunrise * 60);
        const dawnInfo = trace.get(events.fajr);
        if (dawnInfo && Number.isFinite(rise) && events.fajr.utcMinute >= rise) {
          dawnInfo.localSunriseUtcMinute = rise;
        }
      }
      // A local shadow can exist even when there is no sunset.
      const factor = shadowLength(params.madhab);
      const shadowMs = ms + Math.floor(solar.afternoon(factor) * 3600) * 1000;
      const shadowMinute = Math.round(shadowMs / 60000);
      const retainClose = !red && Math.abs(shadowMinute - events.asr.utcMinute) <= 1;
      if (!retainClose && shadowMinute > events.dhuhr.utcMinute && shadowMinute < events.maghrib.utcMinute) {
        events.asr = event(new Date(shadowMinute * 60000), false);
        trace?.set(events.asr, {
          baseUtcMs: shadowMs, adjustmentMinutes: 0, roundingMs: shadowMinute * 60000 - shadowMs,
          solarDepressionDegrees: null, sunsetIntervalMinutes: null, shadowLengths: factor,
          polarSubstitution: false, twilightLimited: false,
        });
      }
      // During a transition, a missing morning horizon does not establish
      // an evening one. Check each side of the solar day independently.
      const below = (declination: number) => latitude > 0 && latitude - declination > 90 + 50 / 60;
      const dawnSide = below(solar.solar.declination);
      const duskSide = below(solar.nextSolar.declination);
      const wholeNight = dawnSide && duskSide;
      const transition = !red && (options.highLatitude ?? "angle") === "angle" &&
        (dawnSide !== duskSide) && below(Astronomical.interpolate(solar.solar.declination,
          solar.prevSolar.declination, solar.nextSolar.declination, solar.transit / 24));
      if ((red || wholeNight || transition) && !Number.isFinite(solar.sunrise) && !Number.isFinite(solar.sunset) &&
          Math.abs(latitude - solar.solar.declination) > 90) {
        const morning = ms + Math.floor(solar.hourAngle(-18, false) * 3600) * 1000;
        const evening = ms + Math.floor(solar.hourAngle(-18, true) * 3600) * 1000;
        if (Math.round(morning / 60000) < events.sunrise.utcMinute &&
            Math.round(evening / 60000) > events.maghrib.utcMinute) {
          for (const key of ["imsak", "fajr", "isha"] as const) {
            if (transition && !(key === "isha" ? duskSide : dawnSide)) continue;
            const baseUtcMs = key === "isha" ? evening : morning;
            const adjustmentMinutes = key === "imsak" ? -10 : 0;
            const rounded = Math.round(baseUtcMs / 60000) * 60000;
            events[key] = event(new Date(rounded), false, adjustmentMinutes);
            trace?.set(events[key], {
              baseUtcMs, adjustmentMinutes, roundingMs: rounded - baseUtcMs,
              solarDepressionDegrees: 18, sunsetIntervalMinutes: null, shadowLengths: null,
              polarSubstitution: false, twilightLimited: false,
            });
          }
        }
      }
    }
    if (localAsr && latitude >= 55 && candidate === latitude && !events.asr.estimated) {
      // Only bridge a two-minute rounding gap when there is a real local shadow.
      // Never extrapolate a shadow below the horizon or move a proxy event.
      const { ms, solar } = localSolarDay(start, point, offset);
      const factor = shadowLength(params.madhab);
      const moving = ms / 60000 + solar.afternoon(factor) * 60;
      const base = events.asr.utcMinute;
      if (Number.isFinite(moving) && Math.round(moving) === base) {
        const rad = Math.PI / 180;
        const dec = rad * Astronomical.interpolate(solar.solar.declination,
          solar.prevSolar.declination, solar.nextSolar.declination, solar.transit / 24);
        const lat = latitude * rad;
        const altitude = Math.PI / 2 - Math.abs(lat - dec);
        const angle = Math.atan(Math.sin(altitude) / (Math.cos(altitude) + factor * Math.sin(altitude)));
        const cosine = (Math.sin(angle) - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec));
        const fixed = Math.round(ms / 60000 + solar.transit * 60 + 4 * Math.acos(cosine) / rad);
        const step = Math.sign(fixed - base);
        const next = base + step;
        if (angle > rad * 16 / 60 && Math.abs(fixed - base) === 2 && Math.abs(next - moving) <= 1 &&
            events.dhuhr.utcMinute < next && next < events.maghrib.utcMinute &&
            offset(next) === offset(base)) {
          const prior = trace?.get(events.asr);
          events.asr = event(new Date(next * 60000), true);
          if (prior) trace?.set(events.asr, { ...prior, adjustmentMinutes: prior.adjustmentMinutes + step });
        }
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
  const policy = policyFor(options.method.toLowerCase() as Method, options);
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
    const margin = policy.ikhtiyat ?? 0;
    const prayerMinute = (value: number) => policy.directionalRounding ? Math.ceil(value) + margin :
      options.singaporeProfile ? Math.ceil(Math.floor(value * 60) / 60) : Math.round(value);
    const isha = prayerMinute(sunset + (interval ?? duration * portion(policy.isha!)));
    let fajr = prayerMinute(sunrise - duration * portion(policy.fajr));
    // The previous-night trial also applies when the missing morning forced
    // a proxy on the evening date. Use the restored horizons for Fajr only.
    // Isha retains its own rule and the Maghrib margin. Do not turn a short
    // night into a collision or silently override an explicit fraction.
    if (options.moonsightingProfile === "method-2-previous-night" &&
        !Number.isFinite(evening.sunrise) && options.latitude >= 55 && (options.highLatitude ?? "angle") === "angle") {
      const minutes = Math.round(sunrise) - Math.round(sunset);
      if (minutes > 0 && minutes < 1440) {
        const date = new Date(civilStart + 86400000);
        const rise = new Date(ms + 86400000 + Math.floor(morning.sunrise * 3600) * 1000);
        const limit = Astronomical.seasonAdjustedMorningTwilight(
          options.latitude, dayOfYear(date), date.getUTCFullYear(), rise);
        const candidate = Math.round(Math.max(limit.getTime() / 60000, Math.round(sunrise) - minutes / 7));
        if (candidate > isha && candidate < Math.round(sunrise) && candidate >= fajr) fajr = candidate;
      }
    }
    return { sunset: prayerMinute(sunset), sunrise: policy.directionalRounding ? Math.floor(sunrise) - margin : prayerMinute(sunrise), isha, fajr };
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
    if (options.moonsightingProfile && options.latitude > 60 && result.sunrise.estimated &&
        (options.polar ?? "nearest-latitude") === "nearest-latitude" &&
        (options.highLatitude ?? "angle") === "angle" && !prior.events.maghrib.estimated) {
      const { events, details } = explainPrayerEvents(options);
      if (details.sunrise.restoredLocalSunrise && prior.events.isha.utcMinute < events.imsak.utcMinute) {
        result.sunrise = events.sunrise;
        result.fajr = events.fajr;
        result.imsak = events.imsak;
      }
    }
    if (prior.overnight && prior.events.maghrib.estimated) {
      const n = night(yesterday);
      if (checkReminder && n.fajr - 10 <= n.isha) throw new RangeError("local_prayer_night_collision");
      result.sunrise = toEvent(n.sunrise + (policy.sunriseAdjustment ?? 0), false);
      result.fajr = toEvent(n.fajr, true);
      result.imsak = toEvent(n.fajr - 10, true);
    }
  }
  return result;
}

// The checked API can drop the advance reminder. Compute the same evening
// independently on both calls, even if the following day uses a proxy.
function checkedMoonEvening(q: PrayerOptions, evening: PrayerEvents) {
  if (evening.maghrib.estimated || !evening.isha.estimated) return;
  const point = new Coordinates(q.latitude, q.longitude);
  const { ms, solar } = localSolarDay(calendarDay(q.date), point, offsetResolver(q.timezone));
  const next = new SolarTime(new Date(ms + 86400000), point);
  const rise = ms / 60000 + 1440 + Math.round(next.sunrise * 60);
  const set = ms / 60000 + Math.round(solar.sunset * 60);
  const night = rise - set;
  const minimum = MIN_PRAYER_GAP_MS / 60000;
  if (Number.isFinite(next.sunset) || !Number.isFinite(night) || night <= 0 || Math.round(night / 7) >= minimum ||
      evening.maghrib.utcMinute !== set + 3 || evening.isha.utcMinute < rise ||
      q.latitude + Math.min(next.prevSolar.declination, next.solar.declination,
        next.nextSolar.declination) <= 84) return;
  if (night <= 2 * minimum) return { rise, fits: false };
  evening.isha = localAdjustment(q.date, q.timezone)({ utcMinute: set }, minimum);
  return { rise, fits: true };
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
  if (options.latitude > 60 && options.method.toLowerCase() === "moonsighting" &&
      (options.polar ?? "nearest-latitude") === "nearest-latitude" &&
      (options.highLatitude ?? "angle") === "angle" &&
      ["general-standard", "white-standard", "method-0", "method-1"].includes(options.moonsightingProfile ?? "")) {
    checkedMoonEvening(options, events);
    const night = checkedMoonEvening(previous, prior);
    if (night) {
      if (!night.fits) throw new RangeError("local_prayer_night_collision");
      const shift = localAdjustment(options.date, options.timezone);
      const horizon = { utcMinute: night.rise };
      const dawn = shift(horizon, -MIN_PRAYER_GAP_MS / 60000);
      if (events.fajr.estimated && (events.fajr.utcMinute >= night.rise ||
          events.fajr.utcMinute <= prior.isha.utcMinute)) {
        events.sunrise = { ...shift(horizon, 0), estimated: false };
        events.fajr = dawn;
        events.imsak = shift(dawn, -10);
      }
    }
    validateSchedule(events);
  }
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
  if (options.diyanetSouthernTwilight && profile !== "solar-17")
    throw new RangeError("Southern twilight requires the 17 degree Isha policy");
  const start = calendarDay(options.date) / 60000;
  if (experimentalZone?.zone !== timezone)
    experimentalZone = { zone: timezone, resolve: offsetResolver(timezone) };
  const offset = experimentalZone.resolve;
  // Clock minutes use the UTC day containing mean solar noon. At negative
  // longitudes across the date line, noon is near the end of that day.
  // For the fixed world calculation sample the Sun near that transit.
  const day = world ? worldSolarDay(start, longitude, offset) : start / 1440;
  const sampleDay = world && profile === "solar-17" && longitude < 0 && day + 1 === start / 1440
    ? day + 1 : day;
  let minutes: number[];
  let proxyLatitude: number | undefined;
  try {
    const autumn = options.diyanetDawnTransition === "autumn-retain-close"
      ? "retain-close" : options.diyanetDawnTransition === "autumn-dawn";
    const combined = options.diyanetDawnTransition === "moving-sun-first" || !!autumn;
    minutes = experimentalMinutes(day, latitude, longitude, turkey, profile, seasonal,
      options.diyanetDawnTransition === "pre-midnight" || combined ? offset : undefined,
      options.diyanetDawnTransition === "moving-sun" || combined, sampleDay, autumn);
  } catch (error) {
    if (options.diyanetSouthernTwilight && error instanceof RangeError && error.message === "local_prayer_unresolved") {
      minutes = southernTwilight(day, latitude, longitude);
    } else {
      if (!world || turkey || options.polar !== "nearest-latitude" ||
          !(error instanceof RangeError) || error.message !== "local_prayer_unresolved") throw error;
      // Keep longitude, date, and country angle. Require all six solar events
      // at a single latitude, without borrowing another country's calendar.
      const solar = profile === "solar-17" ? "solar-17" : "solar-16";
      let distance = 1;
      for (;;) {
        proxyLatitude = Math.sign(latitude) * Math.max(0, Math.abs(latitude) - distance++);
        try {
          minutes = experimentalMinutes(day, proxyLatitude, longitude, false, solar, undefined, undefined, false, sampleDay);
          break;
        } catch (candidate) {
          if (!proxyLatitude || !(candidate instanceof RangeError) ||
              candidate.message !== "local_prayer_unresolved") throw candidate;
        }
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

/**
 * Calculate one Malaysian zone from caller-supplied reference points.
 * Jurnal Falak 1 (2015), p. 78. Select the earliest sunrise and the
 * latest prayer starts. No zone boundaries or official points are inferred.
 */
export function calculateJakimZoneEvents(options: {
  date: string;
  points: readonly Pick<PrayerOptions, "latitude" | "longitude">[];
  jakimRegion?: "kelantan";
}): PrayerEvents {
  if (!Array.isArray(options.points) || options.points.length === 0)
    throw new RangeError("Missing JAKIM reference points");
  let result: PrayerEvents | undefined;
  for (const point of options.points) {
    if (!point) throw new RangeError("Invalid JAKIM reference point");
    const events = calculatePrayerEvents({
      date: options.date, latitude: point.latitude, longitude: point.longitude,
      method: "jakim", timezone: "Asia/Kuala_Lumpur", jakimRegion: options.jakimRegion,
    });
    if (!sameDay(events) || Object.values(events).some(e => e.estimated))
      throw new RangeError("JAKIM zone requires local same-day events");
    if (!result) {
      result = events;
      continue;
    }
    for (const key of Object.keys(events) as (keyof PrayerEvents)[]) {
      const diff = events[key].utcMinute - result[key].utcMinute;
      if (key === "sunrise" ? diff < 0 : diff > 0) result[key] = events[key];
    }
  }
  return validateSchedule(result!);
}

// Candidate points from Batoul Apps Adhan 36363155, References/Malaysia.
// WLY02 is also verified in other years. No automatic location mapping.
const malaysia2026 = {
  // JUPEM Almanak Falak Syarie Malaysia 2025, section 9. Only zones
  // separately verified against the full 2026 e-Solat series are included.
  JHR03: [[1 + 39/60, 103 + 12/60]],
  JHR04: [[2 + 16/60, 102 + 32/60]],
  KDH01: [[6 + 32/60 + 30/3600, 100 + 22/60 + 30/3600],
    [6 + 28/60 + 30/3600, 100 + 36/60 + 30/3600],
    [6 + 13/60 + 30/3600, 100 + 35/60 + 30/3600],
    [6 + 6/60 + 30/3600, 100 + 39/60],
    [6 + 5/60, 100 + 29/60],
    [5 + 58/60 + 30/3600, 100 + 21/60],
    [6 + 11/60, 100 + 15/60 + 30/3600],
    [6 + 15/60, 100 + 11/60 + 30/3600]],
  NGS03: [[2 + 52/60, 101 + 45/60 + 7/3600],
    [2 + 25/60 + 44/3600, 102 + 1/60 + 32/3600],
    [2 + 36/60 + 24/3600, 101 + 42/60 + 12/3600],
    [2 + 50/60 + 31/3600, 102 + 3/60 + 59/3600]],
  PHG02: [[3 + 5/60, 102 + 47/60]],
  PRK02: [[4 + 53/60 + 30/3600, 101 + 27/60 + 10/3600], [4 + 31/60 + 22/3600, 100 + 44/60 + 25/3600]],
  PRK05: [[3 + 43/60 + 8/3600, 101 + 15/60 + 24/3600], [4 + 11/60 + 40/3600, 100 + 32/60 + 18/3600]],
  PRK06: [[5 + 15/60 + 52/3600, 100 + 57/60], [5 + 5/60 + 12/3600, 100 + 21/60 + 38/3600]],
  SBH01: [[5 + 30/60, 117 + 48/60]],
  SBH04: [[4 + 25/60, 117 + 30/60]],
  SWK02: [[3 + 53/60, 113 + 43/60]],
  SWK04: [[2 + 50/60, 111 + 42/60]],
  SWK06: [[1 + 47/60, 111 + 7/60]],
  WLY02: [[5 + 13/60 + 35/3600, 115 + 7/60 + 42/3600], [5 + 16/60 + 32/3600, 115 + 18/60 + 50/3600]],
  MLK01: [[2 + 23/60, 101 + 59/60]],
  SWK08: [[1 + 49/60, 109 + 46/60]],
  KTN01: [[6 + 1/60, 101 + 59/60]],
  KTN02: [[4 + 57/60, 101 + 30/60]],
  JHR02: [[1 + 43/60, 103 + 32/60]],
  SBH07: [[5 + 44/60, 115 + 56/60]],
  PLS01: [[6 + 25/60 + 22/3600, 100 + 7/60 + 15/3600]],
  TRG01: [[5 + 15/60, 102 + 58/60]],
  PNG01: [[5 + 32/60 + 57/3600, 100 + 10/60 + 38/3600],
    [5 + 28/60 + 37/3600, 100 + 10/60 + 38/3600],
    [5 + 17/60 + 4/3600, 100 + 10/60 + 38/3600],
    [5 + 16/60, 100 + 11/60 + 9/3600],
    [5 + 8/60 + 12/3600, 100 + 33/60 + 36/3600]],
} as const;

// Zero-based starts of Malaysian Hijri months, clipped at both civil year
// boundaries. Cross-checked against the other JAKIM zones in the archive.
// These are dates only. No published prayer times enter the calculation.
const kedahMonths: Readonly<Record<number, readonly number[]>> = {
  2023: [0, 22, 52, 81, 111, 140, 170, 199, 229, 259, 288, 318, 347, 365],
  2024: [0, 12, 41, 71, 100, 130, 159, 188, 218, 248, 277, 307, 337, 366],
  2025: [0, 30, 60, 89, 118, 148, 177, 206, 236, 265, 295, 325, 355, 365],
  2026: [0, 19, 49, 79, 108, 137, 167, 196, 225, 255, 284, 314, 344, 365],
};
const kedah02 = [
  [6 + 6.5/60, 100 + 39/60], [5 + 58.5/60, 100 + 21/60],
  [6 + 2/60, 100 + 23.5/60], [5 + 59/60, 100 + 42/60],
  [5 + 49/60, 100 + 38/60], [5 + 38/60, 100 + 40/60],
  [5 + 35/60, 100 + 20.5/60], [5 + 47/60, 100 + 21.5/60],
] as const;
// JUPEM 2025, p. 176. Row 27 is repeated with identical coordinates.
const kedah05 = [
  [5 + 26/60, 100 + 52/60], [5 + 30/60, 100 + 43/60],
  [5 + 20/60, 100 + 44.5/60], [5 + 4.5/60, 100 + 33/60],
  [5 + 8/60, 100 + 29/60 + 20/3600], [5 + 15/60, 100 + 32.5/60],
  [5 + 33/60, 100 + 32/60],
] as const;
type KedahZone = "KDH02" | "KDH05";
type KedahPoints = typeof kedah02 | typeof kedah05 | typeof malaysia2026.KDH01;
const kedahPoints = (pairs: KedahPoints) => pairs.map(([latitude, longitude]) => ({latitude, longitude}));
// One cache per zone, each bounded by the 52 civil-year month segments.
const kedahOffsets = {
  KDH02: new Map<number, {asr: number, fajr: number}>(),
  KDH05: new Map<number, {asr: number, fajr: number}>(),
};
function kedahHistorical(date: string, zone: KedahZone): PrayerEvents {
  if (typeof date !== "string" || !/^202[3-6]-/.test(date))
    throw new RangeError(zone + " requires 2023–26");
  const stamp = calendarDay(date);
  const year = new Date(stamp).getUTCFullYear();
  const start = Date.UTC(year, 0, 1);
  const bounds = kedahMonths[year];
  const end = bounds.findIndex(day => day > (stamp - start) / 86400000);
  const first = start + bounds[end - 1] * 86400000;
  const kulim = zone === "KDH05";
  const local = kedahPoints(kulim ? kedah05 : kedah02), base = kedahPoints(malaysia2026.KDH01);
  const cache = kedahOffsets[zone];
  let adjustment = cache.get(first);
  if (!adjustment) {
    let asr = -Infinity, fajr = -Infinity;
    for (let t = first; t < start + bounds[end] * 86400000; t += 86400000) {
      const current = new Date(t);
      const time = (hour: number) => new TimeComponents(hour)
        .utcDate(year, current.getUTCMonth(), current.getUTCDate()).getTime();
      const latest = (points: typeof local) => {
        let afternoon = -Infinity, dawn = -Infinity;
        for (const point of points) {
          const solar = new SolarTime(current, point);
          afternoon = Math.max(afternoon, time(solar.afternoon(1)));
          if (kulim) dawn = Math.max(dawn, time(solar.hourAngle(-18, false)));
        }
        return {afternoon, dawn};
      };
      const a = latest(local), b = latest(base);
      asr = Math.max(asr, a.afternoon - b.afternoon);
      if (kulim) fajr = Math.max(fajr, a.dawn - b.dawn);
    }
    adjustment = {asr, fajr: kulim ? fajr : 0};
    cache.set(first, adjustment);
  }
  const events = calculateJakimZoneEvents({date, points: local});
  const reference = calculateJakimZoneEvents({date, points: base});
  const shift = localAdjustment(date, "Asia/Kuala_Lumpur");
  const minutes = Math.round(adjustment.asr / 60000);
  // For KDH05 a difference within one second of half a minute is ambiguous.
  // Keep the daily result in that case. KDH02 keeps its existing Asr rule.
  if (!kulim || Math.abs(adjustment.asr - minutes * 60000) < 29000)
    events.asr = shift(reference.asr, minutes);
  if (kulim) {
    const dawn = shift(reference.fajr, Math.round(adjustment.fajr / 60000));
    if (dawn.utcMinute > events.fajr.utcMinute) {
      events.fajr = dawn;
      events.imsak = shift(dawn, -10);
    }
  }
  return validateSchedule(events);
}

// The federal Labuan sheet repeats Isha in the Maghrib column all through
// August 2018. Support only the independently verified months of that year.
const labuanDates = /^(2018-(?!08-)|2019-|202[0-6]-)/;

/**
 * WLY01 from 2014, WLY02 from 2018 except August 2018, KTN01–02 in 2018–26 except 1–23 April 2020 for KTN02, SGR01–03, KDH02 and KDH05 from 2023. SGR01 also supports 2018–21.
 * All twenty other supported zones cover 2025–26.
 * In WLY01 and SGR01 the third point approximates Tanjung Rhu, not a certified
 * survey mark. Never infer a zone from a coordinate or reuse it after 2026.
 */
export function calculateJakimHistoricalZone(options: {
  date: string;
  zone: KedahZone | "WLY01" | "SGR01" | "SGR02" | "SGR03" | keyof typeof malaysia2026;
  /** Explicit summit exception printed in all twelve SGR03 calendars for 2026. */
  site?: "bukit-jugra-summit";
}): PrayerEvents {
  const { date, zone, site } = options;
  if (site !== undefined && (site !== "bukit-jugra-summit" || zone !== "SGR03" || !/^2026-/.test(date)))
    throw new RangeError("Bukit Jugra summit requires SGR03 in 2026");
  if (zone === "KDH02" || zone === "KDH05") return kedahHistorical(date, zone);
  if (typeof zone === "string" && Object.hasOwn(malaysia2026, zone)) {
    const allowed = zone === "WLY02" ? labuanDates :
      zone === "KTN01" || zone === "KTN02" ? /^(201[89]|202[0-6])-/ :
      /^202[56]-/;
    if (!allowed.test(date)) throw new RangeError("Unsupported year for this Malaysian zone");
    // The Jeli archive switches on 1 April, before the state-wide ruling.
    if (zone === "KTN02" && date >= "2020-04-01" && date < "2020-04-24")
      throw new RangeError("KTN02 Fajr is disputed for 1–23 April 2020");
    const refs = malaysia2026[zone as keyof typeof malaysia2026];
    const points = refs.map(([latitude, longitude]) => ({latitude, longitude}));
    if (zone === "WLY02") return historicalMalaysiaDawn(date, zone, points);
    const kelantan = zone === "KTN01" || zone === "KTN02";
    const events = calculateJakimZoneEvents({ date, points, jakimRegion: kelantan ? "kelantan" : undefined });
    // Before the 2020 change Kelantan used 19° even after the federal
    // November 2019 transition. The new state rule starts on 24 April.
    return kelantan && date < "2020-04-24" ? historicalDawnAtAngle(date, points, events, 19) : events;
  }
  // The regional and national 2022 SGR01 sunrise series diverges from
  // the tested three-point rule. Do not interpolate across that year.
  const allowed = zone === "WLY01" ? /^(201[4-9]|202[0-6])-/ :
    zone === "SGR01" ? /^(201[89]|202[013-6])-/ : /^202[3-6]-/;
  if ((zone !== "WLY01" && zone !== "SGR01" && zone !== "SGR02" && zone !== "SGR03") || !allowed.test(date))
    throw new RangeError("Unsupported historical Malaysian zone or year");
  if (zone === "SGR02" || zone === "SGR03") {
    // FAQ western reference with the eastern boundary of each constituent
    // district. The summit instruction for Bukit Jugra is site-specific.
    const points = zone === "SGR02"
      ? [[3 + 49/60, 100 + 49/60], malaysia2027["sabak-bernam"][1], malaysia2027["kuala-selangor"][1]]
      : [[3 + 1/60, 101 + 15/60], malaysia2027.klang[1], malaysia2027["kuala-langat"][1]];
    const events = calculateJakimZoneEvents({date, points: points.map(
      ([latitude, longitude]) => ({latitude, longitude})
    )});
    if (site === undefined) return events;
    const shift = localAdjustment(date, "Asia/Kuala_Lumpur");
    return validateSchedule({
      ...events, sunrise: shift(events.sunrise, -1), maghrib: shift(events.maghrib, 1),
    });
  }
  const points = [
    { latitude: 3 + 44 / 60 + 30 / 3600, longitude: 101 + 23 / 60 + 3 / 3600 },
    zone === "WLY01"
      ? { latitude: 3 + 11 / 60 + 18 / 3600, longitude: 101 + 45 / 60 + 25 / 3600 }
      : { latitude: 2 + 56 / 60 + 24 / 3600, longitude: 101 + 54 / 60 + 41 / 3600 },
    { latitude: 2 + 38 / 60 + 5.1 / 3600, longitude: 101 + 37 / 60 + 35.6 / 3600 },
  ];
  // Federal archive replay only. Gedangsa alone matches 2014–15.
  // Include Keramat Wangsa from 2016 and the southern point from 2019.
  if (zone === "WLY01" && date < "2019-01-01")
    return historicalMalaysiaDawn(date, zone, points.slice(0, date < "2016-01-01" ? 1 : 2));
  return historicalMalaysiaDawn(date, zone, points);
}

function historicalMalaysiaDawn(date: string, zone: "WLY01" | "WLY02" | "SGR01",
  points: readonly {latitude: number; longitude: number}[]): PrayerEvents {
  const events = calculateJakimZoneEvents({ date, points });
  // Selangor’s notice takes effect one day after the e-Solat change.
  // Restrict the earlier 20° rule to this historical option.
  if (date >= (zone === "SGR01" ? "2019-11-29" : "2019-11-30")) return events;
  return historicalDawnAtAngle(date, points, events, 20);
}

function historicalDawnAtAngle(date: string, points: readonly {latitude: number; longitude: number}[],
  events: PrayerEvents, depression: 19 | 20): PrayerEvents {
  const start = calendarDay(date);
  const dawn = Math.max(...points.map(point => {
    const utcHours = new SolarTime(new Date(start), point).hourAngle(-depression, false);
    return Math.ceil(Math.floor(utcHours * 3600) / 60);
  }));
  return estimatedDawn(events, start, dawn, offsetResolver("Asia/Kuala_Lumpur"));
}

// Do not infer zone membership for GPS coordinates or other catalogs.
// Review the identity and district again if a point moves.
const malaysiaCatalog = {
  "365FH": ["KDH05", 5.388635, 100.56181, "Asia/Kuala_Lumpur"],
  "36NKC": ["SBH01", 5.865902, 118.068549, "Asia/Kuching"],
  "5AHSG": ["KDH02", 5.64643, 100.497881, "Asia/Kuala_Lumpur"],
  "5U7J7": ["WLY01", 3.160318, 101.691466, "Asia/Kuala_Lumpur"],
  "6R9LM": ["SBH07", 5.999236, 116.108811, "Asia/Kuching"],
  "724BC": ["JHR02", 2.4312, 103.8405, "Asia/Kuala_Lumpur"],
  "7SK2Y": ["PHG02", 3.821272, 103.300726, "Asia/Kuala_Lumpur"],
  "7ZSHF": ["SWK04", 2.301377, 111.85227, "Asia/Kuching"],
  "86Q2D": ["JHR03", 2.026504, 103.321277, "Asia/Kuala_Lumpur"],
  "9NR94": ["MLK01", 2.196, 102.2405, "Asia/Kuala_Lumpur"],
  "BWWLT": ["PNG01", 5.41123, 100.33543, "Asia/Kuala_Lumpur"],
  "D2ZTF": ["SGR03", 3.106163, 101.399359, "Asia/Kuala_Lumpur"],
  "D6UV8": ["PRK02", 4.614741, 101.097356, "Asia/Kuala_Lumpur"],
  "DARKA": ["NGS03", 2.707079, 101.95169, "Asia/Kuala_Lumpur"],
  "FHZYG": ["PNG01", 5.407652, 100.308282, "Asia/Kuala_Lumpur"],
  "G6G6K": ["JHR02", 1.4655, 103.7578, "Asia/Kuala_Lumpur"],
  "JMXW3": ["PRK02", 4.474613, 101.045209, "Asia/Kuala_Lumpur"],
  "KR8QD": ["PLS01", 6.437569, 100.197889, "Asia/Kuala_Lumpur"],
  "M4NPY": ["PRK05", 4.02024, 101.0307, "Asia/Kuala_Lumpur"],
  "MS27B": ["KDH01", 6.12437, 100.368141, "Asia/Kuala_Lumpur"],
  "MX4PP": ["JHR04", 2.061092, 102.596266, "Asia/Kuala_Lumpur"],
  "NWQGD": ["JHR04", 2.519529, 102.818522, "Asia/Kuala_Lumpur"],
  "PLL9H": ["KTN01", 6.04861, 102.273206, "Asia/Kuala_Lumpur"],
  "R64ZK": ["JHR04", 1.846733, 102.904506, "Asia/Kuala_Lumpur"],
  "SLKGC": ["WLY02", 5.2831, 115.220575, "Asia/Kuching"],
  "TWZ4X": ["TRG01", 5.325386, 103.090928, "Asia/Kuala_Lumpur"],
  "VGY8A": ["SWK08", 1.540847, 110.353696, "Asia/Kuching"],
  "XN98D": ["SWK06", 1.21667, 111.5, "Asia/Kuching"],
  "XP4MA": ["SBH04", 4.264246, 117.910041, "Asia/Kuching"],
  "Y25F9": ["SWK02", 4.464737, 114.026084, "Asia/Kuching"],
  "Z6EGA": ["PRK06", 4.832926, 100.708101, "Asia/Kuala_Lumpur"],
} as const;

/** Reviewed catalog zones for 2025–26. Earlier coverage starts in 2014 for Kuala Lumpur, 2018 for Labuan (except August 2018), 2022 for Kota Bharu and 2023 for Klang, Sungai Petani and Kulim. */
export function calculateJakimCatalogTrial({ date, location }: {
  date: string;
  location: CatalogLocation;
}) {
  const zone = reviewedMalaysiaZone(location);
  const supported = zone === "WLY01" ? /^(201[4-9]|202[0-6])-/
    : zone === "WLY02" ? labuanDates
    : zone === "KTN01" ? /^202[2-6]-/
    : zone === "SGR03" || zone === "KDH02" || zone === "KDH05" ? /^202[3-6]-/ : /^202[56]-/;
  if (typeof date !== "string" || !supported.test(date))
    throw new RangeError("Unsupported JAKIM catalog year for this zone");
  return { zone, events: calculateJakimHistoricalZone({ date, zone }) };
}

function reviewedMalaysiaZone(location: CatalogLocation) {
  if (!location || typeof location.id !== "string" || !Object.hasOwn(malaysiaCatalog, location.id))
    throw new RangeError("Unsupported JAKIM catalog location");
  const [zone, lat, lon, tz] = malaysiaCatalog[location.id as keyof typeof malaysiaCatalog];
  if (location.countryCode !== "MY" || location.latitude !== lat || location.longitude !== lon || location.timezone !== tz)
    throw new RangeError("JAKIM catalog location mismatch");
  return zone;
}

/** The 2027 district split requires a separate identity check. Never transfer SGR03 as a whole. */
export function calculateJakim2027CatalogTrial({ date, location }: {
  date: string;
  location: CatalogLocation;
}) {
  const prior = reviewedMalaysiaZone(location);
  const area = location.id === "D2ZTF" && prior === "SGR03" ? "klang"
    : hasVerified2027Zone(prior) ? prior : undefined;
  if (!area) throw new RangeError("Unsupported 2027 Malaysian catalog location");
  return { area, events: calculateJakim2027Trial({date, area}) };
}

function localAdjustment(date: string, timezone: string | OffsetResolver) {
  const offset = offsetResolver(timezone);
  const start = calendarDay(date) / 60000;
  return function shift(event: Pick<PrayerEvent, "utcMinute">, adjustment: number): PrayerEvent {
    const utcMinute = event.utcMinute + adjustment;
    const relative = utcMinute + offset(utcMinute) - start;
    return { utcMinute, time: new Date(relative * 60000).toISOString().slice(11, 16),
      dayOffset: Math.floor(relative / 1440), estimated: true };
  };
}

/** Reference coordinates, first year and Dhuhr allowance in seconds from
 * page 13 of each Dawat-e-Islami perpetual timetable. */
const dawatSites = {
  karachi: [24 + 53/60 + 41/3600, 67 + 3/60 + 41/3600, 2008, 28],
  "rawalpindi-islamabad": [33 + 38/60 + 39/3600, 73 + 4/60 + 12/3600, 2010, 32],
  faisalabad: [31 + 24/60 + 58/3600, 73 + 4/60 + 31/3600, 2010, 16],
  gujranwala: [32 + 8/60 + 59/3600, 74 + 11/60 + 30/3600, 2010, 20],
  lahore: [31 + 32/60 + 40/3600, 74 + 21/60 + 2/3600, 2010, 28],
  multan: [30 + 11/60 + 57/3600, 71 + 28/60 + 18/3600, 2010, 20],
  hyderabad: [25 + 23/60 + 23/3600, 68 + 22/60 + 46/3600, 2010, 16],
  quetta: [30 + 10/60 + 58/3600, 66 + 59/60 + 56/3600, 2011, 12],
} as const;

/** Estimated Dhuhr only. The latest transit over the stated 26-year
 * period is inferred. Return the nearest minute in Asia/Karachi civil
 * time, including historical DST. Never selected by the Karachi method. */
export function calculateDawatDhuhrTrial({ date, site }: {
  date: string;
  site: keyof typeof dawatSites;
}): PrayerEvent {
  if (typeof site !== "string" || !Object.hasOwn(dawatSites, site))
    throw new RangeError("Unknown Dawat timetable site");
  const [latitude, longitude, start, seconds] = dawatSites[site];
  const ms = calendarDay(date);
  const day = new Date(ms);
  const year = day.getUTCFullYear();
  if (year < start || year >= start + 26)
    throw new RangeError("Date outside Dawat timetable period");
  const month = day.getUTCMonth();
  const point = new Coordinates(latitude, longitude);
  let latest = -Infinity;
  for (let y = start; y < start + 26; y++) {
    const candidate = new Date(Date.UTC(y, month, day.getUTCDate()));
    if (candidate.getUTCMonth() !== month) continue; // Feb 29 in a common year
    latest = Math.max(latest, new SolarTime(candidate, point).transit);
  }
  const utcMinute = ms / 60000 + Math.round(latest * 60 + seconds / 60);
  return localAdjustment(date, "Asia/Karachi")({ utcMinute }, 0);
}

/** Qatar Calendar House comparison at NPZJS. The Dhuhr margin is empirical.
 * January 2025 through the last reviewed day of Jumada II 1448 only.
 */
export function calculateDohaTimetableTrial({ date, madhab = "standard" }: {
  date: string; madhab?: "standard" | "hanafi";
}): PrayerEvents {
  calendarDay(date);
  if (date < "2025-01-01" || date > "2026-12-09")
    throw new RangeError("Doha trial requires a studied calendar date");
  const timezone = "Asia/Qatar";
  const events = localCatalogEvents("NPZJS", {
    date, madhab, latitude: 25.251557, longitude: 51.564826, timezone, countryCode: "QA", method: "qatar",
  });
  if (date < "2025-06-26") return events;
  return validateSchedule({ ...events, dhuhr: localAdjustment(date, timezone)(events.dhuhr, 1) });
}

/** Local comparison with Al-Ummah, Munich. Only the MWL angles are confirmed
 * by the publisher. The seventh and the two margins are empirical.
 * The printed Asr agrees with Hanafi. Require the caller's choice explicitly.
 */
export function calculateMunichTimetableTrial({date, madhab}: {
  date: string; madhab: "standard" | "hanafi";
}): PrayerEvents {
  const timezone = "Europe/Berlin";
  const shift = localAdjustment(date, timezone);
  if (date < "2026-12-01" || date > "2028-12-31" || (madhab !== "standard" && madhab !== "hanafi"))
    throw new RangeError("Munich trial requires December 2026 through 2028 and an explicit Asr choice");
  const point = calculatePrayerEvents({
    date, latitude: 48.152126, longitude: 11.544467, timezone,
    method: "mwl", madhab, highLatitude: "seventh",
  });
  return validateSchedule({...point, dhuhr: shift(point.dhuhr, 3), maghrib: shift(point.maghrib, 2)});
}

/** London M25 timetable trial. Local, empirical twilight intervals. No MWL option changes. */
export function calculateLondonTimetableTrial({date, madhab = "standard"}: {
  date: string; madhab?: "standard" | "hanafi";
}): PrayerEvents {
  const start = calendarDay(date);
  if (date < "2023-01-01" || date > "2032-12-31" || (madhab !== "standard" && madhab !== "hanafi"))
    throw new RangeError("London trial requires 2023–32 and standard or hanafi Asr");
  const { dawn, dusk } = londonTwilight(start);
  const timezone = "Europe/London";
  const shift = localAdjustment(date, timezone);
  let sunrise: PrayerEvent, dhuhr: PrayerEvent, asr: PrayerEvent, maghrib: PrayerEvent;
  if (date < "2027-01-01") {
    // Model the earlier M25 timetable with moving solar events and no Asr margin.
    const raw = calculatePrayerEvents({date, madhab, latitude: 51.5073, longitude: -0.12755, timezone, method: "mwl"});
    sunrise = shift(raw.sunrise,-3);
    dhuhr = shift(raw.dhuhr,5);
    asr = raw.asr;
    maghrib = shift(raw.maghrib,3);
  } else {
    const solar = londonSolar(start, madhab === "hanafi");
    const local = (minute: number) => shift({utcMinute:start/60000 + minute},0);
    sunrise = local(solar.sunrise);
    dhuhr = local(solar.dhuhr);
    asr = local(solar.asr);
    maghrib = local(solar.maghrib);
  }
  const fajr = shift(sunrise,-dawn);
  return validateSchedule({imsak:shift(fajr,-10),fajr,sunrise,dhuhr,asr,maghrib,isha:shift(maghrib,dusk)});
}

/**
 * Amman/Zarqa local timetable trial. Map proxies for Marka and Sweileh.
 * The two margins are empirical and are not national Jordan defaults.
 * Use for recent local comparisons only. The 1982 Amman calendar used
 * a single reference point and does not support these horizon margins.
 */
export function calculateAmmanTimetableTrial({ date, madhab = "standard", mode = "two-point" }: {
  date: string;
  madhab?: "standard" | "hanafi";
  /** Use only the inferred timetable sunrise and keep Amman city times otherwise. */
  mode?: "two-point" | "sunrise-only";
}): PrayerEvents {
  if (mode !== "two-point" && mode !== "sunrise-only") throw new RangeError("Invalid Amman trial mode");
  if (mode === "sunrise-only" && !/^202[5-7]-/.test(date))
    throw new RangeError("Amman sunrise trial requires 2025 through 2027");
  const local = { date, madhab, method: "jordan" as const, timezone: "Asia/Amman" };
  const east = calculatePrayerEvents({ ...local, latitude: 31.98333, longitude: 35.98333 });
  const shift = localAdjustment(date, local.timezone);
  if (mode === "sunrise-only") {
    const city = calculatePrayerEvents({ ...local, latitude: 31.95522, longitude: 35.94503 });
    return validateSchedule({ ...city, sunrise: shift(east.sunrise, -6) });
  }
  const west = calculatePrayerEvents({ ...local, latitude: 32.025, longitude: 35.8381 });
  return validateSchedule({
    imsak: east.imsak, fajr: east.fajr, sunrise: shift(east.sunrise, -6),
    dhuhr: west.dhuhr, asr: west.asr, maghrib: shift(west.maghrib, 1), isha: west.isha,
  });
}

/**
 * Local Ocean County calendar trial, Toms River, NJ. The fixed-declination
 * estimate can choose between adjacent minutes only inside 55 seconds
 * of the moving one-shadow crossing. This is not a general ISNA policy.
 */
export function calculateOceanCountyTimetableTrial({ date }: { date: string }): PrayerEvents {
  if (!/^202[567]-/.test(date)) throw new RangeError("Ocean County trial requires 2025–27");
  const point = { latitude: 40.03820, longitude: -74.24386 };
  const timezone = "America/New_York";
  const events = calculatePrayerEvents({ ...point, date, method: "isna", timezone });
  const start = calendarDay(date);
  const solar = new SolarTime(new Date(start), point);
  const radians = Math.PI / 180;
  const phi = point.latitude * radians;
  const delta = solar.solar.declination * radians;
  const altitude = Math.atan(1 / (1 + Math.tan(Math.abs(phi - delta))));
  const angle = Math.acos((Math.sin(altitude) - Math.sin(phi) * Math.sin(delta)) /
    (Math.cos(phi) * Math.cos(delta)));
  const fixed = Math.round(solar.transit * 60 + 4 * angle / radians);
  const physical = solar.afternoon(1) * 60;
  const minute = Math.max(Math.ceil(physical - 55 / 60), Math.min(Math.floor(physical + 55 / 60), fixed));
  const utcMinute = start / 60000 + minute;
  if (utcMinute === events.asr.utcMinute) return events;
  const relative = minute + offsetResolver(timezone)(utcMinute);
  const asr = { utcMinute, time: new Date(relative * 60000).toISOString().slice(11, 16),
    dayOffset: Math.floor(relative / 1440), estimated: true };
  return validateSchedule({ ...events, asr });
}

/**
 * Retrospective Singapore timetable trial at the calendar comparison point.
 * MUIS supplies the local fasting dates. The 2025 Asr rule is empirical.
 */
export function calculateSingaporeTimetableTrial({ date }: { date: string }): PrayerEvents {
  const ms = calendarDay(date);
  const year = date.slice(0, 4);
  const range = new Map([
    ["2023", ["03-23", "04-22"]],
    ["2024", ["03-12", "04-10"]], ["2025", ["03-02", "03-31"]],
    ["2026", ["02-19", "03-21"]], ["2027", ["02-08", "03-10"]],
  ]).get(year);
  if (!range) throw new RangeError("Singapore trial requires 2023–27");
  const point = { latitude: 1.28967, longitude: 103.85007 };
  const timezone = "Asia/Singapore";
  const fasting = date.slice(5) >= range[0]! && date.slice(5) < range[1]!;
  const events = calculatePrayerEvents({
    ...point, timezone, date, method: "singapore",
    singaporeProfile: fasting ? "upward-iftar" : "upward",
  });
  const shift = localAdjustment(date, timezone);
  if (fasting) events.maghrib = shift(events.maghrib, 0);
  if (year === "2025") {
    // Compare relative UTC minutes only. Never copy yesterday's civil date.
    const previous = new SolarTime(new Date(ms - 86400000), point);
    const hint = Math.round(previous.afternoon(1) * 60);
    if (hint > events.asr.utcMinute - ms / 60000) events.asr = shift(events.asr, 1);
  }
  return validateSchedule(events);
}

/**
 * Research replay at three INM reference points. The choice of affected
 * events is empirical. These heights are not measurements of the skyline.
 */
export function calculateTunisiaTimetableTrial({ date, site, madhab = "standard" }: {
  date: string; site: "gafsa" | "bizerte" | "kairouan"; madhab?: "standard" | "hanafi";
}): PrayerEvents {
  calendarDay(date);
  if (date < "2025-01-01" || date > (site === "gafsa" ? "2027-12-31" : "2026-12-31"))
    throw new RangeError("Tunisia trial requires 2025 or 2026, or 2027 for Gafsa");
  const stations = {
    gafsa: { latitude: 34.421, longitude: 8.787, height: 314 },
    bizerte: { latitude: 37.276, longitude: 9.873, height: 3 },
    kairouan: { latitude: 35.677, longitude: 10.097, height: 68 },
  };
  if (typeof site !== "string" || !Object.hasOwn(stations, site))
    throw new RangeError("Unknown Tunisia trial site");
  const { latitude, longitude, height } = stations[site];
  const timezone = "Africa/Tunis";
  const events = calculatePrayerEvents({ date, latitude, longitude, timezone, method: "tunisia", madhab });
  // The Kairouan 2025 sample tracks all four crossings. In 2026
  // its solar table and twilight track the unmodified horizon.
  return tunisiaHorizon(events, date, latitude, longitude, height, site === "kairouan" && date.startsWith("2026-"));
}

function tunisiaHorizon(events: PrayerEvents, date: string, latitude: number, longitude: number,
  height: number, eveningOnly: boolean): PrayerEvents {
  const ms = calendarDay(date);
  const solar = new SolarTime(new Date(ms), { latitude, longitude });
  const dip = Math.acos(6371000 / (6371000 + height)) * 180 / Math.PI;
  const shift = localAdjustment(date, "Africa/Tunis");
  for (const key of ["fajr", "sunrise", "maghrib", "isha"] as const) {
    if (eveningOnly && key !== "maghrib") continue;
    const depression = (key === "fajr" || key === "isha" ? 18 : 50 / 60) + dip;
    const hours = solar.hourAngle(-depression, key === "maghrib" || key === "isha");
    const utcMinute = ms / 60000 + Math.round(60 * hours) + (key === "maghrib" ? 2 : 0);
    events[key] = shift(events[key], utcMinute - events[key].utcMinute);
  }
  if (!eveningOnly) events.imsak = shift(events.fajr, -10);
  return validateSchedule(events);
}

/**
 * Local retrospective Moscow timetable model. The two recent summer
 * transitions are empirical. Do not extrapolate to other years or cities.
 */
export function calculateMoscowTimetableTrial({
  date, mode = "reconstruction", madhab = "standard",
}: {
  date: string;
  /** Keep point times within one minute of the reconstruction. */
  mode?: "reconstruction" | "retain-close";
  madhab?: "standard" | "hanafi";
}): PrayerEvents {
  if (mode !== "reconstruction" && mode !== "retain-close")
    throw new RangeError("Invalid Moscow timetable mode");
  const ms = calendarDay(date);
  const old = date >= "2020-01-01" && date <= "2021-12-31";
  const spring22 = date >= "2022-01-01" && date <= "2022-05-31";
  const spring = /^202[34]-0[2-5]-/.test(date);
  const historicalSeason = spring || /^202[2-4]-(?:0[6-9]|1[012])-/.test(date);
  if (date < "2020-01-01" || date > "2027-01-31")
    throw new RangeError("Moscow trial requires a studied calendar date");
  const point = { latitude: 55.741469, longitude: 37.615561 };
  const timezone = "Europe/Moscow";
  const local = { ...point, method: "russia" as const, timezone, madhab };
  const base = calculatePrayerEvents({ ...local, date });
  const start = ms / 60000;
  const minute = (event: PrayerEvent) => event.utcMinute - start;
  const shift = localAdjustment(date, timezone);
  function result(fajr: number, sunrise: number, dhuhr: number, maghrib: number, isha?: number) {
    const move = (e: PrayerEvent, m: number) => {
      const delta = Math.round(m) - minute(e);
      return mode === "retain-close" && Math.abs(delta) <= 1 ? e : shift(e, delta);
    };
    return validateSchedule({
      imsak: move(base.imsak, fajr - 10), fajr: move(base.fajr, fajr),
      sunrise: move(base.sunrise, sunrise), dhuhr: move(base.dhuhr, dhuhr),
      asr: base.asr, maghrib: move(base.maghrib, maghrib), isha: isha === undefined ? base.isha : move(base.isha, isha),
    });
  }
  const year = date.slice(0, 4);
  const daysFrom = (md: string) => (ms - calendarDay(year + "-" + md)) / 86400000;
  const sun = new SolarTime(new Date(ms), point);
  const noon = sun.transit * 60;
  const rad = Math.PI / 180, lat = point.latitude * rad;
  function arc(declination: number, altitude: number) {
    const dec = declination * rad;
    const c = (Math.sin(altitude * rad) - Math.sin(lat) * Math.sin(dec)) /
      (Math.cos(lat) * Math.cos(dec));
    return Math.acos(Math.max(-1, Math.min(1, c))) * 4 / rad;
  }
  const middle = (sun.solar.declination + sun.nextSolar.declination) / 2;
  if (old || spring22) {
    const anchor = (md: string, night: boolean) => {
      const day = year + "-" + md;
      const events = calculatePrayerEvents({ ...local, date: day, ...(night ? { highLatitude: "half" as const } : {}) });
      return events[night ? "isha" : "fajr"].utcMinute - calendarDay(day) / 60000;
    };
    const days = daysFrom("04-24");
    const rise = minute(base.sunrise), set = minute(base.maghrib);
    // The spring slopes stop in summer. The 2020–21 calendars then
    // use two-hour intervals and return to normal twilight separately.
    if (old && date.slice(5) >= "06-21") {
      const elapsed = daysFrom("07-26");
      let dawn = rise - 120;
      if (elapsed > 0) {
        const day = year + "-07-26";
        const julyRise = calculatePrayerEvents({ ...local, date: day }).sunrise;
        const julyDawn = julyRise.utcMinute - calendarDay(day) / 60000 - 120;
        dawn = Math.max(minute(base.fajr), julyDawn + elapsed);
      }
      return result(dawn, rise, minute(base.dhuhr) + 1, set, date.slice(5) < "08-01" ? set + 120 : undefined);
    }
    return result(
      days >= 0 ? Math.min(anchor("04-24", false) - days, rise - 120) : minute(base.fajr),
      // Model the 2022 sample with earlier twilight anchors and the
      // later horizon and transit margins in the published timetable.
      spring22 ? noon - arc(sun.solar.declination, -50 / 60) - 5 : rise,
      spring22 ? noon + 5 : minute(base.dhuhr) + 1,
      spring22 ? noon + arc(middle, -50 / 60) + 5 : set,
      days >= 2 ? Math.max(anchor("04-26", true) + days - 1, set + 120) : minute(base.isha) + 1,
    );
  }
  // In 2022–24 the late summer dawn is anchored to July 27.
  // The August through December posters agree with the point Isha to within a minute.
  if (historicalSeason) {
    const rise = noon - arc(sun.solar.declination, -50 / 60) - 5;
    const set = noon + arc(middle, -50 / 60) + 5;
    if (spring) {
      // Retrospective slopes from the two May calendars. Day numbers
      // (not month/day labels) keep the leap-year shift explicit.
      const day = daysFrom("01-01") + 1;
      const anchor = (n: number) => new SolarTime(new Date(Date.UTC(Number(year), 0, n)), point);
      const dawn = anchor(107), dusk = anchor(118);
      const morning = (solar: SolarTime) => {
        const dec = solar.solar.declination;
        const radius = arc(dec, -50 / 60);
        const limit = radius + 0.30 * (1440 - 2 * radius);
        return solar.transit * 60 - Math.min(arc(dec, -18), limit);
      };
      const late = dusk.transit * 60 + arc((dusk.solar.declination + dusk.nextSolar.declination) / 2, -15);
      const fajr = day < 107 ? morning(sun) : Math.min(morning(dawn) - (day - 107), rise - 115);
      const isha = day < 118 ? noon + arc(middle, -15) : Math.max(late + (day - 118), set + 115);
      return result(fajr, rise, noon + 5, set, isha);
    }
    const days = daysFrom("07-27");
    let fajr = rise - 115;
    if (days > 0) {
      const anchor = new SolarTime(new Date(year + "-07-27"), point);
      const dawn = anchor.transit * 60 - arc(anchor.solar.declination, -50 / 60) - 120;
      // DUM RF posters support a shallower crossing in autumn 2022 only.
      const depression = year === "2022" && date >= "2022-08-01" ? 16 : 18;
      fajr = Math.max(noon - arc(sun.solar.declination, -depression), dawn + days);
    }
    return result(fajr, rise, noon + 5, set, date.slice(5, 7) >= "08" ? undefined : set + 115);
  }
  const morning = year === "2025" ? sun.solar.declination : middle;
  const evening = year === "2025" ? middle : sun.nextSolar.declination;
  const rise = arc(morning, -50 / 60), set = arc(evening, -50 / 60);
  // 2025 interpolates over 30 days. In 2026 use twelve three-day steps.
  const progress = year === "2025"
    ? Math.min(daysFrom("05-02"), -daysFrom("07-30")) / 30
    : Math.floor(Math.min(daysFrom("04-26"), -daysFrom("08-05")) / 3) / 12;
  const fraction = 0.25 + 0.05 * Math.max(0, Math.min(1, progress));
  return result(
    noon - Math.min(arc(morning, -18), rise + 0.30 * (1440 - 2 * rise)),
    noon - rise - 5, noon + 5, noon + set + 5,
    // January 2023 uses the point Isha to preserve an exact poster match.
    year === "2023" ? undefined : noon + Math.min(arc(evening, -15), set + fraction * (1440 - 2 * set)),
  );
}

/**
 * Local Lisbon calendar study, limited to the two independently replayed
 * years. Only use the rounded evening reflection inside the one-minute
 * interval around the actual morning crossing. Never move a civil date.
 */
export function calculateLisbonTimetableTrial({ date }: { date: string }): PrayerEvents {
  if (!/^202[67]-/.test(date)) throw new RangeError("Lisbon trial requires 2026 or 2027");
  const point = { latitude: 38.72509, longitude: -9.1498 };
  const timezone = "Europe/Lisbon";
  const events = calculatePrayerEvents({ ...point, date, method: "portugal", timezone });
  const start = calendarDay(date);
  const solar = new SolarTime(new Date(start), point);
  const dawn = 60 * solar.hourAngle(-18, false);
  const mirror = Math.ceil(60 * (2 * solar.transit - solar.hourAngle(-18, true)));
  const minute = Math.max(Math.ceil(dawn - 1), Math.min(Math.floor(dawn + 1), mirror));
  const offset = offsetResolver(timezone);
  return estimatedDawn(events, start, minute, offset);
}

/**
 * Historical estimate for the Austin 2024–25 printed column, not a prayer time.
 * Score sheets without printed coordinates separately.
 */
export function estimateAustinPrintedFajr({ date }: { date: string }): {
  solarFajr: string; printedEstimate: string; delayMinutes: number;
} {
  const start = calendarDay(date);
  if (!/^202[45]-/.test(date)) throw new RangeError("Austin print comparison requires 2024 or 2025");
  const point = { latitude: 30.1678, longitude: -97.8225 };
  const timezone = "America/Chicago";
  const { fajr } = calculatePrayerEvents({ ...point, date, method: "isna", timezone });
  const solar = new SolarTime(new Date(start), point);
  const hint = Math.round(60 * (2 * solar.transit - solar.hourAngle(-15, true)));
  const last = Math.floor(60 * solar.hourAngle(-15, false) + 55 / 60);
  const delayMinutes = Math.max(0, Math.min(last, hint) - (fajr.utcMinute - start / 60000));
  const estimate = fajr.utcMinute + delayMinutes;
  const local = estimate + offsetResolver(timezone)(estimate);
  return { solarFajr: fajr.time, printedEstimate: new Date(local * 60000).toISOString().slice(11, 16), delayMinutes };
}

/**
 * Historical print comparison at the Islamic Centre of Kingston, Ontario.
 * The estimate may be over a minute from geometric dawn. It is not a
 * PrayerEvent and does not change prayer, fasting or notification times.
 */
export function estimateKingstonPrintedFajr({ date }: { date: string }): {
  solarFajr: string; printedEstimate: string; delayMinutes: number;
} {
  const start = calendarDay(date);
  if (!date.startsWith("2026-")) throw new RangeError("Kingston print comparison requires 2026");
  const point = { latitude: 44.28452, longitude: -76.54206 };
  const timezone = "America/Toronto";
  const { fajr } = calculatePrayerEvents({ ...point, date, method: "isna", timezone });
  const solar = new SolarTime(new Date(start), point);
  const reflected = Math.ceil(60 * (2 * solar.transit - solar.hourAngle(-15, true)));
  const delayMinutes = Math.max(0, Math.min(2, reflected - (fajr.utcMinute - start / 60000)));
  const estimate = fajr.utcMinute + delayMinutes;
  const local = estimate + offsetResolver(timezone)(estimate);
  return { solarFajr: fajr.time, printedEstimate: new Date(local * 60000).toISOString().slice(11, 16), delayMinutes };
}

/**
 * Retrospective Kingston mosque trial. The printed spring transition repeats
 * in 2025 only. Use that observation for a hint, never for the solar crossing.
 * The optional dual guard limits the minute using both DE421 and
 * PyEphem centre crossings at this point, independently of printed times.
 */
export function calculateKingstonTimetableTrial({ date, guard }: { date: string; guard?: "dual" }): PrayerEvents {
  if (guard !== undefined && guard !== "dual") throw new RangeError("Invalid Kingston guard");
  if (!/^202[456]-/.test(date)) throw new RangeError("Kingston trial requires 2024–26");
  const point = { latitude: 44.28452, longitude: -76.54206 };
  const timezone = "America/Toronto";
  const events = calculatePrayerEvents({ ...point, date, method: "isna", timezone });
  const start = calendarDay(date);
  const solar = new SolarTime(new Date(start), point);
  const offset = offsetResolver(timezone);
  const repeated = date.startsWith("2025-") && offset(events.fajr.utcMinute) === -240;
  const source = repeated ? new SolarTime(new Date(start - 86400000), point) : solar;
  const reflected = 60 * (2 * source.transit - source.hourAngle(-15, true));
  const current = events.fajr.utcMinute - start / 60000;
  // Use nearest-minute rounding. Require a larger gap before advancing Fajr.
  const hint = Math.round(reflected);
  if (hint === current || hint === current - 1) return events;
  const dawn = 60 * solar.hourAngle(-15, false);
  const minute = guard === "dual" ? kingstonWindow(start, dawn, hint)
    : Math.max(Math.ceil(dawn - 1), Math.min(Math.floor(dawn + 1), hint));
  if (minute === current) return events;
  return estimatedDawn(events, start, minute, offset);
}

function estimatedDawn(events: PrayerEvents, start: number, minute: number,
                       offset: (utcMinute: number) => number): PrayerEvents {
  function estimated(m: number): PrayerEvent {
    const utcMinute = start / 60000 + m;
    const relative = m + offset(utcMinute);
    return { utcMinute, time: new Date(relative * 60000).toISOString().slice(11, 16),
      dayOffset: Math.floor(relative / 1440), estimated: true };
  }
  return validateSchedule({ ...events, fajr: estimated(minute), imsak: estimated(minute - 10) });
}

// Geographic extrema from Atif Mustaffa's Malaysia GeoJSON (MIT).
// Research points only. See THIRD_PARTY_NOTICES.md and docs/regional-controls.md.
const malaysia2027 = {
  // Rechecked against all 365 days of the respective JAKIM 2027 exports.
  // SWK codes identify the e-Solat exports, not the 2027 Sarawak state numbers.
  JHR03: malaysia2026.JHR03, JHR04: malaysia2026.JHR04, KDH01: malaysia2026.KDH01,
  NGS03: malaysia2026.NGS03, PHG02: malaysia2026.PHG02, PRK02: malaysia2026.PRK02,
  PRK05: malaysia2026.PRK05, PRK06: malaysia2026.PRK06,
  SBH01: malaysia2026.SBH01, SBH04: malaysia2026.SBH04,
  SWK02: malaysia2026.SWK02, SWK04: malaysia2026.SWK04, SWK06: malaysia2026.SWK06,
  KTN01: malaysia2026.KTN01, KTN02: malaysia2026.KTN02,
  MLK01: malaysia2026.MLK01, SWK08: malaysia2026.SWK08,
  JHR02: malaysia2026.JHR02, SBH07: malaysia2026.SBH07,
  TRG01: malaysia2026.TRG01, PNG01: malaysia2026.PNG01,
  // Perlis 2027 only. JUPEM western point plus the eastern Perlis polygon vertex.
  // This is a calculation candidate, not an official survey pair.
  PLS01: [...malaysia2026.PLS01, [6.53059, 100.37136]],
  // Labuan retains the two Batoul Apps candidates across the year boundary.
  WLY02: malaysia2026.WLY02,
  WLY01: [[3.15534,101.61347],[3.19142,101.75872],[2.89906,101.65841],[2.92907,101.73129]],
  "kuala-selangor": [[3.48659,101.10308],[3.18654,101.49196]],
  "sepang": [[2.97983,101.577],[2.87223,101.78518]],
  "klang": [[2.96829,101.21412],[2.97983,101.577]],
  "gombak": [[3.30537,101.42964],[3.27981,101.85288]],
  "hulu-langat": [[3.01464,101.72049],[3.0325,101.97075]],
  "hulu-selangor": [[3.77045,101.31999],[3.60604,101.81419]],
  "sabak-bernam": [[3.79879,100.80984],[3.59796,101.34873]],
  "petaling": [[3.19372,101.42695],[3.03426,101.73125]],
  "kuala-langat": [[2.87275,101.284],[2.81765,101.68152]],
} as const;

function hasVerified2027Zone(zone: string): zone is keyof typeof malaysia2027 {
  return Object.prototype.hasOwnProperty.call(malaysia2027, zone);
}

// Every 2027 e-Solat export matches exactly one state district calendar over 365 days.
// A code by itself is ambiguous across years. Always require the district name.
const selangor2027Codes = {
  "hulu-selangor": "SGR01", gombak: "SGR02", petaling: "SGR03",
  "hulu-langat": "SGR04", sepang: "SGR05", "sabak-bernam": "SGR06",
  "kuala-selangor": "SGR07", klang: "SGR08", "kuala-langat": "SGR09",
} as const satisfies Partial<Record<keyof typeof malaysia2027, string>>;

/** Explicit 2027 area. An optional Selangor e-Solat code must match the district. */
export function calculateJakim2027Trial({date,area,eSolatZone}: {
  date: string;
  area: keyof typeof malaysia2027;
  eSolatZone?: (typeof selangor2027Codes)[keyof typeof selangor2027Codes];
}): PrayerEvents {
  if (typeof date !== "string" || !/^2027-/.test(date) || typeof area !== "string" ||
      !hasVerified2027Zone(area))
    throw new RangeError("Expected a 2027 date and a supported Malaysian timetable area");
  if (eSolatZone !== undefined && (!Object.prototype.hasOwnProperty.call(selangor2027Codes, area) ||
      selangor2027Codes[area as keyof typeof selangor2027Codes] !== eSolatZone))
    throw new RangeError("Selangor e-Solat code does not match the 2027 district");
  return calculateJakimZoneEvents({date,
    jakimRegion: area === "KTN01" || area === "KTN02" ? "kelantan" : undefined,
    points: malaysia2027[area].map(
    ([latitude, longitude]) => ({latitude, longitude})
  )});
}
