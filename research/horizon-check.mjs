import test from "node:test";
import assert from "node:assert/strict";
import { estimate } from "./replay-estimate.mjs";

const apia = {
  date: "2027-01-01", countryCode: "WS", timezone: "Pacific/Apia",
  latitude: -13.83333, longitude: -171.76666, diyanetProfile: "world",
};

const svalbard = {
  countryCode: "SJ", timezone: "Arctic/Longyearbyen", latitude: 78.2186,
  longitude: 15.64007, diyanetProfile: "world", polar: "seasonal",
};

test("the horizon trial uses event-time solar coordinates before margins and interpolation", () => {
  const kirkenes = {
    ...svalbard, countryCode: "NO", timezone: "Europe/Oslo",
    latitude: 69.724365, longitude: 30.055037, date: "2027-10-08",
  };
  const trial = { ...kirkenes, polar: "seasonal-horizon" };
  const before = estimate(kirkenes);
  const extended = estimate(trial);
  // PyEphem 4.2.1, pressure 0, centre at -50 arcminutes, UTC minutes.
  // Kirkenes is UTC+2. Check solar events separately from estimated dawn.
  const midnight = Date.parse(trial.date) / 60000;
  for (const [key, reference, margin] of [
    ["sunrise", 281.20842, -7], ["dhuhr", 587.412, 5],
    ["asr", 709.78362, 4], ["maghrib", 891.79854, 7], ["isha", 1071.38589, 0],
  ]) assert.equal(extended[key].utcMinute - midnight, Math.round(reference + margin), key);
  assert.equal(extended.fajr.time, "03:18");
  assert.equal(before.fajr.time, "03:13");
  assert.deepEqual(estimate(kirkenes), before);
  assert.deepEqual(estimate(trial), extended);

  const winter = { ...svalbard, date: "2027-10-30" };
  const dark = estimate({ ...winter, polar: trial.polar });
  assert.equal(dark.maghrib.utcMinute - dark.sunrise.utcMinute, 300);
  assert.equal(dark.asr.utcMinute - dark.dhuhr.utcMinute, 1);
  assert.deepEqual(estimate({ ...apia, polar: trial.polar }), estimate(apia));
  assert.throws(() => estimate({ ...trial, diyanetProfile: undefined }), /polar policy/);
  assert.throws(() => estimate({ ...trial, polar: "horizon" }), /polar policy/);
});

test("polar dawn transfers the previous sunset to the last physical dawn", () => {
  for (const [countryCode, timezone, latitude, longitude, nearby, sunset, dawn, rise] of [
    ["NO", "Europe/Oslo", 68.79833, 16.54165, 68.784817, 1060.31546, -52.77253, 255.50271],
    ["FI", "Europe/Helsinki", 66.10856, 28.17186, 66.08947, 1031.79887, -101.3847, 187.17608],
  ]) {
    const input = { ...svalbard, date: "2027-06-21", polar: "seasonal-horizon",
      countryCode, timezone, latitude, longitude };
    const town = estimate(input);
    const other = estimate({ ...input, latitude: nearby });
    assert.equal(town.dhuhr.utcMinute, other.dhuhr.utcMinute);
    // Independent PyEphem references for March 28–29 and April 4–5.
    const fraction = (1440 + dawn - sunset - 7) / (1440 + rise - sunset - 14);
    assert.equal(town.maghrib.utcMinute - town.sunrise.utcMinute, 1140);
    assert.ok(Math.abs(town.sunrise.utcMinute - town.fajr.utcMinute - 300 * fraction * 18 / 48) < 1);
    assert.ok(Math.abs(town.isha.utcMinute - town.maghrib.utcMinute - 300 * fraction / 3) < 1);
    assert.ok(Math.abs(town.fajr.utcMinute - other.fajr.utcMinute) <= 1);
    assert.deepEqual(estimate(input), town);
  }
});
