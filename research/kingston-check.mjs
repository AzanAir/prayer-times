// Three independent checks at the same point. Inputs are absolute UTC minutes
// from midnight, with no schedule readings involved in solving the crossing.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateKingstonTimetableTrial} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
const lines=path=>readFileSync(path,"utf8").trim().split(/\r?\n/);
const [dir,file]=process.argv.slice(2);
const series=["physical","jpl"].map(tag=>lines(dir+"/kingston-"+tag+".csv"));
const published=lines(file).map(s=>JSON.parse(s));
assert.equal(published.length,365);
for(const s of series)assert.equal(s.length,1096);
const data={years:[],edge:[]};
const rounded=value=>Math.round(value*1000)/1000;
for(let i=0;i<1096;i++){
 const start=Date.UTC(2024,0,i+1);
 const date=new Date(start).toISOString().slice(0,10);
 const year=Number(date.slice(0,4));
 const [py,jpl]=series.map(s=>{
   const [day,minutes]=s[i].split(",");
   assert.equal(day,date);
   assert.ok(Number(minutes)>360&&Number(minutes)<780);
   return Number(minutes);
 });
 const group=data.years[year-2024]??={year,days:0,maxJpl:0,maxPy:0,maxDifference:0};
 const minute=calculateKingstonTimetableTrial({date}).fajr.utcMinute-start/60000;
 group.days++;
 group.maxJpl=Math.max(group.maxJpl,rounded(Math.abs(minute-jpl)*60));
 group.maxPy=Math.max(group.maxPy,rounded(Math.abs(minute-py)*60));
 group.maxDifference=Math.max(group.maxDifference,rounded(Math.abs(jpl-py)*60));
 assert.ok(Math.abs(minute-jpl)<=1&&Math.abs(minute-py)<=1,date);
 if(year!==2026)continue;
 const r=published[group.days-1];
 assert.equal(r.date,date);
 assert.equal(r.lat,44.28452);assert.equal(r.lon,-76.54206);
 const target=r.utc[0]-r.diff[0];
 const nearest=Math.max(target-1,Math.min(target+1,Math.round(jpl)));
 const ok=Math.abs(nearest-jpl)<=1;
 group.ceiling=(group.ceiling??0)+Number(ok);
 if(ok&&Math.abs(minute-target)>1){
   const solar=new SolarTime(new Date(start),{latitude:r.lat,longitude:r.lon});
   const engine=solar.hourAngle(-15,false)*60;
   const distance=value=>rounded(Math.abs(nearest-value)*60);
   data.edge.push({date,engine:distance(engine),jpl:distance(jpl),py:distance(py)});
 }
}
console.log(data);
writeFileSync(new URL("../site/calendar/review/kingston-check.json",import.meta.url),JSON.stringify(data,null,2)+"\n");
