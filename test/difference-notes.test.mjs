import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {calendars} from "../research/calendar-sources.mjs";
import {caveats} from "../research/method-caveats.mjs";
const read=name=>JSON.parse(readFileSync(new URL("../site/calendar/"+name+".json",import.meta.url)));
const notes=read("review/difference-notes");
const rows=read("review/tolerance").methods;
const sum=arr=>arr.reduce((a,b)=>a+b,0);
const data=JSON.parse(readFileSync(new URL("../site/research-data.js",import.meta.url),"utf8").split("const reportData = ")[1].trim().slice(0,-1));
test("All 22 methods have bilingual notes and signed evidence matching the primary samples",()=>{
 assert.equal(data.methods.length,22);
 assert.deepEqual(Object.keys(notes),Object.keys(calendars));
 for(const d of data.methods){
  const n=notes[d.id],ref=calendars[d.id];
  assert.equal(d.note.institution,ref[2]);assert.equal(d.url,ref[4]);
  assert.deepEqual([d.note.study,...d.note.explanation],caveats[d.id]);
  assert.equal(d.note.explanation.length,2);
  assert.ok(d.note.explanation.every(s=>s.length>=30));
  assert.equal(n.days,d.days);
  assert.deepEqual(n.events,d.note.gaps);
  assert.deepEqual(n.events.map(v=>v.event),["fajr","sunrise","dhuhr","asr","maghrib","isha"]);
  for(const [i,r] of n.events.entries()){
   const [count,,hit]=rows[d.id][i];
   assert.equal(r.observed,count);assert.equal(r.early+r.late,count-hit);
   if(count===hit){
    assert.deepEqual([r.first,r.last,r.min,r.max,r.locations],[null,null,null,null,0]);
   }else{
    assert.ok(r.first>=d.start&&r.last<=d.end&&r.first<=r.last);
    assert.ok(r.min<=r.max&&r.locations>0);
    assert.equal(r.min< -1,r.early>0);
    assert.equal(r.max>1,r.late>0);
   }
   if(d.id==="diyanet")continue;
   const h=Object.entries(read(d.id).hist[i]);
   assert.equal(sum(h.filter(([k])=>+k< -1).map(([,v])=>v)),r.early);
   assert.equal(sum(h.filter(([k])=>+k>1).map(([,v])=>v)),r.late);
  }
 }
 assert.equal(notes.karachi.events[2].observed,0);
 assert.equal(notes.tehran.events[3].observed+notes.tehran.events[5].observed,0);
 assert.equal(data.methods.find(m=>m.id==="gulf").type,"contrast");
});
test("Marl-Hamm location hypotheses stay separate from the 49-site comparison",()=>{
 const a=notes.diyanet;
 assert.equal(a.days,49*365);
 assert.deepEqual(a.events.filter(r=>r.locations).map(r=>[r.only,r.early,r.late]),[["U3YA6",0,127],["U3YA6",119,0]]);
 const {models}=read("review/marl-hamm");
 assert.deepEqual(models.default,data.marl);
 for(const points of Object.values(models)){
  for(const k of ["catalog","district","station","fatih","youth"]){
   assert.equal(points[k].first,"2027-05-23");
   assert.equal(sum(points[k].byTolerance[1].counts),1944);
  }
  for(const k of ["halternHamm","hammBossendorf","bossendorf"]){
   assert.equal(points[k].first,"2027-05-22");
   assert.equal(sum(points[k].byTolerance[1].counts),2190);
   assert.ok(sum(points[k].byTolerance[0].loss)>0);
  }
 }
 const annual=data.annualClocks.summary.world,checked=data.verifiedClocks.summary.world;
 assert.deepEqual(annual.current,checked.raw);
 for(const set of [annual.archive,annual.current,checked.verified])assert.ok(set.every(r=>r[0]===273587));
});
test("Australian municipal sites and the Yangibozor alternative cannot be generalized",()=>{
 const {sites}=read("review/asia-point-bias");
 assert.equal(sum(sites["8PA5W"].hall.byTolerance[0].gain),431);
 assert.equal(sum(sites.WJLZ6.hall.byTolerance[0].loss),74);
 assert.equal(sum(sites.V83SD.hall.byTolerance[0].loss),87);
 assert.equal(sum(sites["78T6L"].wikidata.byTolerance[1].loss),160);
});

test("Mongolian archive offsets have independent horizon and noon checks",()=>{
 const data=JSON.parse(readFileSync(new URL("../site/calendar/review/mongolia-offsets.json",import.meta.url)));
 assert.equal(data.length,31);
 assert.equal(data.filter(r=>r.horizon[0]!==r.civil).length,9);
 for(const r of data){
  assert.deepEqual(r.horizon,r.meridian);
  assert.equal(r.horizon.length,1);
  for(const range of [r.midRange,r.noonRange])assert.deepEqual([6,7,8,9].filter(n=>range.every(v=>Math.abs(v-n*60)<20)),r.horizon);
 }
 assert.deepEqual(data.filter(r=>r.reviewedRange.some(x=>Math.abs(x)>25)).map(r=>r.id),["AP9XQ"]);
});
test("Tracy compares only the direct 2026 calendar and isolates the local sunset delay",()=>{
 const r=JSON.parse(readFileSync(new URL("../site/calendar/review/tracy.json",import.meta.url)));
 assert.deepEqual([r.start,r.end,r.days],["2026-02-18","2026-03-19",30]);
 assert.equal(r.sha256,"8570ade8ec3d9e51b1c9d8e35e839f0854c05652977d144105f7e980abf5f2f7");
 assert.deepEqual(r.raw.map(c=>c[0]),[28,28,0,24,0,29]);
 assert.deepEqual(r.raw[4],[0,0,0,29]);
 assert.deepEqual(r.local,r.raw.map((c,i)=>i===4?[29,30,30,30]:c));
 assert.ok(r.local.every(c=>c[1]===30));
});
