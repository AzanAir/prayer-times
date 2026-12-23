// Test a calendar hypothesis, without relying on any provider requests.
// Day indexes in this experiment are zero-based, on the 2027 calendar.
import { coordinateBounds } from "./rounding.mjs";
import assert from "node:assert/strict";
import { solar, fitPoint, midnightDepth } from "./calibration.mjs";
const range = (start, end) =>
  Array.from({ length: end - start }, (_, i) => start + i);
const slots = [0, 5];

const median = (v) => v.toSorted((a, b) => a - b)[Math.floor(v.length / 2)];
const loss = (d) => Math.max(0, Math.abs(d) - 0.5) ** 2 + 0.001 * d * d;
function train(city, anchors, start) {
  const point = anchors.length
    ? fitPoint(city, anchors, "EU")
    : [city.latitude, city.longitude];
  const calendar = range(0, 365).map((i) =>
    solar(start + i, ...point, "angles"),
  );
  const missing = range(0, 365).filter((i) => !Number.isFinite(calendar[i][0]));
  const from = missing[0],
    to = missing.at(-1);
  assert(from && to);
  const data = anchors.map(({ day, observed }) => ({
    i: day - start,
    y: observed,
  }));
  const middle = data.filter(({ i }) => i >= from && i <= to);
  // Infer a lower envelope only if sunrise itself is consistently delayed.
  const delayed = middle.filter(({ i, y }) => y[1] - calendar[i][1] > 0.8);
  function floor(i, k) {
    if (delayed.length < 3) return -Infinity;
    const left = delayed.findLast((r) => r.i <= i) ?? delayed[0];
    const right = delayed.find((r) => r.i >= i) ?? delayed.at(-1);
    return left.i === right.i
      ? left.y[k]
      : left.y[k] +
          ((right.y[k] - left.y[k]) * (i - left.i)) / (right.i - left.i);
  }
  const rise = (i) => Math.max(calendar[i][1], floor(i, 1));
  const ratios = middle.flatMap(({ i, y }) => {
    const night = 1440 + rise(i) - calendar[i][4];
    return [
      (y[5] - calendar[i][4]) / night / 16,
      ...(floor(i, 0) >= y[0] - 1 ? [] : [(rise(i) - y[0]) / night / 18]),
    ];
  });
  const ratio = ratios.length ? median(ratios) : 1 / 90;
  const summer = calendar.map((row, i) => {
    const result = row.slice();
    const night = 1440 + rise(i) - row[4];
    result[0] = Math.max(rise(i) - 18 * ratio * night, floor(i, 0));
    result[5] = row[4] + 16 * ratio * night;
    return result;
  });
  const depth = calendar.map((_, i) => midnightDepth(start + i, point[0]));
  const knots = [];
  for (const k of slots)
    for (const sign of [-1, 1]) {
      const edge = sign < 0 ? from : to;
      let best = Infinity,
        model;
      const samples = data.filter(
        ({ i }) => (i - edge) * sign >= 0 && (i - edge) * sign <= 72,
      );
      const inner = edge;
      // Fit the outer end of each linear transition. Use fractional days to
      // avoid adding a whole day of rounding error at a steep boundary.
      for (let delta = 10; delta < 70; delta += 0.125) {
        const outer = inner + sign * delta;
        const l = Math.floor(outer),
          m = outer - l;
        const endpoint = calendar[l][k] * (1 - m) + calendar[l + 1][k] * m;
        if (!Number.isFinite(endpoint)) continue;
        const line = (i) => {
          const x = ((i - inner) * sign) / delta;
          return x <= 0
            ? summer[i][k]
            : x >= 1
              ? calendar[i][k]
              : summer[inner][k] * (1 - x) + endpoint * x;
        };
        // Without local data, try a fixed 27°/26° midnight depression.
        // In a forward split, use the fitted spring boundary at equal night length.
        const spring = knots.find((r) => r.k === k);
        const length = (i) => 1440 + calendar[i][1] - calendar[i][4];
        const cost = samples.length
          ? samples.reduce((n, { i, y }) => n + loss(line(i) - y[k]), 0)
          : spring && anchors.length
            ? Math.abs(length(l) - length(Math.round(spring.outer)))
            : Math.abs(depth[l] - (k === 0 ? 27 : 26));
        if (cost < best) {
          best = cost;
          model = { k, sign, outer, inner, line };
        }
      }
      assert(model);
      knots.push(model);
    }
  const predict = (i) => {
    const result = calendar[i].slice();
    result[1] = rise(i);
    for (const { k, sign, line } of knots)
      if (i < (from + to) / 2 === sign < 0) result[k] = line(i);
    return result;
  };
  return { predict, ratio, knots, from, to, calendar };
}
export function audit(city, obs) {
  const start = obs[0].day;
  if (city.timezone === "Europe/Istanbul") {
    const bounds = coordinateBounds(obs);
    console.log(city.city, bounds);
    return { bounds };
  }
  const full = train(city, obs, start);
  const date = (i) =>
    new Date((start + i) * 86400000).toISOString().slice(5, 10);
  console.log(
    city.city,
    date(full.from),
    date(full.to),
    (1 / full.ratio).toFixed(2),
    full.knots.map((m) => date(Math.round(m.outer))).join(" "),
  );
  const parameters = {
    from: date(full.from),
    to: date(full.to),
    denominator: +(1 / full.ratio).toFixed(2),
    transitions: full.knots.map((m) => date(Math.round(m.outer))),
  };
  // Calendar-only check. Four independently rounded times permit at most
  // 8 + 9 minutes of error in the scaled equality 8 * dawn = 9 * dusk.
  const center = obs.slice(full.from, full.to + 1);
  parameters.centerDays = center.length;
  parameters.ratioCompatible = center.filter(
    ({ observed: [f, r, , , m, y] }) =>
      Math.abs(8 * (r - f) - 9 * (y - m)) <= 17,
  ).length;
  parameters.ishaAngleAvailable = center.filter(({ day }) =>
    Number.isFinite(full.calendar[day - start][5]),
  ).length;
  const models = range(0, 7).map((phase) =>
    train(
      city,
      obs.filter((_, i) => i % 7 === phase),
      start,
    ),
  );
  const control = train(city, [], start);
  const first = train(city, obs.slice(0, 181), start);
  const predictions = obs.map(({ observed }, i) => {
    function errors(m) {
      const times = m.predict(i).map(Math.round);
      assert(
        times.every((v, k) => Number.isInteger(v) && (!k || v > times[k - 1])),
      );
      return times.map((x, k) => x - observed[k]);
    }
    // Every phase is scored only on dates outside its calibration set.
    const tests = models.filter((_, phase) => i % 7 !== phase).map(errors);
    return {
      segmented: errors(models[i % 7 === 0 ? 3 : 0]),
      anglesOnly: errors(control),
      forward: i < 181 ? null : errors(first),
      tests,
    };
  });
  return { predictions, parameters };
}
