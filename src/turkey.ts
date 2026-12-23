// Independent experimental model. The authority-backed Diyanet method is separate.
// See research/calendar-free.md for the constants and study limitations.
import A from "./vendor/adhan/Astronomical.js";

const deg = Math.PI / 180;
const dayMs = 86_400_000;
const denominator = 88;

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

function europeanYear(year: number, lat: number, lon: number) {
  const start = Date.UTC(year, 0, 1) / dayMs;
  const days = Date.UTC(year + 1, 0, 1) / dayMs - start;
  const raw = Array.from({ length: days }, (_, i) =>
    solar(start + i, lat, lon, 16),
  );
  const rows = raw.map((r) => r.times.slice());
  const first = rows.findIndex((row) => !Number.isFinite(row[0]));
  if (first < 0) return { start, lat, lon, rows };
  let last = first;
  while (last + 1 < days && !Number.isFinite(rows[last + 1][0])) last++;

  // This rule needs a physical horizon. Preserve normal winter days for
  // polar locations but leave unsupported summer dates unresolved.
  if (rows.some((row) => !Number.isFinite(row[1])))
    return { start, lat, lon, rows };
  const floor = Math.max(...rows.map((row) => row[4])) - 19 * 60;
  for (let i = first; i <= last; i++) {
    const row = rows[i];
    row[1] = Math.max(row[1], floor);
    const night = 1440 + row[1] - row[4];
    row[0] = row[1] - (night * 18) / denominator;
    row[5] = row[4] + (night * 16) / denominator;
  }

  // Blend from the proportional rule to the astronomical clock at a
  // fractional day. Dawn and dusk have separate spring and autumn limits.
  function transition(slot: 0 | 5, sign: -1 | 1, threshold: number) {
    const edge = sign < 0 ? first : last;
    let end = edge;
    while (raw[end] && raw[end].depth < threshold) end += sign;
    if (!raw[end] || end === edge)
      throw new RangeError("local_prayer_unresolved");
    const a = raw[end - sign],
      b = raw[end];
    const mix = (threshold - a.depth) / (b.depth - a.depth);
    const value = a.times[slot] * (1 - mix) + b.times[slot] * mix;
    const outer = end - sign + mix * sign;
    for (let i = edge + sign; i !== end; i += sign) {
      const t = (i - edge) / (outer - edge);
      rows[i][slot] = rows[edge][slot] * (1 - t) + value * t;
    }
  }
  const north = lat - 52;
  transition(0, -1, 26.75 - 0.15 * north);
  transition(0, 1, 27.5 - 0.07 * north);
  transition(5, -1, 26);
  transition(5, 1, 25.75 - 0.1 * north);
  return { start, lat, lon, rows };
}

// Bounded to one location/year. Only unrounded UTC data is shared.
let cached: ReturnType<typeof europeanYear> | undefined;
export function experimentalMinutes(
  day: number,
  lat: number,
  lon: number,
  turkey: boolean,
) {
  let times: number[];
  if (turkey) {
    times = solar(day, lat, lon, 17).times.map((t) => Math.round(t * 60) / 60);
  } else {
    if (
      !cached ||
      cached.lat !== lat ||
      cached.lon !== lon ||
      day < cached.start ||
      day >= cached.start + cached.rows.length
    ) {
      cached = europeanYear(new Date(day * dayMs).getUTCFullYear(), lat, lon);
    }
    times = cached.rows[day - cached.start];
  }
  const utc = times.map((t) => day * 1440 + Math.round(t));
  if (!utc.every((v, k) => Number.isInteger(v) && (!k || v > utc[k - 1])))
    throw new RangeError("local_prayer_unresolved");
  return utc;
}
