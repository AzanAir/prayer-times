import {readFileSync as read} from "node:fs";
import {createHash} from "node:crypto";
import {minute} from "./moonsighting-calendar.mjs";
import {pathToFileURL} from "node:url";
const {calculatePrayerEvents:calc}=await import(pathToFileURL(process.argv[2]??"test-data/private/swarm/moon105/before/dist/index.js"));
import assert from "node:assert/strict";
export const catalogs=JSON.parse(read("../location-catalog/locations.json"));
const table=JSON.parse(read("site/calendar/review/moon104.json")).rows;
export const samples=table.map(r=>({...r,file:"test-data/private/swarm/moon"+(["7QE3N","RXJ9F"].includes(r.id)?"104/"+r.id+"-"+r.option:(85+r.option)+"/"+r.id)+".html"}));
export const hash=b=>createHash("sha256").update(b).digest("hex");
export function clocks(r){
 const html=read(r.file,"utf8");
 assert.equal(hash(html),r.sha256);
 assert.ok(html.includes("latitude is "+r.latitude+", the longitude is "+r.longitude+", and the timezone is "+r.timezone));
 assert.deepEqual([...html.matchAll(/<th>(.*?)<\/th>/g)].map(m=>m[1].trim()),[String(r.year),"Fajr","Sunrise","Dhuhr","Asr(S)","Asr(H)","Maghrib",r.option?"Isha(H)":"Isha"]);
 const cells=[...html.matchAll(/<td\b[^>]*>(.*?)<\/td>/gs)].map(t=>t[1].trim());
 assert.equal(cells.length,8*r.days);
 return Array.from({length:r.days},(_,i)=>cells.slice(i*8,i*8+8));
}
export function forecasts(r,madhab){
 const {year,latitude,longitude,timezone}=r;
 return Array.from({length:r.days},(_,i)=>{
 const date=new Date(Date.UTC(year,0,1+i)).toISOString().slice(0,10);
 const input={date,latitude,longitude,timezone,method:"moonsighting",madhab,moonsightingProfile:r.profiles[+(madhab==="hanafi")]};
 const a=calc(input);
 const p=calc({...input,madhab:"standard",moonsightingProfile:"method-2-previous-night"});
 const delta=p.fajr.utcMinute-a.fajr.utcMinute;
 const eligible=!a.sunrise.estimated&&!p.sunrise.estimated&&a.sunrise.utcMinute===p.sunrise.utcMinute;
 return {input,a,p,delta,eligible};
 });
}
export function diff(e,time){
 const end=minute(e.dhuhr.time)+1440*e.dhuhr.dayOffset;
 let ref=minute(time);
 if(ref>end+360)ref-=1440;
 return e.fajr.utcMinute-e.dhuhr.utcMinute+end-ref;
}
