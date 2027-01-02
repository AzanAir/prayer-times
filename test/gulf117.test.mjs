import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {digest,keys,predict} from "../research/gulf117-plan.mjs";
const report=JSON.parse(readFileSync(new URL("../site/calendar/review/gulf117.json",import.meta.url)));
test("Gulf software comparison preserves twelve prior forecasts and six independent controls",()=>{
 assert.equal(report.type,"software");
 assert.equal(report.method,"gulf");
 assert.deepEqual(report.events,keys);
 assert.equal(report.days,4384);
 assert.deepEqual(report.asrDelta,{"-1":1274,"0":1867,"1":1243});
 assert.deepEqual(report.hits.map(a=>a[0]),[4331,4338,4358,1867,4345,4345]);
 assert.deepEqual(report.independent.map(a=>a[0]),[4354,4355,4323,4286,4309,4309]);
 assert.equal(report.rows.length,12);
 assert.equal(new Set(report.rows.map(r=>r.id)).size,12);
 for(const country of ["BH","SA","QA","OM","AE","KW"])
  assert.equal(report.rows.filter(r=>r.countryCode===country).length,2);
 for(const year of [2024,2025,2026])assert.equal(report.rows.filter(r=>r.year===year).length,4);
 for(const row of report.rows){
  const forecast=predict(row);
  assert.equal(forecast.length,row.days);
  assert.equal(digest(JSON.stringify(forecast)),row.prediction);
  assert.match(row.sha256,/^[a-f0-9]{64}$/);
  assert.equal(row.url,"https://api.aladhan.com/v1/calendar/"+row.year+"?latitude="+row.latitude+"&longitude="+row.longitude+"&method=8&school=0&timezonestring="+encodeURIComponent(row.timezone));
  assert.deepEqual(row.outliers,[]);
  for(const counts of [...row.hits,...row.independent])assert.equal(counts[1],row.days);
 }
 for(const field of ["hits","independent","providerSolar"]){
  const sums=keys.map((_,j)=>[0,1,2,3].map(n=>report.rows.reduce((s,r)=>s+r[field][j][n],0)));
  assert.deepEqual(sums,report[field]);
 }
});
