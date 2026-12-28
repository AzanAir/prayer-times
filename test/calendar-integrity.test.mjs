import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {verifyStarts} from "../research/isna-columns.mjs";
const read=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
const sum=arr=>arr.reduce((a,b)=>a+b,0);

test("ISNA verification rejects extra columns, wrong dates and unverified timetables",()=>{
 const report=read("isna-columns");
 assert.deepEqual(report.newark.columns,["fajr","sunrise"]);
 assert.deepEqual(report.newark.excluded,["Iqama","Adhan"]);
 assert.deepEqual(report.kingston.excluded,["ICK"]);
 for(const [name,n] of [["kingston",6],["newark",2]]){
  const r=report[name];
  assert.equal(r.verified,n*365);
  assert.equal(new Set(r.sources.map(s=>s.sha256)).size,n===6?12:6);
  const rows=Array.from({length:365},(_,i)=>[new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10),...[360,420,720,900,1080,1200].slice(0,n)]);
  assert.throws(()=>verifyStarts(name,rows),/Recheck start columns/);
  rows[0].push(1290);
  assert.throws(()=>verifyStarts(name,rows),assert.AssertionError);
  rows[0]=rows[1];
  assert.throws(()=>verifyStarts(name,rows),assert.AssertionError);
 }
});
test("A prior solar date can mimic Newark sunrise but fails independent checks",()=>{
 const {boundaries,groups,transfer}=read("isna-date-control");
 assert.deepEqual(boundaries,["2026-03-08","2026-11-01"]);
 assert.equal(groups.change.sunrise.probe.days,2);
 assert.equal(groups.summer.sunrise.probe.days,238);
 assert.equal(groups.winter.sunrise.probe.days,127);
 const {sunrise,fajr}=groups.year;
 assert.deepEqual(sunrise.base.hits,read("newark-isna").events.sunrise.methods.base.hits);
 assert.deepEqual(sunrise.probe.hits,[355,365,365,365]);
 assert.equal(sunrise.probe.outside60,146);
 assert.equal(sunrise.base.outside60,0);
 assert.equal(fajr.probe.loss[1],61);
 assert.equal(sum(Object.values(transfer).map(s=>s.loss)),159);
 for(const r of Object.values(transfer))assert.equal(r.base,r.days);
});
test("Federal and API sunrise records retain all 2020–26 dates and the unsupported SGR01 year",()=>{
 const {years,conflicts}=read("kl-rise");
 assert.equal(years.length,14);
 assert.equal(sum(years.map(r=>r.days)),5114);
 for(const r of years){
  assert.equal(r.days,(Date.UTC(r.year+1,0,1)-Date.UTC(r.year,0,1))/86400000);
  assert.equal(r.jplApi[1],r.pyApi[1]);
  if(r.zone==="WLY01"){
   assert.equal(r.modelPrint[1],r.days);
   assert.equal(r.jplPrint[1],r.days);
   assert.equal(r.modelApi[1],r.days-(r.year===2021?2:0));
  }else{
   assert.equal(r.supported,r.year!==2022);
   assert.equal(r.days-r.jplApi[1],r.supported?0:108);
   assert.equal(r.days-r.modelApi[1],r.supported?0:106);
  }
 }
 assert.deepEqual(conflicts.map(r=>r.apiMinusPrint),[-10,-6]);
 assert.ok(conflicts.every(r=>r.modelMinusPrint===0&&[r.jplSeconds,r.pySeconds].every(s=>s>=0&&s<60)));
});
test("The two Pingxiang records are distinct and the transposition remains a sensitivity test",()=>{
 const {sites:{SXHWY:a,"7G83P":b}}=read("pingxiang-archive");
 assert.match(a.url,/12533\/pingxiang-jiangxi/);
 assert.match(b.url,/12532\/pingxiang-gzar/);
 for(const site of [a,b]){
  assert.equal(site.days,365);
  assert.equal(sum(site.cases.otherCity.outside),2190);
 }
 assert.equal(sum(a.cases.catalog.within),260);
 assert.equal(sum(a.cases.catalogLatSwapped.exact),2176);
 assert.equal(sum(b.cases.catalog.within),2190);
});
