// External check of Asr(S) only. Never pool twilight options or reuse city-years.
import {readFileSync,readdirSync} from "node:fs";
import {pathToFileURL} from "node:url";
import assert from "node:assert/strict";
import {minute} from "./moonsighting-calendar.mjs";
import {calculatePrayerEvents as after} from "../dist/index.js";
import rows from "../site/calendar/review/moon85.json" with {type:"json"};
const {calculatePrayerEvents:before}=await import(pathToFileURL(process.argv[2]));
const sites=JSON.parse(readFileSync("../location-catalog/locations.json"));
const dir=process.argv[3];
const result={sites:0,observed:0,changed:0,base:[0,0,0,0],now:[0,0,0,0],worse:[]};
for(const file of readdirSync(dir).filter(v=>/^[A-Z0-9]{5}\.html$/.test(v))){
 const id=file.slice(0,5);
 if(rows.some(r=>r.id===id))continue;
 const {latitude,longitude,timezone}=sites.find(s=>s.id===id);
 const html=readFileSync(dir+"/"+file,"utf8");
 assert.ok(html.includes("latitude is "+latitude+", the longitude is "+longitude+", and the timezone is "+timezone),id);
 assert.deepEqual([...html.matchAll(/<th>(.*?)<\/th>/g)].map(m=>m[1].trim()),["2027","Fajr","Sunrise","Dhuhr","Asr(S)","Maghrib","Isha(S)"]);
 const days=[...html.matchAll(/<tr\b[^>]*>(.*?)<\/tr>/gs)].map(m=>[...m[1].matchAll(/<td\b[^>]*>(.*?)<\/td>/gs)].map(t=>t[1].trim())).filter(r=>r.length);
 assert.equal(days.length,365);
 result.sites++;
 for(const [i,line] of days.entries()){
  const d=new Date(Date.UTC(2027,0,1+i)),date=d.toISOString().slice(0,10);
  assert.equal(line[0].replace(/\s+/g," "),d.toUTCString().replace(/^(\w+), (\d+) (\w+) .*/,"$3 $2 $1"));
  if(line[4]==="-----")continue;
  const input={date,latitude,longitude,timezone,method:"moonsighting",madhab:"standard",moonsightingProfile:"general-standard"};
  const a=before(input).asr,b=after(input).asr;
  result.observed++;
  if(a.utcMinute!==b.utcMinute)result.changed++;
  const diff=e=>Math.abs(minute(e.time)+e.dayOffset*1440-minute(line[4]));
  const x=diff(a),y=diff(b);
  if(y>x)result.worse.push([id,date,x,y]);
  for(let k=0;k<4;k++){
   if(x<=k)result.base[k]++;
   if(y<=k)result.now[k]++;
  }
 }
}
console.log(result);
