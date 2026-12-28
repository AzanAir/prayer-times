// Reuse every distinct vertex supplied by the district file, including islands.
import {readFileSync as read,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculateJakim2027Trial,calculateJakimZoneEvents} from "../dist/index.js";
import federal from "./malaysia-years.json" with {type:"json"};
import districts from "./selangor-2027.json" with {type:"json"};
const checked=(file,digest)=>{
 const data=read(file,"utf8");
 assert.equal(createHash("sha256").update(data).digest("hex"),digest);
 return data;
};
const {features}=JSON.parse(checked(process.argv[2],"c0dae0a101ffcc0d8d4c3c760511cbad734f5821ee0a7332e19ae162fcbd1b9d"));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>[0,0,0,0];
const records=[];
const federalArea={area:"WLY01",source:federal.wly27.url,digest:federal.wly27.digest,
 points:[[3.15534,101.61347],[3.19142,101.75872],[2.89906,101.65841],[2.92907,101.73129]]};
for(const {area,points:pair,digest,source} of [federalArea,...districts]){
 const ids=area==="WLY01"?["PJY-w.p.-putrajaya","KUL-w.p.-kuala-lumpur"]:["SGR-"+area.replace(/^hulu-/,"ulu-")];
 const district=features.filter(f=>ids.includes(f.id));
 assert.equal(district.length,ids.length);
 const vertices=new Map();
 for(const {geometry:{type,coordinates}} of district){
  assert.equal(type,"MultiPolygon");
  for(const [longitude,latitude] of coordinates.flat(2))vertices.set([latitude,longitude].join(),{latitude,longitude});
 }
 assert.ok(pair.every(p=>vertices.has(p.join())));
 const points=[...vertices.values()];
 const rows=checked(process.argv[3]+"/"+(area==="WLY01"?"direct-wly27":area)+".csv",digest).trim().split(/\r?\n/);
 assert.equal(rows.length,365);
 const events=keys.map(()=>({pair:empty(),all:empty(),lost:empty(),changed:0,maxShift:0}));
 const misses=[];
 for(const [j,row] of rows.entries()){
  const [date,...values]=row.split(",");
  assert.equal(date,new Date(Date.UTC(2027,0,1+j)).toISOString().slice(0,10));
  assert.equal(values.length,6);
  const a=calculateJakim2027Trial({date,area});
  assert.deepEqual(a,calculateJakimZoneEvents({date,points:pair.map(([latitude,longitude])=>({latitude,longitude}))}));
  const b=calculateJakimZoneEvents({date,points});
  keys.forEach((key,i)=>{
   const count=events[i],target=Number(values[i])+Date.parse(date)/60000-480;
   const before=a[key].utcMinute-target,after=b[key].utcMinute-target;
   const change=after-before;
   assert.ok(i===1?change<=0:change>=0);
   count.changed+=+(change!==0);
   count.maxShift=Math.max(count.maxShift,Math.abs(change));
   for(let n=0;n<4;n++){
    count.pair[n]+=+(Math.abs(before)<=n);
    count.all[n]+=+(Math.abs(after)<=n);
    count.lost[n]+=+(Math.abs(before)<=n&&Math.abs(after)>n);
   }
   if(Math.abs(before)>1||Math.abs(after)>1)misses.push({date,key,before,after});
  });
 }
 console.log(area,points.length,events.map(e=>e.changed).join("/"),events.map(e=>e.all[1]).join("/"),misses.length);
 records.push({area,source,vertices:points.length,events,misses});
}
writeFileSync(new URL("../site/calendar/review/selangor-boundaries.json",import.meta.url),JSON.stringify(records)+"\n");
