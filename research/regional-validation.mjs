// Offline validation only. No country selection or thresholds in the runtime.
import { calculatePrayerEvents } from "../dist/index.js";
import assert from "node:assert/strict";

const keys = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
const profiles = ["default", "solar-16", "solar-17", "seasonal-16"];

function minute(value) {
  assert.match(value, /^([01]\d|2[0-3]):[0-5]\d$/);
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
}

function wrap(delta) {
  return ((delta + 2160) % 1440) - 720;
}

function stats(errors) {
  return {
    total: errors.length,
    exact: errors.filter(x => x === 0).length,
    within: errors.filter(x => Math.abs(x) <= 1).length,
    absolute: errors.reduce((n, x) => n + Math.abs(x), 0),
    maximum: Math.max(...errors.map(Math.abs)),
  };
}

function winner(scores, a, b) {
  const difference = scores[a].within - scores[b].within;
  return difference === 0 ? null : difference > 0 ? a : b;
}

// observations: one chronological year of {date: "YYYY-MM-DD", clocks: ["HH:MM", ...]}.
// Inputs must be outside Türkiye and support both physical angles year-round.
export function validateRegion(point, observations) {
  const { latitude, longitude, timezone, maxLat } = point;
  assert.ok(Number.isFinite(maxLat) && maxLat >= latitude && maxLat <= 90);
  const year = Number(observations[0].date.slice(0, 4));
  const start = Date.UTC(year, 0, 1);
  assert.equal(observations.length, (Date.UTC(year + 1, 0, 1) - start) / 86400000);
  const data = observations.map(({ date, clocks }, i) => {
    assert.equal(date, new Date(start + i * 86400000).toISOString().slice(0, 10));
    assert.equal(clocks.length, 6);
    return { date, month: Number(date.slice(5, 7)), observed: clocks.map(minute) };
  });
  const prediction = maxLat < 45 ? "solar-17" : latitude >= 44.25 ? "seasonal-16" : "solar-16";
  const winter = {}, summer = {}, annual = {};
  for (const profile of profiles) {
    const intervals = [], twilight = [], errors = [];
    let last = -Infinity;
    for (const { date, month, observed } of data) {
      const events = calculatePrayerEvents({
        date, latitude, longitude, timezone, method: "diyanet-experimental",
        ...(profile === "default" ? {} : { diyanetProfile: profile }),
      });
      const differences = keys.map((key, i) => {
        const event = events[key];
        assert.ok(event.utcMinute > last, date + " " + key);
        last = event.utcMinute;
        return wrap(minute(event.time) - observed[i]);
      });
      if (month === 1 || month === 12) intervals.push(wrap(differences[5] - differences[2]));
      if (month >= 5 && month <= 7) twilight.push(differences[0], differences[5]);
      errors.push(...differences);
    }
    winter[profile] = stats(intervals);
    summer[profile] = stats(twilight);
    annual[profile] = stats(errors);
  }
  const angle = winner(winter, "solar-16", "solar-17");
  const transition = angle === "solar-16" ? winner(summer, "solar-16", "seasonal-16") : null;
  return { prediction, angle, transition, winter, summer, annual };
}
