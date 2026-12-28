// Run after building the library. See research/site.md for the pinned inputs.
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { calculatePrayerEvents } from "../dist/index.js";

function input(name, digest) {
  const data = readFileSync(process.argv[2] + "/" + name);
  assert.equal(createHash("sha256").update(data).digest("hex"), digest, name);
  return data.toString();
}
const rows = text => text.trim().split(/\r?\n/).slice(1).map(line => line.split(","));
const locations = rows(input("locations.csv", "baaa100da30224540c42c8443b8b4eb5c70f3c53d53a2174d09c923fc681b763"));
const cities = new Map(locations.map(([zone,,lat,lon]) => [zone, {latitude:+lat, longitude:+lon, timezone:"Asia/Kuala_Lumpur"}]));
const malaysia = rows(input("published.csv", "5cfca35c7629442314325471a8b09ae7100f98b4c259f51fb29a784eace41c9e"));
const jakarta = JSON.parse(input("Jakarta-Indonesia.json", "e5923658405b7aae53ac2d6397cb16c9f90e4e8fb6737e2db9533e91b19b152d"));
const events = ["fajr","sunrise","dhuhr","asr","maghrib","isha"];
function minutes(time) {
  const [,hour,minute,period] = /^(\d+):(\d\d)(?: (AM|PM))?$/.exec(time);
  return (period ? hour % 12 + (period === "PM" ? 12 : 0) : +hour) * 60 + Number(minute);
}
function report(method, samples, count) {
  assert.equal(new Set(samples.map(([id,date]) => id+date)).size, count);
  assert.equal(samples.length,count);
  const differences = samples.map(([,date,point,times]) => {
    const result = calculatePrayerEvents({...point,date,method,madhab:"standard",ramadanNight:false});
    return events.map((key,i) => result[key].dayOffset*1440 + minutes(result[key].time) - minutes(times[i]));
  });
  if (method === "jakim") {
    for (const zone of cities.keys()) {
      const rows = differences.filter((_, i) => samples[i][0] === zone);
      assert.equal(rows.length, 365);
      const isha = rows.map(row=>row[5]);
      console.log(zone,"within1",rows.flat().filter(x=>Math.abs(x)<=1).length,
        "isha range",Math.min(...isha),Math.max(...isha));
    }
  } else if (process.argv.includes("--outliers")) {
    differences.forEach((row,i) => {
      if (row.some(x=>Math.abs(x)>1)) console.log(samples[i][1],row.join(","));
    });
  }
  events.forEach((key,i) => {
    const values = differences.map(row => row[i]).sort((a,b) => a-b);
    const median = (values[Math.floor((count-1)/2)] + values[Math.floor(count/2)])/2;
    console.log(method,key,count,Math.min(...values),median,Math.max(...values),values.filter(x=>x<0).length,values.filter(x=>Math.abs(x)<=1).length);
  });
}
console.log("profile event n min median max earlier within1");
report("jakim", malaysia.map(([zone,date,,...times]) => [zone,date,cities.get(zone),times]),4380);
const {latitude,longitude,timezone} = jakarta.params;
report("kemenag", jakarta.times.map(row => ["Jakarta",row.date,{latitude,longitude,timezone},events.map(key=>row[key])]),365);

// A single candidate reference can isolate the influence of the point.
// Multi-point schedules need their own selection rule.
function decimal(dms) {
  const [degrees,minutes,seconds] = dms.split(":").map(Number);
  return degrees + minutes/60 + seconds/3600;
}
for (const [zone,,,,refs] of locations) {
  if (refs.includes("|")) continue;
  const [latitude,longitude] = refs.split(" ").map(decimal);
  for (const jakimRegion of zone.startsWith("KTN") ? [undefined, "kelantan"] : [undefined]) {
    const errors = malaysia.filter(row=>row[0]===zone).map(([,date,,...times])=>{
      const result = calculatePrayerEvents({latitude,longitude,date,method:"jakim",jakimRegion,
        timezone:"Asia/Kuala_Lumpur",madhab:"standard",ramadanNight:false});
      return events.map((key,i)=>result[key].dayOffset*1440 + minutes(result[key].time) - minutes(times[i]));
    }).flat();
    console.log(zone,jakimRegion ?? "default","candidate reference within1",errors.filter(x=>Math.abs(x)<=1).length,
      "of",errors.length);
  }
}

// DKI Jakarta Ramadan 1447, Subuh, Terbit, Zuhur, Asar, Magrib, Isya.
// Digest the 30 rows in date order as JSON arrays of zero-padded HH:mm strings.
const ramadan = jakarta.times.filter(r=>r.date>="2026-02-19"&&r.date<="2026-03-20");
assert.equal(ramadan.length,30);
const clocks = ramadan.map((r,i)=>{
  assert.equal(r.date,new Date(Date.UTC(2026,1,19+i)).toISOString().slice(0,10));
  return events.map(k=>new Date(minutes(r[k])*60000).toISOString().slice(11,16));
});
assert.equal(createHash("sha256").update(JSON.stringify(clocks)).digest("hex"),
  "83c6f0d01d16e069a9dc8905c4e07dfd316817a71d7a08ce30f5facc502ff83c");
console.log("DKI Jakarta 1447 calendar vs archive: 180/180 identical");
