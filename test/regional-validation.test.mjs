import assert from "node:assert/strict";
import test from "node:test";
import { calculatePrayerEvents } from "../dist/index.js";
import { validateRegion } from "../research/regional-validation.mjs";

const point = { latitude: 44.26, longitude: 27, timezone: "Europe/Bucharest", maxLat: 46 };
function syntheticYear(diyanetProfile) {
  return Array.from({ length: 366 }, (_, i) => {
    const date = new Date(Date.UTC(2028, 0, i + 1)).toISOString().slice(0, 10);
    const events = calculatePrayerEvents({
      ...point, date, method: "diyanet-experimental", diyanetProfile,
    });
    const clocks = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"]
      .map(k => events[k].time);
    return { date, clocks };
  });
}

test("holdout scorer keeps prediction separate from observed summer evidence", () => {
  const data = syntheticYear("solar-16");
  const scores = validateRegion(point, data);
  assert.equal(scores.prediction, "seasonal-16");
  assert.equal(scores.angle, "solar-16");
  assert.equal(scores.transition, "solar-16");
  assert.equal(scores.winter["solar-16"].exact, 62);
  assert.equal(scores.summer["solar-16"].exact, 184);
  assert.equal(scores.annual["solar-16"].exact, 366 * 6);
  assert.throws(() => validateRegion(point, data.slice(1)));
  assert.throws(() => validateRegion(point, data.toReversed()));
});

test("17 degree winter evidence excludes the seasonal 16 degree comparison", () => {
  const scores = validateRegion({ ...point, maxLat: 44.9 }, syntheticYear("solar-17"));
  assert.equal(scores.prediction, "solar-17");
  assert.equal(scores.angle, "solar-17");
  assert.equal(scores.transition, null);
});
