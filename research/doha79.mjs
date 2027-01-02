import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {createCatalogCalculator,calculateDohaTimetableTrial} from "../dist/index.js";
import pins from "./doha79-pins.json" with {type:"json"};
const root="test-data/private/swarm/";
const sha=b=>createHash("sha256").update(b).digest("hex");
const ref=new Map();
function add(date,v){
 assert.ok(v.length===6&&v.every((n,i)=>Number.isInteger(n)&&n>=0&&n<1440&&(!i||n>v[i-1])));
 assert.equal(v[5]-v[4],90);
 if(ref.has(date))assert.deepEqual(ref.get(date),v,date);
 ref.set(date,v);
}
for(const [file,pin] of Object.entries(pins)){
 const bytes=readFileSync(root+file);
 assert.equal(sha(bytes),pin);
 if(file.endsWith(".json")){
  for(const row of JSON.parse(bytes))add(...row.slice(-2));
 }else if(file.endsWith(".csv")){
  for(const line of bytes.toString().trim().split(/\r?\n/)){
   const [date,...clocks]=line.split(",");
   add(date,clocks.map(s=>{assert.match(s,/^\d\d?:[0-5]\d$/);return parseInt(s)*60+Number(s.slice(-2))}));
  }
 }
}
assert.equal(ref.size,708);
const solar=JSON.parse(readFileSync(root+"doha79/transit.json"));
const {point}=JSON.parse(readFileSync("site/calendar/review/qatar50.json"));
const catalog=createCatalogCalculator([point]);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>[0,0,0,0];
const groups=[];
const engine=[];
for(const [i,[date,clocks]] of [...ref].sort().entries()){
 assert.equal(date,new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10));
 const year=date<"2025-06-26"?1446:date<"2026-06-16"?1447:1448;
 if(groups.at(-1)?.year!==year)groups.push({year,start:date,n:0,solarDelta:[],events:keys.map(key=>({key,base:empty(),trial:empty(),lost:empty(),worse:0}))});
 const r=groups.at(-1);
 r.end=date;r.n++;
 const values=e=>keys.map(k=>e[k].utcMinute-Date.parse(date)/60000+180);
 const base=values(catalog(point.id,{method:"qatar",date})),trial=values(calculateDohaTimetableTrial({date}));
 engine.push([date,base,trial]);
 assert.ok(Number.isFinite(solar[date]));
 r.solarDelta.push((clocks[2]-solar[date])*60);
 r.events.forEach((s,k)=>{
  const a=Math.abs(base[k]-clocks[k]),b=Math.abs(trial[k]-clocks[k]);
  s.worse+=+(b>a);
  for(let n=0;n<4;n++){
   s.base[n]+=+(a<=n);s.trial[n]+=+(b<=n);s.lost[n]+=+(a<=n&&b>n);
  }
 });
}
for(const r of groups){
 const d=r.solarDelta;
 r.solarDelta=[Math.min(...d),d.reduce((a,b)=>a+b)/d.length,Math.max(...d)].map(v=>+v.toFixed(2));
 console.log(r.year,r.n,r.solarDelta,r.events[2]);
}
writeFileSync("site/calendar/review/doha79.json",JSON.stringify({keys,point,groups,digest:sha(JSON.stringify(engine))})+"\n");
