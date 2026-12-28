// Inputs are local. Each year is counted once, even when two publishers agree.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {calculateJakimCatalogTrial,calculatePrayerEvents} from "../dist/index.js";
import sources from "./malaysia-years.json" with {type:"json"};
import history from "../site/calendar/review/malaysia-years.json" with {type:"json"};
import pairs from "../site/calendar/review/selangor-paired.json" with {type:"json"};
const catalog=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url)));
assert.equal(catalog.length,8490);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const counts=()=>keys.map(()=>[0,0,0,0]);
const minute=s=>parseInt(s)*60+Number(s.slice(3,5));
function read(name,digest){
 const bytes=readFileSync(process.argv[2]+"/"+name);
 assert.equal(createHash("sha256").update(bytes).digest("hex"),digest);
 return bytes.toString().trim().split(/\r?\n/).map(s=>s.split(","));
}
const output=[];
for(const [id,zone,tag] of [["5U7J7","WLY01","wly"],["SLKGC","WLY02","lbn"]]){
 const location=catalog.find(p=>p.id===id);
 for(let year=2020;year<=2024;year++){
  const code=tag+String(year).slice(2);
  const {digest,url}=sources[code];
  const rows=read((tag==="wly"?"jakim":"federal13")+"/direct-"+code+".csv",digest);
  const prior=history.find(r=>r.id==="my"+code);
  const days=(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000;
  assert.equal(rows.length,days);
  const national=tag==="wly"?read("jakim/WLY01-"+year+".csv",pairs.years.find(r=>r.year===year).digests[1]):null;
  if(national){
   assert.deepEqual(national.shift(),["date",...keys]);
   assert.equal(national.length,days);
  }
  const r={id,zone,year,url,days,city:counts(),trial:counts(),gain:0,lost:0,exactLost:0,misses:[],national:national?counts():null,disagreements:national?keys.map(()=>0):null};
  for(const [i,[date,...values]] of rows.entries()){
   assert.equal(date,new Date(Date.UTC(year,0,i+1)).toISOString().slice(0,10));
   assert.equal(values.length,6);
   if(national)assert.equal(national[i][0],date);
   const city=calculatePrayerEvents({...location,method:"jakim",date});
   const trial=calculateJakimCatalogTrial({location,date});
   assert.equal(trial.zone,zone);
   keys.forEach((key,k)=>{
    const ref=Number(values[k]);
    assert.ok(Number.isInteger(ref)&&ref>0&&ref<1440);
    const a=minute(city[key].time)-ref,b=minute(trial.events[key].time)-ref;
    assert.equal(trial.events[key].dayOffset,0);
    const record=(scores,d)=>scores[k].forEach((_,m)=>scores[k][m]+=+(Math.abs(d)<=m));
    record(r.city,a);
    record(r.trial,b);
    if(national){
     const n=minute(national[i][k+1]);
     r.disagreements[k]+=+(n!==ref);
     record(r.national,b+ref-n);
    }
    r.gain+=+(Math.abs(a)>1&&Math.abs(b)<=1);
    r.lost+=+(Math.abs(a)<=1&&Math.abs(b)>1);
    r.exactLost+=+(a===0&&b!==0);
    if(Math.abs(b)>1)r.misses.push([date,key,a,b]);
    assert.equal(prior.geometry[k][2],days);
   });
  }
  assert.deepEqual(r.trial.map(c=>[days,c[0],c[1]]),prior.events);
  output.push(r);
  console.log(code,r.gain,r.lost,r.exactLost,r.misses,r.disagreements,r.national?.map(c=>days-c[1]));
 }
}
writeFileSync(new URL("../site/calendar/review/malaysia-federal.json",import.meta.url),JSON.stringify(output)+"\n");
