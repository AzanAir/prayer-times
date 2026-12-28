// Run with the extracted 0.4.0 package directory and a catalog JSON path.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { explainPrayerEvents } from "../dist/index.js";

const [baseline, catalog] = process.argv.slice(2);
const read = path => JSON.parse(readFileSync(path, "utf8"));
const pkg = read(resolve(baseline, "package.json"));
assert.equal(pkg.name, "@azanair/prayer-times");
assert.equal(pkg.version, "0.4.0");
const previous = await import(pathToFileURL(resolve(baseline, "dist/index.js")).href);
const points = read(catalog).filter(p => ["MY", "ID"].includes(p.countryCode));
for (const country of ["MY","ID"]) assert.ok(points.some(p=>p.countryCode===country));

let count = 0;
for (let day = 0; day < 1096; day++) {
  const date = new Date(Date.UTC(2026,0,day+1)).toISOString().slice(0,10);
  for (const point of points) {
    const malaysia = point.countryCode === "MY";
    const method = malaysia ? "jakim" : "kemenag";
    const input = {...point, date, method, madhab: day % 2 ? "standard" : "hanafi"};
    const {events, details} = explainPrayerEvents(input);
    // Compare against a released profile with matching nominal angles.
    const control = previous.explainPrayerEvents({...input, method: malaysia ? "karachi" : "singapore"});
    for (const [key,event] of Object.entries(events)) {
      const raw = control.details[key].baseUtcMs;
      const label = [point.id,date,key].join(" ");
      assert.equal(raw, details[key].baseUtcMs, label);
      const margin = malaysia ? (key === "dhuhr" ? 1 : 0) : key === "sunrise" ? -2 : 2;
      const round = key === "sunrise" ? Math.floor : Math.ceil;
      assert.equal(event.utcMinute, round(raw/60000) + margin - (key === "imsak" ? 10 : 0), label);
    }
    count++;
  }
}
console.log(points.length, "locations,", count, "location-days verified");
