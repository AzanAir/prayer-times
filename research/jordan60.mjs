// Fixed 2–4 January 2026 set, same dates one year earlier, then the whole month.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {calculatePrayerEvents,calculateAmmanTimetableTrial} from "../dist/index.js";
const digests={};
function csv(file){
 const bytes=readFileSync("test-data/private/"+file+".csv");
 digests[file.split("/").at(-1)+".csv"]=createHash("sha256").update(bytes).digest("hex");
 return bytes.toString().trim().split(/\r?\n/).filter(s=>!s.startsWith("date,")).map(r=>r.split(","));
}
const clock=s=>{assert.match(s,/^07:[0-5]\d$/);return 420+Number(s.slice(-2));};
function month(name,year){
 const src=csv("swarm/jordan60/"+name);
 assert.equal(src.length,31);
 return new Map(src.map(([date,t],i)=>{
  assert.equal(date,year+"-01-"+String(i+1).padStart(2,"0"));
  return [date,clock(t)];
 }));
}
const ref=new Map([...month("jan25",2025),...month("jan26",2026)]);
// Page headed Tuesday 23 January, immediately before 21 January. Friday also says 23.
ref.delete("2026-01-20");
const solar=month("solar26",2026);
const main=csv("0.5.0/jordan/D4TZU");
const matched=main.map(([date,,t])=>{assert.equal(ref.get(date),clock(t));return date;});
const prior=[...csv("0.5.0/additional/jordan/amman-zarqa"),...csv("swarm/years47/jo25")].filter(([d])=>d.slice(5,7)==="01");
for(const [date,,t] of prior)assert.equal(ref.get(date),clock(t));
const place={method:"jordan",latitude:31.95522,longitude:35.94503,timezone:"Asia/Amman"};
const series=new Map([...ref.keys()].map(date=>[date,[
 clock(calculatePrayerEvents({...place,date}).sunrise.time),
 clock(calculatePrayerEvents({...place,date,latitude:31.98333,longitude:35.98333}).sunrise.time),
 clock(calculateAmmanTimetableTrial({date}).sunrise.time)
]]));
const empty=()=>[0,0,0,0];
function score(dates,target=ref){
 const r={days:dates.length,city:empty(),marka:empty(),trial:empty(),gain:empty(),loss:empty(),misses:[]};
 for(const date of dates){
  const [a,b,c]=series.get(date).map(t=>t-target.get(date));
  if(Math.abs(c)>3)r.misses.push([date,c]);
  assert.equal(b-c,6);
  for(let n=0;n<4;n++){
   const x=Math.abs(a)<=n,y=Math.abs(c)<=n;
   r.city[n]+=+x;r.marka[n]+=+(Math.abs(b)<=n);r.trial[n]+=+y;
   r.gain[n]+=+(!x&&y);r.loss[n]+=+(x&&!y);
  }
 }
 return r;
}
const dates=[...ref.keys()],jan25=dates.slice(0,31),jan26=dates.slice(31);
const physical=score(jan26,solar);
delete physical.misses;
const results={digests,dates,place,predictions:createHash("sha256").update(JSON.stringify([...series])).digest("hex"),
 main:score(matched),sameDates:score(matched.map(d=>d.replace("2026","2025"))),
 jan25:score(jan25),jan26:score(jan26),physical,
 additional:score(dates.filter(d=>!prior.some(([s])=>s===d))),
 primarySolarGap:matched.map(d=>solar.get(d)-ref.get(d)),
 yearDifference:jan26.map(d=>ref.get(d)-ref.get(d.replace("2026","2025"))),
 solarGap:jan26.map(d=>solar.get(d)-ref.get(d))};
writeFileSync("site/calendar/review/jordan60.json",JSON.stringify(results,null,2)+"\n");
