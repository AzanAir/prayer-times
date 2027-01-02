import {test} from "node:test";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
const report=JSON.parse(readFileSync(new URL("../site/calendar/review/mwl62.json",import.meta.url)));
test("Munich MWL check pins 25 complete months and unchanged annual transfer parameters",()=>{
 const hash=createHash("sha256");
 assert.deepEqual(report.point,{id:"3MXLP",latitude:48.152126,longitude:11.544467,timezone:"Europe/Berlin"});
 assert.equal(report.months.length,25);
 const clocks=(date,madhab,highLatitude)=>{
  const v=calculatePrayerEvents({...report.point,method:"mwl",date,madhab,highLatitude});
  return report.keys.map(k=>Number(v[k].time.slice(0,2))*60+Number(v[k].time.slice(3))+1440*v[k].dayOffset);
 };
 for(const [i,m] of report.months.entries()){
  assert.equal(m.id,new Date(Date.UTC(2026,11+i,1)).toISOString().slice(0,7));
  assert.equal(m.days,new Date(Date.UTC(2026,12+i,0)).getUTCDate());
  for(let day=1;day<=m.days;day++){
   const date=m.id+"-"+String(day).padStart(2,"0");
   const standard=clocks(date,"standard","angle"),hanafi=clocks(date,"hanafi","angle"),seventh=clocks(date,"hanafi","seventh");
   const candidate=seventh.map((v,k)=>v+[0,0,3,0,2,0][k]);
   hash.update(JSON.stringify([date,standard,hanafi,seventh,candidate]));
  }
 }
 assert.equal(hash.digest("hex"),report.engine);
});
test("Munich calendar keeps all six event denominators, including the displaced 2028 Isha",()=>{
 assert.deepEqual(report.exceptions,[]);
 assert.deepEqual(report.exactLost,[{date:"2028-09-17",key:"isha",delta:-1}]);
 const samples=[report.months[0],report.annual,report.transfer];
 assert.deepEqual(samples.map(s=>s.days),[31,365,366]);
 assert.deepEqual(samples.map(s=>s.scores.standard.hits.map(v=>v[3])),[[31,31,30,0,31,31],[177,365,340,0,365,195],[178,366,347,0,366,196]]);
 for(const s of samples){
  const months=report.months.filter(m=>m.id.startsWith(s.id));
  for(const [model,row] of Object.entries(s.scores))for(let k=0;k<6;k++){
   for(let t=0;t<=3;t++){
    for(const key of ["hits","loss","gain"])assert.equal(row[key][k][t],months.reduce((a,m)=>a+m.scores[model][key][k][t],0));
    assert.equal(row.hits[k][t],s.scores.standard.hits[k][t]+row.gain[k][t]-row.loss[k][t]);
   }
   assert.equal(s.scores.candidate.hits[k][1],s.days);
   assert.equal(s.scores.candidate.loss[k][0],+(s.id==="2028"&&k===5));
  }
 }
});
