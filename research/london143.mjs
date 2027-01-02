// Fixed 2026 twilight model. Neither PDF nor web rows are shipped.
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateLondonTimetableTrial as london,calculatePrayerEvents as prayer} from "../dist/index.js";
const hashes={};
function read(name,digest){
 const raw=readFileSync("test-data/private/swarm/london143/"+name);
 assert.equal(createHash("sha256").update(raw).digest("hex"),digest);
 hashes[name]=digest;
 return JSON.parse(raw);
}
const days=read("elm.json","29bf1f7399823dc280eac6069349610229e13b6e7e42cecd6ab804ec52fcb717");
const web=read("elm-web.json","87eab4d379f9cbc4d5df470f6648fe9f21ea32ce68647e8c633ad111696a55e6");
assert.equal(days.length,365);
assert.equal(web.length,32);
assert.deepEqual(days.slice(79,111).map(row=>[row[0],row[1],row[6]]),web);
const zeros=()=>[0,0,0,0];
const events=["fajr","sunrise","dhuhr","asr","hanafi","maghrib","isha"].map(key=>({key,base:zeros(),trial:zeros(),lost:zeros(),max:0,outside:[]}));
const report={hashes,days:days.length,webDays:web.length,events,checks:{}};
for(const [i,[date,...clocks]] of days.entries()){
 assert.equal(date,new Date(Date.UTC(2023,0,1+i)).toISOString().slice(0,10));
 assert.equal(clocks.length,7);
 const options={date,method:"mwl",timezone:"Europe/London",latitude:51.5073,longitude:-0.12755};
 const base=prayer(options),trial=london({date});
 const minute=e=>parseInt(e.time)*60+Number(e.time.slice(3));
 const deltas=events.map((r,j)=>{
  const hanafi=r.key==="hanafi";
  const a=minute(hanafi?prayer({...options,madhab:"hanafi"}).asr:base[r.key])-clocks[j];
  const b=minute(hanafi?london({date,madhab:"hanafi"}).asr:trial[r.key])-clocks[j];
  r.max=Math.max(r.max,Math.abs(b));
  if(Math.abs(b)>1)r.outside.push([date,b]);
  for(let k=0;k<=3;k++){
   if(Math.abs(a)<=k)r.base[k]++;
   if(Math.abs(b)<=k)r.trial[k]++;
   else if(Math.abs(a)<=k)r.lost[k]++;
  }
  return b;
 });
 if(["2023-02-28","2023-03-26","2023-10-29"].includes(date))report.checks[date]=deltas;
}
for(const r of events)console.log(r.key,r.base.join("/"),r.trial.join("/"),r.lost.join("/"),r.max,r.outside.slice(0,3));
console.log(report.checks);
writeFileSync("site/calendar/review/london143.json",JSON.stringify(report,null,2)+"\n");
