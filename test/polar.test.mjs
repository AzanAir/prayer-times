import test from "node:test";
import assert from "node:assert/strict";
import { calculatePrayerEvents as events, calculatePrayerTimes as times } from "@azanair/prayer-times";

const north = { date: "2026-06-01", latitude: 69.65, longitude: 18.955, timezone: "Europe/Oslo", method: "mwl" };

test("dated polar events preserve UTC and tomorrow's local clock", () => {
  const day = events(north);
  assert.deepEqual(day.isha, { time: "00:23", dayOffset: 1, estimated: true,
    utcMinute: Date.UTC(2026, 5, 1, 22, 23) / 60000 });
  assert.throws(() => times(north), /outside_day/);
  assert.throws(() => events({...north, polar: "unresolved"}), /unresolved/);
  assert.equal(events({...north, polar: "nearest-day"}).sunrise.estimated, true);
  assert.throws(() => events({...north, polar: "invalid"}));
  assert.throws(() => events({...north, highLatitude: "invalid"}));
});

test("do not invent an earlier sunset for a civil-day consumer", () => {
  const day = { ...north, date: "2026-05-16" };
  assert.equal(events(day).maghrib.dayOffset, 1);
  assert.throws(() => events({...day, polar:"civil-day"}), /outside_day/);
});

test("fixed Isha crossing midnight retains its duration in the dated API", () => {
  const input = {...north, latitude:60.17, longitude:24.94, timezone:"Europe/Helsinki",
    method:"umm-al-qura", ramadanNight:true, date:"2026-06-21"};
  const result = events(input);
  assert.equal(result.isha.utcMinute - result.maghrib.utcMinute, 120);
  assert.equal(result.isha.dayOffset, 1);
  assert.throws(() => times({...input,polar:"civil-day"}), /outside_day/);
});

test("twilight rules are selectable without changing the horizon", () => {
  const input = {...north, latitude:60.17, longitude:24.94, timezone:"Europe/Helsinki"};
  const standard = events(input);
  for (const highLatitude of ["seventh","half"]) {
    const day = events({...input, highLatitude});
    assert.notEqual(day.isha.time, standard.isha.time);
    assert.deepEqual(day.maghrib,standard.maghrib);
  }
});

for (const [timezone, latitude, longitude, rejected] of [
  ["Europe/Oslo",69.65,18.955,5], ["Arctic/Longyearbyen",78.22,15.65,2], ["Europe/Helsinki",60.17,24.94,0],
]) {
  test(timezone + " 2026 civil-day estimates and adjacent-day ordering", () => {
    let blocked = 0, prior;
    for (let n=0; n<365; n++) {
      const date = new Date(Date.UTC(2026,0,n+1)).toISOString().slice(0,10);
      const input = { ...north, timezone, latitude, longitude, date };
      const raw = events(input);
      let day;
      try { day = events({...input, polar:"civil-day"}); }
      catch (error) {
        assert.match(error.message, /outside_day/);
        blocked++;
        prior = undefined;
        continue;
      }
      if (!raw.maghrib.estimated) assert.deepEqual(day.maghrib,raw.maghrib);
      if (prior) {
        assert.ok(prior < day.imsak.utcMinute);
        assert.ok(Math.abs(day.isha.utcMinute-prior-1440) < 15);
      }
      for (const event of Object.values(day)) {
        assert.equal(event.dayOffset,0);
        if (prior) assert.ok(prior < event.utcMinute);
        prior = event.utcMinute;
      }
    }
    assert.equal(blocked,rejected);
  });
}

import { calculateOvernightEvents } from "@azanair/prayer-times";

for (const [timezone, latitude, longitude, expected] of [
  ["Europe/Oslo", 69.65, 18.955, {
    "2026-05-16":"00:03 00:24", "2026-05-17":"00:29 00:35",
    "2026-07-25":"00:38 00:45", "2026-07-26":"00:13 00:35", "2026-07-27":"23:59 00:29",
  }],
  ["Arctic/Longyearbyen", 78.22, 15.65, {
    "2026-04-17":"00:12 00:37", "2026-08-24":"00:29 00:47",
  }],
]) {
  test(timezone + " overnight MWL year retains real sunset and UTC order", () => {
    const actual = {};
    let last = -Infinity;
    for (let n = 0; n < 365; n++) {
      const date = new Date(Date.UTC(2026,0,n+1)).toISOString().slice(0,10);
      const day = calculateOvernightEvents({...north, latitude, longitude, timezone, date});
      if (day.isha.dayOffset) {
        assert.equal(day.maghrib.estimated, false);
        assert.equal(day.isha.estimated, true);
        actual[date] = day.maghrib.time + " " + day.isha.time;
      }
      for (const [key,event] of Object.entries(day)) {
        assert.ok(event.utcMinute > last, date + " " + key);
        assert.ok(event.dayOffset === 0 || (["maghrib","isha"].includes(key) && event.dayOffset === 1));
        last = event.utcMinute;
      }
    }
    assert.deepEqual(actual, expected);
  });
}

test("polar reconstruction follows local transit across the date line", async () => {
  const { calculateOvernightEvents } = await import("@azanair/prayer-times");
  const { offsetResolver } = await import("../dist/timezone.js");
  const timezone = offsetResolver("Asia/Anadyr");
  for (const longitude of [-169.80979, -170.1]) {
    let previous = -Infinity;
    for (let ms = Date.UTC(2027, 0, 1); ms < Date.UTC(2028, 0, 1); ms += 86400000) {
      const date = new Date(ms).toISOString().slice(0, 10);
      const row = calculateOvernightEvents({ date, latitude: 66.15966, longitude, timezone, method: "mwl" });
      assert.equal(row.dhuhr.dayOffset, 0, date);
      for (const key of ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"]) {
        assert.ok(row[key].utcMinute > previous, date + " " + key);
        previous = row[key].utcMinute;
      }
    }
  }
});
