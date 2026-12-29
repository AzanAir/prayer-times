import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {calculatePrayerEvents,calculateAmmanTimetableTrial} from "../dist/index.js";
const load=file=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+file+".json",import.meta.url)));
const r=load("east46");
const zero=[0,0,0,0];

test("Eastern controls reproduce the original denominators and report both directions of movement",()=>{
 const csv=readFileSync(new URL("../site/calendar/review/tolerance.csv",import.meta.url),"utf8").trim().split("\n");
 for(const [key,row] of Object.entries(r.baseline)){
  const source=csv.find(line=>line.startsWith("methods,"+key.replace(".",",")+","));
  assert.deepEqual(source.split(",").slice(3,8).map(Number),[row.days,...row.before]);
 }
 for(const s of [...Object.values(r.baseline),...Object.values(r.extensions),...Object.values(r.unknownCity),r.kelantanOnly,r.kelantanZone,r.transfer]){
  for(let n=0;n<4;n++){
   assert.equal(s.after[n],s.before[n]+s.gained[n]-s.lost[n]);
   assert.ok(s.after[n]<=s.days&&s.lost[n]<=s.before[n]&&s.gained[n]<=s.days-s.before[n]);
  }
 }
});

test("Kelantan zone Isha repairs both districts without hiding losses in other policies",()=>{
 assert.deepEqual(r.kelantanZone.gained,[668,717,560,203]);
 assert.deepEqual(r.kelantanZone.lost,zero);
 assert.equal(r.kelantanZone.after[3],4380);
 assert.equal(r.zones.KTN01.historical.gained[3],88);
 assert.equal(r.zones.KTN02.historical.gained[3],115);
 assert.deepEqual(r.kelantanOnly.lost,[0,13,41,0]);
 assert.equal(r.baseline["jakim.isha"].lost[0],100);
 const rows=load("jakim-region-replay").filter(v=>v.zone.startsWith("KTN")&&v.year!==2026);
 assert.equal(rows.length,10);
 assert.equal(r.transfer.days,3652);
 assert.deepEqual(r.transfer.lost,zero);
 for(let i=0;i<4;i++){
  assert.equal(r.transfer.after[i],rows.reduce((s,v)=>s+v.area[5][i],0));
  assert.equal(r.transfer.before[i],rows.reduce((s,v)=>s+v.city[5][i],0));
 }
});

test("Doha pair keeps earlier prayers and Amman sunrise has independent sample boundaries",()=>{
 for(const key of ["qatar.maghrib","qatar.isha"]){
  assert.deepEqual(r.baseline[key].after,[44,90,90,90]);
  assert.deepEqual(r.baseline[key].lost,zero);
  assert.equal(r.extensions[key].days,59);
  assert.equal(r.extensions[key].after[1],59);
 }
 for(const date of ["2025-06-26","2026-03-17","2026-10-11"]){
  const options={latitude:25.251557,longitude:51.564826,timezone:"Asia/Qatar",method:"qatar",date};
  const a=calculatePrayerEvents(options),b=calculatePrayerEvents({...options,regionalProfile:"doha-evening"});
  for(const key of ["fajr","sunrise","dhuhr","asr"])assert.equal(a[key].time,b[key].time);
  const min=t=>Number(t.slice(0,2))*60+Number(t.slice(-2));
  for(const key of ["maghrib","isha"])assert.equal(min(b[key].time)-min(a[key].time),3);
 }
 assert.equal(r.baseline["jordan.sunrise"].days,3);
 assert.equal(r.unknownCity["jordan.sunrise"].days,10);
 assert.equal(r.extensions["jordan.sunrise"].after[3],29);
 assert.deepEqual(r.extensions["jordan.sunrise"].after,load("sources45").jordan.all.tested[1]);
 for(const date of ["2026-01-02","2026-05-15","2026-12-09"]){
  const marka=calculatePrayerEvents({latitude:31.98333,longitude:35.98333,timezone:"Asia/Amman",method:"jordan",date});
  const min=t=>Number(t.slice(0,2))*60+Number(t.slice(-2));
  assert.equal(min(marka.sunrise.time)-min(calculateAmmanTimetableTrial({date}).sunrise.time),6);
 }
});
