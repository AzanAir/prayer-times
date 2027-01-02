import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents,calculateAmmanTimetableTrial} from "../dist/index.js";

const sha=x=>createHash("sha256").update(x).digest("hex");
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=s=>60*Number(s.slice(0,2))+Number(s.slice(-2));
export function predictions(){
  return Array.from({length:30},(_,i)=>{
    const date=new Date(Date.UTC(2026,1,19+i)).toISOString().slice(0,10);
    const minutes=e=>keys.map(k=>minute(e[k].time)+1440*e[k].dayOffset);
    return {date,city:minutes(calculatePrayerEvents({date,latitude:31.95522,longitude:35.94503,timezone:"Asia/Amman",method:"jordan"})),
      sunrise:minutes(calculateAmmanTimetableTrial({date,mode:"sunrise-only"})),
      pair:minutes(calculateAmmanTimetableTrial({date,mode:"two-point"}))};
  });
}
if(import.meta.main){
 const read=name=>readFileSync("test-data/private/swarm/"+name);
 const source=sha(read("amman7/aau.png"));
 assert.equal(source,"df09102a4957c4ade985d75bf0bbbf15b77347c54b45ecd7299e692c9fedf88e");
 const parse=name=>read("amman7/"+name+"129.txt").toString().trim().split(/\r?\n/).map(line=>{
   assert.match(line,/^([01]\d|2[0-3])[0-5]\d( ([01]\d|2[0-3])[0-5]\d){5}$/);
   const times=line.split(" ").map(minute);
   assert.ok(times.every((v,k)=>!k||times[k-1]<v));
   return times;
 });
 const original=parse("first");
 assert.equal(original.length,30);
 assert.deepEqual(original,parse("second"));
 assert.deepEqual(original.map(r=>r[1]),JSON.parse(read("amman62/visual.json")).university);
 const values=predictions();
 const prior=JSON.parse(read("amman7/report.json")).filter(r=>r.university);
 assert.equal(prior.length,10);
 for(const r of prior)assert.equal(original[values.findIndex(v=>v.date===r.date)][4],minute(r.university));
 const results={};
 for(const mode of ["city","sunrise","pair"]){
   results[mode]=keys.map((event,j)=>{
     const errors=values.map((v,i)=>v[mode][j]-original[i][j]);
     const worse=errors.filter((d,i)=>Math.abs(d)>Math.abs(values[i].city[j]-original[i][j])).length;
     return {event,hits:[0,1,2,3].map(t=>errors.filter(d=>Math.abs(d)<=t).length),min:Math.min(...errors),max:Math.max(...errors),worse};
   });
   console.log(mode,results[mode].map(r=>[...r.hits,r.min,r.max,r.worse].join(" ")));
 }
 const report={source,transcript:sha(JSON.stringify(original)),digest:sha(JSON.stringify(values)),days:30,rechecked:40,results};
 writeFileSync("site/calendar/review/amman129.json",JSON.stringify(report,null,2)+"\n");
}
