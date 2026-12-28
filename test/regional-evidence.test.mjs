import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
test("Newark uses only the beginning of Fajr and sunrise, with 365 days each",()=>{
 const {sources,events,days}=read("newark-isna");
 assert.equal(days,365);
 assert.equal(new Set(sources.map(s=>s.sha256)).size,6);
 assert.equal(sources.reduce((sum,r)=>sum+r.days,0),days);
 assert.deepEqual(Object.keys(events),["fajr","sunrise"]);
 for(const event of Object.values(events)){
  assert.ok(event.maxSeconds<1);
  assert.deepEqual(event.within60Seconds,[365,365]);
  assert.equal(event.outside.length,365-event.methods.base.hits[1]);
  assert.ok(event.outside.every(v=>Math.abs(v.delta)===2));
 }
 assert.deepEqual(events.fajr.methods.base.hits,[144,364,365,365]);
 assert.equal(events.fajr.methods.austin.loss[0],11);
 assert.equal(events.fajr.outside[0].date,"2026-11-24");
 assert.ok(events.fajr.outside[0].jplMinusBaseSeconds<30&&events.fajr.outside[0].pyMinusBaseSeconds>30);
 assert.deepEqual(events.sunrise.methods.base.hits,[103,317,365,365]);
 for(const solver of ["jpl","py"])assert.equal(events.sunrise.methods[solver].loss[1],0);
});
test("Tangent fit transfers poorly and unmeasured years stay separate",()=>{
 const {shared,results,holdout,screen}=read("tangent-weight");
 assert.deepEqual(shared.map(c=>c.perThousand),Array.from({length:20},(_,i)=>593+i));
 assert.equal(Math.min(...shared.map(r=>r.exactLoss)),24);
 assert.equal(holdout.length,2);
 for(const r of holdout){
  assert.notEqual(r.fit,r.test);
  assert.ok(r.events.every(e=>e.max<362));
 }
 for(const r of results){
  const current=r.candidates.find(c=>c.weight===2/3);
  assert.equal(current.fajr.within,r.id==="Z9DYF"?363:365);
  assert.equal(current.isha.within,365);
 }
 assert.equal(screen.catalog,8490);
 assert.equal(screen.sites.length,read("moving-screen").counts.tangent);
 assert.equal(screen.days,16799);
 const other=screen.sites.filter(r=>!r.observed);
 assert.equal(other.length,44);
 assert.deepEqual([0,1].map(k=>other.reduce((sum,r)=>sum+r.changed[k],0)),[1264,1017]);
});
test("District centre substitutions fail the Kazakhstan village replay",()=>{
 const {sites}=read("steppe-points");
 const sum=a=>a.reduce((x,y)=>x+y,0);
 const loss=(site,key)=>sum(site.points[key].byTolerance[1].loss);
 assert.equal(loss(sites.BUN4C,"RBA7A")+loss(sites.SHJ5L,"FA8J3"),3616);
 assert.equal(sum(sites.BUN4C.points.mapcarta.byTolerance[0].loss),1);
 for(const [id,r] of Object.entries(sites)){
  assert.equal(r.misses.length,id==="BUN4C"?5:4);
  assert.ok(r.misses.every(m=>m.before===-2));
  assert.equal(sum(r.points.catalog.byTolerance[1].counts),2190-r.misses.length);
  assert.equal(sum(r.points.catalog.byTolerance[2].counts),2190);
 }
});
