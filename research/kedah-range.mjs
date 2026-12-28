// Recompute the zone differences from unrounded Asr rather than published clocks.
import {readFileSync as read, writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateJakimZoneEvents,explainPrayerEvents} from "../dist/index.js";
import refs from "./malaysia-jupem.json" with {type:"json"};
import controls from "./kedah-controls.json" with {type:"json"};
const [primary,archive,extra]=process.argv.slice(2);
const dms=([d,m,s])=>d+m/60+s/3600;
const mins=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5));
const samples=JSON.parse(read(new URL("../site/calendar/review/seasonal-controls.json",import.meta.url))).kedah;
const get=(year,zone)=>{
 if(year===2024||year===2026&&["KDH02","KDH05"].includes(zone))
  return read(primary+"/kedah"+year+".csv","utf8").trim().split("\n").map(line=>{
   const cells=line.split(",");
   return [cells[0],cells[1],+cells[zone==="KDH02"?11:17]];
  });
 const path=year===2026?archive+"/"+zone+"-direct.json":extra+"/"+zone+"-"+year+".json";
 const data=JSON.parse(read(path));
 assert.equal(data.zone,zone);
 return data.prayerTime.map((r,j)=>{
  const d=new Date(Date.UTC(year,0,j+1));
  assert.equal(r.date,[String(d.getUTCDate()).padStart(2,"0"),"Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis".split(" ")[d.getUTCMonth()],year].join("-"));
  return [d.toISOString().slice(0,10),r.hijri,mins(r.asr)];
 });
};
const cache=new Map();
function schedule(zone,date){
 const key=zone+date;
 if(cache.has(key))return cache.get(key);
 const points=(controls[zone]??refs[zone]).points.map(([a,b])=>({latitude:dms(a),longitude:dms(b)}));
 const seconds=Math.max(...points.map(point=>explainPrayerEvents({...point,date,method:"jakim",timezone:"Asia/Kuala_Lumpur"}).details.asr.baseUtcMs/1000));
 const value={seconds,time:mins(calculateJakimZoneEvents({date,points}).asr.time)};
 cache.set(key,value);
 return value;
}
const results=[];
for(const {zone,year,days,daily,trial} of samples){
 const rows=get(year,zone).map(([date,hijri,ref])=>{
  const base=schedule("KDH01",date),city=schedule(zone,date);
  return {date,month:hijri.slice(0,7),ref,base:base.time,city:city.time,delta:city.seconds-base.seconds};
 });
 assert.equal(rows.length,days);
 const stats={};
 for(const r of rows){
  const values=rows.filter(v=>v.month===r.month).map(v=>v.delta);
  const max=Math.max(...values),min=Math.min(...values);
  const near=Math.abs(max-Math.round(max/60)*60)>=29;
  const guard=near?r.city:r.base+Math.round(max/60);
  const trials={daily:r.city,guard,base:r.base,center:r.base+Math.round((max+min)/120),
   sign:min<0&&max>0?r.base:guard,wide:min<=-30&&max>=30?r.base:guard,
   conflict:Math.round(min/60)!==Math.round(max/60)?r.base:guard};
  for(const [key,value] of Object.entries(trials)){
   const v=stats[key]??={hit:[0,0,0,0],loss:[0,0,0,0],gain:[0,0,0,0]};
   for(let i=0;i<4;i++){
    const current=Math.abs(value-r.ref)<=i,old=Math.abs(r.city-r.ref)<=i;
    v.hit[i]+=+current;v.loss[i]+=+(old&&!current);v.gain[i]+=+(!old&&current);
   }
  }
 }
 assert.deepEqual(stats.daily.hit,daily);assert.deepEqual(stats.guard.hit,trial);
 results.push({zone,year,days,stats});
 console.log(zone,year,...Object.values(stats).map(x=>x.hit[0]+"/"+x.hit[1]));
}
writeFileSync(extra+"/range.json",JSON.stringify(results)+"\n");
