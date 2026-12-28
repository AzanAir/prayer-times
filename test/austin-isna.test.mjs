import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const {sources,groups:{printed:p,unconfirmed:u}}=JSON.parse(readFileSync(new URL("../site/calendar/review/austin-isna.json",import.meta.url)));
test("Austin keeps conditional months separate and retains all March outliers",()=>{
 assert.deepEqual(sources.filter(s=>s.printed).map(s=>s.month),[2,4,6,9,11]);
 assert.equal(new Set(sources.map(s=>s.sha256)).size,12);
 assert.deepEqual([p.days,u.days],[148,217]);
 assert.deepEqual([...new Set(u.outliers.map(([d])=>Number(d.slice(8))))],[6,8,12,14,16,17]);
 for(const g of [p,u]){
  assert.ok(g.geometrySeconds<2);
  assert.ok(g.geometry.every(c=>c[1]===g.days));
  assert.equal(g.paper.reduce((a,c)=>a+g.days-c[3],0),g.outliers.length);
 }
});
test("Austin coordinate sensitivity and lost exact dawn matches remain visible",()=>{
 assert.deepEqual(p.paper[0],[65,145,148,148]);
 assert.deepEqual(p.city[0],[48,121,148,148]);
 assert.deepEqual([p.reflected[1],p.independent[1],p.gain,p.loss,p.exactLost],[148,148,3,0,2]);
});

import {runInNewContext} from "node:vm";
import {estimateAustinPrintedFajr,calculatePrayerEvents} from "../dist/index.js";
test("Bounded Austin print trial stays distinct from ordinary ISNA and agrees across builds",()=>{
 const engine=runInNewContext(readFileSync(new URL("../site/engine.js",import.meta.url),"utf8")+"\nAzanAir");
 const minutes=s=>parseInt(s)*60+Number(s.slice(3));
 const changed=[0,0];
 for(let i=0;i<365;i++){
  const date=new Date(Date.UTC(2025,0,1+i)).toISOString().slice(0,10);
  const a=estimateAustinPrintedFajr({date});
  assert.deepEqual(JSON.parse(JSON.stringify(engine.estimateAustinPrintedFajr({date}))),a);
  const base=calculatePrayerEvents({date,latitude:30.1678,longitude:-97.8225,timezone:"America/Chicago",method:"isna"});
  assert.equal(base.fajr.time,a.solarFajr);
  assert.equal(base.fajr.estimated,false);
  assert.ok([0,1].includes(a.delayMinutes));
  assert.equal(minutes(a.printedEstimate)-minutes(a.solarFajr),a.delayMinutes);
  changed[+!p.months.includes(Number(date.slice(5,7)))]+=a.delayMinutes;
 }
 assert.deepEqual(changed,[20,42]);
 for(const date of ["2023-12-31","2024-02-30","2026-01-01","2025-02-29"])assert.throws(()=>estimateAustinPrintedFajr({date}));
 assert.deepEqual(p.bounded.counts,[82,148,148,148]);
 assert.deepEqual(p.bounded.recovered,["2025-09-02","2025-09-05","2025-09-13"]);
 assert.deepEqual(u.bounded.counts,[104,213,213,213]);
 for(const g of [p,u]){
  assert.equal(g.bounded.exactLost+g.bounded.lost,0);
  assert.ok(g.bounded.maxJpl<55&&g.bounded.maxEphem<55);
 }
});

test("Austin March leaves a large residual even after the best per-day offset",()=>{
 const r=JSON.parse(readFileSync(new URL("../site/calendar/review/austin-march.json",import.meta.url)));
 assert.deepEqual(r.days.map(d=>d.date),[...new Set(u.outliers.map(d=>d[0]))]);
 assert.deepEqual(r.days.map(d=>d.floor),[28,28,60,61,48,61]);
 for(const {diff,floor,nearby} of r.days){
  assert.equal(diff.length,6);
  assert.equal(Math.min(...Array.from({length:361},(_,i)=>Math.max(...diff.map(d=>Math.abs(d-i+180))))),floor);
  for(const [dawn,night] of nearby){
   assert.ok(Math.abs(diff[0]-dawn)<=1&&Math.abs(diff[5]-night)<=1);
  }
 }
 assert.deepEqual([r.checks.nam.days,r.checks.icb.days],[31,29]);
 for(const g of Object.values(r.checks)){
  assert.equal(g.dawn[1],g.days);
  assert.equal(g.night[1],g.days);
  assert.deepEqual(g.trial,g.dawn);
  assert.equal(g.exactLost,0);
 }
});

test("Austin 2024 repeats the fixed 2025 print estimate without changing any solar event",()=>{
 const engine=runInNewContext(readFileSync(new URL("../site/engine.js",import.meta.url),"utf8")+"\nAzanAir");
 const {sources,groups}=JSON.parse(readFileSync(new URL("../site/calendar/review/austin-isna24.json",import.meta.url)));
 assert.equal(new Set(sources.map(s=>s.sha256)).size,12);
 assert.deepEqual(sources.filter(s=>s.printed).map(s=>s.month),[2,4,6,9,11]);
 const counts={printed:0,unconfirmed:0};
 for(let i=0;i<366;i++){
  const date=new Date(Date.UTC(2024,0,i+1)).toISOString().slice(0,10);
  const a=estimateAustinPrintedFajr({date});
  assert.deepEqual(JSON.parse(JSON.stringify(engine.estimateAustinPrintedFajr({date}))),a);
  const o={date,latitude:30.1678,longitude:-97.8225,timezone:"America/Chicago",method:"isna"};
  const base=calculatePrayerEvents(o);
  assert.equal(base.fajr.time,a.solarFajr);
  assert.ok([0,1].includes(a.delayMinutes));
  counts[sources[Number(date.slice(5,7))-1].printed?"printed":"unconfirmed"]+=a.delayMinutes;
 }
 assert.deepEqual(counts,{printed:25,unconfirmed:38});
 for(const [key,g] of Object.entries(groups)){
  assert.equal(g.bounded.changed,counts[key]);
  assert.equal(g.bounded.lost+g.bounded.exactLost,0);
  assert.ok(g.bounded.maxJpl<55&&g.bounded.maxEphem<55);
  assert.ok(g.geometry.every(c=>c[1]===g.days));
  assert.ok(g.paper.slice(1).every(c=>c[1]===g.days));
 }
 assert.deepEqual(groups.printed.paper[0],[64,143,149,149]);
 assert.deepEqual(groups.printed.bounded.counts,[83,149,149,149]);
 assert.deepEqual(groups.unconfirmed.paper[0],[82,206,217,217]);
 assert.deepEqual(groups.unconfirmed.bounded.counts,[109,217,217,217]);
});
