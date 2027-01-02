import {readFileSync as read,writeFileSync as write} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents as calc,calculateMoscowTimetableTrial as trial} from "../dist/index.js";
import {predict,point,keys,times} from "./moscow110-plan.mjs";
const hash=b=>createHash("sha256").update(b).digest("hex");
const files={
 "moscow54/ru22.txt":"bf89b6485fc2fcb2a5a10ebffd59d3114380c2e825c17d718f1b3d42f29bf66d",
 "russia48/ru23.csv":"666313ef9032c2e5c3f6341456ca6e7d1a61f5cf90048a27ab95b0bea5f731d8",
 "russia51/2024.txt":"0c6526e737b1d151a05df2bd4824b6414ba10eb6510e9529e145a46aace8da55"
};
const [a,b,c]=Object.entries(files).map(([file,pin])=>{
 const bytes=read("test-data/private/swarm/"+file);
 assert.equal(hash(bytes),pin);return bytes.toString().trim().split("\n");
});
const toDate=t=>new Date(t).toISOString().slice(0,10);
const dateAt=(d,i)=>toDate(Date.parse(d)+86400000*i);
const input=new Map();
let repeats=0;
function add(date,cells){
 assert.equal(cells.length,6);
 const ref=cells.map(t=>{assert.match(t,/^[0-2]\d[0-5]\d$/);return Number(t.slice(0,2))*60+Number(t.slice(-2))});
 if(input.has(date)){assert.deepEqual(input.get(date),ref);repeats++;return;}
 input.set(date,ref);
}
a.forEach((s,i)=>add(dateAt("2022-04-01",i),s.split(" ")));
for(const s of b){const [date,...cells]=s.replaceAll(":","").split(",");add(date,cells)}
let day;
for(const s of c){
 if(s==="0501")break;
 if(s.length===4){day=Date.UTC(2024,+s.slice(0,2)-1,+s.slice(2));continue}
 add(toDate(day),s.split(" "));day+=86400000;
}
assert.equal(repeats,10);assert.equal(input.size,113);
const empty=()=>[0,0,0,0];
const rows=[];
for(const [start,days,url] of [
 ["2022-04-01",32,"https://t.me/DUM_RF/128"],
 ["2023-03-23",30,"https://www.mihrab.ru/images/news/Ramadan_2023.jpeg"],
 ["2024-03-11",51,"https://t.me/DUM_RF/2535"]]){
 const events=keys.map(key=>({key,point:empty(),raw:empty(),safe:empty(),max:0,worse:0}));
 const output=[];
 for(let i=0;i<days;i++){
  const date=dateAt(start,i),ref=input.get(date);
  const {base:original,raw}=predict(date,118);
  if(date.startsWith("2022")){
   const morning=times(calc({...point,date:"2022-04-24"}))[0];
   const night=times(calc({...point,date:"2022-04-26",highLatitude:"half"}))[5];
   raw[0]=i<23?original[0]:Math.min(morning-i+23,original[1]-120);
   raw[5]=i<25?original[5]+1:Math.max(night+i-24,original[4]+120);
  }
  const safe=raw.map((v,k)=>Math.abs(v-original[k])<=1?original[k]:v);
  assert.deepEqual(times(trial({date})),raw);
  assert.deepEqual(times(trial({date,mode:"retain-close"})),safe);
  output.push([date,original,raw,safe]);
  events.forEach((e,k)=>{
   const error=v=>Math.abs(v[k]-ref[k]);
   for(const [key,v] of Object.entries({point:original,raw,safe}))for(let t=0;t<=3;t++)e[key][t]+=+(error(v)<=t);
   e.max=Math.max(e.max,error(safe));e.worse+=+(error(safe)>error(original));
  });
 }
 assert.ok(events.every(e=>!e.worse&&e.max<=2));
 const digest=hash(JSON.stringify(output));
 rows.push({start,days,url,events,digest});
 console.log(start,["point","raw","safe"].map(k=>empty().map((_,t)=>events.reduce((a,e)=>a+e[k][t],0))));
}
write("site/calendar/review/moscow116.json",JSON.stringify({keys,files,repeats,rows},null,2)+"\n");
