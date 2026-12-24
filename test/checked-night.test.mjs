import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateCheckedOvernightEvents as checked,
  calculateOvernightEvents as original,
} from "@azanair/prayer-times";

const north = {
  latitude: 66.15966, longitude: -169.80979, timezone: "Asia/Anadyr",
  date: "2025-07-03", method: "mwl",
};

test("opt-in reminder fallback preserves the six prayer events", () => {
  assert.throws(() => original(north), /night_collision/);
  const { events, imsakAtFajr } = checked(north, false);
  assert.equal(imsakAtFajr, true);
  assert.deepEqual(events.imsak, events.fajr);
  const previous = original({ ...north, date: "2025-07-02" });
  assert.equal(events.fajr.utcMinute - previous.isha.utcMinute, 6);
  assert.throws(() => original(north), /night_collision/);
});

test("reject actual fixed-interval collisions and a rounded noon/Asr tie", () => {
  for (const method of ["umm-al-qura", "gulf", "qatar", "portugal"]) {
    assert.throws(() => checked({ ...north, method, date: "2027-06-05" }, false), /night_collision/);
  }
  assert.throws(() => checked({ ...north, method: "morocco", date: "2027-12-15" }, false), /unresolved/);
});

test("ordinary nights and both Ramadan boundaries preserve the selected interval", () => {
  const ordinary = { ...north, latitude: 21.42, longitude: 39.83,
    timezone: "Asia/Riyadh", method: "umm-al-qura" };
  assert.throws(() => checked(ordinary), /previous Ramadan/);
  for (const ramadanNight of [true, false]) {
    const input = { ...ordinary, ramadanNight };
    const { events, imsakAtFajr } = checked(input, !ramadanNight);
    assert.deepEqual(events, original(input));
    assert.equal(imsakAtFajr, false);
    assert.equal(events.isha.utcMinute - events.maghrib.utcMinute, ramadanNight ? 120 : 90);
  }
});
