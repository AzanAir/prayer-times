// Pure, calendar-free calculations for the 2027 comparison. No public API.
import A from "../dist/vendor/adhan/Astronomical.js";
import { solar, midnightDepth } from "./calibration.mjs";
const deg = Math.PI / 180;
function position(day, kind) {
  const T = (day - 10957.5) / 36525;
  const mean = A.meanSolarLongitude(T);
  const longitude =
    deg *
    (kind === "apparent"
      ? A.apparentSolarLongitude(T, mean)
      : mean + A.solarEquationOfTheCenter(T, A.meanSolarAnomaly(T)));
  const obliquity = A.meanObliquityOfTheEcliptic(T);
  const tilt =
    deg *
    (kind === "meanTilt"
      ? obliquity
      : A.apparentObliquityOfTheEcliptic(T, obliquity));
  const delta = Math.asin(Math.sin(tilt) * Math.sin(longitude));
  const asc =
    Math.atan2(Math.sin(longitude) * Math.cos(tilt), Math.cos(longitude)) / deg;
  return { delta, residual: mean - asc };
}
export const variants = [
  "raw",
  "meeus",
  "meanTilt",
  "apparent",
  "horizon50",
  "meeus50",
  "floor",
  "ceil",
  "seconds",
  "truncateSeconds",
  "meeusSeconds",
];
export function turkey(day, lat, lon, kind = "raw") {
  const state = [
    "meeus",
    "apparent",
    "meanTilt",
    "meeus50",
    "meeusSeconds",
  ].includes(kind)
    ? position(day, kind)
    : undefined;
  const row = solar(
    day,
    lat,
    lon,
    "TR",
    state,
    ["horizon50", "meeus50"].includes(kind) ? 50 / 60 : 0.833,
  );
  const rounding = {
    floor: Math.floor,
    ceil: Math.ceil,
    seconds: (x) => Math.round(Math.round(x * 60) / 60),
    truncateSeconds: (x) => Math.round(Math.floor(x * 60) / 60),
  };
  return row.map(
    rounding[kind === "meeusSeconds" ? "seconds" : kind] ?? Math.round,
  );
}

const mean = (v) => v.reduce((sum, x) => sum + x, 0) / v.length;
const median = (v) =>
  v
    .toSorted((a, b) => a - b)
    .slice(Math.floor((v.length - 1) / 2), Math.floor(v.length / 2) + 1);
function regression(points, x) {
  const mx = mean(points.map((p) => p[0])),
    my = mean(points.map((p) => p[1]));
  const slope =
    points.reduce((s, [u, v]) => s + (u - mx) * (v - my), 0) /
    points.reduce((s, [u]) => s + (u - mx) ** 2, 0);
  return my + slope * (x - mx);
}
export function transfer(others, lat, method = "linear") {
  const estimate = (get) => {
    const pairs = others.map((r) => [r.latitude, get(r)]);
    const values = pairs.map((p) => p[1]);
    if (method === "median") return mean(median(values));
    if (method === "mean") return mean(values);
    return regression(pairs, lat);
  };
  return {
    D: estimate((r) => r.D),
    depths: [0, 1, 2, 3].map((i) => estimate((r) => r.depths[i])),
  };
}
export const start = Date.UTC(2027, 0, 1) / 86400000;
export function europe(lat, lon, { D, depths }, kind = "raw", limit = true) {
  const rows = Array.from({ length: 365 }, (_, i) =>
    solar(
      start + i,
      lat,
      lon,
      "angles",
      kind === "raw" ? undefined : position(start + i, kind),
    ),
  );
  const depth = rows.map((_, i) =>
    kind === "raw"
      ? midnightDepth(start + i, lat)
      : 90 - lat - position(start + i, kind).delta / deg,
  );
  const missing = rows.flatMap((r, i) => (Number.isFinite(r[0]) ? [] : [i]));
  if (!missing.length || !rows.every((r) => Number.isFinite(r[1])))
    throw Error("outside study range");
  const from = missing[0],
    to = missing.at(-1);
  // Test a minimum five-hour night on the day of the latest sunset.
  const floor = limit
    ? Math.max(...rows.map((r) => r[4])) - 19 * 60
    : -Infinity;
  const result = rows.map((row) => row.slice());
  for (let i = from; i <= to; i++) {
    const row = result[i];
    row[1] = Math.max(row[1], floor);
    const night = 1440 + row[1] - row[4];
    row[0] = row[1] - (night * 18) / D;
    row[5] = row[4] + (night * 16) / D;
  }
  const edges = [];
  for (const [j, threshold] of depths.entries()) {
    const k = j < 2 ? 0 : 5,
      sign = j % 2 ? 1 : -1,
      edge = sign < 0 ? from : to;
    let end = edge;
    while (depth[end] < threshold) end += sign;
    if (!Number.isFinite(depth[end]) || end === edge)
      throw new RangeError("threshold outside transition");
    const mix =
      (threshold - depth[end - sign]) / (depth[end] - depth[end - sign]);
    const value = rows[end - sign][k] * (1 - mix) + rows[end][k] * mix;
    const outer = end - sign + mix * sign;
    edges.push(outer);
    for (let i = edge + sign; i !== end; i += sign) {
      const t = (i - edge) / (outer - edge);
      result[i][k] = result[edge][k] * (1 - t) + value * t;
    }
  }
  const rounded = result.map((row) => row.map(Math.round));
  const timeline = rounded.flatMap((row, i) => row.map((t) => t + 1440 * i));
  if (
    !timeline.every(
      (v, k) => Number.isInteger(v) && (!k || v > timeline[k - 1]),
    )
  )
    throw new RangeError("unordered projection");
  return { rows: rounded, edges, unrounded: result };
}

// Input-free at run time except for the target coordinates. Constants were
// selected after exploring all six cities. Keep separate from transfer tests.
export function sharedParameters(latitude, D = 89) {
  const north = latitude - 52;
  return {
    D,
    depths: [
      26.75 - 0.15 * north,
      27.5 - 0.07 * north,
      26,
      25.75 - 0.1 * north,
    ],
  };
}

// Calendar-dependent descriptors belong to the five training cities only.
export function otherCities(target, locations, diagnostics) {
  return locations
    .filter((c) => c.timezone !== "Europe/Istanbul" && c.id !== target.id)
    .map((c) => {
      const d = diagnostics.get(c.city);
      return {
        latitude: c.latitude,
        D: d.denominator,
        depths: d.transitions.map((s) =>
          midnightDepth(Date.parse("2027-" + s) / 86400000, c.latitude),
        ),
      };
    });
}

export function experiments(city, locations, diagnostics) {
  const { latitude: lat, longitude: lon } = city;
  const others = otherCities(city, locations, diagnostics);
  const byLatitude = transfer(others, lat);
  const average = transfer(others, lat, "mean");
  const middle = transfer(others, lat, "median");
  const universal = sharedParameters(lat);
  const runs = {
    euMean: [average],
    euMedian: [middle],
    euLatitude: [byLatitude],
    euHybrid: [{ D: average.D, depths: byLatitude.depths }],
    euShared: [universal],
    euRaw: [universal, "raw"],
    euNoFloor: [universal, "meeus", false],
    eu88: [sharedParameters(lat, 88)],
    eu90: [sharedParameters(lat, 90)],
  };
  return Object.fromEntries(
    Object.entries(runs).map(([key, [p, kind = "meeus", limit]]) => [
      key,
      europe(lat, lon, p, kind, limit),
    ]),
  );
}

// Necessary conditions on D for an absolute clock error no greater than
// tolerance minutes. Relax ties at half-minute boundaries in both directions.
export function denominatorRange(row, printedDawn, tolerance = 1) {
  const [, rise, , , sunset] = row;
  const numerator = 18 * (1440 + rise - sunset);
  const interval = rise - printedDawn;
  const allowance = tolerance + 0.5;
  if (interval <= allowance) throw new RangeError("invalid dawn interval");
  return [
    numerator / (interval + allowance),
    numerator / (interval - allowance),
  ];
}
