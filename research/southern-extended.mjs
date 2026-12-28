import {readFileSync as read, writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
import {twilightCrossing,refinedCrossing} from "../dist/dawn-crossing.js";
const folder=process.argv[2];
const input=(name,hash)=>{
 const data=read(folder+"/"+name+".csv");
 assert.equal(createHash("sha256").update(data).digest("hex"),hash);
 return data.toString().trim().split(/\r?\n/).map(line=>line.split(","));
};
const old=input("old","97f75475e3d2fb8821e76e5e211a5b3d51b0f17fd88c5d13d29c894c29a6c27f");
const jpl=input("jpl","63e638331f7f5b39cf66df0afe92796cb020abcbba10175a5ac8efc9dee26471");
const py=input("py","80c3800464267f99cde4a7db823a25e0db2067b2236f837a0169021833970293");
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const sites=JSON.parse(read(new URL("../../location-catalog/locations.json",import.meta.url))).filter(p=>p.latitude< -48);
assert.equal(sites.length,3);
const report={first:2025,last:2036,days:0,complete:0,estimated:0,changes:[0,0],oldGap:1440,gap:1440,oldJump:0,jump:0,
 references:{},refined:[],officialComparisons:0};
for(const p of sites){
 let previous,prior;
 for(let i=0;i<4383;i++){
  const day=Date.UTC(2025,0,1)/86400000+i,date=new Date(day*86400000).toISOString().slice(0,10);
  const index=report.days++;
  const [id,d,complete,...values]=old[index],before=values.map(Number);
  for(const row of [old[index],py[index],jpl[index]])assert.deepEqual(row.slice(0,2),[p.id,date]);
  const options={...p,date,diyanetProfile:"world",polar:"seasonal"};
  const result=calc({...options,diyanetSouthernTwilight:"last-dawn"});
  const after=keys.map(k=>result[k].utcMinute-day*1440);
  assert.ok(after.every((v,n)=>Number.isInteger(v)&&(!n||v>after[n-1])));
  if(previous){
   report.gap=Math.min(report.gap,1440+after[0]-previous[5]);
   report.oldGap=Math.min(report.oldGap,1440+before[0]-prior[5]);
   report.jump=Math.max(report.jump,Math.abs(after[5]-previous[5]));
   report.oldJump=Math.max(report.oldJump,Math.abs(before[5]-prior[5]));
  }
  previous=after;prior=before;
  assert.deepEqual(after.slice(1,5),before.slice(1,5));
  if(complete==="1"){
   report.complete++;
   assert.deepEqual(result,calc(options));assert.deepEqual(after,before);
   continue;
  }
  assert.throws(()=>calc(options),/local_prayer_unresolved/);
  report.estimated++;
  for(const [j,k] of [0,5].entries()){
   const key=keys[k],direct=twilightCrossing(day,p.latitude,p.longitude,key);
   report.changes[j]+=+(before[k]!==after[k]);
   const trial=refinedCrossing(day,p.latitude,p.longitude,key);
   if(direct.status!=="uncertain")assert.deepEqual(trial,direct);
   for(const [name,value] of [["jpl",jpl[index][2+j]],["ephem",py[index][k+2]]]){
    const scores=report.references[name]??=[0,1].map(()=>({n:0,old:0,within:0,exact:0,loss:0,spurious:0}));
    const s=scores[j];
    if(!value){s.spurious+=+(trial.status==="crossing");continue;}
    s.n++;
    const ref=Math.round(Number(value));
    const a=direct.status==="crossing"&&Math.abs(before[k]-ref)<=1;
    const b=trial.status==="crossing"&&Math.abs(after[k]-ref)<=1;
    s.old+=+a;s.within+=+b;s.loss+=+(a&&!b);s.exact+=+(b&&after[k]===ref);
   }
   if(direct.status==="uncertain"&&trial.status==="crossing"){
    report.refined.push({id,date,key,delta:after[k]-before[k]});
   }
  }
 }
}
assert.equal(report.days,old.length);
console.log(report);
writeFileSync(new URL("../site/calendar/review/southern-extended.json",import.meta.url),JSON.stringify(report)+"\n");
