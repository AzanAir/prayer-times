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
import { start, europe, turkey, sharedParameters } from "../research/blind.mjs";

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
  assert.equal(times(berlin).fajr, "03:11");
  assert.equal(times(berlin).isha, "22:56");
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
    const expected = tr
      ? null
      : europe(
          city.latitude,
          city.longitude,
          sharedParameters(city.latitude, 88),
          "meeus",
        ).rows;
    for (let i = 0; i < 365; i++) {
      const day = start + i;
      const date = new Date(day * 86400000).toISOString().slice(0, 10);
      const row = events({ ...city, date, method });
      const ref = tr
        ? turkey(day, city.latitude, city.longitude, "meeusSeconds")
        : expected[i];
      assert.deepEqual(
        keys.map((k) => row[k].utcMinute),
        ref.map((v) => day * 1440 + v),
        city.city + " " + date,
      );
      assert.deepEqual(row.imsak, row.fajr);
      assert.ok(keys.every((k) => row[k].estimated));
      if (i === 171)
        assert.deepEqual(
          row,
          events({ ...city, date, method: "turkey-experimental" }),
        );
    }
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
  assert.equal(times({ ...berlin, date: "2028-06-21" }).isha, "22:56");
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
