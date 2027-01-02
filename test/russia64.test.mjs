import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {calculateDiyanetEstimate} from "../dist/index.js";
import {missingModelDawn} from "../dist/turkey.js";
const {rows,groups,keys,thresholds,bearings,distances,radius}=JSON.parse(readFileSync(new URL("../site/calendar/review/russia64.json",import.meta.url)));
test("Russian calendar-point displacement tests cover a fixed grid without selecting bearings",()=>{
 assert.deepEqual(thresholds,[0,1,3]);
 assert.deepEqual(bearings,[0,45,90,135,180,225,270,315]);
 assert.deepEqual(distances,[1,2.5,5]);
 assert.equal(rows.length,8);
 assert.equal(rows.filter(r=>r.heldOut).length,6);
 assert.deepEqual(rows.filter(r=>!r.heldOut).map(r=>r.id),["3PTX2","W4RQX"]);
 assert.equal(rows.find(r=>r.id==="Kirovsk-Leningrad").latitude,59.88002);
 for(const r of rows){
  assert.ok(r.latitude>=48&&r.latitude<60);
  for(const km of distances)assert.deepEqual(r.trials.filter(t=>t.km===km).map(t=>t.bearing),[...bearings,"ring"]);
  for(const t of r.trials)for(const [k,s] of t.scores.entries()){
   for(const j of [0,1,2]){
    assert.ok(s.lost[j]<=r.hits[k][j]&&s.gained[j]<=365-r.hits[k][j]);
    assert.ok(s.lost[j]<=s.worse&&s.worse<=s.changed);
   }
  }
 }
});
test("Six controls have no prior one-minute misses but regress at all three thresholds",()=>{
 const tests=rows.filter(r=>r.heldOut).flatMap(r=>r.trials);
 const regression=ts=>thresholds.map((_,j)=>ts.filter(t=>t.scores.some(s=>s.lost[j]>0)).length);
 assert.deepEqual(regression(tests.filter(t=>t.bearing!=="ring")),[92,29,6]);
 assert.deepEqual(regression(tests.filter(t=>t.bearing==="ring")),[18,8,2]);
 for(const g of groups.filter(g=>g.heldOut)){
  for(const key of ["individual","ring"]){
   const cohort=tests.filter(t=>t.km===g.km&&(t.bearing==="ring")===(key==="ring"));
   assert.equal(g[key].n,cohort.length);
   assert.deepEqual(g[key].regressions,regression(cohort));
   for(const prop of ["lost","gained"])assert.deepEqual(g[key][prop],thresholds.map((_,j)=>cohort.flatMap(t=>t.scores).reduce((a,s)=>a+s[prop][j],0)));
  }
 }
});
test("Saint Petersburg's six failing displacements advance the model boundary by one day",()=>{
 const r=rows.find(r=>r.id==="UNZPJ");
 const failed=r.trials.filter(t=>t.bearing!=="ring"&&t.scores.some(s=>s.lost[2]));
 assert.deepEqual(failed.map(t=>[t.km,t.bearing]),[2.5,5].flatMap(km=>[0,45,315].map(b=>[km,b])));
 for(const t of failed){
  assert.equal(t.dayShift,-1);
  assert.deepEqual(t.scores.map(s=>s.lost[2]),[169,163]);
 }
 const digest=createHash("sha256");
 const rad=Math.PI/180;
 for(const [km,bearing] of [[0,0],...distances.flatMap(d=>bearings.map(b=>[d,b]))]){
  const phi=r.latitude*rad,theta=bearing*rad,d=km/radius;
  const x=Math.cos(phi)*Math.cos(d)-Math.sin(phi)*Math.sin(d)*Math.cos(theta);
  const y=Math.sin(d)*Math.sin(theta);
  const z=Math.sin(phi)*Math.cos(d)+Math.cos(phi)*Math.sin(d)*Math.cos(theta);
  const longitude=r.longitude+Math.atan2(y,x)/rad,latitude=Math.atan2(z,Math.hypot(x,y))/rad;
  const boundary=Date.parse(r.firstMissing)/86400000+(km?r.trials.find(t=>t.km===km&&t.bearing===bearing).dayShift:0);
  assert.equal(missingModelDawn(boundary-1,latitude,longitude),false);
  assert.equal(missingModelDawn(boundary,latitude,longitude),true);
  for(let i=0;i<365;i++){
   const date=new Date(Date.UTC(2027,0,1+i)).toISOString().slice(0,10);
   const p=calculateDiyanetEstimate({date,latitude,longitude,timezone:r.timezone,countryCode:"RU",diyanetProfile:"world",polar:"seasonal"});
   digest.update(JSON.stringify(keys.map(k=>p[k].utcMinute)));
  }
 }
 assert.equal(digest.digest("hex"),r.digest);
});
