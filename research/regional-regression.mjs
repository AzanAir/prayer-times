// node research/regional-regression.mjs BASELINE_DIRECTORY LOCATIONS_JSON
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { calculatePrayerEvents } from "../dist/index.js";
const [baseline, catalog] = process.argv.slice(2);
const read = file => JSON.parse(readFileSync(file, "utf8"));
const pkg = read(resolve(baseline, "package.json"));
assert.equal(pkg.name, "@azanair/prayer-times");
assert.equal(pkg.version, "0.4.0");
const previous = await import(pathToFileURL(resolve(baseline, "dist/index.js")).href);
const points = read(catalog);
const profiles = {
  gulf: ["AE","BH","KW","OM","QA","SA"], russia: ["RU"], dubai: ["AE"], morocco: ["MA"]
};
function evaluate(fn,input) {
  try { return fn(input); }
  catch (error) {
    if (!(error instanceof RangeError)) throw error;
    return error.message;
  }
}
for (const [method,countries] of Object.entries(profiles)) {
  const locations = points.filter(p=>countries.includes(p.countryCode));
  assert.ok(countries.every(code=>locations.some(p=>p.countryCode===code)));
  const shift = {dubai:-3,morocco:-2}[method] ?? 0;
  let compared = 0, unresolved = 0;
  for (let day = 0; day < 1096; day++) {
    const date = new Date(Date.UTC(2026,0,1+day)).toISOString().slice(0,10);
    for (const point of locations) {
      const input = {...point, date, method, madhab: day % 2 ? "standard" : "hanafi"};
      const expected = evaluate(previous.calculatePrayerEvents,input);
      const actual = evaluate(calculatePrayerEvents,input);
      const label = [method,point.id,date].join(" ");
      if (typeof expected === "string") {
        assert.equal(actual,expected,label);
        unresolved++;
        continue;
      }
      if (shift) {
        const rise = expected.sunrise;
        rise.utcMinute += shift;
        const minute = Number(rise.time.slice(0,2))*60 + Number(rise.time.slice(3)) + shift;
        assert.ok(minute >= 0 && minute < 1440,label);
        rise.time = [Math.floor(minute/60), minute%60].map(n=>String(n).padStart(2,"0")).join(":");
      }
      assert.deepEqual(actual,expected,label);
      compared++;
    }
  }
  console.log({method,locations:locations.length,compared,unresolved});
}
