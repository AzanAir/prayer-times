import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {londonSolar} from "../dist/london.js";
import {calculateLondonTimetableTrial} from "../dist/index.js";
import {reviewLondon} from "./london51.mjs";

const rows=[];
const report=reviewLondon(r=>rows.push(r));
const base="site/calendar/review/";
assert.deepEqual(report,JSON.parse(readFileSync(base+"london51.json")));
const equal=(a,b)=>a.join("|")===b.join("|");
const anomalies=[];
const groups=new Map();
for(const {date,mosque} of rows){
 const key=mosque.join("|");
 if(!groups.has(key))groups.set(key,[]);
 groups.get(key).push(date);
}
for(const {date,mosque,fields,office,ref} of rows){
 if(equal(mosque,ref))continue;
 const matching=key=>rows.filter(r=>r.date!==date&&r[key]&&equal(r[key],key==="fields"?fields:mosque)).map(r=>r.date);
 anomalies.push({date,officeAgrees:equal(office,ref),otherSouthall:matching("mosque"),
  otherElm:matching("ref"),sameEleven:fields?matching("fields"):null});
}
const repeated=[...groups.values()].filter(g=>g.length>1);
// Isolate the solar equation change from the 2027 two-minute allowance.
const archive="test-data/private/swarm/";
const somers=readFileSync(archive+"london54/rows.json");
assert.equal(createHash("sha256").update(somers).digest("hex"),JSON.parse(readFileSync(base+"london54.json")).digest);
const elm=JSON.parse(readFileSync(archive+"years47/london.json")).elm2026;
const asr=[];
for(const data of [JSON.parse(somers).somers,elm]){
 for(const madhab of ["standard","hanafi"]){
  const year=Number(data[0][0].slice(0,4));
  const scores=Array.from({length:4},()=>({current:0,noon:0,lost:0,gained:0}));
  assert.equal(data.length,365);
  for(const [index,row] of data.entries()){
   const start=Date.UTC(year,0,index+1);
   const date=new Date(start).toISOString().slice(0,10);
   assert.equal(row[0],date);
   const e=calculateLondonTimetableTrial({date,madhab}).asr;
   const civil=Number(e.time.slice(0,2))*60+Number(e.time.slice(3))+1440*e.dayOffset;
   const dst=civil-(e.utcMinute-start/60000);
   assert.ok(dst===0||dst===60);
   const candidate=londonSolar(start,madhab==="hanafi").asr-2+dst;
   const reference=row[madhab==="hanafi"?5:4];
   for(const [t,score] of scores.entries()){
    const current=Math.abs(civil-reference)<=t,noon=Math.abs(candidate-reference)<=t;
    score.current+=+current;score.noon+=+noon;
    score.lost+=+(current&&!noon);score.gained+=+(noon&&!current);
   }
  }
  asr.push({year,madhab,scores});
 }
}
const result={year:2026,days:rows.length,repeated,anomalies,asr};
writeFileSync(base+"london60.json",JSON.stringify(result,null,2)+"\n");
console.log(repeated,anomalies.map(a=>[a.date,a.officeAgrees,a.otherElm.join(),a.sameEleven.length]));
