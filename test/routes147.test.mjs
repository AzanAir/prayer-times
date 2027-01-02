import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import report from "../site/calendar/review/routes147.json" with {type:"json"};
import prior from "../site/calendar/review/routes67.json" with {type:"json"};
test("Local site comparison reproduces every pooled result, including missing events and contrasts",()=>{
 const csv=readFileSync(new URL("../site/calendar/review/routes147.csv",import.meta.url),"utf8").trim().split("\n").slice(1);
 assert.equal(report.bySite.length,128);
 assert.equal(csv.length,768);
 for(const [j,s] of report.bySite.entries()){
  const info=prior.sites[j];
  for(const key of ["method","source","countryCode"])assert.equal(s[key],info[key]);
  for(const [i,event] of report.events.entries()){
   const eligible=s.observed[i]>0&&s.method!=="gulf";
   assert.ok(s.observed[i]<=info.days);
   assert.equal(csv.shift(),[s.method,s.source,s.countryCode,event,eligible,s.observed[i],...s.hits[i]].join(","));
  }
 }
 for(const m of prior.results)for(const [i,e] of m.events.entries()){
  const sites=report.bySite.filter(s=>s.method===m.method);
  assert.equal(e.event,report.events[i]);
  assert.equal(sites.reduce((n,s)=>n+s.observed[i],0),e.days);
  for(let t=0;t<=3;t++)assert.equal(sites.reduce((n,s)=>n+s.hits[i][t],0),e.localInput.hits[t]);
 }
});
test("Marl-Hamm alone accounts for the two pooled-only passes at each minute tolerance",()=>{
 for(const t of [1,2,3]){
  const missed=[];
  let pairs=0,methods=0;
  for(const m of prior.results){
   let passed=0;
   for(const [i,e] of m.events.entries()){
    if(!e.days||e.type==="contrast"||100*e.localInput.hits[t]<99*e.days)continue;
    const gaps=report.bySite.filter(s=>s.method===m.method&&s.observed[i]*99>100*s.hits[i][t]);
    if(!gaps.length)passed++;
    for(const s of gaps)missed.push([s.source,e.event]);
   }
   pairs+=passed;methods+=Number(passed===6);
  }
  assert.deepEqual(missed,[["U3YA6","fajr"],["U3YA6","isha"]]);
  assert.equal(pairs,prior.summary.passing.localInput[t]-2);
  if(t===3)assert.equal(methods,14);
 }
});
