import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";
import {createCatalogCalculator} from "../dist/index.js";
import rows from "../site/calendar/review/moon99.json" with {type:"json"};
const points=JSON.parse(readFileSync("../location-catalog/locations.json"));
assert.equal(points.length,8490);
const before=(await import(pathToFileURL(process.argv[2]))).createCatalogCalculator(points);
const after=createCatalogCalculator(points);
const method="moonsighting";
const dates=Array.from({length:1826},(_,i)=>new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10));
let checks=0;
for(const {id} of points){
 const included=rows.some(p=>p.id===id);
 for(const date of included?dates:["2026-03-20","2027-06-21","2028-02-29","2029-09-22","2030-12-21"]){
  for(const madhab of ["standard","hanafi"]){
   const q={method,madhab,date};
   const a=before(id,q),b=after(id,q);
   if(included){
    assert.deepEqual(after(id,{...q,catalogProfile:"standard"}),a);
    assert.deepEqual({...b,dhuhr:a.dhuhr,maghrib:a.maghrib},a);
    assert.equal(b.dhuhr.utcMinute-a.dhuhr.utcMinute,5);
    assert.equal(b.maghrib.utcMinute-a.maghrib.utcMinute,3);
   }else assert.deepEqual(a,b);
   checks++;
  }
 }
}
console.log(points.length,checks);
