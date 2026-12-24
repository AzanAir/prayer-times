import test from "node:test";
import assert from "node:assert/strict";
import { calculateDiyanetEstimate, calculatePrayerEvents, createCatalogCalculator } from "@azanair/prayer-times";

const place = { id: "STK4J", latitude: 40.43489, longitude: -3.678245, timezone: "Europe/Madrid", countryCode: "ES" };
const input = { date: "2027-06-21", method: "diyanet-experimental" };
const { latitude, longitude, timezone } = place;
const gps = { latitude, longitude, timezone };

test("catalog calculation passes country, date and time zone without a second point", () => {
  const calculate = createCatalogCalculator([place]);
  const result = calculate(place.id, input);
  assert.deepEqual(result, calculateDiyanetEstimate({ ...place, date: input.date }));
  assert.equal(result.isha.time, "23:44");
  assert.throws(() => calculate("ZZZZZ", input), /Unknown/);
  assert.throws(() => createCatalogCalculator([place, place]), /duplicate/);
  assert.throws(() => createCatalogCalculator([{ ...place, countryCode: "" }]), /country/);
});

test("GPS lookup is optional, cannot replace supplied codes, and never moves the point", () => {
  let calls = 0;
  const calculate = createCatalogCalculator([place], (lat, lon) => {
    calls++;
    return lat === latitude && lon === longitude ? "ES" : null;
  });
  assert.deepEqual(calculate(gps, input), calculate(place.id, input));
  assert.equal(calls, 1);
  assert.throws(() => calculate({ ...gps, latitude: 40 }, input), /Missing/);
  assert.deepEqual(calculate({ ...gps, countryCode: "ES" }, input), calculate(place.id, input));
  const mwl = { ...input, method: "mwl", madhab: "hanafi" };
  assert.deepEqual(calculate(gps, mwl), calculatePrayerEvents({ ...gps, ...mwl }));
  assert.equal(calls, 2);
});
