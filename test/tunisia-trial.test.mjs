import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { calculatePrayerEvents as calc, calculateTunisiaTimetableTrial as trial } from "../dist/index.js";

const browser=runInNewContext(readFileSync(new URL("../site/engine.js",import.meta.url),"utf8")+"\nAzanAir");
const sites={gafsa:[34.421,8.787],bizerte:[37.276,9.873],kairouan:[35.677,10.097]};
test("Tunisia trial checks both years, leaves unaffected events alone and never changes the civil day",()=>{
 for(const [site,[latitude,longitude]] of Object.entries(sites)){
  let previous=-Infinity;
  for(let n=0;n<730;n++){
   const date=new Date(Date.UTC(2025,0,1+n)).toISOString().slice(0,10);
   const p=trial({date,site});
   assert.deepEqual(JSON.parse(JSON.stringify(browser.calculateTunisiaTimetableTrial({date,site}))),p);
   const raw=calc({method:"tunisia",date,latitude,longitude,timezone:"Africa/Tunis"});
   for(const name of ["imsak","fajr","sunrise","dhuhr","asr","maghrib","isha"]){
    const e=p[name];
    assert.equal(e.dayOffset,0);
    assert.equal(Date.parse(date+"T"+e.time+":00+01:00")/60000,e.utcMinute);
    assert.ok(e.utcMinute>previous);
    previous=e.utcMinute;
    if(name==="dhuhr"||name==="asr"||(site==="kairouan"&&date.startsWith("2026-")&&name!=="maghrib"))
      assert.deepEqual(e,raw[name]);
    else assert.equal(e.estimated,true);
   }
   assert.equal(p.fajr.utcMinute-p.imsak.utcMinute,10);
  }
 }
 for(const site of [null,"Gafsa","__proto__","toString",["bizerte"],"tunis"])
  assert.throws(()=>trial({site,date:"2026-03-20"}),RangeError);
 for(const date of ["2024-12-31","2027-01-01","2025-02-29","2026-12-32"])
  assert.throws(()=>trial({site:"gafsa",date}),RangeError);
});
const review=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
test("Eight-site replay retains partial Ramadan rows and checks exact-match losses",()=>{
 const main=review("tunisia-mixed");
 assert.equal(main.days,68);
 assert.equal(main.changedDays,12);
 assert.deepEqual(main.observed,[40,40,40,40,68,40]);
 assert.deepEqual(main.base.map(c=>c[1]),[35,36,40,40,63,36]);
 assert.deepEqual(main.trial.map(c=>c[1]),main.observed);
 assert.equal(main.base.reduce((n,c)=>n+c[0],0),144);
 assert.equal(main.lost+main.exactLost,0);
 const groups=review("tunisia-years");
 const dates=groups.flatMap(g=>g.dates.map(d=>g.site+d));
 assert.equal(dates.length,36);
 assert.equal(new Set(dates).size,36);
 assert.equal(groups.filter(g=>g.group==="original").reduce((n,g)=>n+g.days,0),12);
 for(const g of groups){
  assert.equal(g.days,g.dates.length);
  assert.ok(g.geometry.every(c=>c[1]===g.days));
  assert.equal(g.lost+g.exactLoss,0);
  assert.ok(g.trial.every(c=>c[1]===g.days));
  assert.ok(g.local.every(c=>c[1]===g.days));
 }
 const verify=groups.find(g=>g.group==="verify");
 assert.deepEqual(verify.margin,[2,2,3,3]);
 assert.equal(verify.gained,3);
 const historical=groups.find(g=>g.site==="kairouan"&&g.group==="new");
 assert.deepEqual(historical.margin,[2,2,2,2]);
 assert.equal(historical.evening.reduce((n,c)=>n+c[1],0),21);
 assert.equal(historical.trial.reduce((n,c)=>n+c[1],0),24);
});
