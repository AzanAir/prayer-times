// Recheck both overnight profiles only on conflicts found by night-stress.
import { readFileSync,writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { calculateCheckedOvernightEvents as checked } from "../dist/index.js";
const points=new Map(JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url))).map(p=>[p.id,p]));
const years=process.argv.slice(2).map(path=>{
 const {summary,issues}=JSON.parse(readFileSync(path,"utf8"));
 assert.equal(summary.oldOverlap,issues.length);
 const counts={previous:0,loss:0,recovered:0};
 for(const r of issues){
   const o={...points.get(r.id),date:r.date,method:"moonsighting"};
   function check(moonsightingProfile){
     try{checked({...o,moonsightingProfile},false);return "ok";}
     catch(e){
       if(!(e instanceof RangeError)||!e.message.startsWith("local_prayer_"))throw e;
       return e.message;
     }
   }
   const before=check("method-2"),after=check("method-2-previous-night");
   assert.equal(after,r.status);
   counts.previous+=+(before==="ok");
   counts.loss+=+(before==="ok"&&after!=="ok");
   counts.recovered+=+(before!=="ok"&&after==="ok");
 }
 return {...summary,...counts};
});
assert.deepEqual(years.map(d=>d.year),[2025,2026,2027,2028]);
writeFileSync(new URL("../site/calendar/review/night-stress.json",import.meta.url),JSON.stringify(years,null,2)+"\n");
