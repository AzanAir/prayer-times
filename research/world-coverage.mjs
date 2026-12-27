// Run after npm run build. Input is a local catalog followed by optional,
// private 2027 arrays of {id,days:[[date,fajr,rise,noon,asr,set,isha],...]}.
import { readFileSync } from "node:fs";
import { calendarPoint } from "./calendar-point.mjs";
import assert from "node:assert/strict";
import { estimate as calculateDiyanetEstimate } from "./replay-estimate.mjs";
import { byCode } from "./continent-groups.mjs";

const read = file => JSON.parse(readFileSync(file, "utf8"));
const annual = process.argv[2] === "--annual";
const args = process.argv.slice(annual ? 3 : 2);
const substitute = args[0] === "--nearest-latitude";
if (substitute) args.shift();
const seasonal = !substitute && ["--seasonal", "--seasonal-horizon"].includes(args[0]);
const policy = seasonal && args.shift().slice(2);
const [catalog, ...archives] = args;
const polar = substitute ? "nearest-latitude" : policy || "unresolved";
const locations = read(catalog);
const byId = new Map(locations.map(row => [row.id, row]));
assert.equal(byId.size, locations.length);
const dates = Array.from({ length: 365 }, (_, i) => new Date(Date.UTC(2027, 0, i + 1)).toISOString().slice(0, 10));
const seasons = ["2027-03-20", "2027-06-21", "2027-09-23", "2027-12-22"];
const keys = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
const clock = value => {
  assert.match(value, /^(?:[01]\d|2[0-3]):[0-5]\d$/);
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
};
const rows = new Map();
for (const point of locations) {
  const { countryCode: code } = point;
  assert(byCode[code], code);
  const stats = rows.get(code) ?? {
    continent: byCode[code], code, locations: 0, [annual ? "fullYear" : "fourDates"]: 0, resolved: 0, unresolved: 0,
    ...(substitute ? { substituted: 0 } : {}),
    references: 0, ...(seasonal ? { excludedDays: 0 } : {}), missingDays: 0, clocks: 0, exact: 0, withinOne: 0, maxDelta: 0,
  };
  stats.locations++;
  let complete = true;
  let previous = -Infinity;
  for (const date of annual ? dates : seasons) {
    try {
      const events = calculateDiyanetEstimate({ ...point, date, polar, diyanetProfile: "world" });
      assert(events.fajr.utcMinute > previous, point.id + " " + date);
      previous = events.isha.utcMinute;
      if (events.fajr.proxyLatitude !== undefined) stats.substituted++;
      stats.resolved++;
    } catch (error) {
      if (error.message !== "local_prayer_unresolved") throw error;
      stats.unresolved++;
      complete = false;
    }
  }
  stats[annual ? "fullYear" : "fourDates"] += Number(complete);
  rows.set(code, stats);
}

const seen = new Map();
for (const archive of archives) {
  for (const record of read(archive)) {
    const { id, days } = record;
    const point = calendarPoint(byId, record);
    if (seen.has(id)) {
      assert.deepEqual(days, seen.get(id), "Conflicting reference days for " + id);
      continue;
    }
    seen.set(id, days);
    const stats = rows.get(point.countryCode);
    stats.references++;
    // The expanded studies include two audited partial calendars.
    // Reject any additional gap, duplicate or date substitution.
    const expected = seasonal && id === "7PA24" && days.length === 308
      ? dates.filter(d => d < "2027-05-31" || d > "2027-07-26")
      : seasonal && id === "ETBMX" && days.length === 259
        ? dates.filter(d => d < "2027-05-01" || d > "2027-08-14")
        : dates;
    assert.equal(days.length, expected.length);
    if (seasonal) stats.excludedDays += dates.length - expected.length;
    let previous = -Infinity;
    for (const [i, [date, ...observed]] of days.entries()) {
      assert.equal(date, expected[i]);
      assert.equal(observed.length, keys.length);
      const reference = observed.map(clock);
      let events;
      try {
        events = calculateDiyanetEstimate({ ...point, date, polar, diyanetProfile: "world" });
      } catch (error) {
        if (error.message !== "local_prayer_unresolved") throw error;
        stats.missingDays++;
        continue;
      }
      assert(events.fajr.utcMinute > previous, id + " " + date);
      previous = events.isha.utcMinute;
      for (const [n, key] of keys.entries()) {
        const delta = Math.abs((clock(events[key].time) - reference[n] + 2160) % 1440 - 720);
        stats.clocks++;
        stats.exact += Number(delta === 0);
        stats.withinOne += Number(delta <= 1);
        stats.maxDelta = Math.max(stats.maxDelta, delta);
      }
    }
  }
}
console.log(Object.keys(rows.values().next().value).join(","));
for (const code of [...rows.keys()].sort()) console.log(Object.values(rows.get(code)).join(","));
