// Offline replay of dual Asr tables. Inputs remain private.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {calculatePrayerEvents as calc} from "../dist/index.js";
import {minute} from "./moonsighting-calendar.mjs";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const sites=JSON.parse(readFileSync("../location-catalog/locations.json"));
const plan=[["5ZFPR",2024],["5U7J7",2025],["UDYLU",2026],["2TPD2",2024],["6V2MH",2026],["5RY4W",2025]];
const pins={
  "5ZFPR-2024-1": "27bf0ff5c171298fb90158f1ce7e85840ce41477a535f62772fcc41832fb688d",
  "5ZFPR-2024-2": "45009f6ecc0f617d2833990d5d769e56e87bd4bc37c0f76e9e0b6685a4f3b0e2",
  "5U7J7-2025-1": "ebd0edc79e66e65259f73510386d19a1f73668d2d8e9d7044a98eef42631ea5e",
  "5U7J7-2025-2": "171704cfba13c3c9d7f17919c76b29b82d0b214a0a6a0f1e06c28e27bdcbfe2e",
  "UDYLU-2026-1": "9ae26a6357afed66e48e2ab9239605feee9b3ce38d873f12c3d42213839d529e",
  "UDYLU-2026-2": "b140079038daa4078f8a3a162f66be992b37bc3c2a299408bf4d9ddbeac40e4f",
  "2TPD2-2024-1": "f8c9beb44788f8209cd4ed21e3cf59e0fcf641fe97b628276abccea362031024",
  "2TPD2-2024-2": "e6f41dd17c96d3168d5cdc1f813e58cce708fcbd44b3eabf3dfd1b7187254510",
  "6V2MH-2026-1": "88187aa6503167ddc1e1bb2fe06b180bdf331c5be4a51b82ad215613bbdc9ee2",
  "6V2MH-2026-2": "545252f20c2bdd0fe124532b3bd3e22221035987f319fd2860ecd9560dec835b",
  "5RY4W-2025-1": "5eda7635af8944c46652690d726f741d182207fbd144eea5d01a4b780573fb36",
  "5RY4W-2025-2": "ce82665e8652af6f0df567c8ad53af161643cf027a60a2c0d7a19f09a5f380bb"
};
const sha=()=>createHash("sha256");
const blank=()=>keys.map(()=>[0,0,0,0]);
const modes=["white-standard","method-1","method-2","red-hanafi"];
const totals=modes.map(()=>blank()),rows=[];
for(const [id,year] of plan){
 const {city,latitude,longitude,timezone}=sites.find(p=>p.id===id);
 let first;
 for(const method of [1,2]){
  const url="https://www.moonsighting.com/praytable.php?year="+year+"&tz="+timezone+"&lat="+latitude+"&lon="+longitude+"&method="+method+"&both=true&time=0";
  const html=readFileSync("test-data/private/swarm/moon70/"+id+"-"+year+"-"+method+".html","utf8");
  assert.ok(html.includes("latitude is "+latitude+", the longitude is "+longitude+", and the timezone is "+timezone));
  assert.deepEqual([...html.matchAll(/<th>(.*?)<\/th>/g)].map(m=>m[1].trim()),[String(year),"Fajr","Sunrise","Dhuhr","Asr(S)","Asr(H)","Maghrib",method===1?"Isha(H)":"Isha(S)"]);
  const days=[...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(m=>[...m[1].matchAll(/<td\b[^>]*>(.*?)<\/td>/gs)].map(t=>t[1].trim())).filter(r=>r.length);
  assert.equal(days.length,(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000);
  if(method===1)first=days;
  const stats={id,city,latitude,longitude,timezone,year,method,url,sha256:sha().update(html).digest("hex"),days:days.length,rollovers:0,results:[blank(),blank()],misses:[]};
  assert.equal(stats.sha256,pins[id+"-"+year+"-"+method]);
  const predicted=sha();
  if(method===2)stats.ishaDifference=[0,0,0,0];
  for(const [i,[day,...clocks]] of days.entries()){
   const d=new Date(Date.UTC(year,0,1+i)),date=d.toISOString().slice(0,10);
   assert.equal(day.replace(/\s+/g," "),d.toUTCString().replace(/^(\w+), (\d+) (\w+) .*/,"$3 $2 $1"));
   assert.equal(clocks.length,7);
   assert.deepEqual(days[i].slice(0,-1),first[i].slice(0,-1));
   const c=clocks.map(minute);
   if(c[6]<c[5]){assert.ok(c[6]<180&&c[5]>=1080&&c[6]<c[0]);c[6]+=1440;stats.rollovers++;}
   assert.ok(c.every((v,k)=>!k||v>c[k-1]),id+" "+date);
   if(method===2){
    let white=minute(first[i][7]);
    if(white<c[5])white+=1440;
    for(let t=0;t<=3;t++)stats.ishaDifference[t]+=+(Math.abs(white-c[6])>t);
   }
   for(const h of [0,1]){
    const idx=2*(method-1)+h;
    const p=calc({method:"moonsighting",date,latitude,longitude,timezone,moonsightingProfile:modes[idx],madhab:h?"hanafi":"standard"});
    const reference=[c[0],c[1],c[2],c[3+h],c[5],c[6]];
    for(const [k,key] of keys.entries()){
     const v=p[key],err=minute(v.time)+1440*v.dayOffset-reference[k];
     predicted.update(v.utcMinute+"\n");
     if(Math.abs(err)>1)stats.misses.push({date,h,key,err});
     for(let t=0;t<=3;t++)if(Math.abs(err)<=t){stats.results[h][k][t]++;totals[idx][k][t]++;}
    }
   }
  }
  stats.predicted=predicted.digest("hex");
  rows.push(stats);
  console.log(id,year,method,stats.rollovers,stats.misses.length,stats.misses.slice(0,2));
 }
}
writeFileSync("site/calendar/review/moon70.json",JSON.stringify({keys,modes,totals,rows})+"\n");
