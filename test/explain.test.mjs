import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calculatePrayerEvents,
  explainPrayerEvents,
  methods,
} from "@azanair/prayer-times";

const base = {
  date: "2027-03-15",
  latitude: 41.007107,
  longitude: 28.972182,
  timezone: "Europe/Istanbul",
  method: "mwl",
};
function verify(options) {
  const { events, details } = explainPrayerEvents(options);
  assert.deepEqual(events, calculatePrayerEvents(options));
  for (const [key, x] of Object.entries(details)) {
    assert.equal(
      x.baseUtcMs + x.adjustmentMinutes * 60000 + x.roundingMs,
      events[key].utcMinute * 60000,
    );
    assert.ok(Math.abs(x.roundingMs) <= 31000);
    assert.equal(
      events[key].estimated,
      x.polarSubstitution || x.twilightLimited,
    );
  }
  assert.equal(details.imsak.baseUtcMs, details.fajr.baseUtcMs);
  assert.equal(details.imsak.adjustmentMinutes, -10);
  return details;
}
test("optional traces preserve times, raw offsets, angles, shadow lengths and Ramadan intervals", () => {
  for (const method of methods)
    for (const madhab of ["standard", "hanafi"]) {
      const row = verify({ ...base, method, madhab });
      assert.equal(row.asr.shadowLengths, madhab === "hanafi" ? 2 : 1);
      if (method === "tehran")
        assert.equal(row.maghrib.solarDepressionDegrees, 4.5);
      if (method === "morocco") assert.equal(row.maghrib.adjustmentMinutes, 5);
      if (method === "portugal")
        assert.equal(row.isha.sunsetIntervalMinutes, 80);
      if (method === "mwl") assert.equal(row.fajr.solarDepressionDegrees, 18);
    }
  assert.equal(
    verify({ ...base, method: "umm-al-qura", ramadanNight: true }).isha
      .sunsetIntervalMinutes,
    120,
  );
  assert.throws(
    () => explainPrayerEvents({ ...base, method: "diyanet-experimental" }),
    /unavailable/,
  );
});
test("trace follows polar substitution, twilight limits and local day correction", () => {
  const north = {
    ...base,
    date: "2027-06-21",
    latitude: 69.65,
    longitude: 18.96,
    timezone: "Europe/Oslo",
  };
  for (const polar of ["nearest-day", "nearest-latitude", "civil-day"])
    assert.equal(verify({ ...north, polar }).sunrise.polarSubstitution, true);
  const london = verify({
    ...north,
    latitude: 51.5,
    longitude: -0.12,
    timezone: "Europe/London",
  });
  assert.equal(london.fajr.twilightLimited, true);
  assert.equal(london.fajr.solarDepressionDegrees, null);
  verify({
    ...base,
    latitude: 1.9,
    longitude: -157.4,
    timezone: "Pacific/Kiritimati",
  });
});
