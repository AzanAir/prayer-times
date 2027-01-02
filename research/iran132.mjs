import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createCatalogCalculator} from "../dist/index.js";
const hash=x=>createHash("sha256").update(x).digest("hex");
const locations=import.meta.main
 ? JSON.parse(readFileSync("../location-catalog/locations.json"))
 : JSON.parse(readFileSync(new URL("../site/calendar/review/iran132.json",import.meta.url))).points;
const calc=createCatalogCalculator(locations);
const sites=locations.filter(p=>p.countryCode==="IR");
assert.equal(sites.length,42);
const rows=[];
export function predicted(id,date){
 const args={method:"tehran",date};
 const a=calc(id,args),b=calc(id,{...args,madhab:"hanafi"});
 for(const key of ["fajr","sunrise","dhuhr","maghrib","isha"])assert.deepEqual(a[key],b[key]);
 return [a.asr,b.asr,a.isha].map(e=>{
  assert.equal(e.dayOffset,0);
  assert.equal(e.estimated,false);
  const [h,m]=e.time.split(":").map(Number);
  return [e.utcMinute,Date.parse(date)/60000+h*60+m-e.utcMinute];
 });
}
if(import.meta.main){
 for(const {id,timezone} of sites){
  assert.equal(timezone,"Asia/Tehran");
  const raw=readFileSync("test-data/private/swarm/iran132/"+id+".json");
  const reference=JSON.parse(raw);
  assert.equal(Object.keys(reference).length,732);
  for(const year of [2020,2024]){
   const predictions=[],offsets={},hits=Array.from({length:3},()=>[0,0,0,0]);
   for(let i=0;i<366;i++){
    const date=new Date(Date.UTC(year,0,i+1)).toISOString().slice(0,10);
    const actual=predicted(id,date);
    predictions.push(actual);
    const r=reference[date];
    offsets[r[0][1]]=(offsets[r[0][1]]??0)+1;
    actual.forEach(([utc,offset],j)=>{
     assert.equal(offset,r[j][1],id+" "+date);
     for(let t=0;t<=3;t++)hits[j][t]+=+(Math.abs(utc-r[j][0])<=t);
    });
   }
   rows.push({id,year,offsets,hits,digest:hash(JSON.stringify(predictions)),reference:hash(raw)});
  }
 }
 const totals=[2020,2024].map(year=>{
  const years=rows.filter(r=>r.year===year);
  return {year,days:years.length*366,hits:years[0].hits.map((a,j)=>a.map((_,t)=>years.reduce((s,r)=>s+r.hits[j][t],0)))};
 });
 console.log(JSON.stringify(totals),rows[0].offsets);
 writeFileSync("site/calendar/review/iran132.json",JSON.stringify({points:sites.map(({id,latitude,longitude,timezone,countryCode})=>({id,latitude,longitude,timezone,countryCode})),events:["standardAsr","hanafiAsr","isha"],totals,rows})+"\n");
}
