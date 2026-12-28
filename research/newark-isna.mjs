// Inputs are private, the report contains only counts, hashes and source links.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {join} from "node:path";
import assert from "node:assert/strict";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculatePrayerEvents} from "../dist/index.js";
import {verifyStarts} from "./isna-columns.mjs";
const file=name=>readFileSync(join(process.argv[2],name));
const html=file("newark.html").toString();
for(const marker of ["39.6155, -75.7044","Islamic Society of North America","Standard (Hanbali, Maliki, Shafi)","ease of the community"])assert.ok(html.includes(marker));
const point={latitude:39.6155,longitude:-75.7044,timezone:"America/New_York"};
const papers=JSON.parse(file("inputs.json"));
assert.equal(papers.length,6);
const sources=papers.map(({link,sha256,rows},i)=>{
 assert.ok(html.includes(link)&&link.startsWith("https://drive.google.com/file/d/"));
 assert.equal(createHash("sha256").update(file("newark0"+(i+1)+".pdf")).digest("hex"),sha256);
 return {link,sha256,days:rows.length};
});
const physical=new Map(file("crossings.csv").toString().trim().split("\n").map(line=>{
 const [date,key,jpl,py]=line.split(",");
 return [date+key,[Number(jpl),Number(py)]];
}));
assert.equal(physical.size,730);
const rows=papers.flatMap(m=>m.rows.map(([date,values])=>[date,values.slice(0,2)]));
verifyStarts("newark",rows.map(([date,values])=>[date,...values]));
assert.equal(rows.length,365);
const events={};
for(const [i,[date,times]] of rows.entries()){
 assert.equal(Date.parse(date),Date.UTC(2026,0,i+1));
 const calc=calculatePrayerEvents({...point,date,method:"isna",madhab:"standard"});
 const sun=new SolarTime(new Date(date),point);
 for(const [j,key] of ["fajr","sunrise"].entries()){
  const entry=events[key]??={methods:{},maxSeconds:0,roundedDisagreements:0,within60Seconds:[0,0],outside:[]};
  const target=times[j],clock=calc[key];
  assert.ok(Number.isInteger(target)&&target>=0&&target<720);
  const base=parseInt(clock.time)*60+Number(clock.time.slice(-2));
  const local=base+Date.parse(date)/60000-clock.utcMinute;
  const [jpl,py]=physical.get(date+key);
  if(j)for(const v of [jpl,py])assert.equal(Math.abs(Math.round(v)-target)>1,Math.abs(base-target)>1,date);
  const raw=(j?sun.sunrise:sun.hourAngle(-15,false))*60+local;
  const mirror=(2*sun.transit-(j?sun.sunset:sun.hourAngle(-15,true)))*60+local;
  entry.maxSeconds=Math.max(entry.maxSeconds,Math.abs(jpl-py)*60);
  entry.roundedDisagreements+=+(Math.round(jpl)!==Math.round(py));
  for(const [k,v] of [jpl,py].entries())entry.within60Seconds[k]+=+(Math.abs(base-v)<=1);
  if(Math.abs(base-target)>1)entry.outside.push({date,delta:base-target,jplMinusBaseSeconds:+((jpl-base)*60).toFixed(3),pyMinusBaseSeconds:+((py-base)*60).toFixed(3)});
  const tests={base,jpl:Math.round(jpl),py:Math.round(py),floor:Math.floor(raw),ceil:Math.ceil(raw),mirror:Math.round(mirror)};
  if(!j)tests.austin=Math.max(base,Math.min(Math.floor(raw+55/60),Math.round(mirror)));
  for(const [k,value] of Object.entries(tests)){
   const r=entry.methods[k]??={hits:[0,0,0,0],loss:[0,0,0,0]};
   for(let n=0;n<=3;n++){
    r.hits[n]+=+(Math.abs(value-target)<=n);
    r.loss[n]+=+(Math.abs(value-target)>n&&Math.abs(base-target)<=n);
   }
  }
 }
}
for(const v of Object.values(events)){
 assert.ok(v.maxSeconds<1);
 v.maxSeconds=+v.maxSeconds.toFixed(4);
 console.log(v.methods,v.within60Seconds,v.roundedDisagreements);
}
writeFileSync(new URL("../site/calendar/review/newark-isna.json",import.meta.url),JSON.stringify({
 year:2026,point,source:"https://myisd.org/monthly-prayer-timings/index.html",sources,days:365,events
},null,2)+"\n");
