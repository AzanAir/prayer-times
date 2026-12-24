import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { methods, explainPrayerEvents, calculatePrayerEvents } from "@azanair/prayer-times";

test("the self-contained calculator bundle agrees with the package", () => {
  const bundle = readFileSync(
    new URL("../site/engine.js", import.meta.url),
    "utf8",
  );
  const browser = runInNewContext(bundle + "\nAzanAir", {});
  assert.deepEqual([...browser.methods], methods);
  for (const method of methods) {
    for (const madhab of ["standard", "hanafi"]) {
      const options = {
        method,
        madhab,
        date: "2027-03-15",
        latitude: 41.007107,
        longitude: 28.972182,
        timezone: "Europe/Istanbul",
      };
      assert.deepEqual(
        structuredClone(browser.explainPrayerEvents(options)),
        explainPrayerEvents(options),
      );
    }
  }
});

test("the browser bundle and the offline seasonal profile agree", () => {
  const bundle = readFileSync(new URL("../site/engine.js", import.meta.url), "utf8");
  const browser = runInNewContext(bundle + "\nAzanAir", {});
  for (const [latitude, longitude, timezone] of [
    [47.67, -122.33, "America/Los_Angeles"],
    [63.42, 10.4, "Europe/Oslo"],
    [41, 29, "Europe/Istanbul"],
  ]) {
    for (const date of ["2027-06-21", "2027-12-21"]) {
      const o = {latitude, longitude, timezone, date, method:"diyanet-experimental"};
      assert.deepEqual(structuredClone(browser.calculatePrayerEvents(o)), calculatePrayerEvents(o));
    }
  }
});
