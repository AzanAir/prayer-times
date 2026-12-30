import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {calculatePrayerEvents,calculateJakimHistoricalZone,calculateJakim2027Trial} from "../dist/index.js";
const report=JSON.parse(readFileSync(new URL("../site/calendar/review/kelantan48.json",import.meta.url)));
test("Kelantan printed station order and paired Isha controls, 2022–27",()=>{
  assert.deepEqual(report.zones,["KTN01","KTN02"]);
  assert.deepEqual(report.pdf.points,[[6+1/60,101+59/60],[4+57/60,101+30/60]]);
  assert.deepEqual(report.pdf.maghrib.map(a=>a[0]),[29,29]);
  assert.deepEqual(report.pdf.swappedMaghrib.map(a=>a[0]),[0,0]);
  assert.equal(report.days,2191);
  assert.deepEqual(report.isha.posDakoh17,[2002,2191,2191,2191]);
  assert.equal(report.isha.difference[1],2191);
  assert.equal(report.isha.reversedDifference[1],606);
  const hash=createHash("sha256");
  for(let i=0;i<report.days;i++){
    const date=new Date(Date.UTC(2022,0,i+1)).toISOString().slice(0,10);
    const minute=e=>e.isha.utcMinute-Date.parse(date)/60000+480;
    const zone=report.zones.map(area=>minute(date.startsWith("2027")?
      calculateJakim2027Trial({date,area}):calculateJakimHistoricalZone({date,zone:area})));
    const city=[undefined,"kelantan"].map(jakimRegion=>minute(calculatePrayerEvents({
      date,latitude:5.7025,longitude:101.8432,method:"jakim",timezone:"Asia/Kuala_Lumpur",jakimRegion
    })));
    hash.update([date,...zone,...city].join(",")+"\n");
  }
  assert.equal(hash.digest("hex"),report.predictions);
});
