// Exclusion study. Receive [date, six space-separated local 12h clocks] rows over stdin.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {calculatePrayerEvents} from "../dist/index.js";

const dir="site/calendar/review/";
const {sites,keys}=JSON.parse(readFileSync(dir+"gulf48.json"));
const {id,latitude,longitude,timezone,countryCode}=sites.find(s=>s.id==="WBTPP");
const point={id,latitude,longitude,timezone,countryCode};
const rows=JSON.parse(readFileSync(0,"utf8"));
const sha=value=>createHash("sha256").update(JSON.stringify(value)+"\n").digest("hex");
const digest=sha(rows);
assert.equal(digest,"34493e4ef10a8f3a08e99669340eca4fb2bff1146cb86c6e44b94032da1b465c");
const samples=[
 {start:"2020-04-24",days:30,url:"https://www.islam.gov.bh/files/emsakia2020e.pdf#page=3"},
 {start:"2021-01-14",days:15,url:"https://www.islam.gov.bh/wp-content/uploads/2020/09/1442pdf.pdf#page=62"}
];
const predictions=[];
let next=0;
for(const sample of samples){
 const hits=keys.map(()=>[0,0,0,0]),fajr18=[0,0,0,0],fajrDelta={},spanDelta={};
 for(let i=0;i<sample.days;i++){
  const [date,line]=rows[next++];
  assert.equal(date,new Date(Date.parse(sample.start)+86400000*i).toISOString().slice(0,10));
  assert.match(line,/^([1-9]|1[0-2]):[0-5]\d( (?:[1-9]|1[0-2]):[0-5]\d){5}$/);
  const target=line.split(" ").map((t,j)=>parseInt(t)*60+Number(t.slice(-2))+(j>2?720:0));
  assert.ok(target.every((v,j)=>!j||target[j-1]<v));
  assert.equal(target[5]-target[4],90);
  const clock=e=>e.utcMinute-Date.parse(date)/60000+180;
  const options={latitude,longitude,timezone,date};
  const gulf=calculatePrayerEvents({...options,method:"gulf"});
  const control=calculatePrayerEvents({...options,method:"qatar"});
  const times=keys.map(key=>clock(gulf[key]));
  const dawn=clock(control.fajr);
  predictions.push([date,times,dawn]);
  const delta=times[0]-target[0],span=times[1]-target[1]-delta;
  fajrDelta[delta]=(fajrDelta[delta]??0)+1;
  spanDelta[span]=(spanDelta[span]??0)+1;
  for(let tolerance=0;tolerance<=3;tolerance++){
   for(const [j,t] of times.entries()) hits[j][tolerance]+=+(Math.abs(t-target[j])<=tolerance);
   fajr18[tolerance]+=+(Math.abs(dawn-target[0])<=tolerance);
  }
 }
 Object.assign(sample,{hits,fajr18,fajrDelta,spanDelta});
}
assert.equal(next,rows.length);
const report={kind:"historical-contrast",eligible:false,point,keys,digest,engine:sha(predictions),samples};
writeFileSync(dir+"gulf67.json",JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify(samples));
