// Aggregate only. The versioned scripts and the input timetables stay local.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
const read=name=>JSON.parse(readFileSync(process.argv[2]+"/"+name+".json"));
const rows=read("detail"),results=read("result");
assert.equal(rows.length,3217);
assert.equal(new Set(rows.map(r=>r.site+r.date)).size,rows.length);
for(const {models} of rows){
 assert.equal(models.v1[0],models.v2[0]);
 assert.equal(models.v2[0],models.v3[0]);
}
const report={};
for(const key of ["king","king2026","other"]){
 const samples=rows.filter(r=>key==="other"?r.site!=="king":r.site==="king"&&(key==="king"||r.date.startsWith("2026")));
 const group=report[key]={days:samples.length};
 for(const model of ["baseline","v1","v2","v3","v3up"]){
  const hits=[],loss=[];
  for(let n=0;n<4;n++){
   const miss=samples.filter(r=>Math.abs(r.models[model][0]-r.t[0])>n);
   hits.push(samples.length-miss.length);
   loss.push(miss.filter(r=>Math.abs(r.models.baseline[0]-r.t[0])<=n).length);
  }
  assert.deepEqual(hits,results[key][model].fajr.hits);
  assert.deepEqual(loss,results[key][model].fajr.loss);
  group[model]={hits,loss};
 }
}
writeFileSync(new URL("../site/calendar/review/praytimes-versions.json",import.meta.url),JSON.stringify(report)+"\n");
