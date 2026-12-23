import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateOvernightEvents as overnight,
  calculatePrayerEvents as events,
  calculatePrayerTimes as times,
} from "@azanair/prayer-times";

test("the Türkiye experiment identifies estimates and uses one dawn slot", () => {
  const request = {
    date: "2027-01-01",
    latitude: 41.007107,
    longitude: 28.972182,
    timezone: "Europe/Istanbul",
    method: "turkey-experimental",
  };
  const row = events(request);
  assert.deepEqual(row, overnight(request));
  assert.deepEqual(row.imsak, row.fajr);
  assert.deepEqual(Object.values(times(request)), [
    "06:50",
    "06:50",
    "08:22",
    "13:12",
    "15:32",
    "17:53",
    "19:19",
  ]);
  assert.ok(Object.values(row).every((v) => v.estimated));
  for (const change of [
    { madhab: "hanafi" },
    { timezone: "America/New_York" },
    { latitude: 60 },
    { ramadanNight: true },
  ])
    assert.throws(
      () => events({ ...request, ...change }),
      /unsupported_profile/,
    );
});

for (const [timezone, latitude, longitude, date, method, isha] of [
  ["America/Nuuk", 64.178098, -51.734311, "2027-05-21", "mwl", "01:20"],
  ["America/Anchorage", 58.790895, -156.896998, "2027-06-02", "isna", "00:56"],
  ["America/Inuvik", 68.36166, -133.72817, "2027-05-24", "isna", "02:30"],
])
  test(
    "preserve strict behavior and recover the overnight row for " + timezone,
    () => {
      const input = {
        date,
        latitude,
        longitude,
        timezone,
        method,
        polar: "civil-day",
      };
      assert.throws(() => events(input), /unresolved/);
      const day = overnight(input);
      const next = overnight({
        ...input,
        date: new Date(Date.parse(date) + 86400000).toISOString().slice(0, 10),
      });
      assert.equal(day.isha.time, isha);
      assert.equal(day.isha.dayOffset, 1);
      assert.ok(day.isha.utcMinute < next.imsak.utcMinute);
    },
  );

test("reject a short night instead of moving the next dawn", () => {
  assert.throws(
    () =>
      overnight({
        date: "2027-06-19",
        latitude: 65.745001,
        longitude: 24.580835,
        method: "mwl",
        timezone: "Europe/Helsinki",
      }),
    /night_collision/,
  );
});
