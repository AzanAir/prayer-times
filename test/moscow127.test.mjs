import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateMoscowTimetableTrial as trial,calculatePrayerEvents as calc} from "../dist/index.js";
import {predict,point,times} from "../research/moscow110-plan.mjs";
import report from "../site/calendar/review/moscow127.json" with {type:"json"};
import {calculator} from "./calculator-helper.mjs";
const hash=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
test("Moscow February and March transfer counts new dates once and preserves the frozen forecast",()=>{
 const {rows}=report;
 assert.deepEqual(rows.map(r=>[r.start,r.days,r.repeats]),[["2023-02",28,0],["2023-03",22,9],["2024-02",29,0],["2024-03",10,21]]);
 for(const year of [2023,2024]){
  const predictions=[];
  for(let ms=Date.UTC(year,1,1);ms<Date.UTC(year,4,1);ms+=86400000)predictions.push(predict(new Date(ms).toISOString().slice(0,10),118));
  for(const row of rows.filter(r=>r.start.startsWith(year))){
   assert.equal(hash(predictions),row.plan);
   const output=predictions.filter(r=>r.date.startsWith(row.start)).slice(0,row.days).map(({date,base,raw,safe})=>{
    const a=times(calc({...point,date})),b=times(trial({date})),c=times(trial({date,mode:"retain-close"}));
    assert.deepEqual([a,b,c],[base,raw,safe]);
    return [date,a,b,c];
   });
   assert.equal(hash(output),row.digest);
   assert.equal(row.events[0].safe[1],row.days);
   assert.equal(row.events[0].point[3],0);
   for(const e of row.events){
    assert.equal(e.safe[2],row.days);
    assert.equal(e.worse,0);
   }
  }
 }
 assert.equal(rows.flatMap(r=>r.events).reduce((n,e)=>n+e.safe[1],0),505);
});
test("Moscow leap day links show the tested mode and April gaps stay unavailable",()=>{
 for(const tr of [false,true]){
  const {get}=calculator("?moscowTrial=1&date=2024-02-29",tr);
  assert.equal(get("answer").hidden,false);
  assert.match(get("source").textContent,/retain-close/);
  assert.ok(get("times").innerHTML.includes(trial({date:"2024-02-29",mode:"retain-close"}).fajr.time));
 }
 for(let d=22;d<=30;d++)assert.doesNotThrow(()=>trial({date:"2023-04-"+d}));
});
import year from "../site/calendar/review/moscow127-year.json" with {type:"json"};
test("Moscow 2024 uses 366 unique civil dates and compares each published event separately",()=>{
 assert.equal(year.months.length,12);
 assert.equal(year.total.days,366);
 assert.deepEqual(year.total.worse,[0,0,0,0,0,0]);
 assert.deepEqual(year.total.safe.map(x=>x[1]),[364,366,297,366,355,354]);
 assert.deepEqual(year.misses,[]);
 for(const [m,r] of year.months.entries()){
  assert.equal(r.month,m+1);
  assert.equal(r.days,new Date(Date.UTC(2024,m+1,0)).getUTCDate());
  const output=Array.from({length:r.days},(_,i)=>{
   const date=new Date(Date.UTC(2024,m,i+1)).toISOString().slice(0,10);
   return [date,times(calc({...point,date})),times(trial({date})),times(trial({date,mode:"retain-close"}))];
  });
  assert.equal(hash(output),r.digest);
  for(const a of r.safe)assert.equal(a[2],r.days);
 }
 for(const k of ["base","raw","safe"])for(let j=0;j<6;j++)for(let n=0;n<4;n++)
  assert.equal(year.total[k][j][n],year.months.reduce((a,r)=>a+r[k][j][n],0));
});
