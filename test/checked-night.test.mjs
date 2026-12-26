import test from "node:test";
import assert from "node:assert/strict";
import {
  calculatePrayerEvents, calculatePrayerTimes, explainPrayerEvents,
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

test("reject fixed-interval collisions and recover a rounded noon/Asr tie", () => {
  for (const method of ["umm-al-qura", "gulf", "qatar", "portugal"]) {
    assert.throws(() => checked({ ...north, method, date: "2027-06-05" }, false), /night_collision/);
  }
  const { events } = checked({ ...north, method: "morocco", date: "2027-12-15" }, false);
  assert.ok(events.asr.estimated && events.asr.utcMinute > events.dhuhr.utcMinute);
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

test("default polar search skips rounded ties and explains the selected substitute", () => {
  const input = { latitude: 69.016856, longitude: 33.115506, timezone: "Europe/Moscow",
    method: "portugal", date: "2027-12-21" };
  const day = calculatePrayerTimes(input);
  assert.deepEqual([day.dhuhr, day.asr], ["12:50", "12:55"]);
  const { events, details } = explainPrayerEvents(input);
  assert.deepEqual(events, calculatePrayerEvents(input));
  assert.deepEqual(events, checked(input, false).events);
  assert.equal(events.isha.utcMinute - events.maghrib.utcMinute, 77);
  for (const [key, detail] of Object.entries(details)) {
    assert.ok(detail.polarSubstitution && events[key].estimated);
    assert.ok(Math.abs(detail.roundingMs) <= 30000);
    assert.equal(detail.baseUtcMs + detail.adjustmentMinutes * 60000 + detail.roundingMs,
      events[key].utcMinute * 60000);
  }
});

test("honor the selected polar policy for local and substituted ties", () => {
  const pajala = { latitude: 67.212628, longitude: 23.363697, timezone: "Europe/Stockholm",
    method: "morocco", date: "2027-12-04" };
  for (const fn of [calculatePrayerEvents, calculatePrayerTimes, explainPrayerEvents])
    assert.throws(() => fn({ ...pajala, polar: "unresolved" }), /local_prayer_unresolved/);
  for (const polar of ["nearest-day", "nearest-latitude"]) {
    const winter = calculatePrayerEvents({ ...pajala, polar });
    assert.ok(winter.asr.estimated && winter.asr.utcMinute > winter.dhuhr.utcMinute);
    for (const method of ["morocco", "jordan"]) {
      const summer = calculatePrayerEvents({ ...pajala, method, polar, date: "2027-06-21" });
      assert.ok(summer.isha.estimated && summer.isha.utcMinute > summer.maghrib.utcMinute);
    }
  }
});

test("check local noon after date-line adjustment and preserve night guards", () => {
  const apia = { latitude: -13.83333, longitude: -171.76666, timezone: "Pacific/Apia",
    method: "mwl", date: "2011-12-30" };
  assert.throws(() => calculatePrayerEvents(apia), /outside_day/);
  assert.equal(calculatePrayerEvents({ ...apia, date: "2011-12-31" }).dhuhr.dayOffset, 0);
  assert.throws(() => checked({ ...north, method: "qatar", date: "2027-06-05" }, false), /night_collision/);
  assert.equal(checked(north, false).imsakAtFajr, true);
});

test("do not use a reconstructed Isha before sunset to validate the next morning", () => {
  const kirkenes = { latitude: 69.724365, longitude: 30.055037,
    timezone: "Europe/Oslo", method: "morocco" };
  assert.throws(() => original({ ...kirkenes, date: "2027-05-17" }), /local_prayer_unresolved/);
  assert.throws(() => checked({ ...kirkenes, date: "2027-05-18" }, false), /local_prayer_unresolved/);
});
