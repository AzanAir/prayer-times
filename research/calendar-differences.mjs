// Inputs are the same private archives as world-coverage.mjs. Never adjust
// the measured clocks or infer a time zone from an observed difference.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { calculateDiyanetEstimate as estimate } from "../dist/index.js";

const read = file => JSON.parse(readFileSync(file, "utf8"));
const [catalog, ...archives] = process.argv.slice(2);
const points = new Map(read(catalog).map(p => [p.id, p]));
const keys = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
const seen = new Map();
const minute = s => {
  assert.match(s, /^(?:[01]\d|2[0-3]):[0-5]\d$/);
  return Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
};
const difference = (event, ref) => (minute(event.time) - minute(ref) + 2160) % 1440 - 720;
console.log("id,code,date,pattern,fajr,sunrise,dhuhr,asr,maghrib,isha,solarFajr");
for (const file of archives) {
  for (const { id, days } of read(file)) {
    const point = points.get(id);
    assert(point, id);
    if (seen.has(id)) {
      assert.deepEqual(days, seen.get(id), id);
      continue;
    }
    seen.set(id, days);
    assert.equal(days.length, 365);
    for (const [i, [date, ...ref]] of days.entries()) {
      assert.equal(date, new Date(Date.UTC(2027, 0, i + 1)).toISOString().slice(0, 10));
      assert.equal(ref.length, 6);
      const opts = { ...point, date };
      ref.forEach(minute);
      let events;
      try {
        events = estimate({ ...opts, diyanetProfile: "world" });
      } catch (error) {
        if (!(error instanceof RangeError) || error.message !== "local_prayer_unresolved") throw error;
        console.log([id, point.countryCode, date, "unresolved", ...Array(7).fill("")].join(","));
        continue;
      }
      const errors = keys.map((k, n) => difference(events[k], ref[n]));
      if (errors.every(d => Math.abs(d) <= 1)) continue;
      const shift = [-60, 60].find(m => errors.every(d => Math.abs(d - m) <= 1));
      const dawn = errors.slice(1).every(d => Math.abs(d) <= 1);
      const pattern = shift ? "clock" : dawn ? "dawn" : "other";
      // Independent diagnostic only where the regional solar profile is available.
      let alternative = "";
      if (dawn && point.countryCode !== "TR") {
        try {
          const physical = estimate({ ...opts, diyanetProfile: "solar-16" });
          alternative = difference(physical.fajr, ref[0]);
        } catch (error) {
          if (!(error instanceof RangeError) || !["local_prayer_unresolved",
            "turkey_experimental_unsupported_profile"].includes(error.message)) throw error;
        }
      }
      console.log([id, point.countryCode, date, pattern, ...errors, alternative].join(","));
    }
  }
}
