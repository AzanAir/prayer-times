import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { calculatePrayerEvents,calculateLondonTimetableTrial,calculateMoscowTimetableTrial } from "../dist/index.js";

const {rows,keys,reversed}=JSON.parse(readFileSync(new URL("../site/calendar/review/north46.json",import.meta.url)));
const row=id=>rows.find(r=>r.id===id);
const vector=(id,k)=>row(id).scores.map(s=>s[k]);
const points={mwl:{latitude:51.497428,longitude:-0.399292,timezone:"Europe/London"},russia:{latitude:55.741469,longitude:37.615561,timezone:"Europe/Moscow"}};
const minutes=events=>keys.map(k=>{
 const [h,m]=events[k].time.split(":").map(Number);
 return h*60+m;
});

test("Southall and Moscow keep both the five gains and collateral exact losses visible",()=>{
 assert.deepEqual(vector("mwl","before"),[0,2,0,31,31,0]);
 assert.deepEqual(vector("mwl","gained"),[31,29,31,0,0,31]);
 assert.deepEqual(vector("mwl","exactLost"),[0,0,0,20,0,0]);
 assert.deepEqual(vector("russia","before"),[14,30,30,30,30,30]);
 assert.deepEqual(vector("russia","gained"),[16,0,0,0,0,0]);
 assert.deepEqual(vector("russia","exactLost"),[0,0,0,0,0,3]);
 for(const id of ["mwl","russia"])assert.ok(row(id).scores.every(s=>s.after===row(id).days&&s.oneLost===0));
});

test("Seasonal controls retain October discrepancies and distinguish a reversed January table",()=>{
 assert.equal(reversed,31);
 const seasonal=rows.filter(r=>/^2026-\d\d$/.test(r.id));
 assert.equal(seasonal.reduce((n,r)=>n+r.days,0),123);
 assert.deepEqual(keys.map((_,k)=>seasonal.reduce((n,r)=>n+r.scores[k].after,0)),[122,120,122,120,120,120]);
 for(const year of [2025,2026]){
  assert.equal(row(year+"-old").scores[0].after,0);
  assert.equal(row(year+"-local").scores[0].after,30);
 }
});

test("Reproduce both sets of local and default predictions without the private source tables",()=>{
 for(const r of rows){
  const digest=createHash("sha256");
  const method=r.id==="russia"||/-old$|-local$/.test(r.id)?"russia":"mwl";
  const calc=date=>minutes(calculatePrayerEvents({method,date,...points[method]}));
  for(let i=0;i<r.days;i++){
   const date=new Date(Date.parse(r.start)+86400000*i).toISOString().slice(0,10);
   const base=calc(date);
   let candidate;
   if(r.id.endsWith("-old")){
    const anchor=date.slice(0,4)+"-04-24";
    candidate=base.slice();
    if(date>=anchor)candidate[0]=Math.min(base[1]-120,calc(anchor)[0]-(Date.parse(date)-Date.parse(anchor))/86400000);
   }else candidate=minutes((method==="russia"?calculateMoscowTimetableTrial:calculateLondonTimetableTrial)({date}));
   digest.update(JSON.stringify([date,base,candidate]));
  }
  assert.equal(digest.digest("hex"),r.predictions,r.id);
  for(const s of r.scores)assert.equal(s.before+s.gained-s.lost,s.after);
 }
});
