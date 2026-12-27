// Run from the repository after building. Input: local catalog, polar archive.
// Replay current references and historical controls.
import { calendarPoint } from "./calendar-point.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { estimate, policies } from "./replay-estimate.mjs";

const read = file => JSON.parse(readFileSync(file, "utf8"));
const [catalog, archive] = process.argv.slice(2);
const points = new Map(read(catalog).map(p => [p.id, p]));
const historical = new Map([
  ["WP2YG", [67.277773, 14.394943]],
  ["3EBFT", [69.016856, 33.115506]],
  ["NJCPV", [68.784817, 16.574323]],
  ["ERCVS", [66.08947, 28.120148]],
]);
const keys = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
const minute = s => {
  assert.match(s, /^(?:[01]\d|2[0-3]):[0-5]\d$/);
  return Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
};
const dates = Array.from({ length: 365 }, (_, i) =>
  new Date(Date.UTC(2027, 0, i + 1)).toISOString().slice(0, 10));
const seen = new Set();
console.log("archiveId,point,polar,clocks,exact,withinOne,maxDelta,fajrMiss,sunriseMiss,dhuhrMiss,asrMiss,maghribMiss,ishaMiss");
for (const record of read(archive)) {
  const { id, days } = record;
  const point = calendarPoint(points, record);
  assert(point && !seen.has(id), id);
  seen.add(id);
  const expected = id === "ETBMX" && days.length === 259
    ? dates.filter(d => d < "2027-05-01" || d > "2027-08-14") : dates;
  assert.deepEqual(days.map(d => d[0]), expected, id);
  const samples = [[point.id ? "catalog" : "diyanet-16010-geonames-548392", point]];
  if (historical.has(id)) {
    const [latitude, longitude] = historical.get(id);
    samples.push(["historical", { ...point, latitude, longitude }]);
  }
  for (const [label, p] of samples) {
    for (const polar of policies) {
      let previous = -Infinity, exact = 0, within = 0, max = 0;
      const misses = keys.map(() => 0);
      for (const [date, ...reference] of days) {
        assert.equal(reference.length, keys.length);
        const events = estimate({ ...p, date, polar, diyanetProfile: "world" });
        for (const [i, key] of keys.entries()) {
          const event = events[key];
          assert(event.utcMinute > previous, id + " " + date);
          previous = event.utcMinute;
          const d = Math.abs((minute(event.time) - minute(reference[i]) + 2160) % 1440 - 720);
          exact += Number(!d);
          within += Number(d <= 1);
          misses[i] += Number(d > 1);
          max = Math.max(max, d);
        }
      }
      console.log([id, label, polar, days.length * 6, exact, within, max, ...misses].join(","));
    }
  }
}
