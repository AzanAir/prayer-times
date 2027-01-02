import {createCatalogCalculator as before} from "../test-data/private/swarm/moon112/before/index.js";
import {createCatalogCalculator as after} from "../dist/index.js";
import {readFileSync as read} from "node:fs";
import assert from "node:assert/strict";
const points=JSON.parse(read("../location-catalog/locations.json"));
assert.equal(points.length,8490);
const a=before(points),b=after(points);
const changed=["DRCYF","LUCDZ","VBB49"];
for(const date of ["2026-03-20","2027-06-21","2028-09-22","2030-12-21"]){
 const ids=[];
 for(const p of points){
  const q={method:"moonsighting",date};
  const u=a(p.id,q),v=b(p.id,q);
  assert.deepEqual({...u,dhuhr:v.dhuhr,maghrib:v.maghrib},v);
  if(changed.includes(p.id)){
   assert.equal(v.dhuhr.utcMinute-u.dhuhr.utcMinute,5);
   assert.equal(v.maghrib.utcMinute-u.maghrib.utcMinute,3);
   ids.push(p.id);
  }else assert.deepEqual(u,v);
 }
 assert.deepEqual(ids.sort(),changed);
 console.log(date,points.length,ids);
}
