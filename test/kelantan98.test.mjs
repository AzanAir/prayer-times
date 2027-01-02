import {test} from "node:test";
import assert from "node:assert/strict";
import previous from "../research/kelantan-grid91.json" with {type:"json"};
import results from "../site/calendar/review/kelantan98.json" with {type:"json"};
import {interiors} from "../dist/kelantan-grid.js";
import {suggestJakimIshaZone as zone} from "../dist/index.js";
test("Every earlier Kelantan tile remains intact, including every child tile",()=>{
 const cells=new Map();
 for(const [y,l,h,n] of interiors){
  for(let x=l;x<=h;x++)cells.set(x+"/"+y,n);
 }
 let retained=0;
 for(const [y,l,h,n] of previous)for(let x=l;x<=h;x++){
  for(const a of [2*x,2*x+1])for(const b of [2*y,2*y+1]){
   assert.equal(cells.get(a+"/"+b),n);retained++;
  }
 }
 assert.equal(retained,4919*4);
 assert.equal(cells.size-retained,654);
 for(const [y,l,h] of interiors)for(const x of [l-1,l,h,h+1]){
  const n=cells.get(x+"/"+y);
  assert.equal(zone({method:"jakim",latitude:(y+.5)/400,longitude:(x+.5)/400,timezone:"Asia/Kuala_Lumpur",date:"2026-03-04"}),n?"KTN0"+n:undefined);
 }
});
test("Separate gazetteer sample preserves abstentions and counts zone dates only once per site",()=>{
 const [initial,held]=results.groups;
 assert.deepEqual([initial.total,initial.outside,held.total,held.outside],[209,42,295,175]);
 assert.deepEqual(held.areas.map(r=>[r.total,r.before,r.after]),[[28,24,25],[92,79,86]]);
 for(const g of results.groups){
  assert.equal(g.wrong,0);
  assert.equal(g.areas.reduce((n,r)=>n+r.total,g.outside),g.total);
  for(const r of g.areas){
   assert.equal(r.worse,0);
   assert.equal(r.station[1],365*r.added.length);
   assert.equal(r.after-r.before,r.added.length);
  }
 }
});
