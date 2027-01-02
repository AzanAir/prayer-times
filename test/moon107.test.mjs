import {beforeLocalMorning} from "./moon-history.mjs";
import transitions from "../site/calendar/review/moon108.json" with {type:"json"};
import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc,explainPrayerEvents as explain} from "../dist/index.js";
import {calculator} from "./calculator-helper.mjs";
import report from "../site/calendar/review/moon107.json" with {type:"json"};
import sweep from "../site/calendar/review/moon107-sweep.json" with {type:"json"};
import earlier from "../site/calendar/review/moon106.json" with {type:"json"};
const point={method:"moonsighting",date:"2028-01-01",latitude:67.615433,longitude:33.67265,timezone:"Europe/Moscow"};
test("Kirovsk: winter horizons are local while the selected Asr remains estimated",()=>{
 for(const [moonsightingProfile,madhab] of [["general-standard","standard"],["method-0","hanafi"],["white-standard","standard"],["method-1","hanafi"]]){
  const q={...point,moonsightingProfile,madhab};
  const {events:e,details:d}=explain(q);
  assert.deepEqual([e.fajr.time,e.sunrise.time,e.dhuhr.time,e.asr.time,e.maghrib.time,e.isha.time],
   ["10:28","12:17","12:54",madhab==="hanafi"?"13:00":"12:57","13:24",["method-1","white-standard"].includes(moonsightingProfile)?"15:05":"15:04"]);
  for(const [key,trace] of Object.entries(d)){
   assert.equal(trace.polarSubstitution,key==="asr");
   assert.equal(trace.baseUtcMs+trace.adjustmentMinutes*60000+trace.roundingMs,e[key].utcMinute*60000);
  }
  for(const highLatitude of ["seventh","half"]){
   const b=explain({...q,highLatitude});
   assert.ok(b.details.sunrise.polarSubstitution);
   assert.equal(b.events.asr.utcMinute,e.asr.utcMinute);
  }
 }
 assert.equal(calc(point).sunrise.time,"11:17");
 for(const lang of [false,true]){
  const {get,select,point:set}=calculator("",lang);
  set(point.date,point.latitude,point.longitude,point.timezone);
  select("moonsighting-white-standard");
  assert.match(get("warning").textContent,lang?/İkindi için takdir enlemi/:/Asr uses a substitute/);
 }
});
test("Four frozen predictions and both Asr columns preserve all observed matches",()=>{
 const fresh=report.rows.filter(r=>r.prediction);
 assert.equal(report.rows.length,92);
 assert.equal(fresh.length,8);
 for(const r of report.rows){
  assert.deepEqual(r.issues,[]);
  assert.equal(r.changed,r.solar[1]);
  for(const e of r.events){
   assert.equal(e.worse+e.missing,0);
   assert.deepEqual(e.lost,[0,0,0,0]);
   if(["dhuhr","asr"].includes(e.key))assert.equal(e.changed,0);
   else if(r.prediction)assert.equal(e.after[3]-e.before[3],r.changed);
  }
  if(!r.prediction)continue;
  const {latitude,longitude,timezone,madhab,profile:moonsightingProfile}=r;
  const h=createHash("sha256");
  for(let i=1;i<=r.days;i++){
   const date=new Date(Date.UTC(r.year,0,i)).toISOString().slice(0,10);
   const sample={latitude,longitude,timezone,madhab,moonsightingProfile,date,method:"moonsighting"};
   h.update(JSON.stringify(beforeLocalMorning(sample,calc(sample))));
  }
  const revision108=transitions.rows.find(x=>x.sha256===r.sha256&&x.profile===r.profile);
  assert.equal(revision108.previous,r.digest);
  assert.equal(h.digest("hex"),revision108.digest);
  if(madhab==="standard")assert.equal(r.prediction,r.digest);
 }
 const rows=report.rows.filter(r=>!r.option&&r.madhab==="standard"&&earlier.rows.some(x=>x.focus&&x.sha256===r.sha256));
 assert.equal(rows.length,16);
 assert.deepEqual(["before","after"].map(k=>rows.reduce((n,r)=>n+r.events[5][k][3],0)),[5384,5456]);
});
test("Winter scan preserves default and red profiles and checks both local crossings",()=>{
 assert.equal(sweep.length,12);
 for(const row of sweep){
  assert.equal(row.overlap,0);
  assert.deepEqual(row.issues,[]);
  assert.equal(row.solar[1],row.changed);
  if(["default","method-2"].includes(row.profile))assert.equal(row.changed,0);
  else assert.ok(row.changed>0);
 }
});
