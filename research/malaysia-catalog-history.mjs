// Inputs are the same e-Solat exports and Selangor transcriptions as the zone studies.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents,calculateJakimCatalogTrial} from "../dist/index.js";
import sources from "./selangor-history.json" with {type:"json"};
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url)));
const catalog=read("../../location-catalog/locations.json");
const kelantan=read("../site/calendar/review/kelantan-years.json");
const selangor=read("../site/calendar/review/selangor-history.json");
const hash=b=>createHash("sha256").update(b).digest("hex");
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const counts=()=>keys.map(()=>[0,0,0,0]);
const output=[];
for(const [id,zone,start] of [["D2ZTF","SGR03",2023],["PLL9H","KTN01",2022]]){
 const location=catalog.find(p=>p.id===id);
 for(let year=start;year<=2024;year++){
  const days=(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000;
  let rows,url,prior;
  if(zone==="SGR03"){
   const code="zone3-"+year%100;
   const csv=readFileSync(process.argv[2]+"/"+code+".csv");
   assert.equal(hash(csv),sources[code].digest);
   url=sources[code].url;
   rows=csv.toString().trim().split("\n").map(line=>{
    const [date,...values]=line.split(",");
    return [date,...values.map(Number)];
   });
   prior=selangor.find(r=>r.id===code).events.map(c=>c.slice(1));
  }else{
   const source=JSON.parse(readFileSync(process.argv[3]+"/KTN01-"+year+"-01-01.json"));
   assert.equal(source.zone,zone);
   assert.equal(source.status,"OK!");
   url="https://www.e-solat.gov.my/";
   rows=source.prayerTime.map((r,j)=>{
    const date=new Date(Date.UTC(year,0,1+j));
    assert.equal(r.date,String(date.getUTCDate()).padStart(2,"0")+"-"+"Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis".split(" ")[date.getUTCMonth()]+"-"+year);
    return [date.toISOString().slice(0,10),...keys.map(k=>{
     const time=r[k==="sunrise"?"syuruk":k];
     assert.match(time,/^([01]\d|2[0-3]):[0-5]\d:00$/);
     return Number(time.slice(0,2))*60+Number(time.slice(3,5));
    })];
   });
   const previous=kelantan.find(r=>r.zone===zone&&r.year===year);
   assert.equal(hash(JSON.stringify(rows)),previous.sha256);
   prior=previous.events.map(c=>c.slice(0,2));
  }
  assert.equal(rows.length,days);
  const r={id,zone,year,name:location.city,url,days,city:counts(),trial:counts(),gain:0,lost:0,exactLost:0,misses:[]};
  rows.forEach(([date,...refs],j)=>{
   const midnight=Date.UTC(year,0,1+j);
   assert.equal(date,new Date(midnight).toISOString().slice(0,10));
   assert.equal(refs.length,6);
   const city=calculatePrayerEvents({...location,date,method:"jakim"});
   const {events:trial,zone:selected}=calculateJakimCatalogTrial({location,date});
   assert.equal(selected,zone);
   keys.forEach((key,i)=>{
    const delta=e=>e[key].utcMinute-midnight/60000+480-refs[i];
    const a=delta(city),b=delta(trial);
    assert.ok(Number.isInteger(a)&&Number.isInteger(b));
    for(const [scores,d] of [[r.city,a],[r.trial,b]])
     scores[i].forEach((_,m)=>scores[i][m]+=+(Math.abs(d)<=m));
    r.gain+=+(Math.abs(a)>1&&Math.abs(b)<=1);
    r.lost+=+(Math.abs(a)<=1&&Math.abs(b)>1);
    r.exactLost+=+(a===0&&b!==0);
    if(Math.abs(b)>1)r.misses.push([date,key,a,b]);
   });
  });
  assert.deepEqual(r.trial.map(c=>c.slice(0,2)),prior);
  console.log(zone,year,r.gain,r.lost,r.exactLost,r.misses);
  output.push(r);
 }
}
writeFileSync(new URL("../site/calendar/review/malaysia-catalog-history.json",import.meta.url),JSON.stringify(output)+"\n");
