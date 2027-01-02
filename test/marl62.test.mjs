import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
import {missingModelDawn} from "../dist/turkey.js";
import solar from "../site/calendar/review/marl-solar62.json" with {type:"json"};
import report from "../site/calendar/review/marl62.json" with {type:"json"};
import prior from "../site/calendar/review/marl-hamm.json" with {type:"json"};
test("Marl and Hamm are distinct points. May 22 crosses the 18° boundary in only three of eleven comparisons",()=>{
 assert.equal(solar.years.length,11);
 assert.deepEqual(solar.sites.marl,prior.models.default.catalog.point);
 assert.deepEqual(solar.sites.hamm,[51.72341,7.17098]);
 assert.deepEqual(solar.years.filter(r=>r.marl.first!==r.hamm.first).map(r=>r.year),[2023,2027,2031]);
 for(const r of solar.years)for(const [name,point] of Object.entries(solar.sites)){
  assert.equal(r[name].may22<18,missingModelDawn(Date.UTC(r.year,4,22)/86400000,...point));
 }
});
test("Marl-Hamm point and twilight controls replay all six local clocks",()=>{
 const values=([latitude,longitude])=>Array.from({length:365},(_,i)=>{
  const date=new Date(Date.UTC(2027,0,1+i)).toISOString().slice(0,10);
  const events=calc({latitude,longitude,timezone:"Europe/Berlin",countryCode:"DE",date,diyanetProfile:"world",polar:"seasonal"});
  return prior.keys.map(k=>parseInt(events[k].time)*60+Number(events[k].time.slice(-2)));
 });
 const base=values(solar.sites.marl),alt=values(solar.sites.hamm);
 for(const [name,{rows,digest}] of Object.entries(report.study)){
  const hash=createHash("sha256");
  base.forEach((v,i)=>hash.update(JSON.stringify(v.map((x,j)=>name==="full"||([0,5].includes(j)&&(name==="twilight"||Math.abs(x-alt[i][j])>1))?alt[i][j]:x))));
  assert.equal(hash.digest("hex"),digest);
  for(const [j,row] of rows.entries()){
   assert.deepEqual(row.base,prior.models.default.catalog.byTolerance.map(t=>t.counts[j]));
   assert.equal(row.after[1],365);
   assert.equal(row.worse,+(name==="full"&&row.key==="maghrib"));
  }
 }
 const {same,different}=report.controls;
 assert.equal(report.cities.length,38);
 assert.equal(report.cities.filter(s=>s.onset!==s.shifted).length,12);
 assert.deepEqual([same,different].map(g=>g.map(r=>r.lost[3])),[[0,0,0,0,0,0],[1143,0,0,0,0,858]]);
});
