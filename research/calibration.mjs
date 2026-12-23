// Independent implementation of the daily solar model proposed in
// https://github.com/batoulapps/adhan-js/issues/244. Not an authority calendar.
const deg = Math.PI / 180;
function sun(day) {
  const elapsed = day - 10957.5; // Days since 2000-01-01 at noon UTC.
  const anomaly = deg * (357.529 + elapsed * 0.98560028);
  const mean = 280.459 + elapsed * 0.98564736;
  const solar =
    deg * (mean + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly));
  const tilt = deg * (23.439 - 0.00000036 * elapsed);
  const delta = Math.asin(Math.sin(tilt) * Math.sin(solar));
  const asc =
    Math.atan2(Math.sin(solar) * Math.cos(tilt), Math.cos(solar)) / deg;
  const residual = mean - asc;
  return { delta, residual };
}
export function midnightDepth(day, lat) {
  return 90 - lat - sun(day).delta / deg;
}
export function solar(
  day,
  lat,
  lon,
  mode,
  state = sun(day),
  horizonAngle = 0.833,
) {
  const { delta, residual } = state;
  const transit = 720 - 4 * (lon + residual - 360 * Math.round(residual / 360));
  const phi = lat * deg;
  const minutes = (alt) =>
    (4 *
      Math.acos(
        (Math.sin(alt) - Math.sin(phi) * Math.sin(delta)) /
          (Math.cos(phi) * Math.cos(delta)),
      )) /
    deg;
  const shadow = Math.atan(1 / (1 + Math.tan(Math.abs(phi - delta))));
  const horizon = minutes(-horizonAngle * deg);
  // Research hypothesis only. Compare a 16° evening angle and proportional caps.
  const night = 1440 - 2 * horizon;
  const limit = (angle, fraction) => {
    const arc = minutes(-angle * deg);
    if (mode === "angles") return arc;
    if (mode === "TR") return minutes(-(angle === 16 ? 17 : 18) * deg);
    const depth = 90 - lat - delta / deg;
    // A continuous transition into short nights. No city or date lookup.
    const blend = Math.max(0, depth - 18);
    const adjusted =
      angle === 18
        ? 0.2 * (night - 14) + 1.8 * blend
        : 0.18 * (night - 14) + 1.25 * blend;
    const cap = horizon + (mode === "fixed" ? fraction * night : 7 + adjusted);
    return Number.isFinite(arc) ? Math.min(arc, cap) : cap;
  };
  return [
    -limit(18, 0.21),
    -horizon - 7,
    5,
    minutes(shadow) + 4,
    horizon + 7,
    limit(16, 0.185),
  ].map((m) => transit + m);
}

// A printed time describes a one-minute rounding interval. Penalize the
// distance to that interval rather than forcing each time to its midpoint.
export function fitPoint(city, samples, mode) {
  const { latitude, longitude } = city;
  function loss(lat, lon) {
    let total = 0;
    for (const { day, observed } of samples) {
      const row = solar(day, lat, lon, mode);
      const month = new Date(day * 86400000).getUTCMonth() + 1;
      for (let k = 0; k < 6; k++) {
        if (mode === "EU" && month >= 3 && month <= 9 && [0, 1, 5].includes(k))
          continue;
        const excess = Math.max(0, Math.abs(row[k] - observed[k]) - 0.4999);
        total += excess ** 2;
      }
    }
    return total;
  }
  let point = [latitude, longitude],
    best = loss(...point);
  for (let step = 0.05; step > 1e-6; step /= 2) {
    const [lat, lon] = point;
    for (const a of [-step, 0, step])
      for (const b of [-step, 0, step]) {
        const cost = loss(lat + a, lon + b);
        if (cost < best) {
          point = [lat + a, lon + b];
          best = cost;
        }
      }
  }
  return point;
}

// Retrospective sensitivity test. Never include the target day in the anchors.
// An interpolation uses both sides, so this is not a forecast.
export function reconstruct(day, point, mode, anchors) {
  const row = solar(day, ...point, mode);
  if (mode === "TR") return row;
  const before = anchors.findLast((r) => r.day < day),
    after = anchors.find((r) => r.day > day);
  if (!before || !after) return row;
  const a = solar(before.day, ...point, mode),
    b = solar(after.day, ...point, mode);
  const w = (day - before.day) / (after.day - before.day);
  for (const k of [0, 1, 5]) {
    const left = before.observed[k] - a[k],
      right = after.observed[k] - b[k];
    if (Math.max(Math.abs(left), Math.abs(right)) <= 0.55) continue;
    row[k] += left * (1 - w) + right * w;
  }
  return row;
}

// Match a summer or autumn date to a spring night of equal physical length.
// Correct only short-night slots. Avoid unstable extrapolation at the edges.
export function springModel(point, mode, firstHalf) {
  function night(row) {
    return 1440 + row[1] - row[4];
  }
  const spring = firstHalf
    .slice(60, 171)
    .map(({ day, observed }) => {
      const row = solar(day, ...point, mode);
      return { length: night(row), diff: row.map((v, i) => observed[i] - v) };
    })
    .sort((a, b) => a.length - b.length);
  return (day) => {
    const row = solar(day, ...point, mode);
    const length = night(row);
    if (mode === "TR" || length > 690) return row;
    const support = spring.filter((r) => Math.abs(r.length - length) < 9);
    if (!support.length) return row;
    for (const k of [0, 1, 5]) {
      if (support.every((r) => Math.abs(r.diff[k]) <= 0.55)) continue;
      let sum = 0,
        weight = 0;
      for (const r of support) {
        const w = 9 - Math.abs(r.length - length);
        sum += w * r.diff[k];
        weight += w;
      }
      row[k] += sum / weight;
    }
    return row;
  };
}
