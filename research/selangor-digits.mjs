// Diagnostic only. No candidate is an alternative location in the catalog.
import {readFileSync as read, writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculateJakimZoneEvents} from "../dist/index.js";
import zones from "../site/calendar/review/zones.json" with {type:"json"};
const root="test-data/private/swarm/";
const raw=read(root+"jakim/SGR01-2022.csv");
assert.equal(createHash("sha256").update(raw).digest("hex"),"c73ba6c31aaa32c48c1d1a22440567c4936e12ba8be9235409de30cf64c0ebb0");
const min=s=>+s.slice(0,2)*60 + +s.slice(3,5);
const days=raw.toString().trim().split("\n").slice(1).map((s,i)=>{
 const [date,...clocks]=s.split(",");
 assert.equal(Date.parse(date),Date.UTC(2022,0,i+1));
 return {date,day:new Date(date),clocks:clocks.map(min)};
});
assert.equal(days.length,365);
const originals=["344301012303","256241015441"];
function point(s){
 const parts=[s.slice(0,5),s.slice(5)].map(v=>[+v.slice(0,-4),+v.slice(-4,-2),+v.slice(-2)]);
 if(parts.some(([,m,s])=>m>=60||s>=60))return;
 const [latitude,longitude]=parts.map(([d,m,s])=>d+m/60+s/3600);
 if(longitude<=180)return {latitude,longitude};
}
const points=originals.map(point);
assert.deepEqual(points.map(p=>[p.latitude,p.longitude]),zones.SGR01.points);
points.push({latitude:2.63475,longitude:101+37/60+35.6/3600});
const rise=p=>days.map(({day})=>Math.floor(new SolarTime(day,p).sunrise*60+480));
const refs=points.map(rise);
function stats(a,b){
 return [0,1,2,3].map(n=>a.filter((v,i)=>Math.abs(v-b[i])<=n).length);
}
const target=days.map(r=>r.clocks[1]),series=refs[0].map((_,i)=>Math.min(...refs.map(r=>r[i])));
assert.deepEqual(stats(series,target),[68,259,365,365]);
const trials=[];
for(const [index,s] of originals.entries()){
 for(let j=0;j<s.length;j++)for(const d of "0123456789"){
  if(d===s[j])continue;
  const p=point(s.slice(0,j)+d+s.slice(j+1));
  if(!p)continue;
  const test=rise(p).map((v,i)=>Math.min(v,refs[1-index][i],refs[2][i]));
  const hits=stats(test,target);
  trials.push({index,j,d,hits,p});
 }
}
trials.sort((a,b)=>b.hits[1]-a.hits[1]||b.hits[0]-a.hits[0]);
const top=trials[0],change=points.with(top.index,top.p);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const events=days.map(({date})=>[points,change].map(points=>calculateJakimZoneEvents({date,points})));
const six=keys.map((key,i)=>{
 const a=events.map(pair=>min(pair[0][key].time)),b=events.map(pair=>min(pair[1][key].time)),t=days.map(r=>r.clocks[i]);
 return {key,base:stats(a,t),test:stats(b,t),changed:b.filter((v,j)=>v!==a[j]).length,exactLost:b.filter((v,j)=>v!==t[j]&&a[j]===t[j]).length};
});
assert.deepEqual(six[1].test,top.hits);
const check=read(root+"jakim32/check.csv");
assert.equal(createHash("sha256").update(check).digest("hex"),"882c5090d696df566f83ac990f5304d64638548a8da72c28bc8e184896f597c0");
const rows=check.toString().trim().split("\n").map((line,i)=>{
 const [date,solo,early]=line.split(",");
 assert.equal(date,days[i].date);
 return [+solo,+early];
});
assert.equal(rows.length,days.length);
const single=rise(top.p);
const solo=stats(single,target);
const de421=stats(rows.map(v=>v[0]),target);
const de421Three=stats(rows.map(v=>v[1]),target);
const result={solo,de421,de421Three,count:trials.length,at99:trials.filter(t=>t.hits[1]>=362).length,perfect:trials.filter(t=>t.hits[1]===365).length,
 first:{point:top.index,digit:top.j,replacement:top.d,hits:top.hits},second:trials[1].hits,six};
console.log(result);
writeFileSync("site/calendar/review/selangor-digits.json",JSON.stringify(result,null,2)+"\n");
