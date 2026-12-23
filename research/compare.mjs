import {
  experiments,
  variants,
  turkey,
  denominatorRange,
  start,
} from "./blind.mjs";
import { audit } from "./seasonal.mjs";
// Offline only. Save annual HTML pages under <district ID>.html.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  CalculationMethod,
  Coordinates,
  PrayerTimes,
} from "../dist/vendor/adhan/Adhan.js";
import { turkeyMinutes } from "./daily.mjs";
import { calculatePrayerEvents } from "../dist/index.js";
import cities from "./cities.json" with { type: "json" };

import { solar, fitPoint, springModel, reconstruct } from "./calibration.mjs";

const names = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
const folder = process.argv[2];
assert(
  folder && new Date().getTimezoneOffset() === 0,
  "Run with TZ=UTC and an archive path",
);
const data = [];
const heldout = new Map();
const diagnostics = new Map();
for (const city of cities) {
  const { id, latitude, longitude, timezone } = city;
  const html = readFileSync(join(folder, id + ".html"), "utf8");
  const title = city.city === "London" ? "Londra" : city.city;
  assert(
    html
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .includes("<title>" + title + " Prayer Times"),
    city.city,
  );
  const rows = new Map();
  const cells = [...html.matchAll(/<td>([^<]+)<\/td>/g)].map((m) =>
    m[1].trim(),
  );
  for (let i = 0; i < cells.length; i += 8) {
    const [day, hijri, ...times] = cells.slice(i, i + 8);
    if (!day.endsWith(".2027")) continue;
    const iso = day.split(".").reverse().join("-");
    assert(
      times.length === 6 &&
        times.every((t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t)),
    );
    if (rows.has(iso)) assert.deepEqual(rows.get(iso), { hijri, times });
    rows.set(iso, { hijri, times });
  }
  assert.equal(rows.size, 365);
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const clock = (t) => +t.slice(0, 2) * 60 + +t.slice(3);
  const point = new Coordinates(latitude, longitude);
  const training = [];
  const observations = [];
  const local = timezone === "Europe/Istanbul";
  const mode = local ? "TR" : "EU";
  for (let d = 0; d < 365; d++) {
    const date = new Date(Date.UTC(2027, 0, d + 1));
    const iso = date.toISOString().slice(0, 10);
    const { hijri, times } = rows.get(iso);
    const day = date.getTime() / 86400000;
    const base = new PrayerTimes(point, date, CalculationMethod.Turkey());
    const raw = turkeyMinutes(day, latitude, longitude);
    const offset = clock(fmt.format(date.getTime() + 43200000)) - 720;
    const delta = (arr) =>
      arr.map((t, i) =>
        Number.isFinite(t) ? t - day * 1440 + offset - clock(times[i]) : null,
      );
    const observed = times.map((t) => clock(t) - offset);
    observations.push({ day, observed });
    const error = (row) => row.map((v, i) => Math.round(v) - observed[i]);
    if (local && d < 31) training.push(...delta(raw));
    // A positive clock bias corresponds to a point too far west (4 min per degree).
    const shift = local
      ? training.reduce((a, b) => a + b, 0) / training.length / 4
      : 0;
    const candidate = local
      ? d < 31
        ? null
        : delta(turkeyMinutes(day, latitude, longitude + shift))
      : error(solar(day, latitude, longitude, "fixed"));
    data.push({
      city: city.city,
      iso,
      ramadan: hijri.includes("Ramazan"),
      offset,
      candidate,
      adaptive: local ? null : error(solar(day, latitude, longitude, mode)),
      base: delta(names.map((k) => base[k].getTime() / 60000)),
      raw: delta(raw),
    });
  }
  heldout.set(city.id, observations);
  const { predictions: season, parameters, bounds } = audit(city, observations);
  diagnostics.set(city.city, parameters || bounds);
  const january = fitPoint(city, observations.slice(0, 31), mode);
  const past = observations.slice(0, 181);
  const fromSpring = springModel(fitPoint(city, past, mode), mode, past);
  const samples = [0, 3].map((phase) => {
    const anchors = observations.filter((_, i) => i % 7 === phase);
    return { anchors, point: fitPoint(city, anchors, mode) };
  });
  observations.forEach(({ day, observed }, i) => {
    const row = data[data.length - 365 + i];
    const error = (values) => values.map((v, k) => Math.round(v) - observed[k]);
    if (season) Object.assign(row, season[i]);
    row.springFit = i < 181 ? null : error(fromSpring(day));
    row.point = i < 31 ? null : error(solar(day, ...january, mode));
    const { anchors, point } = samples[i % 7 === 0 ? 1 : 0];
    assert(!anchors.some((r) => r.day === day));
    row.weekly = error(reconstruct(day, point, mode, anchors));
  });
}
// Separate model inputs from observations. Only score after prediction.
const checks = {};
for (const city of cities) {
  const target = heldout.get(city.id);
  const tr = city.timezone === "Europe/Istanbul";
  const runs = tr ? null : experiments(city, cities, diagnostics);
  const group = data.filter((r) => r.city === city.city);
  if (!tr) {
    const june21 = Date.UTC(2027, 5, 21) / 86400000 - start;
    const d = diagnostics.get(city.city);
    d.sharedTransitions = runs.euShared.edges.map((i) =>
      new Date((start + Math.round(i)) * 86400000).toISOString().slice(5, 10),
    );
    d.juneRange = denominatorRange(
      runs.euShared.unrounded[june21],
      target[june21].observed[0],
    );
    console.log(city.city, d.juneRange, d.sharedTransitions);
  }
  const keys = tr ? variants : Object.keys(runs);
  for (const key of keys) {
    const prediction = tr
      ? target.map(({ day }) => turkey(day, city.latitude, city.longitude, key))
      : runs[key].rows;
    if (key === (tr ? "meeusSeconds" : "eu88")) {
      for (const [i, { day }] of target.entries()) {
        const date = new Date(day * 86400000).toISOString().slice(0, 10);
        const row = calculatePrayerEvents({
          ...city,
          date,
          method: "diyanet-experimental",
        });
        assert.deepEqual(row.imsak, row.fajr);
        assert.deepEqual(
          names.map((k) => row[k].utcMinute),
          prediction[i].map((v) => day * 1440 + v),
          city.city + " " + date,
        );
      }
    }
    const diffs = prediction.map((row, i) =>
      row.map((v, k) => v - target[i].observed[k]),
    );
    if (key === "raw")
      assert(diffs.every((v, i) => v.every((x, k) => x === group[i].raw[k])));
    (checks[key] ??= []).push(...diffs);
    if (
      [
        "meeus",
        "meeusSeconds",
        "seconds",
        "euShared",
        "euHybrid",
        "euLatitude",
        "eu88",
      ].includes(key)
    )
      group.forEach((r, i) => (r[key] = diffs[i]));
  }
}
for (const [key, rows] of Object.entries(checks)) {
  console.log(
    key,
    ...summarize(rows.flat()),
    rows.filter((r) => r[0] > 0).length,
    rows.filter((r) => r[4] < 0).length,
  );
}
// Store only aggregate counts, never copies of the annual schedules.
const periods = {
  year: () => true,
  secondHalf: (r) => +r.iso.slice(5, 7) >= 7,
  holdout: (r) => r.iso.slice(5, 7) !== "01",
  winter: (r) => [12, 1, 2].includes(+r.iso.slice(5, 7)),
  spring: (r) => [3, 4, 5].includes(+r.iso.slice(5, 7)),
  summer: (r) => [6, 7, 8].includes(+r.iso.slice(5, 7)),
  autumn: (r) => [9, 10, 11].includes(+r.iso.slice(5, 7)),
  ramadan: (r) => r.ramadan,
  dst: (r) => ["2027-03-28", "2027-10-31"].includes(r.iso),
};
function summarize(v) {
  const valid = v.filter(Number.isFinite);
  assert(valid.every(Number.isInteger));
  return [
    v.length,
    valid.length,
    valid.filter((x) => x === 0).length,
    valid.filter((x) => Math.abs(x) <= 1).length,
    valid.filter((x) => x < 0).length,
    valid.filter((x) => x > 0).length,
    valid.reduce((n, x) => n + Math.abs(x), 0),
    Math.max(0, ...valid.map(Math.abs)),
  ];
}
const report = cities.map(({ id, city, timezone }) => {
  const rows = data.filter((r) => r.city === city);
  const region = timezone === "Europe/Istanbul" ? "TR" : "EU";
  assert.equal(rows.filter(periods.ramadan).length, 29);
  assert.deepEqual(
    rows
      .slice(1)
      .filter((r, i) => r.offset !== rows[i].offset)
      .map((r) => r.iso),
    region === "TR" ? [] : ["2027-03-28", "2027-10-31"],
  );
  const results = {};
  for (const [period, filter] of Object.entries(periods)) {
    if (region === "TR" && period === "dst") continue;
    const group = rows.filter(filter);
    results[period] = {};
    for (const key of [
      "base",
      "raw",
      "candidate",
      "adaptive",
      "point",
      "weekly",
      "springFit",
      "segmented",
      "anglesOnly",
      "forward",
      "meeus",
      "meeusSeconds",
      "seconds",
      "euShared",
      "euHybrid",
      "euLatitude",
      "eu88",
    ]) {
      if (group.some((r) => !r[key])) continue;
      results[period][key] = names.map((_, i) =>
        summarize(group.map((r) => r[key][i])),
      );
    }
  }
  const diagnosticsForCity = diagnostics.get(city);
  if (region === "EU") {
    const allPhases = rows.flatMap((r) => r.tests);
    diagnosticsForCity.phases = names.map((_, k) =>
      summarize(allPhases.map((row) => row[k])),
    );
  }
  return { id, city, region, results, diagnostics: diagnosticsForCity };
});
assert.equal(data.length, 4745);
writeFileSync(
  new URL("../site/results.js", import.meta.url),
  "// Generated by research/compare.mjs\nconst study = [\n" +
    report.map((r) => JSON.stringify(r)).join(",\n") +
    "\n];\n",
);
