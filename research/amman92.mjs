// Indexed Al Iftaa Amman panels. Distinct from Awqaf, even on overlapping dates.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents,calculateAmmanTimetableTrial} from "../dist/index.js";
import ministry from "../site/calendar/review/amman75.json" with {type:"json"};
const pins={
 "jordan51/iftaa.json":"ab12c98997c7a83adabb075a9afb67d6c266eafff8d61e16aa12d7d6678be278",
 "jordan75/records.json":"79d1e15f8eef7b65cd7ee45db1ec8134ce89c057d4f0720176a7bbf18c1286d9",
 "amman92/spring.json":"2f1e4738c5d8dd473664d5e26d5314e926b43408ccd8199d7ceb611742075224",
 "amman92/autumn.json":"6f0b72971b41ad207fa143ca32c8ca7837d71d5944af0708c43b530ed6b40de2",
};
const hash=b=>createHash("sha256").update(b).digest("hex");
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const dates=new Map(),urls={},added=[];
const minute=t=>{assert.match(t,/^([01]\d|2[0-3]):[0-5]\d$/);return parseInt(t)*60+Number(t.slice(-2))};
let repeats=0;
for(const [file,pin] of Object.entries(pins)){
 const raw=readFileSync("test-data/private/swarm/"+file);
 assert.equal(hash(raw),pin);
 for(const {date,url,snippet,clocks} of JSON.parse(raw)){
  assert.ok(["https://www.aliftaa.jo","https://aliftaa.jo"].includes(new URL(url).origin));
  assert.equal(new Date(date).toISOString().slice(0,10),date);
  const local=(snippet?[...snippet.matchAll(/#### (\S+)\s+(\d\d:\d\d)/g)].map(m=>m[2]):clocks)
    .map((t,i)=>minute(t)+(file.startsWith("jordan")&&i>2?720:0));
  assert.ok(local.every((v,i)=>v<1440&&(!i||v>local[i-1])));
  if(file.startsWith("amman92"))assert.equal(local.length,6);
  const prior=dates.get(date)??[];
  assert.deepEqual(local.slice(0,prior.length),prior);
  repeats+=prior.length;
  if(local.length>prior.length){
   dates.set(date,local);urls[date]=url;
   if(file.startsWith("amman92"))added.push([date,prior.length]);
  }
 }
}
const empty=()=>[0,0,0,0];
const group=()=>keys.map(key=>({key,n:0,base:empty(),trial:empty(),worse:0,lost:empty()}));
const all=group(),fresh=group(),forecasts=[],misses=[];
const starts=new Map(added);
for(const date of [...dates.keys()].sort()){
 const source=dates.get(date);
 assert.equal(source.length,6);
 const values=e=>keys.map(k=>minute(e[k].time)+1440*e[k].dayOffset);
 const base=values(calculatePrayerEvents({...ministry.station,date})),trial=values(calculateAmmanTimetableTrial({date}));
 forecasts.push({date,base,trial});
 source.forEach((v,i)=>{
  const a=Math.abs(v-base[i]),b=Math.abs(v-trial[i]);
  if(b>1)misses.push([date,keys[i],trial[i]-v]);
  for(const s of [all[i],...(i>=starts.get(date)?[fresh[i]]:[])]){
   s.n++;s.worse+=+(b>a);
   for(let j=0;j<=3;j++){
    s.base[j]+=+(a<=j);s.trial[j]+=+(b<=j);s.lost[j]+=+(a<=j&&b>j);
   }
  }
 });
}
const datesOut=forecasts.map(p=>p.date);
const summary={pins,urls,dates:datesOut,added,repeats,all,fresh,misses,digest:hash(JSON.stringify(forecasts)),shared:datesOut.filter(d=>ministry.dates.includes(d))};
console.log(datesOut.length,added.length,repeats,summary.shared.length,misses);
for(const r of all)console.log(r.key,r.base,r.trial,r.worse,r.lost);
console.log(fresh.map(r=>[r.n,...r.trial]));
writeFileSync("site/calendar/review/amman92.json",JSON.stringify(summary,null,2)+"\n");
