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
    if (["jakim", "kemenag"].includes(options.method)) {
      const sunrise = key === "sunrise";
      const margin = options.method === "kemenag" ? 2 : 0;
      const expected = options.method === "jakim" && key === "dhuhr" ? 1 :
        sunrise ? 0 - margin : key === "imsak" ? margin - 10 : margin;
      assert.equal(x.adjustmentMinutes, expected);
      const round = sunrise ? Math.floor : Math.ceil;
      assert.equal(events[key].utcMinute,
        round(Math.floor(x.baseUtcMs / 1000) / 60) + x.adjustmentMinutes);
    } else assert.ok(Math.abs(x.roundingMs) <= 31000);
    assert.equal(
      events[key].estimated,
      x.polarSubstitution || x.twilightLimited,
    );
  }
  assert.equal(details.imsak.baseUtcMs, details.fajr.baseUtcMs);
  assert.equal(details.imsak.adjustmentMinutes, details.fajr.adjustmentMinutes - 10);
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

test("Kuala Lumpur and Jakarta use their own rounding and margins", () => {
  for (const [method,latitude,longitude,timezone,expected] of [
    ["jakim",3.139,101.6869,"Asia/Kuala_Lumpur",["05:54","06:04","07:18","13:18","16:41","19:16","20:30"]],
    ["kemenag",-6.1751,106.8272,"Asia/Jakarta",["04:09","04:19","05:39","11:59","15:26","18:13","19:29"]],
  ]) {
    const input={method,date:"2026-01-01",latitude,longitude,timezone};
    verify(input);
    assert.deepEqual(Object.values(calculatePrayerEvents(input)).map(e=>e.time),expected);
  }
});
test("Kelantan changes only JAKIM Isha and never leaks into later calls",()=>{
  const options={...base,method:"JAKIM",latitude:6.1254,longitude:102.2381,timezone:"Asia/Kuala_Lumpur"};
  const original=calculatePrayerEvents(options);
  const local=explainPrayerEvents({...options,jakimRegion:"kelantan"});
  assert.equal(local.details.isha.solarDepressionDegrees,17);
  assert.ok(local.events.isha.utcMinute<original.isha.utcMinute);
  assert.deepEqual({...local.events,isha:original.isha},original);
  assert.deepEqual(calculatePrayerEvents(options),original);
  for(const [method,jakimRegion] of [["jakim","unknown"],["mwl","kelantan"],["diyanet-experimental","kelantan"]])
    assert.throws(()=>calculatePrayerEvents({...options,method,jakimRegion}),/Invalid JAKIM region/);
});

test("directional rounding selects the same polar substitute during explanation",()=>{
  for (const method of ["jakim","kemenag"])
    for (const polar of ["nearest-day","nearest-latitude","civil-day"]) {
      const row = verify({...base,date:"2027-06-21",latitude:69.65,longitude:18.96,
        timezone:"Europe/Oslo",method,polar});
      assert.ok(row.sunrise.polarSubstitution);
    }
});
