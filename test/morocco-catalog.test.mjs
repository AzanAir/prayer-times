import {calculator} from "./calculator-helper.mjs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {calculateMoroccoCatalogTrial as trial,explainPrayerEvents,calculatePrayerEvents} from "../dist/index.js";
import {moroccoCatalog} from "../dist/morocco-catalog.js";
const read=p=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+p+".json",import.meta.url)));
const sites=read("morocco-catalog");
const point=id=>({id,latitude:moroccoCatalog[id][0],longitude:moroccoCatalog[id][1],timezone:"Africa/Casablanca",countryCode:"MA"});
test("Habous catalog replay covers every original date and retains exact matches",()=>{
 assert.equal(sites.length,15);
 assert.deepEqual(sites.map(r=>r.id).sort(),Object.keys(moroccoCatalog).sort());
 const baseline=read("tolerance").methods.morocco;
 const first=read("morocco-first-40");
 for(const [i,row] of baseline.entries()){
  const sum=k=>[0,1,2,3].map(n=>sites.reduce((v,r)=>v+r[k][i].counts[n],0));
  assert.deepEqual(sum("baseline"),row.slice(1));
  assert.deepEqual(sum("events"),i===1?[1117,1369,1373,1378]:i===4?[933,1378,1380,1380]:row.slice(1));
  for(const r of sites){
   assert.equal(r.days,92);
   assert.deepEqual(r.events[i].loss,[0,0,0,0]);
   if(i===1||i===4){
    const week=first.find(v=>v.id===r.id).events[i===1?0:1];
    for(const n of [1,2,3])assert.equal(r.events[i].counts[n],85+week.counts[n]);
   }
  }
 }
 for(const r of [...first,...read("morocco-first-4")])
  for(const event of r.events)assert.deepEqual(event.loss,[0,0,0,0]);
});
test("Browser and package use the original point and only earlier Moroccan fits",()=>{
 const browser=runInNewContext(readFileSync(new URL("../site/engine.js",import.meta.url),"utf8")+"\nAzanAir");
 for(const {id} of sites){
  const location=point(id);
  for(let n=1;n<=92;n++){
   const date=new Date(Date.UTC(2026,9,n)).toISOString().slice(0,10);
   const v=trial({date,location});
   assert.equal(JSON.stringify(v),JSON.stringify(browser.calculateMoroccoCatalogTrial({date,location})));
   const raw=calculatePrayerEvents({...location,date,method:"morocco"});
   for(const k of Object.keys(raw))
    if(n===1||!["sunrise","maghrib"].includes(k))assert.deepEqual(v[k],raw[k]);
  }
 }
});
test("Reject unreviewed dates, Salé, moved points and mismatched catalog fields",()=>{
 const location=point("9QC9C");
 for(const date of ["2026-09-30","2027-01-01","2026-11-31",undefined])
  assert.throws(()=>trial({date,location}),RangeError);
 for(const change of [{id:"BKZ2V"},{id:"__proto__"},{latitude:0},{longitude:0},{timezone:"UTC"},{countryCode:"FR"}])
  assert.throws(()=>trial({date:"2026-10-07",location:{...location,...change}}),RangeError);
});

test("SRTM trial changes only sunrise and preserves the original calendar replay",()=>{
 const browser=runInNewContext(readFileSync(new URL("../site/engine.js",import.meta.url),"utf8")+"\nAzanAir");
 const heights=read("atlas46").moroccoSrtm.sites;
 const model="elevation-sunrise";
 assert.deepEqual(Object.keys(heights).sort(),Object.keys(moroccoCatalog).sort());
 for(const [id,{height}] of Object.entries(heights)){
  const location=point(id);
  const east=Math.acos(6371000/(6371000+height))*180/Math.PI;
  for(let n=1;n<=101;n++){
   const date=new Date(Date.UTC(2026,9,n)).toISOString().slice(0,10);
   const options={...location,date,method:"morocco"};
   const raw=calculatePrayerEvents(options);
   const horizon=calculatePrayerEvents({...options,moroccoHorizon:{east,west:0}});
   const result=trial({date,location,model});
   if(horizon.sunrise.utcMinute<raw.sunrise.utcMinute)raw.sunrise=horizon.sunrise;
   assert.deepEqual(result,raw);
   assert.equal(JSON.stringify(result),JSON.stringify(browser.calculateMoroccoCatalogTrial({date,location,model})));
  }
 }
 const args={location:point("SLED5"),date:"2026-10-10"};
 assert.deepEqual(trial(args),trial({...args,model:"calendar"}));
 assert.throws(()=>trial({...args,model:"invalid"}),RangeError);
 assert.throws(()=>trial({...args,date:"2027-01-01"}),RangeError);
 assert.throws(()=>trial({...args,model,date:"2027-01-10"}),RangeError);
 assert.throws(()=>trial({...args,model,location:{...args.location,latitude:0}}),RangeError);
});

test("October calibration preserves terrain inside one minute and never alters the other events",()=>{
 const browser=runInNewContext(readFileSync(new URL("../site/engine.js",import.meta.url),"utf8")+"\nAzanAir");
 const model="calibrated-sunrise";
 const stats=read("atlas81");
 assert.deepEqual(stats.cities.map(r=>r.id).sort(),Object.keys(moroccoCatalog).sort());
 for(const key of ["autumn","january"]){
  const g=stats[key];
  assert.deepEqual(g.guarded,[key==="autumn"?872:90,g.days,g.days,g.days]);
  assert.equal(g.worse,0);
  assert.deepEqual(g.lost,[0,0,0,0]);
  for(const field of ["elevation","fixed","guarded","lost","fixedLost"])
   assert.deepEqual(g[field],g[field].map((_,i)=>stats.cities.reduce((n,r)=>n+r[key][field][i],0)));
 }
 for(const id of Object.keys(moroccoCatalog)){
  const location=point(id);
  for(const date of ["2026-10-07","2027-01-10"])
   assert.throws(()=>trial({date,location,model}),RangeError);
  for(let i=0;i<94;i++){
   const date=new Date(Date.UTC(2026,9,8+i)).toISOString().slice(0,10);
   const options={date,location,model};
   const actual=trial(options);
   const terrain=trial({...options,model:"elevation-sunrise"});
   const east=moroccoCatalog[id][4];
   const fit=explainPrayerEvents({...location,date,method:"morocco",moroccoHorizon:{east,west:0}});
   const d=fit.details.sunrise;
   if(Math.abs((d.baseUtcMs+d.adjustmentMinutes*60000)-terrain.sunrise.utcMinute*60000)>60000)
    terrain.sunrise=fit.events.sunrise;
   assert.deepEqual(actual,terrain);
   assert.equal(JSON.stringify(actual),JSON.stringify(browser.calculateMoroccoCatalogTrial(options)));
  }
 }
});

test("Morocco calculator shows the opt-in rule with the same date bounds in both languages",()=>{
 for(const lang of [false,true]){
  const {get}=calculator("?moroccoElevation=SLED5&calibrated=1&date=2027-01-01",lang);
  assert.equal(get("method").value,"morocco-calibrated");
  assert.match(get("times").innerHTML,/07:25/);
  assert.match(get("source").textContent,/calibrated-sunrise/);
  assert.match(get("warning").textContent,/60/);
  get("date").value="2026-10-07";
  get("settings").onsubmit({preventDefault(){}});
  assert.match(get("error").textContent,/2026/);
 }
});
