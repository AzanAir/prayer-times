import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=name=>readFileSync(new URL("../site/calendar/review/"+name,import.meta.url),"utf8");
const {summary,levels,sites,results}=JSON.parse(read("routes67.json"));
const rows=results.flatMap(m=>m.events);
const eligible=rows.filter(r=>r.days&&r.type!=="contrast");
const pass=(r,k,t)=>100*r[k].hits[t]>=99*r.days;
test("22 methods retain every archive comparison and the original eligibility rules",()=>{
 const original=JSON.parse(read("tolerance.json")).methods;
 assert.equal(new Set(results.map(m=>m.method)).size,22);
 assert.equal(rows.length,132);
 assert.equal(eligible.length,123);
 assert.equal(sites.length,128);
 assert.equal(sites.filter(s=>s.mode==="exact").length,103);
 assert.equal(summary.days,sites.reduce((v,s)=>v+s.days,0));
 assert.equal(summary.clocks,rows.reduce((v,r)=>v+r.days,0));
 for(const m of results)assert.deepEqual(m.events.map(r=>[r.days,...r.archive.hits]),original[m.method]);
 for(const k of levels)assert.deepEqual(summary.passing[k],[0,1,2,3].map(t=>eligible.filter(r=>pass(r,k,t)).length));
});
test("fixed point rules never increase observed errors, mapping a zone is a separate experiment",()=>{
 const gains=(a,b)=>eligible.filter(r=>pass(r,b,3)&&!pass(r,a,3)).map(r=>r.method+"/"+r.event);
 assert.deepEqual(gains("archive","exactId"),["qatar/maghrib","qatar/isha","moonsighting/dhuhr","moonsighting/maghrib","morocco/sunrise"]);
 assert.deepEqual(gains("exactId","mappedId"),["tunisia/fajr","tunisia/maghrib","tunisia/isha"]);
 assert.equal(rows.reduce((n,r)=>n+r.mappedId.changed,0),2088);
 assert.equal(rows.filter(r=>r.method==="jakim").reduce((n,r)=>n+r.mappedPoint.lost[1],0),191);
 const csv=read("routes67.csv").trim().split("\n").slice(1);
 assert.equal(csv.length,528);
 for(const r of rows){
  for(const key of ["exactId","mappedId"])assert.equal(r[key].worse,0);
  for(let t=0;t<4;t++){
   for(const k of levels){
    const base=k==="mappedId"?r.mappedPoint:r.archive;
    assert.equal(r[k].hits[t],base.hits[t]+r[k].gained[t]-r[k].lost[t]);
   }
   assert.equal(csv.shift(),[r.method,r.event,r.type,r.days,eligible.includes(r),t,...levels.map(k=>r[k].hits[t]),r.mappedId.changed,r.mappedId.gained[t],r.mappedId.lost[t]].join(","));
  }
 }
});
test("both Accuracy summaries follow the current fixed-point replay",()=>{
 const js=readFileSync(new URL("../site/accuracy.js",import.meta.url),"utf8");
 const a=summary.passing.archive[3],b=summary.passing.exactId[3];
 assert.ok(js.includes("from "+a+" to "+b+" out of "+rows.length));
 assert.ok(js.includes(rows.length+" içinde "+a+"’den "+b+"’ye"));
});
test("local input keeps exact IDs and recovers Kelantan Isha and Gafsa horizon times",()=>{
 const gps=sites.filter(s=>s.mode!=="exact");
 assert.equal(gps.length,25);
 const totals=[0,0,0,0];
 for(const s of gps){
  assert.match(s.countryCode,/^[A-Z]{2}$/);
  const monthly=s.recovered.map(row=>{
   row.forEach((v,i)=>totals[i]+=v);
   return row.reduce((a,b)=>a+b,0);
  });
  const expected={"INM Gafsa":[0,0,0,0,0,3,0,0,0,0,0,1],KTN01:[4,0,0,7,17,21,20,5,0,0,3,11],KTN02:[0,0,0,10,30,30,31,14,0,0,0,0]};
  assert.deepEqual(monthly,expected[s.source]??Array(12).fill(0));
 }
 assert.deepEqual(totals,[193,14,0,0]);
 for(const r of rows){
  assert.equal(r.localInput.worse,0);
  if(r.method==="jakim"&&r.event==="isha"){
   assert.deepEqual(r.localInput.hits,[1792,3687,4208,4380]);
   assert.deepEqual(r.localInput.lost,[0,0,0,0]);
   assert.equal(r.localInput.changed,730);
  }else if(r.method==="tunisia"){
   assert.equal(r.localInput.hits[3],r.days);
   assert.deepEqual(r.localInput.lost,[0,0,0,0]);
   assert.equal(r.localInput.changed,["fajr","sunrise","maghrib","isha"].includes(r.event)?4:0);
  }else assert.deepEqual(r.localInput,r.exactId);
 }
 assert.equal(summary.passing.localInput[3],116);
 const js=readFileSync(new URL("../site/accuracy.js",import.meta.url),"utf8");
 assert.equal(js.split("116/132").length,3);
});
