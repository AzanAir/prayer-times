import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateAmmanTimetableTrial} from "../dist/index.js";
const root="test-data/private/";
const prior=JSON.parse(readFileSync("site/calendar/review/jordan48.json"));
const rows=new Map(),keys=prior.events;
const digest="781bb49cb814e141ad84be45c825e3c45dd988356cef667d7535bd71a71ca762";
const minute=s=>{assert.match(s,/^\d\d:\d\d$/);return parseInt(s)*60+Number(s.slice(-2));};
function load(file,sha){
 const bytes=readFileSync(root+file+".csv");
 assert.equal(createHash("sha256").update(bytes).digest("hex"),sha);
 const added=[];
 for(const raw of bytes.toString().trim().split(/\r?\n/)){
  const [date,...cells]=raw.split(",");
  if(date==="date")continue;
  const values=cells.slice(0,6).map(minute);
  assert.equal(values.length,6);
  if(rows.has(date))assert.deepEqual(rows.get(date),values);
  else {rows.set(date,values);added.push(date)}
 }
 return added;
}
for(const file of ["0.5.0/additional/jordan/amman-zarqa","swarm/years47/jo25","swarm/jordan48/spring"]){
 load(file,prior.digests[file.split("/").pop()]);
}
const fresh=load("swarm/jordan52/paired",digest);
assert.equal(fresh.length,7);
const report={digest,keys,fresh,pairedDays:18,withinOne:keys.map(()=>0),exceptions:[],newTrial:keys.map(()=>[0,0,0,0])};
for(let i=0;i<18;i++){
 const date=new Date(Date.UTC(2025,1,17+i)).toISOString().slice(0,10);
 const a=rows.get(date),b=rows.get("2026"+date.slice(4));
 const trial=calculateAmmanTimetableTrial({date});
 keys.forEach((key,j)=>{
  const change=b[j]-a[j],error=minute(trial[key].time)-a[j];
  if(Math.abs(change)<=1)report.withinOne[j]++;
  else report.exceptions.push({md:date.slice(5),key,change});
  if(fresh.includes(date))for(let t=0;t<=3;t++)report.newTrial[j][t]+=+(Math.abs(error)<=t);
 });
}
console.log(report);
writeFileSync("site/calendar/review/jordan52.json",JSON.stringify(report,null,2)+"\n");
