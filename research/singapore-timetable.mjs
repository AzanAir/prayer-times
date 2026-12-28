import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents as calc,calculateSingaporeTimetableTrial as trial} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
const links={
  "2024": [
    "https://isomer-user-content.by.gov.sg/48/5961f069-b088-42f2-878f-b226c84aa181/Prayer%20Timetable%202024.pdf",
    "https://isomer-user-content.by.gov.sg/48/18c40c0c-3f6d-4717-a0e3-6ea13c057533/Key%20Islamic%20Dates%202024.pdf"
  ],
  "2025": [
    "https://isomer-user-content.by.gov.sg/48/fd9dda10-fd78-42bb-8226-a6524f850d7a/Prayer%20Timetable%202025.pdf",
    "https://isomer-user-content.by.gov.sg/48/dfde2135-387e-4448-97b5-7a7a77068f46/Key%20Islamic%20Dates%202025.pdf"
  ],
  "2026": [
    "https://isomer-user-content.by.gov.sg/48/f989baef-c5eb-440e-b3bb-874626a0664e/Prayer%20timetable%202026.pdf",
    "https://isomer-user-content.by.gov.sg/48/6f89c0a6-757b-4c4e-ab89-d451aa6405db/Key%20Islamic%20dates%202026.pdf"
  ],
  "2027": [
    "https://isomer-user-content.by.gov.sg/48/01b5692f-0f2c-44cb-b2bb-dbae0d4c4583/Prayer%20Timetable%202027.pdf",
    "https://isomer-user-content.by.gov.sg/48/4a8d0536-8441-4a35-8903-4ce20905cf51/Takwim%202027_Final.pdf"
  ]
};
const pinned=[
 "f36706c0139b30e321dae47c8d17bb496fc60b491f5e80a0664465a4a50b168a",
 "f5303aab49c2ca63a87a111ea0c7f56dcec80d9ca68f1a79213d96d1b52bb6ce",
 "29bc957d27c4b69d1228cccfdd9dd31bfaae2b430737362b0ab49cc442ef268c",
 "5bc702b253ca2433c104978fed34b19bf4a5ab66f48c2ad9ebb11eec522d0f78"
];
const prior=JSON.parse(readFileSync(new URL("../site/calendar/review/iftar.json",import.meta.url)));
const read=f=>readFileSync(process.argv[2]+"/"+f+".csv","utf8");
const jpl=new Map(read("sgjpl").trim().split("\n").map(l=>l.split(",")));
assert.equal(jpl.size,1461);
const point={latitude:1.28967,longitude:103.85007};
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const counts=()=>keys.map(()=>[0,0,0]);
const minute=s=>parseInt(s)*60+Number(s.slice(-2));
function score(a,d){
 a[0]++;a[1]+=+(d===0);a[2]+=+(Math.abs(d)<=1);
}
const data=[];
for(let y=2024;y<=2027;y++){
 const file=read("sgverify"+y);
 assert.equal(createHash("sha256").update(file).digest("hex"),pinned[y-2024]);
 const calendar=prior[y];
 const r={id:"sgLocal"+y,sources:links[y],days:0,baseline:counts(),events:counts(),original:counts(),
  gained:0,lost:0,exactLost:0,originalExactLost:0,changes:0,minSeconds:0,maxSeconds:0,over60:0,
  janFebOthers:[0,0],calibration:[0,0],transfer:[0,0,0],remaining:[]};
 for(const line of file.trim().split("\n")){
  const [date,...values]=line.split(",");
  assert.equal(date,new Date(Date.UTC(y,0,1+r.days++)).toISOString().slice(0,10));
  const options={date,...point,method:"singapore",timezone:"Asia/Singapore"};
  const fasting=date.slice(5)>=calendar.start&&date.slice(5)<calendar.end;
  const raw=calc(options),up=calc({...options,singaporeProfile:fasting?"upward-iftar":"upward"});
  const result=trial({date});
  const yesterday=new Date(Date.parse(date)-86400000);
  const hint=Math.round(new SolarTime(yesterday,point).afternoon(1)*60)+480;
  const after=minute(up.asr.time)+Number(hint>minute(up.asr.time));
  const predicted=minute(result.asr.time);
  assert.equal(predicted,y===2025?after:minute(up.asr.time));
  score(r.transfer,after-minute(values[3]));
  const seconds=Math.round((predicted-Number(jpl.get(date)))*60000)/1000;
  assert.ok(Number.isFinite(seconds));assert.ok(Math.abs(seconds)<91);
  r.maxSeconds=Math.max(r.maxSeconds,seconds);r.minSeconds=Math.min(r.minSeconds,seconds);
  r.over60+=+(Math.abs(seconds)>60);
  r.changes+=+(up.asr.time!==result.asr.time);
  if(date.slice(5,7)<="02"){
   const previous=calc({...options,date:yesterday.toISOString().slice(0,10),singaporeProfile:"upward"});
   for(const i of [1,2,5])for(const [j,test] of [up,previous].entries())
    r.janFebOthers[j]+=+(minute(test[keys[i]].time)===minute(values[i]));
   r.calibration[0]+=+(minute(up.asr.time)===minute(values[3]));
   r.calibration[1]+=+(minute(previous.asr.time)===minute(values[3]));
  }
  for(const [i,k] of keys.entries()){
   const ref=minute(values[i]);
   const a=minute(raw[k].time)-ref,b=minute(up[k].time)-ref,c=minute(result[k].time)-ref;
   score(r.original[i],a);score(r.baseline[i],b);score(r.events[i],c);
   if(Math.abs(b)>1)r.remaining.push([date,k,b,c,seconds]);
   r.gained+=+(Math.abs(b)>1&&Math.abs(c)<=1);
   r.lost+=+(Math.abs(b)<=1&&Math.abs(c)>1);
   r.exactLost+=+(b===0&&c!==0);
   r.originalExactLost+=+(a===0&&c!==0);
  }
 }
 assert.deepEqual(r.baseline,calendar.events);
 console.log(y,r.events.map(x=>x[2]),r.changes,r.exactLost,r.originalExactLost,r.janFebOthers,r.calibration,r.transfer,r.maxSeconds,r.over60,r.remaining);
 data.push(r);
}
writeFileSync(new URL("../site/calendar/review/singapore-timetable.json",import.meta.url),JSON.stringify(data,null,2)+"\n");
