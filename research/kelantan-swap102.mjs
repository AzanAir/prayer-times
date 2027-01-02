import {readFileSync as read,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc,suggestJakimIshaZone as suggest} from "../dist/index.js";
const root="test-data/private/0.5.0/additional/";
const manifest=JSON.parse(read(root+"manifest.json"));
const minutes=s=>parseInt(s)*60+Number(s.slice(-2));
const rows=[];
for(const [zone,latitude,longitude,other] of [["KTN01",6.1254,102.2381,"KTN02"],["KTN02",5.7025,101.8432,"KTN01"]]){
 for(let year=2022;year<=2027;year++){
  const file="jakim/"+zone+"/"+year+".csv",raw=read(root+file);
  const sha256=createHash("sha256").update(raw).digest("hex");
  assert.equal(sha256,manifest.find(e=>e.file===file).sha256);
  const [header,...lines]=raw.toString().trim().split(/\r?\n/);
  assert.equal(header.split(",")[6],"isha");
  assert.equal(lines.length,year===2024?366:365);
  const r={zone,year,sha256,days:lines.length,correct:[0,0,0,0],swapped:[0,0,0,0],worse:0,better:0,peak:0};
  for(const [i,l] of lines.entries()){
   const [date,,,,,,isha,shift="0"]=l.split(",");
   assert.equal(shift,"0");assert.equal(Date.parse(date),Date.UTC(year,0,1+i));
   const o={date,latitude,longitude,timezone:"Asia/Kuala_Lumpur",countryCode:"MY",method:"jakim"};
   assert.equal(suggest(o),zone);
   const a=calc({...o,jakimIshaZone:zone}),b=calc({...o,jakimIshaZone:other});
   assert.deepEqual({...a,isha:b.isha},b);
   const [u,v]=[a,b].map(e=>Math.abs(minutes(e.isha.time)-minutes(isha)));
   for(let j=0;j<=3;j++){r.correct[j]+=+(u<=j);r.swapped[j]+=+(v<=j)}
   r.worse+=+(v>u);r.better+=+(v<u);r.peak=Math.max(v,r.peak);
  }
  rows.push(r);
 }
}
writeFileSync("site/calendar/review/kelantan-swap102.json",JSON.stringify({rows},null,2)+"\n");
for(const zone of ["KTN01","KTN02"]){
 const a=rows.filter(r=>r.zone===zone);
 for(const k of ["correct","swapped"])console.log(zone,k,[0,1,2,3].map(i=>a.reduce((n,r)=>n+r[k][i],0)));
 console.log(a.reduce((n,r)=>n+r.worse,0),a.reduce((n,r)=>n+r.better,0),Math.max(...a.map(r=>r.peak)));
}
