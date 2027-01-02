import { risingDawn, refinedCrossing } from "./dawn-crossing.js";
// Independent experimental model. The authority-backed Diyanet method is separate.
// Rule evidence: [solar angles](../docs/rules.md#solar) and [margins](../docs/rules.md#margins).
// Diyanet proceedings, Aşıkkaya, pp. 222–223 (historical account):
// https://www2.diyanet.gov.tr/dinisleriyuksekkurulu/Documents/G%C3%9CNCEL%20D%C4%B0N%C4%B0%20MESELELER%20V.pdf#page=112
import type { OffsetResolver } from "./timezone.js";
import A from "./vendor/adhan/Astronomical.js";

export type DiyanetProfile = "solar-16" | "solar-17" | "seasonal-16";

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

// The calendar trial uses the same boundary as seasonalYear, not a physical crossing test.
export function missingModelDawn(day: number, lat: number, lon: number) {
  return !Number.isFinite(solar(day, lat, lon, 16).times[0]);
}

// Northern seasonal model, calibrated against the 2027 study. All values
// remain fractional UTC minutes until the final event conversion.
function seasonalYear(year: number, lat: number, lon: number, forceSeasonal: boolean, policy?: "seasonal", dawnClock?: OffsetResolver, movingSun = false, autumn: boolean | "retain-close" = false) {
  const start = Date.UTC(year, 0, 1) / dayMs;
  const days = Date.UTC(year + 1, 0, 1) / dayMs - start;
  const raw = Array.from({ length: days }, (_, i) => solar(start + i, lat, lon, 16));
  const rows = raw.map(({ times }) => times.slice());
  const missingHorizon = rows.some(t => !Number.isFinite(t[1]) || !Number.isFinite(t[4]));
  const polar = missingHorizon && policy !== undefined && lat > 0;
  const result = { start, lat, lon, rows, forceSeasonal, missingHorizon, polar, policy, dawnClock, movingSun, autumn };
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
  const shallow = depth >= 18;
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
  const [fajr, rise, , , set] = raw[reference].times;
  const ratio = (dawn: number, sunrise: number, sunset: number) =>
    48 * (1440 + sunrise - sunset) / (1440 + dawn - sunset);
  const originalDivisor = ratio(fajr, rise, set);
  let divisor = originalDivisor;
  // Experimental only. Change the transfer ratio, never the missing-date mask.
  // Leave one full minute of clearance at the last modelled dawn.
  if (movingSun && !shallow && !missingHorizon && lat >= 48 && lat < 60 && reference > 0) {
    const day = start + first;
    const edge = raw[first];
    const nearTangent = (18 - edge.depth) * 3600 <= 8.8 * Math.cos(18 * deg);
    const next = nearTangent ? risingDawn(day, lat, lon) : undefined;
    if (next?.status === "crossing") {
      // Weight a grazing crossing by 2/3 and the lower transit by 1/3.
      // The model's noon includes a five-minute margin.
      const [, sunrise, noon, , sunset] = edge.times;
      const dawn = (noon - 725 + 2 * (next.crossing - day * 1440)) / 3;
      divisor = ratio(dawn, sunrise, sunset);
    } else {
      const lastDawn = risingDawn(day - 1, lat, lon);
      const halfDark = fajr - (raw[reference].times[2] - 725);
      if (lastDawn.status === "crossing" &&
          lastDawn.crossing - (day - 1) * 1440 - fajr > halfDark + 1) {
        const [earlier, sunrise, , , sunset] = raw[reference - 1].times;
        divisor = ratio(earlier, sunrise, sunset);
      }
    }
  }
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
      // Calendar trial only. If the first modelled dawn falls on the previous
      // civil evening, leave the following mornings astronomical. The last
      // estimated morning gets the full 20 minutes. Never move Isha.
      // See docs/regional-controls.md for scope and independent evidence.
      // Never apply the 20-minute rule to a modified reference night.
      if (slot === 0 && sign > 0 && dawnClock && divisor === originalDivisor &&
          !shallow && !missingHorizon && raw[last + 1]) {
        const midnight = (start + last + 1) * 1440;
        const dawn = midnight + Math.round(raw[last + 1].times[0]);
        if (dawn + dawnClock(dawn) < midnight) {
          rows[last][0] = anchor + 20;
          continue;
        }
      }
      let end = edge;
      while (raw[end] && !(direction * (raw[end].times[slot] - anchor) >= 20))
        end += sign;
      if (!raw[end]) throw new RangeError("local_prayer_unresolved");
      const distance = Math.abs(end - edge) - 1;
      // In the autumn trial extend only a dawn ramp whose capped endpoint
      // would still be later than solar dawn two days after the cap.
      // Keep the cap when the five-hour winter minimum applies at crossover.
      const extend = autumn && polar && sign > 0 && slot === 0 && distance > 20 &&
        raw[end].times[1] < raw[end].times[2] - 150 &&
        raw[edge + 22].times[0] < anchor + 20;
      const span = polar && sign > 0 && !extend ? Math.min(20, distance) : distance;
      for (let n = 1; n <= span; n++) {
        const index = edge + sign * n;
        const extended = anchor + direction * 20 * (n / span);
        if (extend && autumn === "retain-close") {
          // Compare rounded UTC minutes before local clock conversion. After
          // day 20 the original transition has returned to astronomical dawn.
          const original = n <= 20 ? anchor + n : raw[index].times[0];
          if (Math.abs(Math.round(original) - Math.round(extended)) <= 1) {
            rows[index][slot] = original;
            continue;
          }
        }
        rows[index][slot] = extended;
      }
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
  policy?: "seasonal",
  dawnClock?: OffsetResolver,
  movingSun = false,
  sampleDay = day,
  autumn: boolean | "retain-close" = false,
) {
  let times: number[];
  let polar = false;
  // [Türkiye](../docs/rules.md#solar): rounding to seconds first is an empirical choice.
  if (turkey) {
    times = solar(day, lat, lon, 17).times.map((t) => Math.round(t * 60) / 60);
  } else if (profile === "solar-16" || profile === "solar-17") {
    times = solar(sampleDay, lat, lon, profile === "solar-17" ? 17 : 16).times;
  } else {
    const forceSeasonal = profile === "seasonal-16";
    if (
      !cached ||
      (cached.missingHorizon && cached.policy !== policy) ||
      cached.dawnClock !== dawnClock ||
      cached.movingSun !== movingSun ||
      cached.autumn !== autumn ||
      cached.forceSeasonal !== forceSeasonal ||
      cached.lat !== lat ||
      cached.lon !== lon ||
      day < cached.start ||
      day >= cached.start + cached.rows.length
    ) {
      cached = seasonalYear(new Date(day * dayMs).getUTCFullYear(), lat, lon, forceSeasonal, policy, dawnClock, movingSun, autumn);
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

// Southern summer straddles the year boundary. Use adjacent solar days, not
// calendar-year indices. This is a trial for complete local horizons only.
// The one-third transfer, 18/17 scaling and 15 min/day ramp are evaluated
// separately in research/southern-twilight.mjs. No city corrections.
export function southernTwilight(day: number, lat: number, lon: number) {
  const local = (d: number) => solar(d, lat, lon, 17).times;
  const times = local(day);
  function unresolved(): never { throw new RangeError("local_prayer_unresolved"); }
  if (!times.slice(1, 5).every(Number.isFinite) || Number.isFinite(times[0])) unresolved();
  // For a missing row, evaluate both twilights at the instant of crossing.
  // For Isha the lower culmination follows local noon.
  for (const slot of [0, 5] as const) {
    const { crossing } = refinedCrossing(day, lat, lon, slot ? "isha" : "fajr");
    times[slot] = crossing === null ? NaN : crossing - day * 1440;
  }
  function edge(slot: 0 | 5, direction: -1 | 1) {
    for (let distance = 1; distance <= 183; distance++) {
      const d = day + distance * direction;
      const row = local(d);
      if (!Number.isFinite(row[0])) {
        const { crossing } = refinedCrossing(d, lat, lon, slot ? "isha" : "fajr");
        row[slot] = crossing === null ? NaN : crossing - d * 1440;
      }
      if (Number.isFinite(row[slot])) return { row, distance };
    }
    return unresolved();
  }
  const last = edge(0, -1);
  const referenceNight = 1440 + last.row[1] - last.row[4];
  const night = 1440 + times[1] - times[4];
  if (!(night > 0 && referenceNight > 0)) unresolved();
  const fraction = (1440 + last.row[0] - last.row[4]) / referenceNight;
  if (!(fraction > 0 && fraction < 1)) unresolved();
  const third = night * fraction / 3;
  for (const slot of [0, 5] as const) {
    if (Number.isFinite(times[slot])) continue;
    const before = slot === 0 ? last : edge(slot, -1);
    const after = edge(slot, 1);
    // Compare times relative to local noon so the equation of time is retained.
    const limit = ({ row, distance }: typeof last) =>
      times[2] + row[slot] - row[2] + (slot === 0 ? 1 : -1) * 15 * distance;
    times[slot] = slot === 0
      ? Math.min(times[1] - third * 18 / 17, limit(before), limit(after))
      : Math.max(times[4] + third, limit(before), limit(after));
  }
  const utc = times.map(t => day * 1440 + Math.round(t));
  if (!utc.every((v, k) => Number.isInteger(v) && (!k || v > utc[k - 1]))) unresolved();
  return utc;
}
