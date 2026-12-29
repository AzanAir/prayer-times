import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
const {mwl,gulf,jordan}=read("sources45");
test("Athens and Manama AlAdhan comparisons stay separate from committee data",()=>{
 for(const r of [mwl,gulf]){
  assert.equal(r.type,"software");
  const u=new URL(r.url);
  assert.equal(u.host,"api.aladhan.com");
  assert.equal(u.searchParams.get("method"),r===mwl?"3":"8");
  assert.equal(r.all.days,366);
  assert.deepEqual(r.all.tested.map(c=>c[1]),[366,366,366,r===mwl?330:365,366,366]);
  assert.ok(r.all.solarAgreement.every(c=>c[1]===366));
  assert.equal(r.misses.length,r===mwl?36:1);
  assert.ok(r.misses.every(([date,k,d])=>date.startsWith("2028-")&&k==="asr"&&Math.abs(d)>1));
 }
});
test("The May Amman index counts May 12 once and keeps all four unresolved differences",()=>{
 assert.equal(jordan.type,"indexed");
 assert.equal(jordan.all.days,31);
 assert.equal(jordan.additional.days,30);
 assert.deepEqual(jordan.all.base.map(c=>c[1]),[31,0,31,31,4,31]);
 assert.deepEqual(jordan.all.tested.map(c=>c[1]),[31,29,31,31,29,31]);
 assert.ok(jordan.all.loss.flat().every(n=>n===0));
 assert.ok(jordan.all.solarAgreement.every(c=>c[1]===31));
 assert.deepEqual(jordan.misses,[["2026-05-14","maghrib",9],["2026-05-15","sunrise",10],
  ["2026-05-15","maghrib",10],["2026-05-16","sunrise",9]]);
 const earlier=read("amman-month").combined;
 assert.equal(jordan.combined.days,126);
 assert.deepEqual(jordan.combined.trial,earlier.trial.map((a,i)=>a.map((v,j)=>v+jordan.additional.tested[i][j])));
 assert.deepEqual(jordan.combined.trial.map(c=>c[1]),[125,124,125,126,117,126]);
});
