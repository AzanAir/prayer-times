import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import {calculatePrayerEvents,calculateAmmanTimetableTrial} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
const report=JSON.parse(readFileSync(new URL("../site/calendar/review/jordan53.json",import.meta.url)));
test("Amman 1982 preserves both dates in every month and the historical UTC+2 offset",()=>{
 const group={catalog:[],reference:[],amman:[],solar:[]};
 for(let i=0;i<24;i++){
  const date=new Date(Date.UTC(1982,Math.floor(i/2),i%2?15:1));
  assert.equal(report.dates[i],date.toISOString().slice(0,10));
  const options={date:report.dates[i],method:"jordan",timezone:"Asia/Amman"};
  const point={latitude:32,longitude:36};
  const sun=new SolarTime(date,point);
  group.solar.push([sun.hourAngle(-18,false),sun.sunrise,sun.transit,sun.afternoon(1),sun.sunset,sun.hourAngle(-18,true)].map(h=>120+Math.round(h*60)));
  for(const [id,p] of Object.entries({catalog:calculatePrayerEvents({...options,latitude:31.95522,longitude:35.94503}),
   reference:calculatePrayerEvents({...options,...point}),amman:calculateAmmanTimetableTrial({date:options.date})})){
   group[id].push(report.keys.map(k=>{
    const [h,m]=p[k].time.split(":").map(Number);
    assert.equal(p[k].utcMinute-date.getTime()/60000,h*60+m-120);
    return h*60+m;
   }));
  }
 }
 for(const [id,rows] of Object.entries(group)){
  assert.equal(createHash("sha256").update(JSON.stringify(rows)).digest("hex"),report.models[id].digest);
  assert.equal(report.models[id].misses,144-report.models[id].counters.reduce((n,r)=>n+r[3],0));
 }
 assert.deepEqual(report.models.solar.counters.map(a=>a[3]),[23,22,24,24,24,24]);
 assert.deepEqual(report.models.amman.counters.map(a=>a[3]),[23,0,24,24,0,24]);
 assert.deepEqual(report.solarOutliers,[["1982-01-01","fajr",-4],["1982-03-01","sunrise",-9],["1982-12-15","sunrise",-10]]);
});
