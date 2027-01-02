import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {pathToFileURL} from "node:url";
import assert from "node:assert/strict";
import {createCatalogCalculator} from "../dist/index.js";
const points=JSON.parse(readFileSync("../location-catalog/locations.json"));
const solar=JSON.parse(readFileSync("test-data/private/swarm/inm89/solar.json"));
const local=createCatalogCalculator(points);
const old=(await import(pathToFileURL(process.argv[2]))).createCatalogCalculator(points);
const rows=[];
for(const id of Object.keys(solar)){
 const r={id,changes:0,solar:[0,0],days:730};
 const digest=createHash("sha256");
 for(let i=0;i<730;i++){
  const date=new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10);
  for(const madhab of ["standard","hanafi"]){
   const q={method:"tunisia",madhab,date};
   const a=old(id,q),b=local(id,q);
   digest.update(JSON.stringify(b));
   assert.deepEqual({...b,maghrib:a.maghrib},a);
   assert.deepEqual(local(id,{...q,catalogProfile:"standard"}),a);
   const shift=b.maghrib.utcMinute-a.maghrib.utcMinute;
   if(shift===0)assert.deepEqual(a,b);
   else assert.ok(shift>0&&shift<=2&&b.maghrib.estimated);
   if(madhab==="standard"){
    r.changes+=+(shift!==0);
    const diff=Math.abs(b.maghrib.utcMinute-solar[id][date]);
    assert.ok(diff<=1);
    for(let k=diff;k<=1;k++)r.solar[k]++;
   }
  }
 }
 r.digest=digest.digest("hex");
 rows.push(r);console.log(r);
}
assert.equal(points.length,8490);
for(const {id} of points)if(!Object.hasOwn(solar,id)){
 for(const date of ["2025-03-20","2025-06-21","2026-09-22","2026-12-21"]){
  const q={method:"tunisia",date};
  assert.deepEqual(local(id,q),old(id,q));
 }
}
writeFileSync("site/calendar/review/inm89-sweep.json",JSON.stringify(rows,null,2)+"\n");
