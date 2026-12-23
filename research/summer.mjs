// Offline cross-city experiment. The seasonal thresholds are not independent
// of the six-city sample. Fit only the coefficient on the other five cities.

import { europe, sharedParameters } from "./blind.mjs";
import cities from "./cities.json" with { type: "json" };
import assert from "node:assert/strict";
import { observations } from "./annual.mjs";
assert(process.argv[2], "Supply an annual HTML archive directory");
const coefficients = Array.from({ length: 41 }, (_, i) => 80 + i / 2);
const locations = cities.filter((c) => c.timezone !== "Europe/Istanbul");
function score(rows, point, D, from = 151, to = 243) {
  const predictions = europe(
    point.latitude,
    point.longitude,
    sharedParameters(point.latitude, D),
    "meeus",
  ).rows;
  const delta = [];
  for (let i = from; i < to; i++) {
    const month = new Date(rows[i].day * 86400000).getUTCMonth();
    assert(month >= 5 && month <= 7);
    for (const slot of [0, 5])
      delta.push(predictions[i][slot] - rows[i].observed[slot]);
  }
  return {
    D,
    count: delta.length,
    exact: delta.filter((x) => x === 0).length,
    near: delta.filter((x) => Math.abs(x) <= 1).length,
    worst: Math.max(...delta.map(Math.abs)),
    lateDawn: delta.filter((x, i) => i % 2 === 0 && x > 0).length,
    earlyNight: delta.filter((x, i) => i % 2 === 1 && x < 0).length,
    absolute: delta.reduce((a, x) => a + Math.abs(x), 0),
  };
}
const scores = locations.map((city) => {
  const rows = observations(city, process.argv[2]);
  return coefficients.map((D) => score(rows, city, D));
});
const sum = (values, key) => values.reduce((s, v) => s + v[key], 0);
const aggregate = (values) => ({
  ...Object.fromEntries(
    ["count", "exact", "near", "absolute", "lateDawn", "earlyNight"].map(
      (k) => [k, sum(values, k)],
    ),
  ),
  worst: Math.max(...values.map((v) => v.worst)),
});
const objective = (a, b) =>
  b.near - a.near ||
  a.absolute - b.absolute ||
  a.worst - b.worst ||
  b.exact - a.exact;
function heldOut(index) {
  const other = scores.filter((_, k) => k !== index);
  const ranking = coefficients
    .map((D, k) => ({ D, ...aggregate(other.map((r) => r[k])) }))
    .sort(objective);
  return scores[index][coefficients.indexOf(ranking[0].D)];
}
const cases = locations.map(({ city }, i) => ({
  city,
  current: scores[i][coefficients.indexOf(88)],
  otherFive: heldOut(i),
  retrospective: [...scores[i]].sort(objective)[0],
}));
const result = { months: "2027-06...2027-08", slots: ["fajr", "isha"], cases };
for (const key of ["current", "otherFive", "retrospective"])
  result[key] = aggregate(cases.map((c) => c[key]));
const forward = locations.map((city) => {
  const rows = observations(city, process.argv[2]);
  const fit = coefficients
    .map((D) => score(rows, city, D, 151, 181))
    .sort(objective)[0];
  return {
    city: city.city,
    standard: score(rows, city, 88, 181, 243),
    june: score(rows, city, fit.D, 181, 243),
  };
});
result.julyAugust = {
  cases: forward,
  standard: aggregate(forward.map((x) => x.standard)),
  june: aggregate(forward.map((x) => x.june)),
};
assert.equal(result.current.count, 1104);
assert.equal(result.julyAugust.standard.count, 744);
console.log(JSON.stringify(result, null, 2));
