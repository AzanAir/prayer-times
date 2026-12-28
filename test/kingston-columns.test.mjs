import {readFileSync} from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import report from "../site/calendar/review/kingston-columns.json" with {type:"json"};
const total=(rows,fn)=>rows.reduce((n,r)=>n+fn(r),0);
test("The two 2022 Kingston sheets disagree on both shared dates and count each date once",()=>{
 const {sheets,clash,annual}=report;
 assert.deepEqual(clash,[
  {date:"2022-05-01",delta:[2,1,0,0,-1,-1],equalsPrevious:false},
  {date:"2022-05-02",delta:[2,2,1,-1,-2,-2],equalsPrevious:true}
 ]);
 assert.equal(total(sheets,r=>r.days)-clash.length,120);
 for(const r of sheets)assert.equal(r.events[0][2],r.days);
 assert.deepEqual(sheets.find(r=>r.id==="01").exceptions,[["2022-01-29","dhuhr",-2],["2022-01-30","dhuhr",-2]]);
 assert.deepEqual(sheets.find(r=>r.id==="ramadan").events.map(e=>e[2]),[32,28,32,32,32,27]);
 assert.deepEqual(annual.map(r=>[r.year,r.checked,r.days,r.raw[2],r.previous[2],r.candidate[2],r.loss,r.exactLoss]),[
  ["2022",365,120,120,112,112,8,2],["2024",366,184,137,184,184,0,0],
  ["2025",365,304,277,304,304,0,0],["2026",365,365,227,362,365,0,0]
 ]);
 assert.equal(total(annual,r=>r.over),167);
 assert.equal(annual[3].peak,112.512);
});
test("Kingston printed Fajr uses 14 horizon observations per sheet and keeps the failed lag tests visible",()=>{
 const {weeks,annual}=report;
 assert.equal(new Set(weeks.map(r=>r.id)).size,32);
 assert.equal(total(weeks,r=>r.days+7),total(annual,r=>r.days));
 for(const r of weeks){
  assert.equal(r.lag,Number(r.errors[1]<r.errors[0]));
  assert.equal(r.strict,Number(r.split[1].every((v,i)=>v<r.split[0][i])));
  assert.deepEqual(r.split.map(pair=>pair[0]+pair[1]),r.errors);
  assert.equal(r.transition[2],r.days);
  assert.equal(r.transitionLoss,0);
 }
 assert.deepEqual(weeks.flatMap(r=>r.repeat),["2025-03-09"]);
 assert.deepEqual(weeks.filter(r=>r.strict).map(r=>r.id),["2022-04","2025-04","2025-05","2025-07","2025-10"]);
 assert.deepEqual(["raw","same","pred","both","transition"].map(k=>total(weeks,r=>r[k][2])),[587,669,715,728,749]);
 assert.equal(total(weeks,r=>r.transition[1]),509);
 assert.equal(total(weeks,r=>r.transitionExactLoss),11);
 assert.equal(total(weeks,r=>r.over),241);
 assert.equal(Math.max(...weeks.map(r=>r.peak)),128.944);
 const csv=readFileSync(new URL("../site/calendar/review/events.csv",import.meta.url),"utf8").trim().split("\n");
 for(const [scope,count] of [["kingWeeks",32],["kingAnnual",4],["kingSheets",24]]){
  const lines=csv.filter(l=>l.startsWith(scope+","));
  assert.equal(lines.length,count);
  assert.ok(lines.every(l=>l.split(",")[8]==="diagnostic"));
 }
 assert.match(csv.find(l=>l.startsWith("method,isna,fajr,")),/^method,isna,fajr,227,365,110,362,135,below,/);
});
test("Regional guide preserves the three separate Malaysia sections",()=>{
 const text=readFileSync(new URL("../docs/regional-controls.md",import.meta.url),"utf8");
 for(const heading of ["Catalog trial for 2026","Malaysian dawn rounding","Malaysian calendars across years"])
  assert.equal(text.split("### "+heading+"\n").length,2);
});
test("Kingston solar limits and calendar-free estimates stay separate from ISNA",()=>{
 const {bounds,weeks}=report;
 assert.deepEqual([bounds.days,bounds.outside,bounds.impossible,bounds.forcedOutside],[749,241,56,56]);
 assert.deepEqual(bounds.limits.map(r=>[r.seconds,r.within,r.loss,r.over]),[[60,693,0,0],[90,741,0,167],[120,749,0,241]]);
 assert.equal(bounds.limits[0].within+bounds.impossible,bounds.days);
 const {rows,ceiling}=JSON.parse(readFileSync(new URL("../site/calendar/review/kingston-free.json",import.meta.url)));
 assert.equal(ceiling,950);
 assert.equal(rows.subset.same.within,total(weeks,r=>r.same[2]));
 assert.deepEqual(Object.values(rows).map(r=>[r.days,r.raw.within,r.same.within,r.same.loss,r.summer.within,r.summer.loss]),[
  [120,120,103,17,101,19],[184,137,184,0,98,46],[304,277,222,67,304,0],[365,227,365,0,195,68],
  [749,587,669,67,530,107],[1095,1095,970,125,1026,69],[31,31,31,0,31,0]
 ]);
});

test("Kingston printed estimate keeps the actual ISNA Fajr separate in both bundles",async()=>{
 const {estimateKingstonPrintedFajr:estimate,calculatePrayerEvents}=await import("../dist/index.js");
 const {runInNewContext}=await import("node:vm");
 const {createHash}=await import("node:crypto");
 const read=name=>readFileSync(new URL("../site/"+name,import.meta.url),"utf8");
 const browser=runInNewContext(read("engine.js")+"\nAzanAir");
 const data=JSON.parse(read("calendar/review/kingston-delay.json"));
 const rows=[],delays=[0,0,0];
 for(let i=0;i<365;i++){
  const date=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10);
  const event=calculatePrayerEvents({date,latitude:44.28452,longitude:-76.54206,timezone:"America/Toronto",method:"isna"}).fajr;
  const r=estimate({date});
  assert.deepEqual(JSON.parse(JSON.stringify(browser.estimateKingstonPrintedFajr({date}))),r);
  assert.equal(r.solarFajr,event.time);
  assert.ok([0,1,2].includes(r.delayMinutes));
  const minute=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
  assert.equal(minute(r.printedEstimate)-minute(event.time),r.delayMinutes);
  rows.push([date,r.solarFajr,r.printedEstimate,r.delayMinutes]);
  delays[r.delayMinutes]++;
 }
 assert.equal(createHash("sha256").update(JSON.stringify(rows)).digest("hex"),data.digest);
 assert.deepEqual(delays,[185,114,66]);
 assert.deepEqual(delays,data.delays);
 assert.deepEqual(data.events.map(r=>[r.within,r.exact]),[[365,205],[365,268],[365,115],[365,120],[365,107],[363,132]]);
 assert.ok(data.events.every(r=>!r.loss&&!r.exactLoss));
 assert.deepEqual([data.independent.within,data.independent.exact,data.agreement,data.over,data.asymmetry],[365,202,360,128,0]);
 const lines=read("calendar/review/events.csv").split("\n").filter(l=>l.startsWith("kingDelay,"));
 assert.equal(lines.length,6);
 assert.ok(lines.every(l=>l.split(",")[8]==="diagnostic"));
 for(const date of ["2026-02-29","2025-03-09","2027-01-01","2026-7-27",null])assert.throws(()=>estimate({date}),RangeError);
 const free=JSON.parse(read("calendar/review/kingston-free.json")).rows;
 assert.deepEqual(Object.values(free).map(r=>[r.later.within,r.later.loss,r.later.exactLoss]),[
  [120,0,2],[178,0,4],[289,0,21],[365,0,0],[730,0,23],[970,125,461],[31,0,8]
 ]);
});
