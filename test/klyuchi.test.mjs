import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {inverse} from "../research/reference-distance.mjs";
const read=key=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+key+".json",import.meta.url)));
const {points,limit}=read("klyuchi");
test("Klyuchi coordinates cannot be inferred from whole Qibla units",()=>{
 assert.equal(points.length,7);
 for(const model of ["sphere","WGS84"]){
  const pair=points.filter(p=>p.key.startsWith(model));
  assert.equal(pair.length,2);
  assert.deepEqual(pair.map(p=>p.last),["2027-05-23","2027-05-22"]);
  for(const p of pair){
   assert.equal(p.coords[0]>limit,p.key.endsWith("-north"));
   const {km,angle}=inverse(p.coords,undefined,model==="WGS84");
   for(const round of [Math.floor,Math.round])assert.deepEqual([round(km),round(angle)],[4315,231]);
  }
 }
 const sol=read("klyuchi-solar");
 assert.deepEqual(sol.map(s=>s.key),points.map(s=>s.key));
 for(const row of sol){
  for(const source of [row.jpl,row.ephem])assert.deepEqual(source.map(Math.sign),[-1,1]);
  assert.ok(Math.abs(row.deltaSeconds)<0.1);
 }
 for(const p of points.slice(0,3))assert.deepEqual(p.metrics.map(m=>m.pass[3]),[240,365,365,365,365,248]);
});
test("isolating the reference fraction preserves full denominators and exposes losses",()=>{
 const {totals,trials,eligible,excluded}=read("dawn-fraction");
 assert.deepEqual(totals,read("annual-clock-refresh").summary.world.current);
 assert.deepEqual([eligible,excluded],[190,33]);
 assert.deepEqual(trials.map(t=>t.mode),["jpl","ephem","earlier"]);
 for(const trial of trials){
  for(const id of Object.keys(trial.sites))assert.ok(readEdges.has(id));
  trial.world.forEach((v,i)=>{
   for(let k=0;k<=3;k++)for(const type of ["gain","loss"]){
    assert.equal(v[type][k],Object.values(trial.sites).reduce((n,r)=>n+r[i][type][k],0));
    assert.ok(v[type][k]<=v.changed);
   }
  });
  assert.equal(trial.OC[0].changed+trial.OC[1].changed,0);
 }
 assert.deepEqual(trials.map(t=>t.sites["9QUML"].map(v=>v.gain[3])),[[11,44],[11,44],[125,117]]);
 assert.deepEqual(trials[2].world.map(v=>v.loss[3]),[21204,16621]);
});
const readEdges=new Set(read("last-dawn-jpl").edges.filter(r=>r.baseline[0]===r.actual[0]).map(r=>r.id));
