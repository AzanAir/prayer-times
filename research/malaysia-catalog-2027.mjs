// Replay the same annual extracts as malaysia-years and selangor-year at actual catalog points.
import {readFileSync as read,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {join} from "node:path";
import {calculatePrayerEvents,calculateJakim2027CatalogTrial,calculateJakim2027Trial} from "../dist/index.js";
import federal from "./malaysia-years.json" with {type:"json"};
import districts from "./selangor-2027.json" with {type:"json"};
import ids from "./malaysia-ids.json" with {type:"json"};
const catalog=JSON.parse(read(new URL("../../location-catalog/locations.json",import.meta.url)));
assert.equal(catalog.length,8490);
const areas=[
 ["5U7J7","WLY01","KUL-w.p.-kuala-lumpur","direct-wly27",federal.wly27],
 ["SLKGC","WLY02","LBN-w.p.-labuan","direct-lbn27",federal.lbn27],
 ["D2ZTF","klang","SGR-klang","klang",districts.find(r=>r.area==="klang")]
];
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>keys.map(()=>[0,0,0,0]);
const output=[];
for(const [id,area,district,file,src] of areas){
 const location=catalog.find(p=>p.id===id);
 assert.equal(ids[id].district,district);
 const data=read(join(process.argv[2],file+".csv"),"utf8");
 assert.equal(createHash("sha256").update(data).digest("hex"),src.digest);
 const rows=data.trim().split(/\r?\n/);
 assert.equal(rows.length,365);
 const baseline=empty(),trial=empty(),lost=empty(),gained=empty(),misses=[];
 for(const [j,line] of rows.entries()){
   const [date,...fields]=line.split(",");
   assert.equal(date,new Date(Date.UTC(2027,0,j+1)).toISOString().slice(0,10));
   assert.equal(fields.length,6);
   const p=calculatePrayerEvents({...location,date,method:"jakim"});
   const result=calculateJakim2027CatalogTrial({date,location});
   assert.equal(result.area,area);
   assert.deepEqual(result.events,calculateJakim2027Trial({date,area}));
   keys.forEach((key,i)=>{
     assert.match(fields[i],/^\d{3,4}$/);
     const delta=e=>e.utcMinute-Date.parse(date)/60000+480-Number(fields[i]);
     const a=delta(p[key]),b=delta(result.events[key]);
     if(Math.abs(b)>1)misses.push([date,key,a,b]);
     for(let k=0;k<=3;k++){
       const before=Math.abs(a)<=k,after=Math.abs(b)<=k;
       baseline[i][k]+=+before;trial[i][k]+=+after;
       lost[i][k]+=+(before&&!after);gained[i][k]+=+(!before&&after);
     }
   });
 }
 output.push({id,area,source:src.url??src.source,baseline,trial,lost,gained,misses});
}
writeFileSync(new URL("../site/calendar/review/malaysia-catalog-2027.json",import.meta.url),JSON.stringify(output)+"\n");
