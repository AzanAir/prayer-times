import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import test from "node:test";
import assert from "node:assert/strict";
import {calculateDiyanetEstimate} from "../dist/index.js";
import rows from "../site/calendar/review/asia-oceania-solar.json" with {type:"json"};
import daylight from "../site/calendar/review/daylight.json" with {type:"json"};
test("Twilight checks independently cover both regions and isolate the seasonal sample",()=>{
 assert.equal(rows.length,272);
 assert.deepEqual(rows.map(r=>r.id).sort(),daylight.map(r=>r.id).sort());
 for(const row of rows){
  for(const i of [0,1]){
   const s=row.seasonal[i],a=row.ordinary[i];
   assert.equal(a.days+s.days+s.missing,365);
   assert.equal(a.missing,0);
   for(const mode of ["ordinary","mean","transit","midnight"]){
    const t=row[mode][i];
    assert.equal(t.days,a.days);
    assert.ok(t.matched<=t.days && t.raw<=t.days);
    assert.equal(t.lost,0);
   }
  }
 }
 for(const region of ["AS","OC"]){
  const sites=rows.filter(r=>r.region===region);
  const sum=(m,k)=>[0,1].map(i=>sites.reduce((n,r)=>n+r[m][i][k],0));
  const testPair=(m,k,as,oc)=>assert.deepEqual(sum(m,k),region==="AS"?as:oc);
  testPair("ordinary","days",[73870,73870],[10220,10220]);
  testPair("ordinary","raw",[71607,69766],[9305,9256]);
  testPair("ordinary","conflict",[2078,2108],[915,915]);
  testPair("ordinary","matched",[73537,71598],[10220,10171]);
  testPair("mean","matched",[73534,73545],[10220,10220]);
  testPair("midnight","matched",[73534,73545],[10183,10183]);
  testPair("transit","matched",[73472,73521],[10220,10220]);
  testPair("seasonal","missing",[1813,912],[0,0]);
  testPair("seasonal","lost",[2,23],[0,0]);
 }
});
test("Apparent transit crossing midnight never changes the mean date in the existing world profile",()=>{
 const browser=runInNewContext(readFileSync(new URL("../site/engine.js",import.meta.url),"utf8")+"\nAzanAir");
 const locations=[
  ["JXTMB",-38.13874,176.24516,"Pacific/Auckland","NZ",29,"c6f29df41e8c0b164507023d635a02fd991922bb4b16465c4c253a1823330bdf"],
  ["M6872",-39.99825,176.56021,"Pacific/Auckland","NZ",41,"3c70f4d3044dbe4eb89d2c09a1bf04e5c17cdfa807fb34f35b7aaec205068074"],
  ["RPYR4",-18.138099,178.427957,"Pacific/Fiji","FJ",84,"17ace0bf81e5961dfe7b1997b8e8d9844d38890a1a78a0dcd50033d923f94177"]
 ];
 assert.deepEqual(rows.filter(r=>r.boundaries.length).map(r=>r.id),locations.map(r=>r[0]));
 for(const [id,latitude,longitude,timezone,countryCode,n,hash] of locations){
  const crossings=rows.find(r=>r.id===id).boundaries;
  assert.equal(crossings.length,n);
  for(const [day,apparent,mean] of crossings){
   assert.equal(day,mean.slice(0,10));
   assert.equal(Date.parse(day)-Date.parse(apparent.slice(0,10)),86400000);
  }
  const annual=[];
  for(let i=1;i<=365;i++){
   const date=new Date(Date.UTC(2027,0,i)).toISOString().slice(0,10);
   const options={date,latitude,longitude,timezone,countryCode,diyanetProfile:"world",polar:"seasonal"};
   const events=calculateDiyanetEstimate(options);
   assert.equal(JSON.stringify(events),JSON.stringify(browser.calculateDiyanetEstimate(options)));
   annual.push(["fajr","sunrise","dhuhr","asr","maghrib","isha"].map(k=>events[k].utcMinute-Date.parse(date)/60000));
  }
  assert.equal(createHash("sha256").update(JSON.stringify(annual)).digest("hex"),hash,id);
 }
});
