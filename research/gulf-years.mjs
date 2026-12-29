// Printed Kuwait City table and indexed IACAD city rows, in civil minutes.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
const folder="test-data/private/swarm/kw45/";
const source=readFileSync(folder+"index.json");
const hash=createHash("sha256").update(source).digest("hex");
assert.equal(hash,"2147c64f60656469d7ec863bb90c9260b6bc8fd7f49e7d1f0a2bb69bf9aa93ff");
const solar=JSON.parse(readFileSync(folder+"solar.json"));
const points=JSON.parse(readFileSync("research/study-points.json"));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>keys.map(()=>[0,0,0,0]);
const data={hash,keys};
for(const [method,rows] of Object.entries(JSON.parse(source))){
 const url=method==="dubai"?"https://api-crm.iacad.gov.ae/api/hijricalander1445.pdf":"https://www.kng.gov.kw/uploads_info/magpdf/2212_40.pdf";
 const d=data[method]={url,days:rows.length,pages:[...new Set(rows.map(r=>r[1]))],default:empty(),ephem:empty(),misses:[]};
 let prev="";
 for(const [date,page,...clocks] of rows){
  assert.ok(date>prev);
  prev=date;
  assert.equal(clocks.length,6);
  assert.ok(clocks.every((c,i)=>Number.isInteger(c)&&c>0&&c<1440&&(!i||c>clocks[i-1])));
  const events=calculatePrayerEvents({...points[method],date,method});
  for(const [i,key] of keys.entries()){
   const [h,m]=events[key].time.split(":").map(Number);
   const delta=h*60+m-clocks[i],independent=Math.round(solar[method][date][i])-clocks[i];
   assert.ok(Number.isFinite(delta)&&Number.isFinite(independent));
   if(Math.max(Math.abs(delta),Math.abs(independent))>1)d.misses.push({date,page,key,delta,independent});
   for(let t=0;t<=3;t++){
    d.default[i][t]+=+(Math.abs(delta)<=t);
    d.ephem[i][t]+=+(Math.abs(independent)<=t);
   }
  }
 }
 console.log(method,d.default,d.ephem,d.misses.length,d.misses.slice(0,3));
}
writeFileSync("site/calendar/review/gulf-years.json",JSON.stringify(data,null,2)+"\n");
