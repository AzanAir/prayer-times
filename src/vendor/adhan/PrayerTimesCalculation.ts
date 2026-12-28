import SolarTime from './SolarTime.js';
import TimeComponents from './TimeComponents.js';
import Astronomical from './Astronomical.js';
import type CalculationParameters from './CalculationParameters.js';
import type Coordinates from './Coordinates.js';
import {
  dateByAddingDays,
  dateByAddingMinutes,
  dateByAddingSeconds,
  dayOfYear,
  roundedMinute,
  timesInOrder,
} from './DateUtils.js';
import { shadowLength } from './Madhab.js';

// Moonsighting Committee applies a special 1/7 night-fraction rule at high
// latitudes (>= 55°), where angle-based Fajr/Isha may not exist.
const HIGH_LATITUDE_THRESHOLD = 55;

export interface ValidPrayerTimesResult {
  isValid: true;
  estimatedFajr: boolean;
  estimatedIsha: boolean;
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  sunset: Date;
  maghrib: Date;
  isha: Date;
}

export interface InvalidPrayerTimesResult {
  isValid: false;
}

export type PrayerTimesResult =
  | ValidPrayerTimesResult
  | InvalidPrayerTimesResult;

/**
 * Computes prayer times for a single day of solar geometry, with no
 * awareness of polar circle resolution. `date` is used both for the solar
 * geometry and for labeling the returned times; if any of them can't be
 * computed or end up out of order, every field is set to an invalid `Date`
 * (see `isValid`).
 */
export function computePrayerTimesForDay(
  coordinates: Coordinates,
  date: Date,
  calculationParameters: CalculationParameters,
  substituteAsr?: Date,
): PrayerTimesResult {
  // Twilight bounds follow the local calendar. Solar coordinates and UTC
  // timestamps still use the day selected by the transit calculation.
  const season = calculationParameters.seasonalDayOffset
    ? dateByAddingDays(date, calculationParameters.seasonalDayOffset) : date;
  const { sunrise: sunriseElevation, sunset: sunsetElevation } =
    calculationParameters.horizonElevations();
  // Elevation only changes sunrise and sunset. Twilight angles for
  // Fajr and Isha are not adjusted. See ELEVATION.md for details.
  const solarTime = new SolarTime(
    date,
    coordinates,
    sunriseElevation,
    sunsetElevation,
  );
  const tomorrow = dateByAddingDays(date, 1);
  const tomorrowSolarTime = new SolarTime(
    tomorrow,
    coordinates,
    sunriseElevation,
    sunsetElevation,
  );

  const dhuhrTime = new TimeComponents(solarTime.transit).utcDate(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
  );
  const sunriseTime = new TimeComponents(solarTime.sunrise).utcDate(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
  );
  const sunsetTime = new TimeComponents(solarTime.sunset).utcDate(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
  );
  const asrTime = substituteAsr ?? new TimeComponents(
    solarTime.afternoon(shadowLength(calculationParameters.madhab)),
  ).utcDate(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

  const tomorrowSunrise = new TimeComponents(tomorrowSolarTime.sunrise).utcDate(
    tomorrow.getUTCFullYear(),
    tomorrow.getUTCMonth(),
    tomorrow.getUTCDate(),
  );
  const night = (Number(tomorrowSunrise) - Number(sunsetTime)) / 1000;

  let estimatedFajr = false;
  let estimatedIsha = false;
  let nightFraction;

  let fajrTime = new TimeComponents(
    solarTime.hourAngle(-1 * calculationParameters.fajrAngle, false),
  ).utcDate(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

  // special case for moonsighting committee above latitude 55
  if (
    calculationParameters.method === 'MoonsightingCommittee' &&
    coordinates.latitude >= HIGH_LATITUDE_THRESHOLD
  ) {
    nightFraction = night / 7;
    estimatedFajr = true;
    fajrTime = dateByAddingSeconds(sunriseTime, -nightFraction);
  }

  const safeFajr = (function () {
    if (calculationParameters.method === 'MoonsightingCommittee') {
      return Astronomical.seasonAdjustedMorningTwilight(
        coordinates.latitude,
        dayOfYear(season),
        season.getUTCFullYear(),
        sunriseTime,
      );
    } else {
      const portion = calculationParameters.nightPortions().fajr;
      nightFraction = portion * night;
      return dateByAddingSeconds(sunriseTime, -nightFraction);
    }
  })();

  if (
    isNaN(fajrTime.getTime()) ||
    safeFajr > fajrTime ||
    !timesInOrder(fajrTime, sunriseTime)
  ) {
    estimatedFajr = true;
    fajrTime = safeFajr;
  }

  let ishaTime: Date;
  if (calculationParameters.ishaInterval > 0) {
    ishaTime = dateByAddingMinutes(
      sunsetTime,
      calculationParameters.ishaInterval,
    );
  } else {
    ishaTime = new TimeComponents(
      solarTime.hourAngle(-1 * calculationParameters.ishaAngle, true),
    ).utcDate(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

    // special case for moonsighting committee above latitude 55
    if (
      calculationParameters.method === 'MoonsightingCommittee' &&
      coordinates.latitude >= HIGH_LATITUDE_THRESHOLD
    ) {
      nightFraction = night / 7;
      estimatedIsha = true;
      ishaTime = dateByAddingSeconds(sunsetTime, nightFraction);
    }

    const safeIsha = (function () {
      if (calculationParameters.method === 'MoonsightingCommittee') {
        return Astronomical.seasonAdjustedEveningTwilight(
          coordinates.latitude,
          dayOfYear(season),
          season.getUTCFullYear(),
          sunsetTime,
          calculationParameters.shafaq,
        );
      } else {
        const portion = calculationParameters.nightPortions().isha;
        nightFraction = portion * night;
        return dateByAddingSeconds(sunsetTime, nightFraction);
      }
    })();

    if (
      isNaN(ishaTime.getTime()) ||
      !timesInOrder(sunsetTime, ishaTime) ||
      safeIsha < ishaTime
    ) {
      estimatedIsha = true;
      ishaTime = safeIsha;
    }
  }

  let maghribTime = sunsetTime;
  if (calculationParameters.maghribAngle) {
    const angleBasedMaghrib = new TimeComponents(
      solarTime.hourAngle(-1 * calculationParameters.maghribAngle, true),
    ).utcDate(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
    if (sunsetTime < angleBasedMaghrib && ishaTime > angleBasedMaghrib) {
      maghribTime = angleBasedMaghrib;
    }
  }

  const fajrAdjustment =
    (calculationParameters.adjustments.fajr || 0) +
    (calculationParameters.methodAdjustments.fajr || 0);
  const sunriseAdjustment =
    (calculationParameters.adjustments.sunrise || 0) +
    (calculationParameters.methodAdjustments.sunrise || 0);
  const dhuhrAdjustment =
    (calculationParameters.adjustments.dhuhr || 0) +
    (calculationParameters.methodAdjustments.dhuhr || 0);
  const asrAdjustment =
    (calculationParameters.adjustments.asr || 0) +
    (calculationParameters.methodAdjustments.asr || 0);
  const maghribAdjustment =
    (calculationParameters.adjustments.maghrib || 0) +
    (calculationParameters.methodAdjustments.maghrib || 0);
  const ishaAdjustment =
    (calculationParameters.adjustments.isha || 0) +
    (calculationParameters.methodAdjustments.isha || 0);

  // Final ordering guard: if any consecutive pair of valid times is out of order or
  // closer than 5 minutes, the result is in an invalid state we cannot handle, most
  // likely due to polar circle issues. Report a single all-or-nothing invalid result
  // so callers can't accidentally read a subset of the fields.
  const isValid =
    timesInOrder(fajrTime, sunriseTime) &&
    timesInOrder(sunriseTime, dhuhrTime) &&
    timesInOrder(dhuhrTime, asrTime) &&
    timesInOrder(asrTime, maghribTime) &&
    timesInOrder(maghribTime, ishaTime);

  if (!isValid) {
    return { isValid: false };
  }

  const directional = calculationParameters.directionalRounding;
  const upward = directional || calculationParameters.upwardRounding;
  const rounding = upward && calculationParameters.rounding !== 'none'
    ? 'up' : calculationParameters.rounding;
  const sunriseMinute = (date: Date) => new Date(Math.floor(date.getTime() / 60000) * 60000);
  const adjustedSunrise = dateByAddingMinutes(sunriseTime, sunriseAdjustment);
  const result: ValidPrayerTimesResult = {
    isValid: true, estimatedFajr, estimatedIsha,
    fajr: roundedMinute(
      dateByAddingMinutes(fajrTime, fajrAdjustment),
      rounding,
    ),
    sunrise: directional && rounding !== 'none'
      ? sunriseMinute(adjustedSunrise) : roundedMinute(adjustedSunrise, rounding),
    dhuhr: roundedMinute(
      dateByAddingMinutes(dhuhrTime, dhuhrAdjustment),
      rounding,
    ),
    asr: roundedMinute(
      dateByAddingMinutes(asrTime, asrAdjustment),
      rounding,
    ),
    sunset: roundedMinute(sunsetTime, rounding),
    maghrib: roundedMinute(
      dateByAddingMinutes(maghribTime, maghribAdjustment),
      rounding,
    ),
    isha: roundedMinute(
      dateByAddingMinutes(ishaTime, ishaAdjustment),
      rounding,
    ),
  };

  // AzanAir: reject a rounded tie before accepting a polar candidate.
  // Explanation replay uses unrounded times but must select the same candidate.
  const minute = calculationParameters.rounding === 'none'
    ? (date: Date, index: number) => directional && index === 1
      ? sunriseMinute(date).getTime()
      : roundedMinute(date, upward ? 'up' : 'nearest').getTime()
    : (date: Date) => date.getTime();
  const ordered = [result.fajr, result.sunrise, result.dhuhr, result.asr,
    result.maghrib, result.isha].map(minute);
  if (ordered.some((time, i) => i > 0 && time <= ordered[i - 1])) {
    return { isValid: false };
  }
  return result;
}

/**
 * Shifts every field of a result by a whole number of calendar days. Used to
 * relabel a polar-circle-resolved result (computed using a substitute day or
 * location) onto the originally requested date. `days` must be an integer;
 * this adds an exact `days * 86400` seconds, which only equals a calendar-day
 * shift because every field above is UTC-anchored (via `TimeComponents.utcDate`)
 * and UTC has no DST, so this stays exact regardless of the local timezone.
 */
export function shiftPrayerTimesByDays(
  result: PrayerTimesResult,
  days: number,
): PrayerTimesResult {
  if (!result.isValid || days === 0) {
    return result;
  }

  const seconds = days * 86400;
  return {
    isValid: true, estimatedFajr: result.estimatedFajr, estimatedIsha: result.estimatedIsha,
    fajr: dateByAddingSeconds(result.fajr, seconds),
    sunrise: dateByAddingSeconds(result.sunrise, seconds),
    dhuhr: dateByAddingSeconds(result.dhuhr, seconds),
    asr: dateByAddingSeconds(result.asr, seconds),
    sunset: dateByAddingSeconds(result.sunset, seconds),
    maghrib: dateByAddingSeconds(result.maghrib, seconds),
    isha: dateByAddingSeconds(result.isha, seconds),
  };
}
