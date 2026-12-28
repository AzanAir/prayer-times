import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { calculatePrayerEvents as calc,fitMoroccoHorizon as fit } from "../dist/index.js";
import results from "../site/calendar/review/morocco-horizons.json" with {type:"json"};
const point={latitude:33.590627,longitude:-7.603352};
const sample={...point,timezone:"UTC",method:"morocco",moroccoHorizon:{east:0.65,west:1.15}};
const observations=Array.from({length:7},(_,i)=>{
 const date="2026-10-0"+(i+1);
 const {sunrise,maghrib}=calc({...sample,date});
 return {date,sunriseGMT:sunrise.time,maghribGMT:maghrib.time};
});
test("A week of GMT clocks estimates separate Morocco dips without changing other events",()=>{
 const browser=runInNewContext(readFileSync(new URL("../site/engine.js",import.meta.url),"utf8")+"\nAzanAir");
 const input={...point,observations};
 const moroccoHorizon=fit(input);
 assert.equal(JSON.stringify(moroccoHorizon),JSON.stringify(browser.fitMoroccoHorizon(input)));
 for (const key of ["east","west"]) assert.ok(Math.abs(moroccoHorizon[key]-sample.moroccoHorizon[key])<0.12);
 for(let i=8;i<=92;i++){
  const date=new Date(Date.UTC(2026,9,i)).toISOString().slice(0,10);
  const a=calc({...sample,date}),b=calc({...sample,date,moroccoHorizon});
  for(const key of Object.keys(a)){
   if(["sunrise","maghrib"].includes(key)){
    assert.ok(b[key].estimated);
    assert.ok(Math.abs(a[key].utcMinute-b[key].utcMinute)<=1);
   }else assert.deepEqual(a[key],b[key]);
  }
 }
 const r=results.find(v=>v.id==="ma40");
 assert.deepEqual([r.locations,r.training,r.days,r.lost,r.exactLost],[40,7,3400,0,109]);
 assert.deepEqual(r.events.map((v,i)=>v[2]-r.baseline[i][2]),[0,2517,0,0,961,0]);
});
test("Morocco calibration rejects malformed clocks, non-consecutive dates and incompatible observations",()=>{
 const input={...point,observations};
 for(const value of [undefined,[],Array(7),observations.slice(1),[...observations].reverse(),[...observations,observations[6]]])
  assert.throws(()=>fit({...input,observations:value}),RangeError);
 for(const change of [{date:"2026-10-02"},{date:"2026-02-29"},{sunriseGMT:"6:55"},{maghribGMT:"24:00"},{sunriseGMT:"13:00"},{maghribGMT:"05:00"},{maghribGMT:null}])
  assert.throws(()=>fit({...input,observations:[{...observations[0],...change},...observations.slice(1)]}),RangeError);
 const bad=calc({...sample,date:observations[0].date,moroccoHorizon:{east:2.5,west:1.15}});
 assert.throws(()=>fit({...input,observations:[{...observations[0],sunriseGMT:bad.sunrise.time},...observations.slice(1)]}),/Inconsistent/);
 for(const latitude of [90,NaN,Infinity,-91])assert.throws(()=>fit({...input,latitude}),RangeError);
});
test("local Morocco trial checks dates, compares unrounded UTC values and only changes the necessary horizon",async()=>{
 const {calculateMoroccoTimetableTrial:predict,explainPrayerEvents}=await import("../dist/index.js");
 const browser=runInNewContext(readFileSync(new URL("../site/engine.js",import.meta.url),"utf8")+"\nAzanAir");
 for(const date of ["2026-09-30","2026-10-04","2026-10-07","2026-11-31",null])
  assert.throws(()=>predict({...point,observations,date}),RangeError);
 assert.throws(()=>predict({...point,observations:observations.slice(1),date:"2026-10-08"}),RangeError);
 const states=new Set();
 for(const east of [0.2,0.65])for(const west of [0.65,1.15]){
  const training=observations.map(({date})=>{
   const t=calc({...sample,date,moroccoHorizon:{east,west}});
   return {date,sunriseGMT:t.sunrise.time,maghribGMT:t.maghrib.time};
  });
  const input={...point,observations:training};
  const moroccoHorizon=fit(input);
  for(const date of ["2026-10-08","2026-11-30","2026-12-31"]){
   const o={...point,date,timezone:"Africa/Casablanca",method:"morocco"};
   const base=calc(o),full=explainPrayerEvents({...o,moroccoHorizon});
   const actual=predict({...input,date});
   assert.equal(JSON.stringify(actual),JSON.stringify(browser.calculateMoroccoTimetableTrial({...input,date})));
   const changes=[];
   for(const key of Object.keys(base)){
    const info=full.details[key];
    const change=["sunrise","maghrib"].includes(key)&&Math.abs(info.baseUtcMs+info.adjustmentMinutes*60000-base[key].utcMinute*60000)>60000;
    assert.deepEqual(actual[key],change?full.events[key]:base[key]);
    if(change)changes.push(key);
   }
   states.add(changes.sort().join(","));
  }
 }
 assert.deepEqual([...states].sort(),["","maghrib","maghrib,sunrise","sunrise"]);
});

test("Morocco trial preserves prior matches across rolling starts and additional towns",()=>{
 for(const [name,n] of [["guard",40],["extra",4]]){
  const {byCity,windowStats}=JSON.parse(readFileSync(new URL("../site/calendar/review/morocco-"+name+".json",import.meta.url)));
  assert.equal(windowStats.length,85);
  assert.equal(byCity.length,n);
  const check=(events,days)=>{
   assert.equal(events.length,6);
   events.forEach((v,j)=>{
    assert.deepEqual(v.counts.slice(1),[days,days,days]);
    assert.deepEqual(v.loss,[0,0,0,0]);
    if(j!==1&&j!==4)assert.equal(v.changed,0);
   });
  };
  windowStats.forEach(({events,days},i)=>{
   assert.equal(days,(85-i)*n);
   check(events,days);
  });
  for(const city of byCity)check(city.events,85);
 }
});
