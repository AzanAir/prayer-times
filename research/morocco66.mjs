import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { calculatePrayerEvents, calculateMoroccoCatalogTrial } from "../dist/index.js";
import cities from "./calculator-cities.json" with { type: "json" };

const hashes = {};
function read(path, hash) {
  const data = readFileSync("test-data/private/swarm/" + path);
  assert.equal(createHash("sha256").update(data).digest("hex"), hash);
  hashes[path] = hash;
  return data.toString();
}
const source = read("morocco66/79.txt", "90c8d36f6d4ed606e94bcae7e49f31428f4984a4af9bac1cd0f3975b2759f1a6");
const js = read("morocco57/2026-10.js", "426bec493cc934558c118051b443696734cba27ab4a1a2e7ebabccf117f62b3c");
const table = JSON.parse(js.match(/\.push\((.*)\);\s*$/)[1]);
assert.deepEqual([table.fuseau, table.annee, table.mois, table.villes.length], ["GMT", 2026, 10, 190]);
assert.deepEqual(table.cols, ["Fajr","Chorouq","Dhuhr","Asr","Maghrib","Ishae"]);
assert.match(source, /ربيع الآخر 1448\s+شتنبر \/ أكتوبر 2026/);
const location = cities.find(c => c.id === "JPJKX");
const height = JSON.parse(readFileSync("site/calendar/review/atlas46.json")).moroccoSrtm.sites[location.id].height;
assert.equal(height, 804);
const east = Math.acos(6371000 / (6371000 + height)) * 180 / Math.PI;

const minute = h => {
  assert.match(h, /^\d\d:[0-5]\d$/);
  return parseInt(h) * 60 + Number(h.slice(-2));
};
const rows = source.split("\n").filter(l => l.includes("|")).slice(1).map((line, i) => {
  const [weekday, hijri, day, ...times] = line.split("|").map(t => t.trim());
  const midnight = Date.UTC(2026, 8, 13 + i);
  const date = new Date(midnight).toISOString().slice(0, 10);
  assert.equal(weekday, ["الأحد","الإثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"][i % 7]);
  assert.equal(hijri, i === 29 ? "حسب نتيجة المراقبة" : String(i + 1));
  assert.equal(Number(day), Number(date.slice(-2)));
  assert.equal(times.length, 6);
  const utc = times.map(t => minute(t) - 60);
  // The indexed table retains GMT+1 throughout, including all 72 October controls.
  return { date, utc, midnight };
});
assert.equal(rows.length, 30);
const overlap = rows.slice(18);
const matched = table.villes.filter(v => overlap.every(({ utc }, i) =>
  utc.every((t, j) => t === minute(v.h[i][j]))));
assert.deepEqual(matched.map(v => [v.c, v.n]), [[79, "خريبكة"]]);
const keys = ["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const counts = () => [0, 0, 0, 0];
const report = {
  source: "https://habous.gov.ma/prieres/horaire_hijri_2.php?ville=79",
  control: "https://www.habous.gov.ma/data/horaires-2026-10.js",
  hashes, id: location.id, height, sheetOffsetMinutes: 60,
  decree: "https://bdj.mmsp.gov.ma/Front/ar/PrintDocument.aspx?id_doc=10664",
  civilOffsetChange: "2026-09-20", offsetMismatchDays: 0, rawCivilWithin3: keys.map(() => 0),
  controlDays: overlap.length, uniqueMatches: matched.length,
  start: rows[0].date, end: rows[17].date, days: 18,
  thresholds: [0,1,2,3], base: Object.fromEntries(keys.map(k => [k, counts()])),
  trialSunrise: counts(), better: 0, same: 0, worse: 0, maxBase: 0, maxTrial: 0,
};
for (const { date, utc, midnight } of rows) {
  const input = { ...location, date, method: "morocco" };
  const base = calculatePrayerEvents(input);
  const horizon = calculatePrayerEvents({ ...input, moroccoHorizon: { east, west: 0 } });
  const trial = Math.min(base.sunrise.utcMinute, horizon.sunrise.utcMinute);
  if (date > report.end) {
    const control = calculateMoroccoCatalogTrial({ date, location, model: "elevation-sunrise" });
    assert.equal(trial, control.sunrise.utcMinute);
    continue;
  }
  const civilOffset = date < report.civilOffsetChange ? 60 : 0;
  if (civilOffset !== report.sheetOffsetMinutes) report.offsetMismatchDays++;
  keys.forEach((k, j) => {
    const civil = base[k].utcMinute - midnight / 60000 + civilOffset;
    if (Math.abs(civil - (utc[j] + report.sheetOffsetMinutes)) <= 3) report.rawCivilWithin3[j]++;
  });
  const score = (out, prediction, reference) => {
    const diff = Math.abs(prediction - midnight / 60000 - reference);
    report.thresholds.forEach(t => { if (diff <= t) out[t]++; });
    return diff;
  };
  const errors = keys.map((k, j) => score(report.base[k], base[k].utcMinute, utc[j]));
  const x = errors[1], y = score(report.trialSunrise, trial, utc[1]);
  report[y < x ? "better" : y === x ? "same" : "worse"]++;
  report.maxBase = Math.max(report.maxBase, x);
  report.maxTrial = Math.max(report.maxTrial, y);
}
writeFileSync("site/calendar/review/morocco66.json", JSON.stringify(report, null, 2) + "\n");
console.log(report);
