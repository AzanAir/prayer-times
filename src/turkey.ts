// Independent experimental model. The authority-backed Diyanet method is separate.
// Rule evidence: [solar angles](../docs/rules.md#solar) and [margins](../docs/rules.md#margins).
// Diyanet proceedings, Aşıkkaya, pp. 222–223 (historical account):
// https://www2.diyanet.gov.tr/dinisleriyuksekkurulu/Documents/G%C3%9CNCEL%20D%C4%B0N%C4%B0%20MESELELER%20V.pdf#page=112
import SolarTime from "./vendor/adhan/SolarTime.js";
import A from "./vendor/adhan/Astronomical.js";

export type DiyanetProfile = "solar-16" | "solar-17" | "seasonal-16";

type PolarSeason = "seasonal" | "seasonal-horizon";

const deg = Math.PI / 180;
const dayMs = 86_400_000;


function solar(day: number, lat: number, lon: number, ishaAngle: number) {
  const T = (day - 10957.5) / 36525;
  const mean = A.meanSolarLongitude(T);
  const longitude =
    deg * (mean + A.solarEquationOfTheCenter(T, A.meanSolarAnomaly(T)));
  const tilt =
    deg * A.apparentObliquityOfTheEcliptic(T, A.meanObliquityOfTheEcliptic(T));
  const delta = Math.asin(Math.sin(tilt) * Math.sin(longitude));
  const asc =
    Math.atan2(Math.sin(longitude) * Math.cos(tilt), Math.cos(longitude)) / deg;
  const residual = mean - asc;
  const transit = 720 - 4 * (lon + residual - 360 * Math.round(residual / 360));
  const phi = lat * deg;
  const minutes = (alt: number) =>
    (4 *
      Math.acos(
        (Math.sin(alt) - Math.sin(phi) * Math.sin(delta)) /
          (Math.cos(phi) * Math.cos(delta)),
      )) /
    deg;
  const shadow = Math.atan(1 / (1 + Math.tan(Math.abs(phi - delta))));
  // Fixed horizon and ±7 min approximate the reported margins. See ../docs/rules.md#margins.
  const horizon = minutes(-0.833 * deg);
  // Keep the UTC clock relative to this day. Negative values are valid.
  return {
    depth: 90 - lat - delta / deg,
    times: [
      -minutes(-18 * deg),
      -horizon - 7,
      5,
      minutes(shadow) + 4,
      horizon + 7,
      minutes(-ishaAngle * deg),
    ].map((m) => transit + m),
  };
}

// The horizon trial uses event-time declination. At a polar boundary the
// Sun can rise without setting on the same solar day, or vice versa.
function horizonSolar(day: number, latitude: number, longitude: number) {
  const sun = new SolarTime(new Date(day * dayMs), { latitude, longitude });
  const declination = A.interpolate(
    sun.solar.declination, sun.prevSolar.declination, sun.nextSolar.declination,
    sun.transit / 24,
  );
  return {
    depth: 90 - latitude - declination,
    times: [
      sun.hourAngle(-18, false) * 60,
      sun.sunrise * 60 - 7,
      sun.transit * 60 + 5,
      sun.afternoon(1) * 60 + 4,
      sun.sunset * 60 + 7,
      sun.hourAngle(-16, true) * 60,
    ],
  };
}

// Northern seasonal model, calibrated against the 2027 study. All values
// remain fractional UTC minutes until the final event conversion.
function seasonalYear(year: number, lat: number, lon: number, forceSeasonal: boolean, policy?: PolarSeason) {
  const start = Date.UTC(year, 0, 1) / dayMs;
  const days = Date.UTC(year + 1, 0, 1) / dayMs - start;
  // Check both crossings at their own times before deciding whether this
  // is a polar year. Below 65° N there is no northern midnight sun.
  const physical = policy === "seasonal-horizon" && lat >= 65
    ? Array.from({ length: days }, (_, i) => horizonSolar(start + i, lat, lon))
    : undefined;
  const horizonTrial = physical?.some(({ times }) =>
    !Number.isFinite(times[1]) || !Number.isFinite(times[4]));
  const raw = physical && horizonTrial ? physical :
    Array.from({ length: days }, (_, i) => solar(start + i, lat, lon, 16));
  const rows = raw.map(({ times }) => times.slice());
  const missingHorizon = rows.some(t => !Number.isFinite(t[1]) || !Number.isFinite(t[4]));
  const polar = missingHorizon && policy !== undefined && lat > 0;
  const result = { start, lat, lon, rows, forceSeasonal, missingHorizon, polar, policy };
  if (missingHorizon && !polar) return result;
  if (polar) {
    // At polar night a shadow formula past the zenith limit can wrap to
    // a fictitious afternoon. Use noon when the Sun never clears the horizon.
    for (const [i, t] of rows.entries()) {
      const { depth } = raw[i];
      // A one-sided crossing can occur within the day of the transition.
      // Use the sign of the declination to distinguish summer and winter.
      const half = depth < 90 - lat ? 570 : 150;
      if (!Number.isFinite(t[1])) t[1] = t[2] - half;
      if (!Number.isFinite(t[4])) t[4] = t[2] + half;
      // Noon altitude = 180 - 2*latitude - midnight depth.
      if (180 - 2 * lat - depth <= 0 || !Number.isFinite(t[3]) || t[3] < t[2])
        t[3] = t[2];
    }
  }

  // [Day and night limits](../docs/rules.md#limits), reported congress decisions:
  // https://www.trthaber.com/haber/guncel/uluslararasi-namaz-vakitleri-kongresi-sona-erdi-612071.html
  // Minimum five-hour winter day centered on the adjusted noon.
  for (const t of rows) {
    t[1] = Math.min(t[1], t[2] - 150);
    t[4] = Math.max(t[4], t[2] + 150);
  }
  const peak = raw.reduce((p, r, i) => r.depth < raw[p].depth ? i : p, 0);
  const depth = raw[peak].depth;
  // [Empirical summer threshold](../docs/rules.md#transition), tested in research/summer-cutoffs.md.
  if (!forceSeasonal && depth > 22.18) return result;
  const shallow = horizonTrial ? rows.every(t => Number.isFinite(t[0])) : depth >= 18;
  const first = shallow ? peak : rows.findIndex(t => !Number.isFinite(t[0]));
  if (first < 1) return result;
  let last = first;
  while (last + 1 < days && !Number.isFinite(rows[last + 1][0])) last++;

  // [Last dawn](../docs/rules.md#dawn). IGMG items 3–6 describe the principle.
  // https://camiahaber.com/2022/12/08/igmg-din-istisare-kurulundan-ortak-takvim-aciklamasi/
  // The transfer formula and 18/16 scaling are our reconstruction.
  // Preserve the fraction of the night from sunset to the last physical
  // dawn. Where dawn always occurs, use the shortest night instead.
  const reference = shallow ? peak : first - 1;
  const [fajr, rise] = raw[reference].times;
  // A dawn belongs to the night that began the previous evening.
  const evening = horizonTrial ? raw[reference - 1] ?? horizonSolar(start - 1, lat, lon) : raw[reference];
  const set = evening.times[4];
  const divisor = 48 * (1440 + rise - set) / (1440 + fajr - set);
  function estimate(t: number[]) {
    t[1] = Math.max(t[1], t[2] - 570);
    t[4] = Math.min(t[4], t[2] + 570);
    const unit = (1440 + t[1] - t[4]) / divisor;
    t[0] = t[1] - 18 * unit;
    t[5] = t[4] + 16 * unit;
  }
  // June 21 follows the reported principle. The 60° gate is empirical (../docs/rules.md#limits).
  const bounds = rows[Date.UTC(year, 5, 21) / dayMs - start].slice();
  estimate(bounds);
  for (let i = first; i <= last; i++) {
    const t = rows[i];
    estimate(t);
    if (lat >= 60) {
      for (const k of [0, 1]) t[k] = Math.max(t[k], bounds[k]);
      for (const k of [4, 5]) t[k] = Math.min(t[k], bounds[k]);
    }
  }

  if (polar) {
    // Preserve seasonal direction on the five-hour plateau. Compare UTC
    // minutes before applying the civil clock change (docs/rules.md#polar).
    for (const slot of [0, 1, 4, 5]) {
      const morning = slot < 2;
      for (let i = first + 1; i <= last; i++) {
        const earlier = morning === (i <= peak);
        const limit = earlier ? Math.min : Math.max;
        rows[i][slot] = limit(rows[i][slot], rows[i - 1][slot]);
      }
    }
  }

  // AzanAir interpolation, see [summer transition](../docs/rules.md#transition).
  // End the linear transition the day before the astronomical clock
  // crosses the 20-minute gap. Sunrise and sunset never use this ramp.
  for (const slot of [0, 5]) {
    const direction = slot === 0 ? 1 : -1;
    for (const sign of [-1, 1]) {
      const edge = sign < 0 ? first : last;
      const anchor = rows[edge][slot];
      let end = edge;
      while (raw[end] && !(direction * (raw[end].times[slot] - anchor) >= 20))
        end += sign;
      if (!raw[end]) throw new RangeError("local_prayer_unresolved");
      // Longyearbyen loses its horizon before the autumn crossover.
      // Where sunrise still occurs on that date, the horizon trial lets
      // the ramp meet the solar clock instead of cutting it short.
      const distance = Math.abs(end - edge) - 1;
      const extend = policy === "seasonal-horizon" && Number.isFinite(raw[end].times[slot === 0 ? 1 : 4]);
      const span = polar && sign > 0 && !extend ? Math.min(20, distance) : distance;
      for (let n = 1; n <= span; n++)
        rows[edge + sign * n][slot] = anchor + direction * 20 * (n / span);
    }
  }
  return result;
}

// Bounded to one location/year. Only unrounded UTC data is shared.
let cached: ReturnType<typeof seasonalYear> | undefined;
export function experimentalMinutes(
  day: number,
  lat: number,
  lon: number,
  turkey: boolean,
  profile?: DiyanetProfile,
  policy?: PolarSeason,
) {
  let times: number[];
  let polar = false;
  // [Türkiye](../docs/rules.md#solar): rounding to seconds first is an empirical choice.
  if (turkey) {
    times = solar(day, lat, lon, 17).times.map((t) => Math.round(t * 60) / 60);
  } else if (profile === "solar-16" || profile === "solar-17") {
    times = solar(day, lat, lon, profile === "solar-17" ? 17 : 16).times;
  } else {
    const forceSeasonal = profile === "seasonal-16";
    if (
      !cached ||
      ((cached.missingHorizon || lat >= 65) && cached.policy !== policy) ||
      cached.forceSeasonal !== forceSeasonal ||
      cached.lat !== lat ||
      cached.lon !== lon ||
      day < cached.start ||
      day >= cached.start + cached.rows.length
    ) {
      cached = seasonalYear(new Date(day * dayMs).getUTCFullYear(), lat, lon, forceSeasonal, policy);
    }
    polar = cached.polar;
    times = cached.rows[day - cached.start];
  }
  const utc = times.map((t) => day * 1440 + Math.round(t));
  // The calendar may print noon twice. Keep the scheduling API strictly
  // ordered with a one-minute separation only for the opt-in polar model.
  if (polar && utc[3] === utc[2])
    utc[3]++;
  if (!utc.every((v, k) => Number.isInteger(v) && (!k || v > utc[k - 1])))
    throw new RangeError("local_prayer_unresolved");
  return utc;
}
