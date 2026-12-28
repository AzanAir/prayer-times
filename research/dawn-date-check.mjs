// Diagnostic only. Do not shift the date of the prayer in the calculator.
// Compare UTC minute of day to avoid introducing DST changes into this test.
import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import {calculatePrayerEvents} from "../dist/index.js";
const result={};
for(const method of ["isna","portugal","mwl","russia","singapore"]){
 const rows=readFileSync(join(process.argv[2],method+".jsonl"),"utf8").trim().split("\n").map(v=>JSON.parse(v));
 result[method]=[-1,0,1].map(offset=>{
  let within=0,lost=0;
  for(const r of rows){
   const date=new Date(Date.parse(r.date)+offset*86400000).toISOString().slice(0,10);
   const p=calculatePrayerEvents({method,date,latitude:r.lat,longitude:r.lon,timezone:r.tz});
   const v=p.fajr.utcMinute-Date.parse(date)/60000-r.utc[0]+r.diff[0];
   within+=+(Math.abs(v)<=1);
   lost+=+(Math.abs(r.diff[0])<=1&&Math.abs(v)>1);
  }
  return {offset,n:rows.length,within,lost};
 });
}
writeFileSync(new URL("../site/calendar/review/dawn-date.json",import.meta.url),JSON.stringify(result,null,2)+"\n");
