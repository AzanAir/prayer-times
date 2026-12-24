// Independent experimental model. The authority-backed Diyanet method is separate.
// Rule evidence: [solar angles](../docs/rules.md#solar) and [margins](../docs/rules.md#margins).
// Diyanet proceedings, Aşıkkaya, pp. 222–223 (historical account):
// https://www2.diyanet.gov.tr/dinisleriyuksekkurulu/Documents/G%C3%9CNCEL%20D%C4%B0N%C4%B0%20MESELELER%20V.pdf#page=112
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

// Northern seasonal model, calibrated against the 2027 study. All values
// remain fractional UTC minutes until the final event conversion.
function seasonalYear(year: number, lat: number, lon: number, forceSeasonal: boolean) {
  const start = Date.UTC(year, 0, 1) / dayMs;
  const days = Date.UTC(year + 1, 0, 1) / dayMs - start;
  const raw = Array.from({ length: days }, (_, i) => solar(start + i, lat, lon, 16));
  const rows = raw.map(({ times }) => times.slice());
  const result = { start, lat, lon, rows, forceSeasonal };
  // No synthetic horizon for polar day or night. Keep usable winter dates.
  if (rows.some(t => !Number.isFinite(t[1]))) return result;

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
  const [fajr, rise, , , set] = raw[shallow ? peak : first - 1].times;
  const divisor = 48 * (1440 + rise - set) / (1440 + fajr - set);
  function estimate(t: number[]) {
    t[1] = Math.max(t[1], t[2] - 570);
    t[4] = Math.min(t[4], t[2] + 570);
    const unit = (1440 + t[1] - t[4]) / divisor;
    t[0] = t[1] - 18 * unit;
    t[5] = t[4] + 16 * unit;
  }
  // June 21 follows the reported principle. The 60° gate is empirical (../docs/rules.md#limits).
  const bounds = raw[Date.UTC(year, 5, 21) / dayMs - start].times.slice();
  estimate(bounds);
  for (let i = first; i <= last; i++) {
    const t = rows[i];
    estimate(t);
    if (lat >= 60) {
      for (const k of [0, 1]) t[k] = Math.max(t[k], bounds[k]);
      for (const k of [4, 5]) t[k] = Math.min(t[k], bounds[k]);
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
      const span = Math.abs(end - edge) - 1;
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
) {
  let times: number[];
  // [Türkiye](../docs/rules.md#solar): rounding to seconds first is an empirical choice.
  if (turkey) {
    times = solar(day, lat, lon, 17).times.map((t) => Math.round(t * 60) / 60);
  } else if (profile === "solar-16" || profile === "solar-17") {
    times = solar(day, lat, lon, profile === "solar-17" ? 17 : 16).times;
  } else {
    const forceSeasonal = profile === "seasonal-16";
    if (
      !cached ||
      cached.forceSeasonal !== forceSeasonal ||
      cached.lat !== lat ||
      cached.lon !== lon ||
      day < cached.start ||
      day >= cached.start + cached.rows.length
    ) {
      cached = seasonalYear(new Date(day * dayMs).getUTCFullYear(), lat, lon, forceSeasonal);
    }
    times = cached.rows[day - cached.start];
  }
  const utc = times.map((t) => day * 1440 + Math.round(t));
  if (!utc.every((v, k) => Number.isInteger(v) && (!k || v > utc[k - 1])))
    throw new RangeError("local_prayer_unresolved");
  return utc;
}
