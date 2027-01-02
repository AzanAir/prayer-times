import {readFileSync as read,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc,suggestJakimIshaZone as suggest} from "../dist/index.js";
const root="test-data/private/0.5.0/";
const load=file=>JSON.parse(read(root+file));
const additional=load("additional/manifest.json");
const hash=b=>createHash("sha256").update(b).digest("hex");
const meta=read(root+"jakim/manifest.json");
assert.equal(hash(meta),load("manifest.json").methods.jakim.sha256);
const entries=JSON.parse(meta).entries;
const options=({latitude,longitude,timezone},date)=>({latitude,longitude,timezone,date,method:"jakim",countryCode:"MY"});
const catalog=JSON.parse(read("../location-catalog/locations.json"));
assert.equal(catalog.length,8490);
const ids=catalog.filter(p=>suggest({...options(p,"2026-03-15"),countryCode:p.countryCode})).map(p=>p.id);
assert.deepEqual(ids,["PLL9H"]);
const minutes=t=>parseInt(t)*60+Number(t.slice(-2));
const rows=[];
for(const year of [2022,2023,2024,2025,2026,2027]){
 const r={year,days:0,suggested:0,base:[0,0,0,0],selected:[0,0,0,0],worse:0,hashes:[]};
 for(const {point,file,sha256} of entries){
  const zone=suggest(options(point,year+"-01-01"));
  if(!zone && year!==2026)continue;
  const path=year===2026?"jakim/"+file:"additional/jakim/"+point.id+"/"+year+".csv";
  const bytes=read(root+path);
  assert.equal(hash(bytes),year===2026?sha256:additional.find(v=>"additional/"+v.file===path).sha256);
  r.hashes.push(hash(bytes));
  const [header,...lines]=bytes.toString().trim().split(/\r?\n/);
  assert.equal(header.split(",")[6],"isha");
  assert.equal(lines.length,year===2024?366:365);
  for(const [i,line] of lines.entries()){
   const [date,,,,,,isha,shift="0"]=line.split(",");
   assert.equal(shift,"0");assert.equal(Date.parse(date),Date.UTC(year,0,1+i));
   const o=options(point,date),code=suggest(o);
   assert.equal(code,zone);
   if(code){assert.equal(code,point.id);r.suggested++}
   const a=calc(o),b=code?calc({...o,jakimIshaZone:code}):a;
   assert.deepEqual({...a,isha:b.isha},b);
   const [x,y]=[a,b].map(e=>Math.abs(minutes(e.isha.time)-minutes(isha)));
   for(let j=0;j<=3;j++){r.base[j]+=+(x<=j);r.selected[j]+=+(y<=j)}
   r.days++;r.worse+=+(y>x);
  }
 }
 console.log(year,r.days,r.suggested,r.base,r.selected,r.worse);
 rows.push(r);
}
writeFileSync("site/calendar/review/kelantan91.json",JSON.stringify({ids,rows},null,2)+"\n");
