import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {targetProfiles} from "../research/target-profiles.mjs";
const read=p=>readFileSync(new URL("../site/"+p,import.meta.url),"utf8");
const samples=targetProfiles();
test("Every below-target event has a paired diagnostic without changing the baseline",()=>{
 const data=JSON.parse(read("research-data.js").split("const reportData = ")[1].trim().replace(/;$/,""));
 assert.deepEqual(data.targetAudit,samples);
 const expected=read("calendar/review/tolerance.csv").trim().split(/\r?\n/).slice(1)
  .map(line=>line.split(",")).filter(([scope,m,,n,,,,w])=>scope==="methods"&&m!=="gulf"&&+n>0&&100*w<99*n);
 assert.equal(expected.length,16);
 assert.deepEqual(samples.map(r=>[r.method,r.key,r.days,...r.counts]),expected.map(([,m,k,...v])=>[m,k,...v.slice(0,5).map(Number)]));
 for(const r of samples){
  assert.equal(r.needed,Math.ceil(r.days*99/100)-r.counts[3]);
  assert.equal(r.candidate.hits,r.days);
  assert.equal(r.candidate.lost,0);
  assert.equal(r.candidate.displaced,r.method==="moonsighting"&&r.key==="isha"?4:0);
  assert.ok(r.folds.length>=2);
  assert.equal(r.folds.reduce((s,f)=>s+f.days,0),r.days);
  for(const key of Object.keys(r.transfer))assert.equal(r.folds.reduce((s,f)=>s+f[key],0),r.transfer[key]);
  for(const s of [r.transfer,r.fitted,r.candidate])assert.equal(s.hits,r.counts[3]+s.gains-s.lost);
 }
});
test("A fixed minute shift cannot reproduce the London twilight selection",()=>{
 const r=samples.find(r=>r.method==="moonsighting"&&r.key==="isha");
 assert.deepEqual([r.general.hits,r.fitted.hits,r.provider.hits],[109,208,365]);
 assert.equal(r.transfer.lost,109);
});

test("Both article languages point to the matching audit and Moroccan calculator trial",()=>{
 for(const method of new Set(samples.map(r=>r.method))){
  const html=read("methods/"+method+".html");
  for(const lang of ["en","tr"]){
   assert.ok(html.includes("research.html?lang="+lang+"#"+method+"-targetAudit"),method);
   if(method==="morocco")assert.ok(html.includes("calculator.html?lang="+lang+"&amp;moroccoElevation=SLED5"));
  }
 }
 assert.ok(read("libraries.js").includes("calculateMoroccoCatalogTrial("));
 const cities=JSON.parse(readFileSync(new URL("../research/calculator-cities.json",import.meta.url)));
 const ids=Object.keys(JSON.parse(read("calendar/review/atlas46.json")).moroccoSrtm.sites);
 assert.equal(cities.filter(c=>c.countryCode==="MA"&&ids.includes(c.id)).length,15);
});
