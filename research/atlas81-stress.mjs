// Sensitivity only. The mirror has no year and uses a fixed UTC+1 scale.
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculatePrayerEvents,explainPrayerEvents} from "../dist/index.js";
import {moroccoCatalog} from "../dist/morocco-catalog.js";
import cities from "./calculator-cities.json" with {type:"json"};
const read=(key,digest)=>{
 const bytes=readFileSync("test-data/private/swarm/morocco47/"+key+".json");
 assert.equal(createHash("sha256").update(bytes).digest("hex"),digest);
 return JSON.parse(bytes);
};
const names=read("cities","5f98c42a998415b9dbef81803293b864e83ee9ef5c51a06b24548e14b8ad7c03");
const archive=read("grouped","9eaa743ea983d11477f3308185d525095488ed1af55f039e0bb344c06a090c13").prayers;
const srtm=JSON.parse(readFileSync("site/calendar/review/atlas46.json")).moroccoSrtm.sites;
const report={};
for(const p of cities.filter(c=>c.countryCode==="MA"&&c.id!=="GCXB9")){
 const matches=names.filter(r=>r.names.ar===p.city.split(" ·")[0]);
 assert.equal(matches.length,1);
 const id=matches[0]._id;
 const dip=Math.acos(6371000/(6371000+srtm[p.id].height))*180/Math.PI;
 for(let i=0;i<366;i++){
  const date=new Date(Date.UTC(2020,0,i+1)).toISOString().slice(0,10);
  const [,m,d]=date.split("-").map(Number);
  const ref=archive[id+"_"+m+"_"+d];
  assert.deepEqual([ref.city,ref.month,ref.day],[id,m,d]);
  const target=Date.parse(date)/60000+parseInt(ref.chorouq)*60+Number(ref.chorouq.slice(3))-60;
  const point={...p,date,timezone:"Etc/GMT-1",method:"morocco"};
  const a=Math.min(calculatePrayerEvents(point).sunrise.utcMinute,calculatePrayerEvents({...point,moroccoHorizon:{east:dip,west:0}}).sunrise.utcMinute);
  const fit=explainPrayerEvents({...point,moroccoHorizon:{east:moroccoCatalog[p.id][4],west:0}});
  const r=fit.details.sunrise;
  const b=Math.abs(r.baseUtcMs+(r.adjustmentMinutes-a)*60000)>60000?fit.events.sunrise.utcMinute:a;
  const key=["DJF","MAM","JJA","SON"][Math.floor((m%12)/3)];
  const g=report[key]??={days:0,a:[0,0,0,0],b:[0,0,0,0],lost:[0,0,0,0],worse:0};
  g.days++;
  if(Math.abs(b-target)>Math.abs(a-target))g.worse++;
  for(let k=0;k<=3;k++){
   if(Math.abs(a-target)<=k)g.a[k]++;
   if(Math.abs(b-target)<=k)g.b[k]++;
   else if(Math.abs(a-target)<=k)g.lost[k]++;
  }
 }
}
assert.equal(Object.values(report).reduce((s,g)=>s+g.days,0),5124);
console.log(report);
