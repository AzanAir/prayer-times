// One observation per zone and day. Catalog comparisons are paired, never pooled as distinct timetables.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {join} from "node:path";
import {calculatePrayerEvents,calculateJakim2027Trial,calculateJakim2027CatalogTrial,calculateJakimZoneEvents} from "../dist/index.js";
import refs from "./malaysia-jupem.json" with {type:"json"};
import ids from "./malaysia-ids.json" with {type:"json"};
const [path,solar,...preview]=process.argv.slice(2);
const catalog=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url)));
assert.equal(catalog.length,8490);
const zones="JHR03 JHR04 KDH01 NGS03 PHG02 PRK02 PRK05 PRK06 SBH01 SBH04 SWK02 SWK04 SWK06".split(" ");
const fields=["fajr","syuruk","dhuhr","asr","maghrib","isha"];
const keys=["fajr","sunrise",...fields.slice(2)];
const counts=()=>keys.map(()=>[0,0,0,0]);
const minute=v=>{
 assert.match(v,/^([01]\d|2[0-3]):[0-5]\d:00$/);
 return parseInt(v)*60+Number(v.slice(3,5));
};
const months="Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis".split(" ");
const dms=([d,m,s])=>d+m/60+s/3600;
const output=[];
for(const zone of preview.length?preview:zones){
 assert.ok(zones.includes(zone));
 const points=refs[zone].points.map(([a,b])=>({latitude:dms(a),longitude:dms(b)}));
 const source=JSON.parse(readFileSync(join(path,zone+"-2027-01-01.json")));
 assert.equal(source.zone,zone);
 assert.equal(source.periodType,"duration");
 assert.equal(source.status,"OK!");
 assert.equal(source.prayerTime.length,365);
 const independent=readFileSync(join(solar,"solar27-"+zone+".csv"),"utf8").trim().split(/\r?\n/).map(s=>s.split(","));
 assert.equal(independent.length,365);
 const locations=catalog.filter(p=>ids[p.id]?.zone===zone);
 assert.ok(locations.length);
 const pairs=locations.map(({id})=>({id,baseline:counts(),lost:counts(),gained:counts()}));
 const trial=counts(),physical=counts(),misses=[];
 const rows=source.prayerTime.map((r,j)=>{
  const d=new Date(Date.UTC(2027,0,1+j)),date=d.toISOString().slice(0,10);
  assert.equal(r.date,date.slice(-2)+"-"+months[d.getUTCMonth()]+"-2027");
  assert.equal(independent[j][0],date);
  const local=e=>e.utcMinute-d.getTime()/60000+480;
  const events=calculateJakimZoneEvents({date,points});
  if(!preview.length)assert.deepEqual(calculateJakim2027Trial({date,area:zone}),events);
  const city=locations.map(location=>{
   if(!preview.length)assert.deepEqual(calculateJakim2027CatalogTrial({date,location}),{area:zone,events});
   return calculatePrayerEvents({...location,date,method:"jakim"});
  });
  return [date,...fields.map((field,i)=>{
   const key=keys[i],ref=minute(r[field]),delta=local(events[key])-ref;
   const astro=Number(independent[j][i+1]);
   assert.ok(Number.isFinite(astro));
   const py=(i===1?Math.floor(astro):Math.ceil(Math.floor(astro*60)/60))-ref;
   if(Math.abs(delta)>1||Math.abs(py)>1)misses.push({date,key,delta,py});
   for(let n=0;n<4;n++){
    const after=Math.abs(delta)<=n;
    trial[i][n]+=+after;
    physical[i][n]+=+(Math.abs(py)<=n);
    pairs.forEach((p,k)=>{
     const before=Math.abs(local(city[k][key])-ref)<=n;
     p.baseline[i][n]+=+before;
     p.gained[i][n]+=+(!before&&after);
     p.lost[i][n]+=+(before&&!after);
    });
   }
   return ref;
  })];
 });
 const digest=createHash("sha256").update(JSON.stringify(rows)).digest("hex");
 const approved=[...trial,...physical].every(c=>c[1]===365);
 console.log(zone,approved,trial.map(c=>c[1]).join("/"),physical.map(c=>c[1]).join("/"));
 output.push({zone,page:refs[zone].page,digest,approved,trial,physical,misses,pairs});
}
if(!preview.length)writeFileSync(new URL("../site/calendar/review/jakim-extension.json",import.meta.url),JSON.stringify(output)+"\n");
