import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateMoscowTimetableTrial as local,calculatePrayerEvents as calc} from "../dist/index.js";
import winter from "../site/calendar/review/winter71.json" with {type:"json"};
import august from "../site/calendar/review/aug71.json" with {type:"json"};
import {calculator} from "./calculator-helper.mjs";
const point={latitude:55.741469,longitude:37.615561,timezone:"Europe/Moscow",method:"russia"};
const hash=a=>createHash("sha256").update(JSON.stringify(a)).digest("hex");
test("Moscow January and August preserve all point matches with retain-close",()=>{
 assert.equal(winter.rows.at(-1).forecastDigest,"50446cdfc222cb9256572ab6bc25fcd5005e972abb5f8990fd0313c53e9e6748");
 for(const [month,data] of [[1,winter],[8,august]])for(const {year,scores,digest} of data.rows){
  const check=[];
  for(let i=1;i<=31;i++){
   const start=Date.UTC(year,month-1,i);
   const date=new Date(start).toISOString().slice(0,10);
   const base=calc({...point,date}),trial=local({date}),selected=local({date,mode:"retain-close"});
   const vals=p=>data.keys.map(k=>p[k].utcMinute-start/60000+180);
   check.push({date,base:vals(base),trial:vals(trial),selected:vals(selected)});
   if(month===8)assert.deepEqual(trial.isha,base.isha);
   for(const k of data.keys)assert.deepEqual(selected[k],Math.abs(base[k].utcMinute-trial[k].utcMinute)<=1?base[k]:trial[k]);
   for(const mode of ["reconstruction","retain-close"]){
    const p=mode==="retain-close"?selected:trial;
    const h=local({date,mode,madhab:"hanafi"});
    assert.deepEqual(h.asr,calc({...point,date,madhab:"hanafi"}).asr);
    assert.deepEqual({...h,asr:p.asr},p);
    assert.equal(p.fajr.utcMinute-p.imsak.utcMinute,10);
   }
  }
  assert.equal(hash(check),digest);
  for(const s of scores.selected){
   assert.equal(s.worse,0);
   assert.equal(s.hits[1],month===8&&year===2023&&s.key==="asr"?30:31);
   assert.deepEqual(s.hits.slice(2),[31,31]);
  }
 }
 assert.deepEqual(august.rows.map(r=>r.alternatives.map(a=>a.hits[3])),[[13,31,31],[11,31,31]]);
});
test("Moscow trial shows only the verified dates and preserves manual selection",()=>{
 for(const date of ["2024-01-01","2024-01-31","2027-01-01","2027-01-31","2023-08-31","2024-08-31","2023-09-01","2024-09-30"]){
  const {get}=calculator("?moscowTrial=1&date="+date,false);
  assert.equal(get("answer").hidden,false);
  assert.ok(get("times").innerHTML.includes(local({date,mode:"retain-close"}).fajr.time));
 }
 for(const date of ["2027-02-01","2027-06-01"])
  assert.throws(()=>local({date}),RangeError);
});
import shadow from "../site/calendar/review/shadow71.json" with {type:"json"};
test("independent one-shadow control and protected August dawn",()=>{
 const {months}=shadow;
 assert.deepEqual(months.map(m=>[m.year,m.month,m.disagree]),[[2024,1,0],[2027,1,2],[2023,8,0],[2024,8,0]]);
 for(const m of months){
  const review=(m.month===1?winter:august).rows.find(r=>r.year===m.year);
  assert.deepEqual(m.scores[0],review.scores.selected.find(s=>s.key==="asr").hits);
  assert.deepEqual(m.scores[1].slice(1),m.scores[0].slice(1));
 }
 assert.deepEqual(months.flatMap(m=>m.misses),[{date:"2023-08-31",library:-2,jpl:-2}]);
 const date="2024-08-19";
 assert.equal(calc({...point,date}).fajr.time,"02:48");
 assert.equal(local({date}).fajr.time,"02:49");
 assert.equal(local({date,mode:"retain-close"}).fajr.time,"02:48");
});
import september from "../site/calendar/review/september72.json" with {type:"json"};
test("September holdout reproduces the August rule on both full months",()=>{
 const check=[];
 assert.equal(september.digest,"9bc6b595d94ebdd48297044220292a901eafdafc24d82b7921842901233019c3");
 assert.deepEqual(september.rows.map(r=>[r.year,r.days]),[[2023,30],[2024,30]]);
 for(const {year,days,scores} of september.rows){
  assert.deepEqual(scores.base.map(s=>s.hits[3]),[0,0,0,30,0,30]);
  for(const mode of ["trial","selected"])for(const s of scores[mode]){
   assert.equal(s.hits[1],days);
   assert.equal(s.worse,0);
  }
  for(let i=1;i<=days;i++){
   const date=year+"-09-"+String(i).padStart(2,"0");
   const vals=e=>september.keys.map(k=>e[k].utcMinute-Date.parse(date)/60000+180);
   const base=calc({...point,date}),trial=local({date}),selected=local({date,mode:"retain-close"});
   check.push({date,base:vals(base),trial:vals(trial),selected:vals(selected)});
   assert.deepEqual(trial.isha,base.isha);
   assert.deepEqual(selected,trial);
   assert.equal(trial.fajr.utcMinute-trial.imsak.utcMinute,10);
   assert.deepEqual(local({date,madhab:"hanafi"}).asr,calc({...point,date,madhab:"hanafi"}).asr);
  }
 }
 assert.equal(hash(check),september.engine);
});
test("alternative September evening moves fourteen previously exact times",()=>{
 assert.deepEqual(september.rows.map(r=>r.alternativeIsha),[
  {hits:[26,30,30,30],worse:4},{hits:[20,30,30,30],worse:10}
 ]);
 assert.deepEqual(september.keys.map((_,k)=>september.rows.reduce((n,r)=>n+r.scores.selected[k].hits[0],0)),[37,35,21,45,44,25]);
});
