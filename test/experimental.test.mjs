import test from "node:test";
import assert from "node:assert/strict";
import {
  calculatePrayerEvents as events,
  calculateOvernightEvents as overnight,
  calculatePrayerTimes as times,
  methods,
  isMethod,
} from "@azanair/prayer-times";
import cities from "../research/cities.json" with { type: "json" };
import { start, turkey } from "../research/blind.mjs";

import {createHash} from "node:crypto";
// SHA-256 of the six uncalibrated UTC minutes per day from the frozen
// independent reference implementation (linear 20-minute transition).
const reference = {
  Berlin:"d763f6653430a159eeb9fac25eb1c490c99def16a4eb0dc128d1e3d088c303d2",
  Helsinki:"ef53b06e9a7ca6af8c0f6cf1ff4e2cbde459a5c301ccd91b3db9d830c960d7ab",
  Paris:"aca1a6959154a8e239924a236332be8e30707101c73ca8a891b0267049a79c41",
  Amsterdam:"3780aaaddf12b0aa145a9117626a8d07317c4ee65382afbfa7fa9833d69c76b3",
  London:"6dc4a2a75c4cb8bef9cad096ca547d9f701fdafbba3404bef98f1e033d1d458e",
  Stockholm:"dde259bd603c23d4025d6d572bf272bf2c9764e35b131e959bc8d69d06c60f62"
};
const method = "diyanet-experimental";
const berlin = {
  ...cities.find((c) => c.id === 11002),
  date: "2027-06-21",
  method,
};
const keys = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];

test("Diyanet estimates stay opt-in and separate from authority identifiers", () => {
  assert.equal(methods.length, 21);
  for (const slug of ["diyanet", method, "turkey-experimental"])
    assert.equal(isMethod(slug), false);
  assert.throws(() => events({ ...berlin, method: "diyanet" }));
  assert.deepEqual(overnight(berlin), events(berlin));
  assert.equal(times(berlin).fajr, "03:15");
  assert.equal(times(berlin).isha, "22:52");
  for (const change of [
    { madhab: "hanafi" },
    { timezone: "America/New_York" },
    { timezone: () => 60 },
    { ramadanNight: true },
    { highLatitude: "angle" },
  ]) {
    assert.throws(
      () => events({ ...berlin, ...change }),
      /unsupported_profile/,
    );
  }
});

test("2027 matches all six experimental minutes for all 13 study cities", () => {
  for (const city of cities) {
    const tr = city.timezone === "Europe/Istanbul";
    const actual = [];
    for (let i = 0; i < 365; i++) {
      const day = start + i;
      const date = new Date(day * 86400000).toISOString().slice(0, 10);
      const row = events({ ...city, date, method });
      const minutes = keys.map(k=>row[k].utcMinute-day*1440);
      if (tr) assert.deepEqual(minutes,turkey(day,city.latitude,city.longitude,"meeusSeconds").map(x=>x+0));
      else actual.push(minutes);
      assert.deepEqual(row.imsak, row.fajr);
      assert.ok(keys.every((k) => row[k].estimated));
      if (i === 171)
        assert.deepEqual(
          row,
          events({ ...city, date, method: "turkey-experimental" }),
        );
    }
    if (!tr) assert.equal(createHash("sha256").update(JSON.stringify(actual)).digest("hex"),reference[city.city]);
  }
});

test("transition rules use the requested leap year and offset at the event", () => {
  const leap = { ...berlin, date: "2028-02-29" };
  assert.equal(times(leap).fajr, "05:01");
  assert.equal(times({ ...berlin, date: "2027-03-28" }).fajr, "04:52");
  const rome = {
    ...berlin,
    timezone: "Europe/Rome",
    latitude: 41.9,
    longitude: 12.5,
  };
  const summer = events(rome);
  assert.ok(summer.sunrise.utcMinute > summer.fajr.utcMinute);
  assert.equal(times({ ...berlin, date: "2028-06-21" }).isha, "22:54");
  assert.equal(times(leap).fajr, "05:01");
  assert.throws(
    () =>
      events({
        ...berlin,
        latitude: 69.68,
        longitude: 18.97,
        timezone: "Europe/Oslo",
      }),
    /unresolved/,
  );
});

test("America and northern winter estimates preserve local dates and the five-hour minimum",()=>{
  const seattle=events({...berlin,timezone:"America/Los_Angeles",latitude:47.673455,longitude:-122.331537});
  assert.equal(seattle.dhuhr.dayOffset,0);
  assert.equal(seattle.fajr.estimated,true);
  const winter=events({...berlin,timezone:"Europe/Oslo",latitude:63.42747,longitude:10.40562,date:"2027-12-21"});
  assert(winter.maghrib.utcMinute-winter.sunrise.utcMinute>=300);
});
