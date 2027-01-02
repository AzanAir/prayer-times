import {beforeLocalMorning} from "./moon-history.mjs";
import transitions from "../site/calendar/review/moon108.json" with {type:"json"};
import horizons from "../site/calendar/review/moon107.json" with {type:"json"};
import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {explainPrayerEvents as explain,calculatePrayerEvents as calc} from "../dist/index.js";
import {calculator} from "./calculator-helper.mjs";
import report from "../site/calendar/review/moon104.json" with {type:"json"};
import summer from "../site/calendar/review/moon105.json" with {type:"json"};
import sweep from "../site/calendar/review/moon104-solar.json" with {type:"json"};
const point={method:"moonsighting",latitude:69.683661,longitude:18.975338,timezone:"Europe/Oslo",date:"2026-01-01"};
test("Local winter twilight preserves horizon estimates and all manual Asr choices",()=>{
 for(const [moonsightingProfile,madhab] of [["general-standard","standard"],["method-0","hanafi"],["white-standard","standard"],["method-1","hanafi"]]){
  const q={...point,madhab,moonsightingProfile};
  const {events:e,details:d}=explain(q);
  assert.deepEqual([e.imsak.time,e.fajr.time,e.isha.time],["06:19","06:29","17:07"]);
  for(const key of ["imsak","fajr","isha"]){
   assert.equal(d[key].solarDepressionDegrees,18);
   assert.equal(d[key].polarSubstitution,false);
   assert.equal(d[key].baseUtcMs+d[key].adjustmentMinutes*60000+d[key].roundingMs,e[key].utcMinute*60000);
   assert.equal(e[key].estimated,false);
  }
  assert.ok(e.sunrise.estimated&&e.maghrib.estimated);
  assert.ok(calc({...point,madhab}).fajr.estimated);
  assert.ok(calc({...q,polar:"nearest-day"}).fajr.estimated);
  assert.ok(calc({...q,date:"2026-11-27"}).fajr.estimated);
  assert.ok(calc({...q,date:"2026-06-21"}).isha.estimated);
 }
 for(const lang of [false,true]){
  const {get}=calculator("?moonArctic=SYTL9&date=2026-01-01",lang);
  assert.match(get("warning").textContent,lang?/Kutup gecesi/:/Polar night/);
  assert.doesNotMatch(get("warning").textContent,/one seventh|yedide biri/);
 }
});
test("Both twilight tables cover identical dates without counting missing times as successes",()=>{
 assert.equal(report.rows.length,16);
 for(const option of [0,1]){
  const rows=report.rows.filter(r=>r.option===option);
  assert.equal(rows.reduce((n,r)=>n+r.changed,0),375);
  assert.equal(rows.reduce((n,r)=>n+r.days,0),2923);
  assert.deepEqual([0,1].map(i=>rows.reduce((n,r)=>n+r.events[i].available,0)),[2347,2349]);
  for(const r of rows){
   for(const e of [...r.events,...r.hanafi]){
    assert.equal(e.worse,0);
    assert.deepEqual(e.lost,[0,0,0,0]);
    assert.equal(e.solar[1],r.changed);
    assert.equal(e.changedHits[1],r.changed);
    assert.equal(e.now[3]-e.base[3],r.changed);
   }
   if(!["RXJ9F","7QE3N"].includes(r.id))continue;
   for(const [j,moonsightingProfile] of r.profiles.entries()){
    const digest=createHash("sha256");
    for(let i=1;i<=r.days;i++){
     const date=new Date(Date.UTC(r.year,0,i)).toISOString().slice(0,10);
     const {latitude,longitude,timezone}=r;
     const e=calc({method:"moonsighting",date,latitude,longitude,timezone,moonsightingProfile,madhab:j?"hanafi":"standard"});
     digest.update(JSON.stringify(beforeLocalMorning({latitude,longitude,timezone,moonsightingProfile,madhab:j?"hanafi":"standard",date},e)));
    }
    const current=summer.rows.find(x=>x.id===r.id&&x.profile===moonsightingProfile);
    assert.equal(current.previous,r.digests[j]);
    const horizon=horizons.rows.find(x=>x.sha256===current.sha256&&x.profile===current.profile);
    assert.equal(horizon.previous,current.digest);
    const revision108=transitions.rows.find(x=>x.sha256===horizon.sha256&&x.profile===horizon.profile);
    assert.equal(revision108.previous,horizon.digest);
    assert.equal(digest.digest("hex"),revision108.digest);
   }
  }
 }
 assert.equal(sweep.length,29);
 assert.equal(sweep.reduce((n,r)=>n+r.changed,0),2896);
 for(const r of sweep)assert.deepEqual(r.within1,[r.changed,r.changed]);
});
