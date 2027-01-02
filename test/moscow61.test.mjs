import {readFileSync} from "node:fs";
import test from "node:test";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculatePrayerEvents} from "../dist/index.js";

const {rows,juneRows,summers,digest}=JSON.parse(readFileSync(new URL("../site/calendar/review/moscow61.json",import.meta.url)));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const point={latitude:55.741469,longitude:37.615561};
const totals=(r,k)=>[0,1,2,3].map(t=>r.scores.reduce((a,b)=>a+b[k][t],0));
const hash=data=>createHash("sha256").update(JSON.stringify(data)).digest("hex");
// Reproduce the research proposal separately from the Moscow API.
function forecast(year){
 let anchor;
 return Array.from({length:61},(_,i)=>{
  const day=new Date(Date.UTC(year,5,1+i));
  const date=day.toISOString().slice(0,10);
  const p=calculatePrayerEvents({...point,date,timezone:"Europe/Moscow",method:"russia"});
  const base=keys.map(k=>p[k].utcMinute-day.getTime()/60000+180);
  const sun=new SolarTime(day,point);
  const deg=Math.PI/180;
  const lat=point.latitude*deg;
  function horizon(declination){
   const dec=declination*deg;
   const cosine=(Math.sin(-50/60*deg)-Math.sin(lat)*Math.sin(dec))/(Math.cos(lat)*Math.cos(dec));
   return 360-4*Math.asin(cosine)/deg;
  }
  const transit=180+60*sun.transit;
  const am=sun.solar.declination;
  const rise=Math.round(transit-horizon(am))-5;
  const set=Math.round(transit+horizon((am+sun.nextSolar.declination)/2))+5;
  if(i===56)anchor=rise-115;
  const trial=[i<=56?rise-115:anchor+i-56,rise,Math.round(transit)+5,base[3],set,set+115];
  const selected=trial.map((v,k)=>Math.abs(v-base[k])<=1?base[k]:v);
  return {date,base,trial,selected};
 });
}
test("Moscow July predictions are reproducible without accessing any private calendar",()=>{
 const july=rows.map(({year})=>forecast(year).slice(30));
 assert.equal(hash(july),digest);
 assert.equal(digest,"4140ca4e199f0ef16fcdb6a00e3ec8838bb5096c2d9e87110fe4412e44f87adf");
 assert.deepEqual(totals(rows[0],"base"),[15,34,41,44]);
 assert.deepEqual(totals(rows[0],"selected"),[59,185,186,186]);
});
test("Moscow June and July keep all previous exact matches in the two historical windows",()=>{
 for(const [i,s] of summers.entries()){
  assert.equal(s.year,2023+i);
  assert.equal(s.days,61);
  assert.equal(hash(forecast(s.year)),s.forecastDigest);
  assert.deepEqual(totals(s,"selected"),i?[65,347,366,366]:[86,353,366,366]);
  assert.deepEqual(totals(s,"lost"),[0,0,0,0]);
  for(const [j,score] of s.scores.entries()){
   assert.equal(score.key,keys[j]);
   assert.equal(score.worse,0);
   assert.equal(score.base[3]+score.gained,61);
   for(const k of ["base","trial","selected","lost"])
    assert.deepEqual(score[k],rows[i].scores[j][k].map((n,t)=>n+juneRows[i].scores[j][k][t]));
  }
 }
});
test("Applying the historical proposal to July 2025 and 2026 makes some clocks worse",()=>{
 assert.deepEqual(rows.slice(2).map(r=>r.scores.reduce((n,s)=>n+s.worse,0)),[11,6]);
 assert.deepEqual(rows.slice(2).map(r=>r.scores[0].selected[3]),[10,11]);
});
