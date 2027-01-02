import {readFileSync as read,writeFileSync as write} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {minute} from "./moonsighting-calendar.mjs";
import {calculatePrayerEvents as calc} from "../dist/index.js";
const dir="test-data/private/swarm/moon112/";
const hash=x=>createHash("sha256").update(x).digest("hex");
const catalog=JSON.parse(read("../location-catalog/locations.json"));
const plan=JSON.parse(read(dir+"plan.json"));
const solar=JSON.parse(read(dir+"de421.json"));
const out=[],general=new Map();
for(const entry of plan){
 const {id,year,option,prediction}=entry;
 const point=catalog.find(r=>r.id===id);
 const {latitude,longitude,timezone}=point;
 const prefix=dir+id+option;
 const data=read(prefix+".json");
 assert.equal(hash(data),prediction);
 const saved=JSON.parse(data);
 const html=read(prefix+".html","utf8");
 assert.ok(html.includes("latitude is "+latitude+", the longitude is "+longitude+", and the timezone is "+timezone));
 assert.deepEqual([...html.matchAll(/<th>(.*?)<\/th>/g)].map(m=>m[1].trim()),[String(year),"Fajr","Sunrise","Dhuhr","Asr(S)","Asr(H)","Maghrib",option?"Isha(S)":"Isha"]);
 const rows=[...html.matchAll(/<tr\b[^>]*>(.*?)<\/tr>/gs)].map(m=>[...m[1].matchAll(/<td\b[^>]*>(.*?)<\/td>/gs)].map(t=>t[1].trim())).filter(r=>r.length);
 const days=(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000;
 assert.equal(rows.length,days);assert.equal(saved.length,days);
 if(!option)general.set(id,rows);
 const tally=()=>Array.from({length:7},()=>[0,0,0,0]);
 const result={...point,...entry,sha256:hash(html),days,base:tally(),matched:tally(),worse:Array(7).fill(0),differences:[0,0,0,0]};
 for(const [i,row] of rows.entries()){
  const d=new Date(Date.UTC(year,0,i+1)),date=d.toISOString().slice(0,10);
  assert.equal(row.length,8);
  assert.equal(row[0].replace(/\s+/g," "),d.toUTCString().replace(/^(\w+), (\d+) (\w+) .*/,"$3 $2 $1"));
  const other=general.get(id)[i];
  assert.deepEqual(row.slice(0,7),other.slice(0,7));
  const diff=Math.abs(minute(row[7])-minute(other[7]));
  const q={latitude,longitude,timezone,date,method:"moonsighting"};
  const pair=mode=>{
   const a=calc({...q,moonsightingProfile:mode?(option?"method-2":"general-standard"):undefined});
   const h=calc({...q,madhab:"hanafi",moonsightingProfile:mode?(option?"red-hanafi":"method-0"):undefined});
   assert.deepEqual({...a,asr:h.asr},h);
   return [a.fajr,a.sunrise,a.dhuhr,a.asr,h.asr,a.maghrib,a.isha];
  };
  const b=pair(false),m=pair(true);
  assert.deepEqual([date,...m.map(e=>e.utcMinute)],saved[i]);
  for(let t=0;t<=3;t++)result.differences[t]+=+(diff>t);
  for(const [j,clock] of row.slice(1).entries()){
   const error=e=>Math.abs(minute(e.time)-minute(clock));
   const a=error(b[j]),z=error(m[j]);
   for(let t=0;t<=3;t++){
    result.base[j][t]+=+(a<=t);result.matched[j][t]+=+(z<=t);
   }
   result.worse[j]+=+(a<z);
  }
 }
 console.log(id,option,result.matched.map(v=>v[1]),result.worse,result.differences);
 assert.ok(result.matched.every(c=>c[1]===days));
 assert.ok(result.worse.every(n=>n===0));
 if(!option){
  result.solar=[[0,0],[0,0]];
  assert.equal(solar[id].length,1826);
  for(const [i,pair] of solar[id].entries()){
   const date=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10);
   const v=calc({latitude,longitude,timezone,date,method:"moonsighting",moonsightingProfile:"general-standard"});
   for(const [j,key] of ["dhuhr","maghrib"].entries()){
    const err=Math.abs(v[key].utcMinute-pair[j]);
    assert.ok(err<=1);
    result.solar[j][err]++;
   }
  }
  console.log(id,result.solar);
 }
 out.push(result);
}
write("site/calendar/review/moon112.json",JSON.stringify(out,null,2)+"\n");
