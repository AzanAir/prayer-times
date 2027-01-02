import {readFileSync as read} from "node:fs";
import {samples,clocks} from "./moon105-plan.mjs";
import {minute} from "./moonsighting-calendar.mjs";
import assert from "node:assert/strict";
const archive=JSON.parse(read("site/calendar/review/moon106.json")).rows;
export const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
export const sets=archive.map(r=>{
 const file=r.focus?"106/"+r.id+"-"+r.year+(r.option?"-white":"")+".html":"105/"+r.id+"-"+r.option+".html";
 return {...r,file:samples.find(p=>p.sha256===r.sha256)?.file??"test-data/private/swarm/moon"+file};
});
export const error=(event,t)=>t==="-----"?null:Math.abs(((minute(event.time)-minute(t)+2160)%1440)-720);
export function* days(r,madhab){
 const {year,latitude,longitude,timezone,option}=r;
 const hanafi=madhab==="hanafi";
 const data=clocks(r);
 for(const [i,d] of data.entries()){
  const date=new Date(Date.UTC(year,0,1+i)).toISOString().slice(0,10);
  assert.equal(d[0].replace(/\s+/g," "),new Date(date).toUTCString().replace(/^(\w+), (\d+) (\w+) .*/,"$3 $2 $1"));
  const q={latitude,longitude,timezone,date,method:"moonsighting",madhab,moonsightingProfile:hanafi?"method-"+option:option?"white-standard":"general-standard"};
  yield {q,ref:[d[1],d[2],d[3],d[hanafi?5:4],d[6],d[7]]};
 }
}
