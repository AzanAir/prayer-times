import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { calculateDiyanetEstimate, calculatePrayerEvents as events } from "@azanair/prayer-times";
import { classify } from "../research/build-country-groups.mjs";

const point = {
  method: "diyanet-experimental", date: "2027-06-21",
  latitude: 40.43, longitude: -3.68, timezone: "Europe/Madrid",
};

test("a country code changes Isha only, independent of the point latitude", () => {
  const prior = events(point);
  const southern = events({ ...point, countryCode: "es" });
  assert.deepEqual(southern, events({ ...point, diyanetProfile: "solar-17" }));
  assert.ok(southern.isha.utcMinute > prior.isha.utcMinute);
  assert.deepEqual({ ...southern, isha: prior.isha }, prior);
  assert.deepEqual(events({ ...point, countryCode: "ES", diyanetProfile: "solar-16" }), prior);
  const southItaly = { ...point, timezone: "Europe/Rome", latitude: 38.13, longitude: 13.33 };
  assert.deepEqual(events({ ...southItaly, countryCode: "IT" }), events(southItaly));
  assert.deepEqual(events(point), prior);
});

test("northern and Turkish defaults survive country selection", () => {
  for (const [countryCode, latitude, longitude, timezone] of [
    ["TR", 39.9, 32.8, "Europe/Istanbul"], ["NO", 59.91, 10.75, "Europe/Oslo"],
    ["CA", 44.65, -63.57, "America/Halifax"],
  ]) {
    const input = { ...point, latitude, longitude, timezone };
    assert.deepEqual(events({ ...input, countryCode }), events(input));
  }
  for (const countryCode of ["TR", "ZZ", "", "ES ", null, 42]) {
    assert.throws(() => events({ ...point, countryCode }), RangeError);
  }
  const mwl = { ...point, method: "mwl" };
  assert.deepEqual(events({ ...mwl, countryCode: "ES" }), events(mwl));
});

test("browser and package use the same frozen country groups", () => {
  const bundle = readFileSync(new URL("../site/engine.js", import.meta.url), "utf8");
  const browser = runInNewContext(bundle + "\n({ AzanAir, catalogCountryCodes })", {});
  const countryCode = browser.catalogCountryCodes.SPAIN;
  assert.equal(countryCode, "ES");
  const input = { ...point, countryCode };
  assert.deepEqual(structuredClone(browser.AzanAir.calculatePrayerEvents(input)), events(input));
  const map = classify([{ city: "A · SPAIN", latitude: 42 }, { city: "B · SPAIN", latitude: 45 }]);
  assert.equal(map.get("ES"), 45);
});

test("the dedicated estimate requires a code without breaking older entry points", () => {
  const { method, ...input } = point;
  assert.throws(() => calculateDiyanetEstimate(input), /Missing Diyanet country/);
  const coded = { ...input, countryCode: "ES" };
  assert.deepEqual(calculateDiyanetEstimate(coded), events({ ...coded, method }));
  assert.deepEqual(events(point), events({ ...point, method: "turkey-experimental" }));
});

test("country groups prefer stable codes over translated or obsolete labels", () => {
  const groups = classify([
    { city: "Madrid · Spain", countryCode: "ES", latitude: 40 },
    { city: "Ankara · SPAIN", countryCode: "TR", latitude: 39 },
    { city: "X · SPAIN", countryCode: "ZZ", latitude: 60 },
  ]);
  assert.deepEqual([...groups], [["ES", 40], ["TR", 39]]);
});
