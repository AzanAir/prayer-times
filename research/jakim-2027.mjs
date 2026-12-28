// Offline only. Arguments: duration exports, independent solar CSVs, state PDF extracts.
import {readFileSync as read, writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {join} from "node:path";
import {calculatePrayerEvents,calculateJakim2027Trial,calculateJakim2027CatalogTrial} from "../dist/index.js";
import federal from "./malaysia-years.json" with {type:"json"};
import districts from "./selangor-2027.json" with {type:"json"};
import ids from "./malaysia-ids.json" with {type:"json"};
const [path,solar,extracts]=process.argv.slice(2);
const points=JSON.parse(read(new URL("../site/calendar/jakim.json",import.meta.url))).points;
const catalog=JSON.parse(read(new URL("../../location-catalog/locations.json",import.meta.url)));
const digest=x=>createHash("sha256").update(x).digest("hex");
const fields=["fajr","syuruk","dhuhr","asr","maghrib","isha"];
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5));
const months="Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis".split(" ");
const counts=()=>keys.map(()=>[0,0,0,0]);
const output=[];
for(const [zone,,latitude,longitude,timezone] of points){
 const source=JSON.parse(read(join(path,zone+"-2027-01-01.json")));
 assert.equal(source.zone,zone);
 assert.equal(source.periodType,"duration");
 assert.equal(source.status,"OK!");
 assert.equal(source.prayerTime.length,365);
 const reminder={};
 const rows=source.prayerTime.map((r,j)=>{
  const d=new Date(Date.UTC(2027,0,1+j)),date=d.toISOString().slice(0,10);
  assert.equal(r.date,date.slice(-2)+"-"+months[d.getUTCMonth()]+"-2027");
  assert.match(r.imsak,/^([01]\d|2[0-3]):[0-5]\d:00$/);
  const gap=minute(r.fajr)-minute(r.imsak);
  reminder[gap]=(reminder[gap]??0)+1;
  return [date,...fields.map(k=>{
   assert.match(r[k],/^([01]\d|2[0-3]):[0-5]\d:00$/);
   return minute(r[k]);
  })];
 });
 const comparisons=zone==="SGR01"?districts.map(d=>[d.area,d]):
   zone==="WLY01"?[["direct-wly27",federal.wly27]]:zone==="WLY02"?[["direct-lbn27",federal.lbn27]]:[];
 const state=comparisons.map(([file,meta])=>{
   const bytes=read(join(extracts,file+".csv"));
   assert.equal(digest(bytes),meta.digest);
   const other=bytes.toString().trim().split(/\r?\n/).map(s=>s.split(","));
   assert.equal(other.length,365);
   const exact=keys.map(()=>0);
   rows.forEach(([date,...values],i)=>{
    assert.equal(other[i][0],date);
    values.forEach((v,j)=>exact[j]+=+(Number(other[i][j+1])===v));
   });
   return {area:meta.area??zone,source:meta.source??meta.url,exact};
 });
 const matched=state.filter(r=>r.exact.every(n=>n===365));
 if(state.length)assert.equal(matched.length,1,zone);
 const area=matched[0]?.area??zone;
 if(zone==="SGR01")assert.equal(area,"hulu-selangor");
 const reference=read(join(solar,"solar27-"+zone+".csv"),"utf8").trim().split(/\r?\n/).map(s=>s.split(","));
 assert.equal(reference.length,365);
 const trial=counts(),baseline=counts(),physical=counts(),lost=counts(),gained=counts(),misses=[];
 const locations=catalog.filter(p=>ids[p.id]?.zone===zone);
 for(const [j,[date,...values]] of rows.entries()){
  assert.equal(reference[j][0],date);
  const a=calculatePrayerEvents({method:"jakim",latitude,longitude,timezone,date});
  const b=calculateJakim2027Trial({date,area});
  for(const location of locations)assert.deepEqual(calculateJakim2027CatalogTrial({date,location}),{area,events:b});
  for(const [i,key] of keys.entries()){
   assert.equal(b[key].dayOffset,0);
   const raw=Number(reference[j][i+1]);
   assert.ok(Number.isFinite(raw));
   const delta=minute(b[key].time)-values[i];
   const diff=minute(a[key].time)-values[i];
   const py=(i===1?Math.floor(raw):Math.ceil(Math.floor(raw*60)/60))-values[i];
   if(Math.abs(delta)>1)misses.push({date,key,delta,py});
   for(let m=0;m<=3;m++){
    const before=Math.abs(diff)<=m,after=Math.abs(delta)<=m;
    baseline[i][m]+=+before;trial[i][m]+=+after;physical[i][m]+=+(Math.abs(py)<=m);
    lost[i][m]+=+(before&&!after);gained[i][m]+=+(!before&&after);
   }
  }
 }
 console.log(zone,area,trial.map(r=>r[1]).join("/"),physical.map(r=>r[1]).join("/"),locations.length);
 output.push({zone,area,reminder,ids:locations.map(p=>p.id),state,digest:digest(JSON.stringify(rows)),trial,physical,baseline,lost,gained,misses});
}
writeFileSync(new URL("../site/calendar/review/jakim-2027.json",import.meta.url),JSON.stringify(output,null,2)+"\n");
