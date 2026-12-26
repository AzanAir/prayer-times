import test from "node:test";
import assert from "node:assert/strict";
import { calculatePrayerEvents as events } from "@azanair/prayer-times";

const base = {
  method: "diyanet-experimental", date: "2027-06-10",
  latitude: 44.64533, longitude: -63.57239, timezone: "America/Halifax",
};

test("the 22.18° default applies the full seasonal transition", () => {
  const before = events({ ...base, diyanetProfile: "solar-16" });
  const adjusted = events({ ...base, diyanetProfile: "seasonal-16" });
  assert.equal(adjusted.fajr.utcMinute - before.fajr.utcMinute, 17);
  assert.equal(adjusted.isha.utcMinute - before.isha.utcMinute, -6);
  for (const k of ["sunrise", "dhuhr", "asr", "maghrib"]) {
    assert.deepEqual(adjusted[k], before[k]);
  }
  assert.deepEqual(events(base), adjusted);
  assert.deepEqual(events({ ...base, diyanetProfile: "seasonal-16" }), adjusted);
});

test("solar profiles change only Isha where both angles occur", () => {
  const input = { ...base, latitude: 40.43489, longitude: -3.678245, timezone: "Europe/Madrid" };
  const sixteen = events({ ...input, diyanetProfile: "solar-16" });
  const seventeen = events({ ...input, diyanetProfile: "solar-17" });
  assert.deepEqual(sixteen, events(input));
  assert.ok(seventeen.isha.utcMinute > sixteen.isha.utcMinute);
  assert.deepEqual({ ...sixteen, isha: seventeen.isha }, seventeen);
});

test("unsupported profile combinations and missing twilight fail explicitly", () => {
  const input = { ...base, diyanetProfile: "solar-17" };
  assert.throws(() => events({ ...input, method: "mwl" }), /Invalid Diyanet/);
  assert.throws(() => events({ ...input, timezone: "Europe/Istanbul" }), /Invalid Diyanet/);
  assert.throws(() => events({ ...input, diyanetProfile: "unknown" }), /Invalid Diyanet/);
  assert.throws(() => events({ ...input, timezone: "Europe/Oslo", latitude: 60, longitude: 10 }), /unresolved/);
});


test("summer profiles switch across the annual night-depth limit without leaking cached overrides", () => {
  for (const [latitude, profile] of [[44.359094, "solar-16"], [44.386982, "seasonal-16"]]) {
    const input = { ...base, latitude, longitude: 7, timezone: "Europe/Rome", countryCode: "IT" };
    const expected = events({ ...input, diyanetProfile: profile });
    assert.notEqual(events({ ...input, diyanetProfile: "solar-16" }).fajr.time,
      events({ ...input, diyanetProfile: "seasonal-16" }).fajr.time);
    assert.deepEqual(events(input), expected);
  }
});

test("the 22.18° boundary keeps direct and seasonal clocks on opposite sides",()=>{
  for(const year of [2026,2027,2028]){
    for(const [latitude,expected] of [[44.38,"solar-16"],[44.39,"seasonal-16"]]){
      const input={...base,latitude,date:year+"-06-21",countryCode:"CA"};
      const direct=events({...input,diyanetProfile:"solar-16"});
      const seasonal=events({...input,diyanetProfile:"seasonal-16"});
      assert.notEqual(direct.fajr.utcMinute,seasonal.fajr.utcMinute);
      assert.deepEqual(events(input),expected==="solar-16"?direct:seasonal);
    }
  }
});

test("Asian estimates require reviewed country and zone pairs and preserve the model", () => {
  for (const [countryCode, timezone, latitude, longitude, profile] of [
    ["CN", "Asia/Shanghai", 39.937967, 116.417592, "solar-16"],
    ["kz", "Asia/Almaty", 43.25249, 76.9115, "solar-16"],
    ["GE", "Asia/Tbilisi", 41.69411, 44.83368, "solar-17"],
  ]) {
    const input = { ...base, latitude, longitude, timezone, countryCode };
    const result = events(input);
    assert.deepEqual(result, events({ ...input, diyanetProfile: profile }));
    assert.ok(Object.values(result).every(e => e.estimated));
    assert.throws(() => events({ ...input, countryCode: undefined }), /unsupported_profile/);
    assert.throws(() => events({ ...input, countryCode: "US" }), /unsupported_profile/);
    assert.throws(() => events({ ...input, timezone: "Asia/Hovd" }), /unsupported_profile/);
  }
  assert.throws(() => events({ ...base, countryCode: "CN" }), /unsupported_profile/);
});
