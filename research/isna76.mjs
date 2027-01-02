import {calculatePrayerEvents} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
const hash=b=>createHash("sha256").update(b).digest("hex");
function read(file,pin){
 const bytes=readFileSync("test-data/private/swarm/isna76/"+file);
 assert.equal(hash(bytes),pin);
 return bytes;
}
const sample=JSON.parse(read("inputs.json","e9e9cf3a7e9471549e9df4bace4bbab71c0896491774f1a4272c8c0a2dee4b91"));
const sol=JSON.parse(read("de421.json","89a5bfed2a232ce00f1336abb8438fae30750cf3c4baebea5050de48613d4008"));
const sources=sample.sources.map(([month,file,url,pin])=>{
 read(file,pin);
 assert.equal(url,"https://firstclevelandmasjid.org/prayer-times/print?month=2027-"+String(month).padStart(2,"0"));
 return {url,pin};
});
assert.equal(new Set(sources.map(s=>s.url)).size,12);
assert.equal(sample.rows.length,365);
assert.equal(sol.length,365);
const engine=[];
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const result={},p={latitude:41.4676,longitude:-81.5876};
let spread=0;
for(const [i,[date,west,t,[py]]] of sample.rows.entries()){
 assert.equal(date,new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10));
 assert.equal(west,date>="2027-03-14"&&date<"2027-11-07"?240:300);
 const e=calculatePrayerEvents({...p,date,timezone:"America/New_York",method:"isna"});
 const times=keys.map(k=>e[k].utcMinute-Date.parse(date)/60000);
 engine.push(times);
 const a=new SolarTime(new Date(date),p),base=times[0],dawn=60*a.hourAngle(-15,false),hint=60*(2*a.transit-a.hourAngle(-15,true));
 assert.equal(base,Math.round(dawn));
 spread=Math.max(spread,Math.abs(py-sol[i])*60);
 const predictions={...Object.fromEntries(keys.map((k,j)=>[k,times[j]])),py:Math.round(py),jpl:Math.round(sol[i]),
   king:Math.max(base,Math.min(base+2,Math.ceil(hint))),austin:Math.max(base,Math.min(Math.floor(dawn+55/60),Math.round(hint)))};
 for(const [k,v] of Object.entries(predictions)){
  const s=result[k]??={hits:[0,0,0,0],exact:0,within:0,exactLoss:0,loss:0,peak:0,over:0};
  const j=Math.max(0,keys.indexOf(k)),ref=t[j]+west;
  const delta=Math.abs(v-ref);
  for(let n=0;n<4;n++)s.hits[n]+=+(delta<=n);
  s.exact+=+(delta===0);s.within+=+(delta<=1);
  s.exactLoss+=+(delta>0&&times[j]===ref);s.loss+=+(delta>1&&Math.abs(times[j]-ref)<=1);
  if(!j){const gap=Math.max(Math.abs(v-py),Math.abs(v-sol[i]))*60;s.peak=Math.max(gap,s.peak);s.over+=+(gap>60);}
 }
}
writeFileSync("site/calendar/review/isna76.json",JSON.stringify({sources,keys,spread,result,digest:hash(JSON.stringify(engine))})+"\n");
