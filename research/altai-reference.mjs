// Fixed comparison of two civil clock interpretations, separate from verified-clocks.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateDiyanetEstimate} from "../dist/index.js";
const path=name=>new URL("../site/calendar/review/"+name+".json",import.meta.url);
const read=file=>JSON.parse(readFileSync(file));
const p=read(new URL("../../location-catalog/locations.json",import.meta.url)).find(v=>v.id==="AP9XQ");
assert.deepEqual([p.countryCode,p.latitude,p.longitude,p.timezone],["MN",46.37222,96.25833,"Asia/Ulaanbaatar"]);
const {old,current,num,noon,url}=read(process.argv[2])[p.id];
assert.equal(num,15521);
assert.deepEqual(current,old);
assert.equal(current.length,365);
const {sites,summary}=read(path("verified-clocks"));
assert.ok(!sites.some(s=>s.id===p.id));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>keys.map(()=>[365,0,0,0,0]);
const raw=empty(),alternate=empty();
const minute=value=>parseInt(value)*60+Number(value.slice(-2));
let sameInstant=0;
for(const [i,[date,...clocks]] of current.entries()){
 assert.equal(date,new Date(Date.UTC(2027,0,1+i)).toISOString().slice(0,10));
 assert.ok(Math.abs(minute(clocks[2])+60-noon[i])<=1);
 const calc=timezone=>calculateDiyanetEstimate({...p,timezone,date,diyanetProfile:"world",polar:"seasonal"});
 const east=calc(p.timezone),west=calc("Asia/Hovd");
 keys.forEach((key,j)=>{
  assert.equal(east[key].utcMinute,west[key].utcMinute);
  sameInstant++;
  for(const [event,offset,row] of [[east[key],480,raw[j]],[west[key],420,alternate[j]]]){
   assert.equal(event.dayOffset,0);
   assert.equal(event.utcMinute-Date.parse(date)/60000+offset,minute(event.time));
   const delta=event.utcMinute-(Date.parse(date)/60000+minute(clocks[j])-offset);
   for(let n=0;n<4;n++)row[n+1]+=+(Math.abs(delta)<=n);
  }
 });
}
assert.deepEqual(raw,read(path("annual-clock-refresh")).sites.find(s=>s.id===p.id).current);
const scenarios={};
for(const code of ["MN","AS","world"]){
 const verified=summary[code].verified;
 const interpreted=verified.map((row,j)=>row.map((count,k)=>count+alternate[j][k]-raw[j][k]));
 scenarios[code]={verified,interpreted};
}
const result={id:p.id,url,year:2027,raw,alternate,sameInstant,scenarios};
writeFileSync(path("altai-reference"),JSON.stringify(result)+"\n");
console.log(alternate);
for(const [k,s] of Object.entries(scenarios))console.log(k,s.interpreted.map(r=>(100*r[2]/r[0]).toFixed(2)));
