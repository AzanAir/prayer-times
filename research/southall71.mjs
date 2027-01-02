import {calculatePrayerEvents,calculateLondonTimetableTrial} from "../dist/index.js";
import {reviewLondon} from "./london51.mjs";
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const bytes=readFileSync("test-data/private/swarm/southall71/rows.json");
const hash=b=>createHash("sha256").update(b).digest("hex");
assert.equal(hash(bytes),"0742e0fcc0aaaa5c34a5acf9d02f1578d20eb9603eeec9e75fef5d5d314b45f0");
const [data,dup]=JSON.parse(bytes);
assert.deepEqual(data,dup);
const year=[];
const report=reviewLondon(row=>year.push(row));
assert.deepEqual(report,JSON.parse(readFileSync("site/calendar/review/london51.json")));
const {keys,point,officePoint}=report;
const dates=data.map(([day,weekday,...times],i)=>{
 const date='2025-03-'+day.padStart(2,'0');
 assert.equal(+day,i+1);
 assert.equal(weekday,new Date(date).toUTCString().slice(0,3));
 const mosque=times.map((s,k)=>{assert.match(s,/^\d{1,2}:[0-5]\d$/);return (parseInt(s)%12+(k>=2?12:0))*60+Number(s.slice(-2))});
 assert.ok(mosque.every((v,j)=>j===0||v>mosque[j-1]));
 return {date,mosque};
});
const rows=[],exceptions=[];
const stamp=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/London",hour:"2-digit",hourCycle:"h23"});
for(const [name,source,site,column] of [["march",dates,point,"mosque"],["december",year.slice(-31),point,"mosque"],["year",year,point,"mosque"],["office",year,officePoint,"office"]]){
 const predictions=source.map(row=>{
  const date=row.date;
  const values=p=>keys.map(k=>p[k].utcMinute-Date.parse(date)/60000);
  const base=values(calculatePrayerEvents({...site,method:"mwl",date}));
  const london=values(calculateLondonTimetableTrial({date}));
  const keepAsr=london.map((v,k)=>k===3?base[k]:v);
  const close=london.map((v,k)=>Math.abs(v-base[k])<=1?base[k]:v);
  const hour=stamp.format(new Date(date+"T12:00Z"));
  assert.ok(hour==="12"||hour==="13");
  const offset=hour==="13"?60:0;
  if(name==="year")for(const [i,key] of keys.entries()){
   const delta=keepAsr[i]+offset-row.mosque[i];
   const before=base[i]+offset-row.mosque[i];
   if(Math.abs(delta)>3||Math.abs(delta)>Math.abs(before))
    exceptions.push({date,key,delta,before,officeDelta:keepAsr[i]+offset-row.office[i],elmDelta:keepAsr[i]+offset-row.ref[i]});
  }
  return {date,base,london,keepAsr,close,ref:row[column].map(v=>v-offset)};
 });
 const scores={};
 for(const m of ["base","london","keepAsr","close"]){
  scores[m]=keys.map((key,j)=>{
   const errors=predictions.map(d=>Math.abs(d[m][j]-d.ref[j]));
   const before=predictions.map(d=>Math.abs(d.base[j]-d.ref[j]));
   return {key,hits:[0,1,2,3].map(t=>errors.filter(e=>e<=t).length),lost:[0,1,2,3].map(t=>errors.filter((e,i)=>e>t&&before[i]<=t).length),worse:errors.filter((e,i)=>e>before[i]).length};
  });
  console.log(name,m,scores[m].map(r=>r.hits[3]).join("/"),scores[m].map(r=>r.lost[0]).join("/"),scores[m].map(r=>r.worse).join("/"));
 }
 rows.push({name,days:source.length,scores,digest:hash(JSON.stringify(predictions.map(({ref,...p})=>p)))});
}
writeFileSync("site/calendar/review/southall71.json",JSON.stringify({keys,point,officePoint,rows,exceptions})+"\n");
// Look for whole-row repeats across the year without altering any score.
const repeats=[];
for(const r of year){
 const misses=exceptions.filter(e=>e.date===r.date&&Math.abs(e.delta)>3);
 if(!misses.length)continue;
 assert.deepEqual(r.office,r.ref);
 const matches=year.filter(d=>d.office.every((v,k)=>v===r.mosque[k])).map(d=>d.date);
 const repeated=year.filter(d=>d.date!==r.date&&d.mosque.every((v,k)=>v===r.mosque[k])).map(d=>d.date);
 const early=[0,3,5,7,9].filter(i=>{
  const min=s=>Number(s.split(":")[0])*60+Number(s.split(":")[1]);
  return min(r.fields[i+1])<min(r.fields[i]);
 });
 repeats.push({date:r.date,misses:misses.map(e=>e.key),matches,repeated,early});
}
assert.equal(new Set(year.filter(r=>repeats.some(d=>d.date===r.date&&!d.matches.length)).map(r=>JSON.stringify(r.fields))).size,1);
writeFileSync("site/calendar/review/southall72.json",JSON.stringify({repeats})+"\n");
