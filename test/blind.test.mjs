import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import locations from "../research/cities.json" with { type: "json" };
import {
  europe,
  sharedParameters,
  otherCities,
  transfer,
  start,
  turkey,
} from "../research/blind.mjs";
import { turkeyMinutes } from "../research/daily.mjs";
const text = readFileSync(
  new URL("../site/results.js", import.meta.url),
  "utf8",
);
const study = JSON.parse(
  text.slice(text.indexOf("["), text.lastIndexOf("]") + 1),
);
const european = locations.filter((c) => c.timezone !== "Europe/Istanbul");
test("unmodified solar control reproduces #244 and second rounding only advances the threshold", () => {
  for (const { latitude: lat, longitude: lon, timezone } of locations) {
    if (timezone !== "Europe/Istanbul") continue;
    for (let d = start; d < start + 365; d++) {
      const raw = turkey(d, lat, lon);
      const seconds = turkey(d, lat, lon, "seconds");
      assert.deepEqual(
        raw.map((t) => t + d * 1440),
        turkeyMinutes(d, lat, lon),
      );
      assert.ok(raw.every((v, k) => seconds[k] === v || seconds[k] === v + 1));
    }
  }
});
test("transfer excludes all observations and diagnostics from the target city", () => {
  const byName = new Map(study.map((r) => [r.city, r.diagnostics]));
  for (const target of european) {
    const without = new Map(byName);
    without.delete(target.city);
    const other = otherCities(target, locations, without);
    assert.equal(other.length, 5);
    assert.deepEqual(other, otherCities(target, locations, byName));
    const params = transfer(other, target.latitude);
    assert.ok(
      Number.isFinite(params.D) && params.depths.every(Number.isFinite),
    );
  }
});
test("latitude formula uses coordinates only and dates match the report", () => {
  for (const c of european) {
    const { rows, edges } = europe(
      c.latitude,
      c.longitude,
      sharedParameters(c.latitude),
      "meeus",
    );
    const r = study.find((r) => r.id === c.id);
    assert.deepEqual(
      edges.map((i) =>
        new Date((start + Math.round(i)) * 86400000).toISOString().slice(5, 10),
      ),
      r.diagnostics.sharedTransitions,
    );
    assert.equal(rows.length, 365);
    assert(
      rows.every((row) => row.length === 6 && row.every(Number.isInteger)),
    );
  }
  const range = (name) =>
    study.find((r) => r.city === name).diagnostics.juneRange;
  assert(range("Paris")[0] > range("Stockholm")[1]);
});
test("2027 fixed-point evaluation keeps every scheduled slot", () => {
  for (const [key, n, exact, max] of [
    ["meeusSeconds", 15330, 13997, 1],
    ["euShared", 13140, 10955, 5],
    ["euHybrid", 13140, 10855, 7],
  ]) {
    const slots = study.flatMap((c) => c.results.year[key] ?? []);
    assert.equal(
      slots.reduce((a, v) => a + v[1], 0),
      n,
    );
    assert.equal(
      slots.reduce((a, v) => a + v[2], 0),
      exact,
    );
    assert.equal(Math.max(...slots.map((v) => v[7])), max);
  }
});
