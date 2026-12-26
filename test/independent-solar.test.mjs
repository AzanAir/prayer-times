import test from "node:test";
import assert from "node:assert/strict";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import { calculateDiyanetEstimate } from "../dist/index.js";

// PyEphem 4.2.1, UTC minutes relative to the ephemeris date, without
// clock margins, pressure 0, Sun centre at -50', -18° and -16°.
// Polar rise and set use geocentric apparent coordinates to match SolarTime.
// See research/independent-solar.md for the conventions.
test("solar crossings agree with independent event times across hemispheres", () => {
  for (const [date, latitude, longitude, reference] of [
    ["2027-03-20", 52.519932, 13.3746841, [674.040, 309.963, 1039.161, 193.783, 1141.535, 870.373]],
    ["2027-03-20", -10.91111, -37.07167, [875.784, 512.323, 1239.090, 442.334, 1300.880, 1072.145]],
    ["2027-03-20", -6.92222, 107.60694, [297.188, -66.258, 660.536, -135.453, 721.644, 488.405]],
    ["2027-03-20", -13.83333, -171.76666, [1414.452, 1051.058, 1777.651, 980.254, 1840.147, 1613.833]],
    ["2027-05-22", 68.79833, 16.54165, [650.493, -49.027, null, null, null, 941.761]],
    ["2027-07-21", 68.79833, 16.54165, [660.269, null, 1376.455, null, null, 951.149]],
    ["2027-08-24", 77.90029, 16.72006, [655.560, -57.978, 1320.933, null, null, 898.988]],
  ]) {
    const s = new SolarTime(new Date(date), { latitude, longitude });
    const hours = [s.transit, s.sunrise, s.sunset, s.hourAngle(-18, false), s.hourAngle(-16, true), s.afternoon(1)];
    for (const [i, value] of hours.entries()) {
      const expected = reference[i];
      // Grazing crossings amplify small angular errors near the polar circle.
      const tolerance = latitude > 65 && (i === 1 || i === 2) ? 1.5 : 0.5;
      assert.ok(expected === null ? Number.isNaN(value) : Math.abs(value * 60 - expected) < tolerance,
        [date, latitude, i, value * 60, expected].join(" "));
    }
  }
});

test("polar horizon trial preserves UTC order and day lengths through a leap year", () => {
  for (const [latitude, longitude, countryCode, timezone] of [
    [68.79833, 16.54165, "NO", "Europe/Oslo"],
    [78.2186, 15.64007, "SJ", "Arctic/Longyearbyen"],
  ]) {
    let last = -Infinity;
    for (let ms = Date.UTC(2027, 0, 1); ms < Date.UTC(2029, 0, 1); ms += 86400000) {
      const date = new Date(ms).toISOString().slice(0, 10);
      const events = calculateDiyanetEstimate({ latitude, longitude, countryCode, timezone,
        date, diyanetProfile: "world", polar: "seasonal-horizon" });
      for (const key of ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"]) {
        assert.ok(events[key].utcMinute > last, date + " " + key);
        last = events[key].utcMinute;
      }
      const day = events.maghrib.utcMinute - events.sunrise.utcMinute;
      assert.ok(day >= 300 && day <= 1140, date);
    }
  }
});
