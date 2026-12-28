// Negative control only. Keep the requested civil offset on the DST transition.
// Input rows contain Fajr Begins and Sunrise only. No congregation clocks.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import {verifyStarts} from "./isna-columns.mjs";
import {calculatePrayerEvents} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
const file=name=>readFileSync(join(process.argv[2],name),"utf8").trim();
const rows=JSON.parse(file("inputs.json")).flatMap(m=>m.rows.map(([date,t])=>[date,...t.slice(0,2)]));
verifyStarts("newark",rows);
const crossings=new Map(file("crossings.csv").split("\n").map(line=>{
 const [date,key,jpl,py]=line.split(",");
 return [date+key,[Number(jpl),Number(py)]];
}));
assert.equal(crossings.size,730);
const groups={},boundaries=[];
const local=e=>parseInt(e.time)*60+Number(e.time.slice(3));
let prior=0;
for(const [date,fajr,sunrise] of rows){
 const point={latitude:39.6155,longitude:-75.7044,timezone:"America/New_York"};
 const result=calculatePrayerEvents({...point,date,method:"isna"});
 const offset=local(result.sunrise)+Date.parse(date)/60000-result.sunrise.utcMinute;
 const dst=offset===-240;
 assert.equal(offset,dst?-240:-300);
 if(prior&&prior!==offset)boundaries.push(date);
 const raw=new SolarTime(new Date(date),point);
 const probe=new SolarTime(new Date(Date.parse(date)-(dst?86400000:0)),point);
 for(const [key,target] of [["sunrise",sunrise],["fajr",fajr]]){
  const base=local(result[key]);
  const source=dst?new Date(Date.parse(date)-86400000).toISOString().slice(0,10):date;
  const [jpl,py]=crossings.get(source+key).map(v=>v+(dst?offset-prior:0));
  const trueToday=crossings.get(date+key);
  const angle=key==="sunrise"?-50/60:-15;
  const round=key==="sunrise"?Math.floor:Math.round;
  const methods={base,same:round(raw.hourAngle(angle,false)*60+offset),
   probe:round(probe.hourAngle(angle,false)*60+offset),jpl:round(jpl),py:round(py)};
  for(const scope of ["year",dst?"summer":"winter",...(prior&&prior!==offset?["change"]:[])]){
   const g=groups[scope]??={};
   const e=g[key]??={};
   for(const [id,value] of Object.entries(methods)){
    const r=e[id]??={days:0,hits:[0,0,0,0],loss:[0,0,0,0],outside60:0};
    r.days++;
    for(let n=0;n<4;n++){
     const hit=Math.abs(value-target)<=n;
     r.hits[n]+=+hit;
     r.loss[n]+=+(!hit&&Math.abs(base-target)<=n);
    }
    r.outside60+=+trueToday.every(v=>Math.abs(value-v)>1);
   }
  }
 }
 prior=offset;
}
assert.deepEqual(boundaries,["2026-03-08","2026-11-01"]);
const ref=JSON.parse(readFileSync(new URL("../site/calendar/review/newark-isna.json",import.meta.url)));
for(const k of ["fajr","sunrise"])assert.deepEqual(groups.year[k].base.hits,ref.events[k].methods.base.hits);
// Transfers use the same event, date rule, point and rounding in each group.
const transfer={};
const load=name=>JSON.parse(file("../"+name));
const {sites,rows:inputs}=load("king4/samples.json");
const cv=load("isna6/inputs.json");
sites.cleveland=[...cv.points[0],"America/New_York","standard"];
const controls=inputs.filter(r=>r.site==="icna"||r.site==="king"&&r.date.startsWith("2026-"));
for(const [date,west,t] of cv.rows)controls.push({site:"cleveland",date,west,t:t.map(v=>v+west)});
verifyStarts("kingston",controls.filter(r=>r.site==="king").sort((a,b)=>a.date.localeCompare(b.date))
 .map(({date,t,west})=>[date,...t.map(v=>v-west)]));
const unique=new Set();
for(const {site,date,west,t} of controls){
 assert.ok(!unique.has(site+date)); unique.add(site+date);
 const [latitude,longitude,timezone,madhab]=sites[site];
 const p={latitude,longitude,timezone,madhab};
 const event=calculatePrayerEvents({...p,date,method:"isna"}).sunrise;
 assert.equal(event.utcMinute-Date.parse(date)/60000-local(event),west);
 const dst=west===(timezone==="America/Chicago"?300:240);
 const solar=delta=>new SolarTime(new Date(Date.parse(date)-delta*86400000),p).sunrise*60-west;
 const target=t[1]-west;
 const sample=transfer[site]??={days:0,base:0,floor:0,probe:0,loss:0};
 const hit=v=>Math.abs(v-target)<=1;
 const base=hit(local(event)),probe=hit(Math.floor(solar(+dst)));
 sample.days++;sample.base+=+base;sample.floor+=+hit(Math.floor(solar(0)));sample.probe+=+probe;sample.loss+=+(base&&!probe);
}
console.log(transfer);
writeFileSync(new URL("../site/calendar/review/isna-date-control.json",import.meta.url),JSON.stringify({boundaries,groups,transfer},null,2)+"\n");
