import assert from "node:assert/strict";
import test from "node:test";
import { calculatePrayerTimes as calculate, isMethod, methods } from "@azanair/prayer-times";

const london = {
  date: "2026-06-01", latitude: 51.5074, longitude: -0.1278,
  timezone: "Europe/London", method: "MWL",
};
const minutes = (clock) => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));

test("London regression including the transit shadow from adhan-js PR 243", () => {
  assert.deepEqual(calculate(london), {
    imsak: "02:21", fajr: "02:31", sunrise: "04:49", dhuhr: "12:58",
    asr: "17:18", maghrib: "21:08", isha: "23:19",
  });
  assert.equal(calculate({ ...london, madhab: "hanafi" }).asr, "18:31");
});

test("the method list identifies only canonical slugs", () => {
  assert.equal(new Set(methods).size, 21);
  assert.ok(methods.every(isMethod));
  for (const key of ["diyanet", "constructor", "MWL", "__proto__"]) assert.equal(isMethod(key), false);
});

for (const method of methods) {
  test(method + " preserves order and changes only Asr for Hanafi", () => {
    const input = { ...london, method };
    const standard = calculate(input);
    const hanafi = calculate({ ...input, madhab: "hanafi" });
    assert.ok(standard.asr < hanafi.asr);
    assert.deepEqual({ ...standard, asr: hanafi.asr }, hanafi);
    for (const day of [standard, hanafi]) {
      const values = Object.values(day);
      assert.ok(values.every((v, i) => !i || v > values[i - 1]));
      assert.equal(minutes(day.fajr) - minutes(day.imsak), 10);
    }
  });
}

test("fixed intervals use the correct starting event", () => {
  for (const [method, interval] of [["portugal", 77], ["umm-al-qura", 90], ["qatar", 90], ["gulf", 90]]) {
    const day = calculate({ ...london, method });
    assert.equal(minutes(day.isha) - minutes(day.maghrib), interval);
  }
});

test("Berlin uses the offset on the requested date", () => {
  for (const [date, expected] of [["2026-03-28","12:11"],["2026-03-29","13:11"],
    ["2026-10-24","12:51"],["2026-10-25","11:50"]]) {
    const input = { ...london, date, latitude: 52.524932, longitude: 13.407032, timezone: "Europe/Berlin" };
    assert.equal(calculate(input).dhuhr, expected);
  }
});

test("the offset callback is evaluated for individual instants", () => {
  const change = Date.UTC(2026, 5, 1, 10) / 60000;
  const day = calculate({ ...london, timezone: utc => utc < change ? 0 : 60 });
  assert.equal(day.sunrise, "03:49");
  assert.equal(day.dhuhr, "12:58");
});

test("fractional offset and UTC+14 agree with fixed offset resolvers", () => {
  for (const [timezone, latitude, longitude, offset] of [
    ["Asia/Kathmandu", 27.7172, 85.324, 345], ["Pacific/Kiritimati", 1.87, -157.4, 840],
  ]) {
    const input = { ...london, latitude, longitude, timezone };
    assert.deepEqual(calculate(input), calculate({ ...input, timezone: () => offset }));
  }
});

test("rejects malformed or unavailable schedules", () => {
  for (const overrides of [
    { date: "2026-02-29" }, { date: "2026-2-1" }, { latitude: 91 }, { longitude: NaN },
    { method: "diyanet" }, { method: "constructor" }, { madhab: "other" },
    { timezone: "Bad/Zone" }, { timezone: () => 841 },
    { latitude: 69.65, longitude: 18.955, timezone: "Europe/Oslo" },
  ]) assert.throws(() => calculate({ ...london, ...overrides }), RangeError);
  assert.doesNotThrow(() => calculate({ ...london, date: "2028-02-29" }));
});
