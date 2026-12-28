// Offline: node research/askeran-comparison.mjs REFERENCE.json PRIOR184.json
// Only the comparison point changes. Never attach 64C6Y to Xankəndi in the catalog.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { calculateDiyanetEstimate } from "../dist/index.js";
import { byCode } from "./continent-groups.mjs";
import { calendarPoint } from "./calendar-point.mjs";

const read = file => JSON.parse(readFileSync(file, "utf8"));
const directory = new URL("../site/calendar/review/", import.meta.url);
const review = name => read(new URL(name + ".json", directory));
const archive = read(process.argv[2]);
const prior = read(process.argv[3]);
const catalog = new Map(read(new URL("../../location-catalog/locations.json", import.meta.url))
  .map(p => [p.id, p]));
const refreshed = new Set(review("annual-clock-refresh").sites.map(s => s.id));
const verified = new Map(review("verified-clocks").sites.map(s => [s.id, s.periods]));
const baseline = review("combined-transition");
const events = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
const tolerances = [0, 1, 2, 3];
const transition = "moving-sun-first";
const linkage = {
  archiveKey: "64C6Y",
  districtId: 11620,
  url: "https://namazvakitleri.diyanet.gov.tr/en-US/11620/xankandi-prayer-times",
  days: 365,
};
const { archiveKey, url, days } = linkage;
const district = /\/11620(?:\/|$)/;
const linked = prior.filter(r => r.id === archiveKey || district.test(r.url));
assert.equal(linked.length, 1, "Ambiguous or missing district 11620");
assert.equal(linked[0].id, archiveKey);
assert.equal(linked[0].url, url);
assert.equal(archive[archiveKey].url ?? url, url);
assert.ok(!refreshed.has(archiveKey) && !verified.has(archiveKey));
assert.equal(linked[0].days.length, days);
assert.deepEqual(archive[archiveKey].old, linked[0].days);
for (const [i, [date, ...clocks]] of linked[0].days.entries()) {
  assert.equal(date, new Date(Date.UTC(2027, 0, i + 1)).toISOString().slice(0, 10));
  assert.equal(clocks.length, events.length);
  for (const clock of clocks) assert.match(clock, /^(?:[01]\d|2[0-3]):[0-5]\d$/);
}
const saved = catalog.get(archiveKey);
assert.deepEqual([saved.countryCode, saved.timezone, saved.latitude, saved.longitude],
  ["AZ", "Asia/Baku", 39.9391, 46.83161]);

const zeros = () => events.map(() => tolerances.map(() => 0));
const point = (city, latitude, longitude, source) =>
  ({ city, latitude, longitude, source, days, counts: zeros(), gain: zeros(), loss: zeros() });
// See https://president.az/az/articles/view/61595 and https://www.nmdk.gov.az/page/region_info/145?lang=az
// The two Xankəndi points are city proxies, not confirmed publisher coordinates.
const points = {
  catalog: point("Əsgəran", saved.latitude, saved.longitude, "https://www.geonames.org/148450"),
  geonames: point("Xankəndi", 39.81770, 46.75280, "https://www.geonames.org/146970"),
  yandex: point("Xankəndi", 39.817764, 46.751013, "https://yandex.az/maps/geo/772094975/"),
};
const group = () => ({ locations: 0, days: 0, original: zeros(), direct: zeros(), gain: zeros(), loss: zeros() });
const groups = { AS: group(), world: group() };
const minute = t => parseInt(t, 10) * 60 + Number(t.slice(-2));
const gap = (a, b) => Math.abs((a - b + 2160) % 1440 - 720);
function compare(stats, j, before, after) {
  for (const n of tolerances) {
    if (stats.original) stats.original[j][n] += +(before <= n);
    (stats.direct ?? stats.counts)[j][n] += +(after <= n);
    stats.gain[j][n] += +(before > n && after <= n);
    stats.loss[j][n] += +(before <= n && after > n);
  }
}
for (const [id, r] of Object.entries(archive)) {
  if (id !== archiveKey) assert.ok(!district.test(r.url), "Unexpected district 11620");
  // Retain the same Kirovsk comparison point as combined-transition.mjs.
  const p = calendarPoint(catalog, { id, url: id === "NMV5Q"
    ? "https://namazvakitleri.diyanet.gov.tr/en-US/16010/" : r.url });
  const targets = [groups.world];
  if (byCode[p.countryCode] === "AS") targets.push(groups.AS);
  const rows = refreshed.has(id) ? r.current : r.old;
  for (const t of targets) { t.locations++; t.days += rows.length; }
  const periods = verified.get(id) ?? [];
  for (const [date, ...clocks] of rows) {
    const shift = periods.find(s => date >= s.start && date <= s.end)?.shift ?? 0;
    const estimate = ({ latitude, longitude }) => calculateDiyanetEstimate({
      latitude, longitude, timezone: p.timezone, countryCode: p.countryCode, date,
      diyanetProfile: "world", polar: "seasonal", diyanetDawnTransition: transition,
    });
    const base = estimate(p);
    const primary = id === archiveKey ? estimate(points.geonames) : base;
    const control = id === archiveKey ? estimate(points.yandex) : null;
    for (const [j, key] of events.entries()) {
      const reference = minute(clocks[j]) - shift;
      const error = result => gap(minute(result[key].time), reference);
      const before = error(base), after = error(primary);
      for (const t of targets) compare(t, j, before, after);
      if (control) {
        compare(points.catalog, j, before, before);
        compare(points.geonames, j, before, after);
        compare(points.yandex, j, before, error(control));
      }
    }
  }
}
assert.equal(baseline.year, 2027);
for (const [name, t] of Object.entries(groups)) {
  const priorGroup = baseline.groups[name];
  assert.equal(t.locations, priorGroup.locations);
  assert.equal(t.days, priorGroup.days);
  assert.deepEqual(t.original, priorGroup.direct);
  assert.deepEqual(t.gain, points.geonames.gain);
  assert.deepEqual(t.loss, points.geonames.loss);
  for (const [j] of events.entries()) for (const n of tolerances) {
    assert.equal(t.direct[j][n], t.original[j][n] - points.catalog.counts[j][n] + points.geonames.counts[j][n]);
  }
  console.log(name, t.days, t.original.map(row => row[1]), t.direct.map(row => row[1]));
}
assert.deepEqual(points.catalog.counts.map(row => row[1]), [354, 365, 365, 365, 365, 365]);
for (const p of [points.geonames, points.yandex]) assert.ok(p.counts.every(row => row[1] === days));
const report = { year: 2027, transition, events, tolerances, linkage, points, groups };
writeFileSync(new URL("askeran-comparison.json", directory), JSON.stringify(report) + "\n");
