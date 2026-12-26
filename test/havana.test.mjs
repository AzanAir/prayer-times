import test from "node:test";
import assert from "node:assert/strict";
import { offsetResolver } from "../dist/timezone.js";
import { calculatePrayerEvents } from "@azanair/prayer-times";

test("Cuba skips the 2026 fallback and resumes transitions in November 2027", () => {
  const offset = offsetResolver("America/Havana");
  for (const [iso, minutes] of [
    ["2026-01-15T12:00Z", -300], ["2026-11-01T04:59Z", -240],
    ["2026-11-01T05:00Z", -240], ["2027-03-14T04:59Z", -240],
    ["2027-03-14T05:00Z", -240], ["2027-11-07T04:59Z", -240],
    ["2027-11-07T05:00Z", -300],
  ]) assert.equal(offset(Date.parse(iso) / 60000), minutes, iso);
});

test("Havana winter schedules match UTC-4 without overriding custom offsets", () => {
  const options = { date: "2027-01-21", method: "mwl", latitude: 23.13, longitude: -82.38 };
  const events = timezone => calculatePrayerEvents({ ...options, timezone });
  assert.deepEqual(events("America/Havana"), events(() => -240));
  assert.notDeepEqual(events("America/Havana"), events(() => -300));
});

test("the 2026 Canadian and Moroccan changes survive stale Intl rules", () => {
  for (const [zone, minutes] of [
    ["America/Winnipeg", -300], ["America/Edmonton", -360],
    ["America/Inuvik", -360], ["America/Vancouver", -420],
    ["Africa/Casablanca", 0], ["Africa/El_Aaiun", 0],
  ]) {
    const offset = offsetResolver(zone);
    const transition = minutes ? Date.UTC(2026, 10, 1, 2) / 60000 - minutes
      : Date.UTC(2026, 8, 20, 1) / 60000;
    assert.equal(offset(transition - 1), minutes || 60, zone);
    assert.equal(offset(transition), minutes, zone);
    assert.equal(offset(Date.UTC(2026, 0, 15) / 60000), minutes ? minutes - 60 : 60, zone);
    for (let month = 0; month < 12; month++)
      assert.equal(offset(Date.UTC(2027, month, 15) / 60000), minutes, zone);
  }
});
