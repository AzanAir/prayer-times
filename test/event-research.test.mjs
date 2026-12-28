import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {calculatePrayerEvents as calc, calculateJakimZoneEvents as zone, explainPrayerEvents as explain,calculateCheckedOvernightEvents as overnight} from "../dist/index.js";
const file=name=>readFileSync(new URL("../site/"+name,import.meta.url),"utf8");
const review=name=>JSON.parse(file("calendar/review/"+name+".json"));
const browser=runInNewContext(file("engine.js")+"\nAzanAir");
const names=["imsak","fajr","sunrise","dhuhr","asr","maghrib","isha"];
const singapore={latitude:1.28967,longitude:103.85007,timezone:"Asia/Singapore",method:"singapore",date:"2025-03-05"};
test("Regional trials are explicit and preserve unaffected clocks and order",()=>{
 for(const [method,regionalProfile,latitude,longitude,timezone,shifts] of [
  ["qatar","doha-evening",25.251557,51.564826,"Asia/Qatar",[0,0,0,0,0,3,3]],
  ["qatar","doha",25.251557,51.564826,"Asia/Qatar",[-1,-1,0,1,1,3,3]],
  ["tunisia","tunis",36.8,10.183,"Africa/Tunis",[0,0,0,7,0,2,0]],
  ["tunisia","tunisia-2",36.8,10.18,"Africa/Tunis",[0,0,0,0,0,2,0]],
  ["algeria","algeria-3",34.67279,3.263,"Africa/Algiers",[0,0,0,0,0,3,0]]]){
  for(let i=0;i<365;i++){
   const o={latitude,longitude,timezone,method,date:new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10)};
   const a=calc(method==="algeria"?{...o,regionalProfile:"algeria-sunset"}:method==="tunisia"?{...o,regionalProfile:"tunisia-solar"}:o),p={...o,regionalProfile},b=calc(p),web=browser.calculatePrayerEvents(p);
   if(method==="algeria"||regionalProfile==="tunis")assert.deepEqual(calc(o),b);
   assert.deepEqual(b,explain(p).events);
   assert.deepEqual(b,overnight(p,false).events);
   assert.deepEqual(names.map(k=>b[k].utcMinute-a[k].utcMinute),shifts);
   assert.deepEqual(names.map(k=>web[k].time),names.map(k=>b[k].time));
   if(method==="qatar")assert.equal(b.isha.utcMinute-b.maghrib.utcMinute,90);
  }
  assert.throws(()=>calc({...singapore,regionalProfile}),/regional profile/);
 }
 assert.throws(()=>calc({...singapore,method:"qatar",regionalProfile:"doha",madhab:"hanafi"}),/regional profile/);
 for(const override of [{timezone:"UTC"},{madhab:"hanafi"}])
  assert.throws(()=>calc({...singapore,method:"tunisia",timezone:"Africa/Tunis",regionalProfile:"tunis",...override}),/regional profile/);
 assert.throws(()=>calc({...singapore,method:"tunisia",regionalProfile:"algeria-3"}),/regional profile/);
});
test("A Singapore fasting date changes Maghrib alone and is separate from the Ramadan night flag",()=>{
 const a=calc({...singapore,singaporeProfile:"upward"});
 const p={...singapore,singaporeProfile:"upward-iftar"};
 assert.deepEqual(calc({...singapore,singaporeProfile:"upward",ramadanNight:true}),a);
 const b=calc(p);
 assert.deepEqual(names.map(k=>b[k].utcMinute-a[k].utcMinute),[0,0,0,0,0,1,0]);
 assert.equal(explain(p).details.maghrib.adjustmentMinutes,1);
 assert.deepEqual(b,overnight(p,false).events);
 assert.equal(browser.calculatePrayerEvents(p).maghrib.time,b.maghrib.time);
 const rows=Object.values(review("iftar"));
 assert.equal(rows.reduce((n,r)=>n+r.gained,0),24);
 assert.ok(rows.every(r=>!r.lost&&r.days===r.events[4][2]));
});
test("JAKIM takes the earliest sunrise and latest starts, irrespective of point order",()=>{
 const points=review("zones").SGR01.points.map(([latitude,longitude])=>({latitude,longitude}));
 const o={points,date:"2026-03-21"},z=zone(o);
 assert.deepEqual(z,zone({...o,points:[...points].reverse()}));
 const single=points.map(p=>calc({...p,date:o.date,timezone:"Asia/Kuala_Lumpur",method:"jakim"}));
 for(const k of names)assert.equal(z[k].utcMinute,(k==="sunrise"?Math.min:Math.max)(...single.map(s=>s[k].utcMinute)));
 assert.equal(browser.calculateJakimZoneEvents(o).sunrise.time,z.sunrise.time);
 assert.throws(()=>zone({...o,points:[]}),RangeError);
 assert.throws(()=>zone({...o,points:[{latitude:91,longitude:0}]}),RangeError);
 const zones=Object.values(review("zones"));
 assert.deepEqual(names.slice(1).map((_,i)=>zones.reduce((s,r)=>s+r.profiles.extreme[i],0)),[4358,4380,4380,4376,4380,4380]);
});
test("Country and continent coverage counts each Diyanet clock once, separating missing days",()=>{
 const {groups:g,countries:c,trials}=review("coverage");
 assert.deepEqual([g.world.locations,g.world.days,g.world.missing,g.world.catalog],[750,273587,163,8490]);
 assert.equal(Object.keys(c).length,204);
 for(const rows of [Object.values(c),["AS","AF","EU","NA","SA","OC"].map(k=>g[k])]){
  for(let i=0;i<6;i++)for(let j=0;j<3;j++)
   assert.equal(rows.reduce((sum,d)=>sum+d.events[i][j],0),g.world.events[i][j]);
 }
 assert.ok(c.TR.events.every(([n,,w])=>n===3650&&w===n));
 assert.equal(g.americas.locations,100);
 assert.deepEqual(trials.tunisia,{n:68,base:0,preview:63,lost:0});
 assert.ok(Object.entries(trials).every(([k,r])=>!r.lost&&(k==="tunisia"||r.n===r.preview)));
 const csv=file("calendar/review/events.csv").trim().split("\n").slice(1).map(l=>l.split(","));
 const methods=csv.filter(d=>d[0]==="method");
 assert.equal(methods.length,132);
 assert.equal(methods.filter(d=>d[8]==="missing").length,3);
 assert.equal(methods.filter(d=>d[8]==="contrast").length,6);
 for(const d of csv.filter(d=>["met","below"].includes(d[8])))
  assert.equal(d[8],+d[3]*100>=99*+d[4]?"met":"below");
 assert.equal(review("places").filter(p=>p.method==="diyanet").length,750);
 assert.equal(review("doha").holdout.lost,0);
 assert.ok(review("doha").holdout.events.every(([n,,w])=>n===29&&w===n));
});

test("Historical Malaysian zones are calendar limited and agree with three explicit points", async()=>{
 const {calculateJakimHistoricalZone: historical}=await import("../dist/index.js");
 for(const code of ["SGR01","WLY01","SGR02","SGR03"]){
  const points=(code==="SGR02"?[[3+49/60,100+49/60],[3.59796,101.34873],[3.18654,101.49196]]:
    code==="SGR03"?[[3+1/60,101.25],[2.97983,101.577],[2.81765,101.68152]]:
    [...review("zones")[code].points,[2.63475,101+37/60+35.6/3600]])
   .map(([latitude,longitude])=>({latitude,longitude}));
  for(let i=0;i<1461;i++){
   const date=new Date(Date.UTC(2023,0,i+1)).toISOString().slice(0,10);
   const options={date,zone:code},expected=zone({date,points});
   assert.deepEqual(historical(options),expected);
   assert.deepEqual(JSON.parse(JSON.stringify(browser.calculateJakimHistoricalZone(options))),expected);
  }
  for(const date of [code==="WLY01"?"2013-12-31":"2022-12-31","2027-01-01","2026-02-29","2025-13-01"])
   assert.throws(()=>historical({zone:code,date}),RangeError);
 }
 assert.throws(()=>historical({zone:"SGR04",date:"2025-01-01"}),RangeError);
});
test("Chronological controls and archive diagnostics remain separate from raw results",()=>{
 const data=Object.fromEntries(review("regional").map(d=>[d.id,d]));
 for(const id of ["AS","OC"]){
  const raw=review("coverage").groups[id];
  assert.deepEqual(data[id].baseline,raw.events);
  const control=data[id+"Control"];
  assert.equal(control.days,raw.days-raw.locations);
  assert.ok(control.events.every(([n,,w])=>w*100>=99*n));
  assert.equal(control.lost,0);
 }
 assert.equal(data.kingston25.lost,17);
 assert.deepEqual(data.kingston25.events[0],[123,76,102]);
 assert.equal(data.isna.changedOverOne,66);
 assert.deepEqual(data.petaling27.baseline.map(e=>e[2]),[2,26,31,31,31,31]);
 assert.ok(data.petaling27.events.every(([n,,w])=>n===31&&w===31));
 for(const id of ["sgr25","sgr26","wly25","wly26","wly27"]){
  assert.equal(data[id].lost,0);
  assert.ok(data[id].events.every(([n,,w])=>n===365&&w===n));
 }
});
test("Additional Kingston controls retain every available morning and all regressions",()=>{
 const data=Object.fromEntries(review("regional").map(d=>[d.id,d]));
 assert.deepEqual(data["kingston25-extra"].events[0],[123,31,92]);
 assert.deepEqual(data.ceil25.events[0],[304,126,302]);
 assert.deepEqual(data.kingston24.events[0],[92,50,92]);
 assert.deepEqual(data.row25.events[0],[304,211,304]);
 assert.deepEqual(data.row25.baseline[0],[304,76,277]);
 assert.deepEqual(data.kingston24hold.events[0],[92,65,92]);
 assert.deepEqual(data.row24.events[0],[184,50,98]);
 assert.deepEqual([data.bound24,data.bound25,data.bound26].map(r=>r.events[0][2]),[174,237,301]);
 assert.equal(data.bound25.lost,52);
 assert.deepEqual(data.row26.events[0],[365,108,195]);
 assert.equal(data["kingston25-c"].lost,24);
 assert.deepEqual(data.ceil26.events[0],[365,63,289]);
 assert.equal(data.ceil25.lost,2);
 assert.equal(data.ceil26.lost,12);
});
test("Aihui transition preserves the evening and dates the returning dawn correctly", async()=>{
 const {calculateDiyanetEstimate:calc}=await import("../dist/index.js");
 const p={latitude:50.24413,longitude:127.49016,countryCode:"CN",timezone:"Asia/Shanghai",
   diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition:"pre-midnight"};
 let previous;
 for(const [date,time,dayOffset] of [["2027-07-13","02:16",0],["2027-07-14","23:43",-1],
    ["2027-07-15","23:58",-1],["2027-07-16","00:07",0]]){
   const o={...p,date};
   const a=calc(o),original=calc({...o,diyanetDawnTransition:undefined});
   assert.deepEqual([a.fajr.time,a.fajr.dayOffset],[time,dayOffset]);
   assert.deepEqual(a.fajr,a.imsak);
   if(previous)assert.ok(a.fajr.utcMinute>previous.isha.utcMinute);
   assert.deepEqual({...a,imsak:original.imsak,fajr:original.fajr},original);
   assert.deepEqual(calc(o),a);
   assert.equal(browser.calculateDiyanetEstimate(o).fajr.utcMinute,a.fajr.utcMinute);
   previous=a;
 }
 for(const change of [{polar:"unresolved"},{diyanetProfile:"solar-16"},{diyanetDawnTransition:true}])
   assert.throws(()=>calc({...p,date:"2027-07-13",...change}),/dawn transition/);
 assert.throws(()=>browser.calculatePrayerEvents({...singapore,diyanetDawnTransition:"pre-midnight"}),/dawn transition/);
});

test("Effective Morocco horizons are explicit and preserve unrelated clocks",()=>{
 const p={date:"2026-12-16",latitude:32.33725,longitude:-6.34983,timezone:"Africa/Casablanca",method:"morocco"};
 const q={...p,moroccoHorizon:{east:0.9,west:0.8}};
 const old=calc(p),e=calc(q),trace=explain(q);
 assert.deepEqual(e,trace.events);
 assert.deepEqual(e,overnight(q,false).events);
 assert.deepEqual({...e,sunrise:old.sunrise,maghrib:old.maghrib},old);
 assert.ok(e.sunrise.utcMinute<old.sunrise.utcMinute&&e.maghrib.utcMinute>old.maghrib.utcMinute);
 for(const k of ["sunrise","maghrib"]){
  const t=trace.details[k];
  assert.equal(t.baseUtcMs+t.adjustmentMinutes*60000+t.roundingMs,e[k].utcMinute*60000);
  assert.equal(e[k].utcMinute,browser.calculatePrayerEvents(q)[k].utcMinute);
 }
 for(const moroccoHorizon of [null,{east:0},{east:-1,west:0},{east:1,west:NaN},{east:1,west:3.1}])
  assert.throws(()=>calc({...p,moroccoHorizon}),/Morocco horizon/);
 assert.throws(()=>calc({...q,method:"isna"}),/Morocco horizon/);
 for(const trial of review("morocco-horizons")){
   assert.equal(trial.lost,0);
   assert.ok(trial.events.every(([n,,w])=>n===trial.days&&w===n));
 }
});

test("Amman and Zarqa trial uses two points without changing Jordan",async()=>{
 const {calculateAmmanTimetableTrial:trial}=await import("../dist/index.js");
 for(let i=0;i<730;i++){
   const date=new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10);
   const p={date,method:"jordan",timezone:"Asia/Amman"};
   const a=calc({...p,latitude:31.98333,longitude:35.98333});
   const b=calc({...p,latitude:32.025,longitude:35.8381});
   const c=trial({date});
   assert.deepEqual(names.map(k=>c[k].utcMinute-(["imsak","fajr","sunrise"].includes(k)?a:b)[k].utcMinute),[0,0,-6,0,0,1,0]);
   assert.deepEqual(JSON.parse(JSON.stringify(browser.calculateAmmanTimetableTrial({date}))),c);
 }
 const trials=review("regional").filter(r=>r.id==="amman25"||r.id==="amman26");
 assert.equal(trials.reduce((n,r)=>n+r.events.flatMap(e=>e[2]).reduce((a,b)=>a+b,0),0),233);
 assert.ok(trials.every(d=>!d.lost));
});

test("ISNA US cross-check leaves sunrise missing and preserves the Canadian counterexample",()=>{
 const us=review("isna-us");
 assert.deepEqual(us.events,us.check.events);
 assert.deepEqual(us.events.map(e=>e[2]),[365,0,365,349,365,365]);
 assert.deepEqual(us.events[1],[0,0,0]);
 assert.equal(us.lost,24);
 assert.equal(us.canada.loss,93);
 assert.equal(us.midnightAsr[2],365);
 assert.equal(review("london").events.reduce((a,e)=>a+e[1],0),176);
 assert.deepEqual(review("icc").minutes,{"12":2,"13":8,"14":19,"15":1});
});
test("The older Moscow rule fails on the 2026 calendar",()=>{
 const [april,...studies]=review("moscow-spring");
 assert.equal(april.id,"moscow26");
 assert.deepEqual(april.events.map(e=>e[2]),[0,0,0,30,0,28]);
 assert.equal(studies.length,2);
 assert.ok(studies.every(d=>!d.lost&&d.events.every(([n,,w])=>n===30&&w===30)));
 assert.equal(studies.reduce((n,d)=>n+d.exactLost,0),5);
});
test("Solar sensitivity results keep regional losses visible",()=>{
 const [base,geometry,time,tilt,coords,combined]=review("solar-variants");
 assert.equal(base.all.changed,0);
 assert.equal(geometry.crossings.M23YL.loss,95);
 assert.equal(tilt.AS.loss,8);
 assert.equal(tilt.AS.gain,16);
 for(const v of [geometry,time,tilt,coords,combined]){
   assert.ok(v.all.loss>0);
   assert.equal(v.OC.gain,0);
 }
});
test("Independent solar noon control keeps the original denominators",()=>{
 const data=review("noon-control");
 assert.equal(data.length,750);
 assert.equal(data.reduce((n,r)=>n+r.days,0),273587);
 const byCountry={};
 for(const r of data){
  assert.equal(Object.values(r.residuals).reduce((n,v)=>n+v,0),r.days);
  for(const [delta,n] of Object.entries(r.residuals)){
   if(Math.abs(delta)<55) continue;
   assert.ok(Math.abs(Math.abs(delta)-60)<=1);
   byCountry[r.country]=(byCountry[r.country]??0)+n;
  }
 }
 assert.deepEqual(byCountry,{AU:915,MN:3650,GE:730,CU:293,CA:127});
});
test("Conditional upper bounds use verified disjoint intervals and all observed clocks",()=>{
 const rows=file("calendar/review/bounds.csv").trim().split("\n").slice(1);
 assert.equal(rows.length,23);
 assert.ok(!rows.some(l=>l.startsWith("algeria,")));
 assert.ok(rows.includes("isna,fajr,365,227,365,9,356"));
 for(const row of rows){
   const [id,key,...fields]=row.split(",");
   const [n,w,verified,count,cap]=fields.map(Number);
   assert.ok(id!=="gulf"&&id!=="moonsighting");
   const i=["fajr","sunrise","dhuhr","asr","maghrib","isha"].indexOf(key);
   const [days,within,,v,d]=review(id).sample.events[i];
   assert.deepEqual([n,w,verified,count,cap],[days,within,v,d,days-d]);
   assert.ok(cap*100<n*99&&w<=cap&&count<=verified);
 }
});
test("Lisbon bounded reflection preserves the other clocks and browser parity over both years",async()=>{
 const {calculateLisbonTimetableTrial:trial}=await import("../dist/index.js");
 for(const date of ["2025-12-31","2028-01-01","2026-02-29","2027-04-31"])
   assert.throws(()=>trial({date}),RangeError);
 for(let i=0;i<730;i++){
   const date=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10);
   const original=calc({method:"portugal",date,latitude:38.72509,longitude:-9.1498,timezone:"Europe/Lisbon"});
   const p=trial({date});
   for(const k of names.slice(2))assert.deepEqual(p[k],original[k]);
   assert.ok(p.fajr.estimated&&p.imsak.estimated);
   assert.ok(Math.abs(p.fajr.utcMinute-original.fajr.utcMinute)<=1);
   assert.equal(p.fajr.utcMinute-p.imsak.utcMinute,10);
   assert.deepEqual(JSON.parse(JSON.stringify(browser.calculateLisbonTimetableTrial({date}))),p);
 }
 for(const d of review("lisbon")){
   assert.equal(d.lost,0);
   assert.equal(d.events[0][2],364);
   assert.ok(d.events.every(([n,,w])=>n===365&&w>=362));
 }
 for(const d of Object.values(review("lisbon-geometry"))){
   assert.equal(d.within,365);
   assert.ok(d.maximumSeconds<=60);
 }
});

test("Previous-night Moonsighting trial retains matches, missing fields and overnight failures",()=>{
 const m=review("previous-night"),years=review("night-stress");
 assert.deepEqual(m.events[0],[6513,4059,6269]);
 assert.deepEqual(m.events.slice(1),m.baseline.slice(1));
 assert.equal(m.lost,0);
 assert.equal(m.exactLost,234);
 assert.equal(m.conflicts,209);
 assert.ok(m.conflicts>2*Math.floor(m.days/100));
 for(const [k,n] of Object.entries({total:844458,oldOverlap:696,overlap:631,checked:628,previous:574,recovered:54,newOverlap:0,loss:0}))
   assert.equal(years.reduce((a,y)=>a+y[k],0),n);
 const p={method:"moonsighting",moonsightingProfile:"method-2-previous-night",latitude:67.212628,longitude:23.363697,timezone:"Europe/Stockholm"};
 for(const date of ["2025-05-30","2025-05-31","2027-01-02","2028-02-29"]){
   assert.deepEqual(JSON.parse(JSON.stringify(browser.calculatePrayerEvents({...p,date}))),calc({...p,date}));
 }
 assert.throws(()=>overnight({...p,date:"2025-05-31"},false),/local_prayer_night_collision/);
});

test("Selangor 2027 uses an explicit district and leaves the historical region ambiguous",async()=>{
 const {calculateJakim2027Trial:trial}=await import("../dist/index.js");
 const areas=review("selangor-year");
 assert.equal(areas.length,9);
 assert.equal(areas.flatMap(r=>r.misses).length,5);
 assert.equal(areas.reduce((s,r)=>s+(r.lost??0),0),1);
 assert.equal(areas.reduce((s,r)=>s+(r.exactLost??0),0),465);
 assert.equal(areas.flatMap(r=>r.old??[]).reduce((s,e)=>s+365-e[2],0),1840);
 for(const d of areas){
   assert.ok(d.events.every(([n,,w])=>n===365&&w>=362));
   assert.ok(d.misses.every(r=>r.d===2&&r.independentDelta===2&&r.key==="fajr"));
   assert.equal(d.physical[2],365);
   assert.equal(d.extraTwo[2],0);
 }
 for(const area of [...areas.map(s=>s.id),"WLY01","WLY02"]){
   for(const date of ["2027-01-01","2027-03-03","2027-07-01","2027-12-31"]){
     const p={date,area};
     assert.deepEqual(JSON.parse(JSON.stringify(browser.calculateJakim2027Trial(p))),trial(p));
   }
 }
 for(const area of ["SGR01","SGR02","SGR03","toString","__proto__",["petaling"],null])
   assert.throws(()=>trial({date:"2027-01-01",area}),RangeError);
 for(const date of ["2026-12-31","2027-02-29","2028-01-01"])
   assert.throws(()=>trial({date,area:"petaling"}),RangeError);
});
test("Ontario compares one published month twice without pooling the observations",()=>{
 const [mosque,city]=review("ontario");
 for(const d of [mosque,city]){
  assert.equal(d.days,31);
  assert.ok(d.events.every(([n,,w])=>n===31&&w===31));
  assert.deepEqual(d.dawn.thirteen,[31,0,0]);
 }
 assert.deepEqual(city.events[0],[31,31,31]);
 assert.equal(mosque.events[0][1],21);
});
test("Independent solar clocks isolate the same 17 locations across six events",()=>{
 const data=review("clock-geometry");
 assert.equal(new Set(data.map(r=>r.id)).size,49);
 assert.equal(data.reduce((s,d)=>s+d.days,0),10290);
 const marked=data.filter(d=>d.ahead+d.behind);
 const noon=review("noon-control").filter(d=>["GE","MN","AU"].includes(d.country)&&d.intervals.some(i=>i[2]));
 assert.deepEqual(marked.map(r=>r.id).sort(),noon.map(r=>r.id).sort());
 assert.equal(marked.length,17);
 const west=data.filter(r=>r.zone==="Asia/Hovd");
 assert.equal(west.length,17);
 assert.equal(west.filter(r=>r.ahead===120).length,8);
 for(const d of marked){
   assert.ok([...d.minimum,...d.maximum].every(n=>Math.abs(Math.abs(n)-60)<=2));
   if(d.country==="AU")assert.deepEqual(d.intervals,[["2027-01-01","2027-04-03",1],["2027-10-03","2027-12-31",1]]);
   if(d.country==="MN")assert.equal(d.ahead+d.behind,120);
 }
 assert.ok(data.every(r=>r.other.every(n=>n===0)));
 for(const [region,total,count] of [["AS",89060,1930],["OC",10220,915]]){
   const affected=marked.filter(r=>(r.country==="AU")===(region==="OC"));
   assert.equal(affected.reduce((n,r)=>n+r.ahead+r.behind,0),count);
   assert.ok((total-count)*100<99*total);
 }
});

test("Kingston printed horizon replay distinguishes calendar fit from continuous dawn",()=>{
 const data=Object.fromEntries(review("regional").map(d=>[d.id,d]));
 const rows=[data.pair24,data.pair25,data.pair26];
 assert.deepEqual(rows.map(d=>d.repeats),[false,true,false]);
 assert.deepEqual(rows.map(d=>d.events[0]),[[184,115,184],[304,211,304],[365,247,365]]);
 assert.deepEqual(rows.map(d=>[d.lost,d.exactLost,d.early,d.late,d.impossible]),
   [[0,4,3,68,10],[0,1,0,73,0],[0,5,7,128,62]]);
});

test("Same-zone neighbouring calendar bound uses disjoint locations and no model",()=>{
 const {eligible,pairs}=review("nearby-clocks");
 assert.deepEqual([eligible,pairs.length],[748,337]);
 assert.equal(pairs.filter(p=>p.days===365).length,14);
 const rows=pairs.filter(p=>p.witness);
 assert.equal(rows.length,5);
 assert.equal(new Set(rows.flatMap(r=>r.ids)).size,10);
 assert.deepEqual(rows[0].ids,["D5D5B","WNTUP"]);
 assert.deepEqual(rows.map(x=>Math.max(...x.engineMax)),[1,3,6,5,9]);
 for(const r of rows){
   assert.equal(r.country,"MN");
   assert.equal(r.days,365);
   assert.ok(r.km<=50);
   assert.equal(r.ranges.length,6);
   assert.ok(r.ranges.flat().every(v=>Math.abs(v)>=52 && Math.abs(v)<=70));
 }
});

test("Selangor 2 and 3 retain FAQ matches and disclose the September Asr",()=>{
 const studies=review("selangor-history");
 assert.deepEqual(studies.map(x=>x.id),["zone2-23","zone2-24","zone2-25","zone2-26","zone3-23","zone3-24","zone3-25","zone3-26"]);
 assert.deepEqual(studies.map(x=>x.baseline[1][2]),[22,22,23,24,134,149,159,160]);
 assert.deepEqual(studies.map(x=>x.altExactLost),[17,23,12,16,146,184,176,186]);
 for(const x of studies){
  assert.equal(x.lost+x.exactLost,0);
  assert.equal(x.days,x.id.endsWith("-24")?366:365);
  assert.ok(x.events.every(([n,,w])=>n===x.days&&w>=n-1));
  assert.ok(x.geometry.every(([n,,w])=>n===x.days&&w===n));
  assert.ok(x.allEdges.every(([n,,w])=>n===x.days&&w===n));
 }
 assert.deepEqual(studies.flatMap(x=>x.misses??[]),[{date:"2025-09-16",diff:[0,0,0,-2,0,0]}]);
});

test("Table-point sensitivity never certifies a geographic or civil-time change",()=>{
 const data=review("table-points");
 assert.equal(new Set(data.map(s=>s.id)).size,750);
 assert.equal(data.filter(s=>!s.key).length,2);
 assert.equal(data.filter(s=>s.key&&!s.point).length,39);
 const byId=id=>data.find(x=>x.id===id);
 assert.equal(byId("ETBMX").key,"33338");
 assert.equal(byId("NMV5Q").key,"16010");
 assert.equal(byId("W7CMJ").key,"15192");
 const burnside=byId("M5BS5");
 assert.ok(burnside.km>680);
 assert.deepEqual([burnside.point.lost,burnside.joint.lost],[2190,0]);
 assert.equal(byId("SXHWY").point.gained,1930);
 for(const [region,count,days,gain,lost] of [["AS",220,80300,10730,0],["OC",28,10220,5490,0],["world",709,258622,16982,4260]]){
  const subset=data.filter(s=>s.point&&(region==="world"||s.region===region));
  assert.equal(subset.length,count);
  assert.equal(subset.reduce((n,s)=>n+s.days,0),days);
  assert.equal(subset.reduce((n,s)=>n+s.transfer.gained,0),gain);
  assert.equal(subset.reduce((n,s)=>n+s.transfer.lost,0),lost);
 }
 const rows=file("calendar/review/events.csv").split("\n").filter(l=>l.startsWith("locationStudy,"));
 assert.equal(rows.length,90);
 assert.ok(rows.every(l=>l.split(",")[8]==="diagnostic"));
});

test("Ocean County keeps the ISNA dawn, sunrise and all other non-Asr events",async()=>{
 const {calculateOceanCountyTimetableTrial:trial}=await import("../dist/index.js");
 const check=review("isna-crossings");
 for(const year of [2025,2026,2027]){
  const data=check["nj"+(year%100)];
  let changed=0;
  for(let i=0;i<365;i++){
   const date=new Date(Date.UTC(year,0,i+1)).toISOString().slice(0,10);
   const p={date,method:"isna",timezone:"America/New_York",latitude:40.03820,longitude:-74.24386};
   const a=calc(p),b=trial({date});
   assert.deepEqual(JSON.parse(JSON.stringify(browser.calculateOceanCountyTimetableTrial({date}))),b);
   for(const k of names)if(k!=="asr")assert.deepEqual(a[k],b[k]);
   const shift=b.asr.utcMinute-a.asr.utcMinute;
   assert.ok(Math.abs(shift)<=1);
   changed+=+(shift!==0);
   assert.equal(b.asr.estimated,shift!==0);
   assert.equal(b.asr.dayOffset,0);
   assert.ok(a.dhuhr.utcMinute<b.asr.utcMinute&&b.asr.utcMinute<a.maghrib.utcMinute);
  }
  assert.ok(changed>0);
  assert.equal(data.fajr.events[2],365);
  assert.equal(data.limit55.early+data.limit55.late,0);
  assert.equal(data.limit55.lost,0);
 }
 assert.equal(check.on26.limit45.lost,22);
 assert.equal(check.on26.midnight.lost,93);
 assert.deepEqual(check.events[1],[0,0,0]);
 for(const date of ["2024-12-31","2028-01-01","2026-02-29","2027-13-01"])
  assert.throws(()=>trial({date}),RangeError);
});

test("Ocean County discloses the failed 45 second transfer and every 55 second loss",()=>{
 const {nj25,nj26,nj27,on26}=review("isna-crossings");
 const rows=[nj25,nj26,nj27];
 assert.deepEqual(rows.map(d=>d.asr.events[2]),[336,349,328]);
 assert.deepEqual(rows.map(d=>d.limit45.events[2]),[365,365,354]);
 assert.deepEqual(rows.map(d=>d.limit55.events[2]),[365,365,363]);
 assert.deepEqual(rows.map(d=>d.limit55.exactLost),[3,0,0]);
 assert.deepEqual(rows.map(d=>d.limit55.maxSeconds),[56,55,56]);
 assert.equal(on26.limit55.lost,46);
 assert.deepEqual(nj27.limit55.misses.map(d=>d.date),["2027-01-30","2027-01-31"]);
});
test("London office reports the same 186 clocks as Southall without doubling the sample",()=>{
 const a=review("mwl-office");
 assert.deepEqual(a.events.map(e=>e[2]),[0,0,0,31,0,0]);
 assert.ok(a.southall.every(([n,x,w])=>n===31&&x===n&&w===n));
 const rows=file("calendar/review/events.csv").split("\n").filter(l=>l.startsWith("method,mwl,"));
 assert.equal(rows.length,6);
 assert.ok(rows.every(l=>l.split(",")[4]==="31"));
});

test("Malaysian dawn rounding retains fractional-second and early-start checks",()=>{
 const {rows}=review("malaysia-dawn");
 assert.equal(new Set(rows.map(r=>r.area+r.year)).size,18);
 const sum=(list,mode,key)=>list.reduce((v,r)=>v+r.tests[mode][key],0);
 const old=rows.filter(r=>r.year<2027),district=rows.filter(r=>r.year===2027&&r.area!=="WLY01");
 assert.equal(old.length,8);
 assert.equal(district.length,9);
 assert.equal(sum(old,"floor","lost"),221);
 assert.equal(sum(district,"floor","early"),3281);
 assert.equal(sum(district,"floor","overMinuteEarly"),23);
 assert.equal(sum(district,"ceiling","lost"),12);
 assert.equal(sum(district,"base","within"),3280);
 assert.equal(sum(rows,"base","overMinuteEarly"),0);
 assert.deepEqual(rows.flatMap(r=>r.misses??[]).map(r=>r.secondsAfterPrinted),[61.24,61.61,60.92,62,61.78]);
});

test("Tunis uses Sobh, the solar table and 40 distinct iftars without losing exact clocks",()=>{
 const d=review("tunis-inm");
 assert.equal(d.days,40);
 assert.deepEqual(d.overlap,["2026-02-19","2026-03-19"]);
 assert.deepEqual(d.deltas,Array.from({length:12},()=>[7,2]));
 assert.deepEqual(d.base.map(e=>e[2]),[12,12,0,12,0,12]);
 assert.equal(d.lost+d.exactLost,0);
 for(const sample of [d.tunis,d.catalogTrial]){
  assert.deepEqual(sample.map(e=>e[2]),[12,12,12,12,40,12]);
  assert.ok(sample.every(([n,,w])=>w===n));
 }
 const c=review("tunisia").sample;
 assert.deepEqual([c.complete,c.compared,c.geometryWithin,c.within],[40,268,268,250]);
});

test("Additional 2026 zones use only their reference points and Kelantan convention", async()=>{
 const {calculateJakimHistoricalZone: historical}=await import("../dist/index.js");
 const data=review("zones");
 assert.equal(Object.keys(data).length,12);
 for(const [code,d] of Object.entries(data)){
  assert.deepEqual(d.profiles.historical,Array(6).fill(365));
  if(["SGR01","WLY01"].includes(code))continue;
  const points=d.points.map(([latitude,longitude])=>({latitude,longitude}));
  for(let i=0;i<365;i++){
   const date=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10);
   const expected=zone({date,points,jakimRegion:code.startsWith("KTN")?"kelantan":undefined});
   const options={zone:code,date};
   assert.deepEqual(historical(options),expected);
   assert.deepEqual(JSON.parse(JSON.stringify(browser.calculateJakimHistoricalZone(options))),expected);
  }
  for(const date of [code==="WLY02"?"2018-12-31":code.startsWith("KTN")?"2021-12-31":"2024-12-31","2026-02-29","2027-01-01"])
   assert.throws(()=>historical({zone:code,date}),RangeError);
 }
 for(const zone of ["constructor","__proto__","KTN03","png01",["PNG01"]])
   assert.throws(()=>historical({zone,date:"2026-01-01"}),RangeError);
 for(const [key,n] of [["gained",5572],["lostExact",590],["exact",24178]])
  assert.equal(Object.values(data).flatMap(d=>d[key]).reduce((a,b)=>a+b),n);
});

test("Direct JAKIM clocks verify the secondary archive once per zone and event",()=>{
 const direct=review("jakim-direct"),zones=review("zones");
 assert.deepEqual(direct.map(d=>d.zone).sort(),Object.keys(zones).sort());
 for(const {zone,year,events,sha256,source} of direct){
  assert.equal(year,2026);
  assert.equal(new URL(source).hostname,"www.e-solat.gov.my");
  assert.equal(new URL(source).searchParams.get("zone"),zone);
  assert.match(sha256,/^[0-9a-f]{64}$/);
  assert.deepEqual(events,zones[zone].exact.map(exact=>({same:365,exact,within:365})));
 }
});

test("Fixed-angle dawn limits do not count pooled rows as new observations",()=>{
 const rows=review("dawn-angles");
 assert.deepEqual(rows.map(d=>[d.days,d.fixed,d.best]),[
  [184,139,155],[304,304,304],[365,305,306],[853,737,739],
  [30,30,30],[29,28,28],[30,30,30],[89,68,73],[365,354,354]
 ]);
 for(const r of rows){
  assert.equal(r.byMargin.length,11);
  assert.equal(r.fixed,r.byMargin[5]);
  assert.equal(r.best,Math.max(...r.byMargin));
  if(r.year==="all"){
   const years=rows.filter(d=>d.city===r.city&&d.year!=="all");
   assert.equal(r.days,years.reduce((s,d)=>s+d.days,0));
   r.byMargin.forEach((v,i)=>assert.ok(v<=years.reduce((s,d)=>s+d.byMargin[i],0)));
  }
 }
});

test("Moscow 2026 preserves all 77 failed Isha dates and separates monthly totals",()=>{
 const [all,...months]=review("moscow-current");
 assert.equal(all.days,276);
 assert.equal(months.length,9);
 assert.deepEqual(all.events.map(e=>e[2]),[276,276,276,276,276,199]);
 assert.deepEqual([all.quarter,all.upper,all.lost,all.gained],[180,202,14,1137]);
 assert.deepEqual(all.nightMisses,months.flatMap(m=>m.nightMisses));
 assert.equal(new Set(all.nightMisses.map(r=>r[0])).size,77);
 assert.equal(Math.max(...all.nightMisses.map(r=>Math.abs(r[1]))),25);
 assert.deepEqual(months[1].baseline,review("moscow-spring")[0].baseline);
 for(const key of ["events","baseline"])for(let i=0;i<6;i++)for(let j=0;j<3;j++)
  assert.equal(months.reduce((n,r)=>n+r[key][i][j],0),all[key][i][j]);
});

test("Kingston trial preserves other prayers and independent 15-degree bounds over all dates",async()=>{
 const {calculateKingstonTimetableTrial:trial}=await import("../dist/index.js");
 const rows=review("regional").filter(r=>r.id.startsWith("kingGuard")).sort((a,b)=>a.id.localeCompare(b.id));
 assert.deepEqual(rows.map(d=>[d.days,d.baseline[0][2],d.events[0][2],d.lost,d.exactLost,d.maxSeconds]),
  [[184,137,174,0,0,58.98],[304,277,304,0,0,59.641],[365,227,301,0,0,58.668]]);
 assert.deepEqual(rows.map(d=>[d.minimumSeconds99,d.ceiling,d.events[0][1]]),
   [[82.264,174,43],[46.319,304,93],[101.502,303,124]]);
 assert.deepEqual(rows[2].unresolved,["2026-09-18","2026-09-29"]);
 for(const [j,row] of rows.entries()){
  let moves=0;
  assert.equal(row.checked,j===0?366:365);
  for(let i=0;i<row.checked;i++){
   const date=new Date(Date.UTC(j+2024,0,i+1)).toISOString().slice(0,10);
   const p=trial({date}),base=calc({method:"isna",timezone:"America/Toronto",date,latitude:44.28452,longitude:-76.54206});
   assert.deepEqual(JSON.parse(JSON.stringify(browser.calculateKingstonTimetableTrial({date}))),p);
   for(const k of names.slice(2))assert.deepEqual(p[k],base[k]);
   const shift=p.fajr.utcMinute-base.fajr.utcMinute;
   assert.ok(Math.abs(shift)<=1);
   assert.equal(p.imsak.utcMinute,p.fajr.utcMinute-10);
   if(shift){moves++;assert.ok(p.imsak.estimated&&p.fajr.estimated);}
   else assert.deepEqual(p,base);
  }
  assert.equal(moves,row.changed);
 }
 for(const date of ["2023-12-31","2025-02-29","2027-01-01"])assert.throws(()=>trial({date}),RangeError);
});

test("Independent daylight controls retain all 272 sites and the original Pingxiang point",()=>{
 const data=review("daylight");
 assert.equal(new Set(data.map(d=>d.id)).size,272);
 for(const [region,n,gaps,other] of [["AS",244,4380,[127,144,156,184]],["OC",28,915,[0,0,0,0]]]){
  const rows=data.filter(d=>d.region===region);
  assert.equal(rows.length,n);
  assert.ok(rows.every(r=>r.days===365));
  assert.equal(rows.flatMap(d=>d.intervals).reduce((s,[a,b])=>s+b-a+1,0),gaps);
  for(const [i,residual] of other.entries()){
   assert.equal(rows.reduce((s,d)=>s+d.counts[i].disjoint,0),gaps+residual);
   assert.equal(rows.reduce((s,d)=>s+d.counts[i].residual,0),residual);
  }
 }
 assert.equal(data.find(d=>d.id==="SXHWY").counts.reduce((s,c)=>s+c.residual,0),574);
 const [base,west,fit]=review("pingxiang");
 assert.equal(base.id,"SXHWY");
 assert.ok(fit.longitude<west.longitude&&west.longitude<base.longitude);
 assert.equal(base.latitude,west.latitude);
 assert.deepEqual([base,west,fit].map(d=>d.events.reduce((s,e)=>s+e[1],0)),[0,435,2186]);
 assert.ok([west,fit].every(d=>d.events.every(([n,,w])=>w===n&&n===365)));
});

test("Declination sampling resolves the 37 Central Asian sunset conflicts only",()=>{
 const data=review("daylight");
 const shifted=data.filter(d=>d.evenings.length);
 assert.equal(shifted.length,4);
 for(const d of shifted){
  assert.equal(d.evenings.length,d.counts[3].residual);
  for(const [,moving,midnight] of d.evenings){
   assert.ok(Math.abs(moving)>=2);
   assert.equal(Math.abs(midnight)<=1.5,d.id!=="SXHWY");
  }
  if(d.id!=="SXHWY")assert.equal(d.eveningCount[1],365);
 }
 for(const [region,expected] of [["AS",[83398,84348,84314]],["OC",[9290,9305,9305]]])
  assert.deepEqual(expected.map((_,cell)=>data.filter(d=>d.region===region).reduce((n,d)=>n+d.eveningCount[cell],0)),expected);
});

test("Twenty Malaysian calendars each meet the threshold at all six clocks",async()=>{
 const api=await import("../dist/index.js");
 const rows=review("malaysia-years");
 const years={WLY01:[2020,2027],WLY02:[2020,2027],SGR01:[2023,2026]};
 const ids=new Set();
 let checked=0;
 for(const {zone,year,days,events,geometry,url,baseline,lost} of rows){
  const [first,last]=years[zone];
  assert.ok(year>=first&&year<=last);
  ids.add(zone+year);
  assert.match(new URL(url).hostname,/^(www\.)?mufti(wp|selangor)\.gov\.my$/);
  assert.equal(days,(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000);
  assert.ok(events.every(([n,,w])=>n===days&&100*w>=99*n));
  assert.ok(geometry.every(([n,,w])=>n===days&&w===n));
  assert.equal(lost,0);
  if(year===2026){
   assert.deepEqual(baseline,review("places").find(d=>d.method==="jakim"&&d.name===zone).events);
   assert.deepEqual(events.map(e=>e[1]),review("zones")[zone].exact);
  }
  for(let i=0;i<days;i++){
   const date=new Date(Date.UTC(year,0,i+1)).toISOString().slice(0,10);
   const name=year===2027?"calculateJakim2027Trial":"calculateJakimHistoricalZone";
   const options=year===2027?{date,area:zone}:{date,zone};
   const v=api[name](options);
   assert.deepEqual(JSON.parse(JSON.stringify(browser[name](options))),v);
   checked++;
  }
 }
 assert.equal(ids.size,20);
 assert.equal(checked,7305);
 assert.equal(rows.reduce((n,r)=>n+r.exactLost,0),1404);
 assert.equal(rows.reduce((n,r)=>n+r.gained,0),6849);
 assert.deepEqual(rows.flatMap(r=>r.misses),[{date:"2020-12-28",key:"asr",ref:1004,t:944,independent:944}]);
});

test("Mongolia aviation offsets reverse every Altai and Uliastai match in opposite directions",()=>{
  const {events,summary,rows,year}=review("mongolia");
  assert.equal(year,2027);
  assert.deepEqual(events,names.slice(1));
  assert.equal(new Set(summary.map(s=>s.id)).size,31);
  assert.deepEqual(rows.map(s=>s.id),["AP9XQ","SCQ3F","X7QJT"]);
  for(const s of summary){
    const row=rows.find(r=>r.id===s.id);
    if(!row){assert.deepEqual(s.baseline,s.trial);continue;}
    assert.equal(row.shift,-60);
    assert.deepEqual(row.baseline,s.baseline);
    assert.deepEqual(row.trial,s.trial);
    assert.deepEqual(s.baseline,Array(6).fill(s.id==="AP9XQ"?0:365));
    assert.deepEqual(s.trial,Array(6).fill(s.id==="AP9XQ"?365:0));
  }
});

test("Karachi transit evidence stays separate from the missing Dhuhr column",()=>{
  const data=review("karachi-transit");
  for (const [key,exact] of [["zawalVsLibrary",300],["zawalVsTransit",305],["libraryMinusTransit",358]]){
    assert.equal(data[key].within,365);
    assert.equal(data[key].observed,365);
    assert.equal(data[key].exact,exact);
    assert.equal(data[key].differences[0],exact);
  }
  assert.match(file("calendar/review/events.csv"),/^method,karachi,dhuhr,0,0,.*?,missing,/m);
});

test("Kingston February 2022 remains an independent winter control",()=>{
 const data=review("kingston-winter");
 assert.equal(data.month,"2022-02");
 assert.deepEqual(data.keys,names.slice(1));
 assert.deepEqual(data.events.map(r=>r[2]),Array(6).fill(28));
 assert.deepEqual(data.replay,data.events[0]);
 assert.deepEqual([data.changed,data.symmetric],[0,28]);
 assert.throws(()=>browser.calculateKingstonTimetableTrial({date:"2022-02-01"}),/Kingston/);
});

test("JPL and PyEphem independently verify all 1,096 Kingston mornings",()=>{
 const {years,edge}=review("kingston-check");
 const rows=review("regional").filter(r=>r.id.startsWith("kingGuard")).sort((a,b)=>a.id.localeCompare(b.id));
 assert.deepEqual(years.map(r=>r.days),[366,365,365]);
 for(const [i,r] of years.entries()){
   assert.equal(r.year,2024+i);
   assert.equal(r.maxPy,rows[i].maxSeconds);
   assert.ok(r.maxJpl<60 && r.maxDifference<0.14);
 }
 assert.equal(years[2].ceiling,rows[2].ceiling);
 assert.deepEqual(edge.map(r=>r.date),rows[2].unresolved);
 for(const d of edge)assert.ok(d.engine>60&&d.py<60&&d.jpl<60);
});

test("Last-dawn boundaries agree across independent ephemerides without hiding clock losses",()=>{
 const {edges,trials,locations,days,north}=review("last-dawn-jpl");
 assert.deepEqual([locations,days,north,edges.length],[750,273587,225,223]);
 assert.equal(new Set(edges.map(r=>r.id)).size,223);
 for(const d of edges){
   assert.deepEqual(d.margins.map(Math.sign),[-1,1,1,-1]);
   assert.equal(d.deltaSeconds.length,2);
   assert.ok(d.deltaSeconds.every(v=>Number.isFinite(v)&&Math.abs(v)<1.5));
 }
 assert.deepEqual(["utc","actual"].map(m=>edges.filter(d=>d[m].join()!==d.baseline.join()).length),[5,51]);
 const [utc,jpl,py]=trials;
 assert.deepEqual(trials.map(d=>d.mode),["utc","actual","ephem"]);
 assert.deepEqual(jpl.sites,py.sites);
 assert.deepEqual(jpl.events,py.events);
 assert.deepEqual([utc.all.gained,utc.all.lost,jpl.all.gained,jpl.all.lost],[50,614,445,7729]);
 assert.deepEqual([jpl.AS.gained,jpl.AS.lost,jpl.OC.changed],[210,1606,0]);
 assert.deepEqual([jpl.sites["5QKY5"].gained,jpl.sites["5QKY5"].lost,jpl.sites["2DG4F"].lost],[210,0,219]);
 for(const t of trials)for(const k of Object.keys(t.all)){
  assert.equal(t.all[k],t.events.fajr[k]+t.events.isha[k]);
  assert.equal(t.all[k],Object.values(t.sites).reduce((n,r)=>n+r[k],0));
 }
});

test("Only an explicit 2026 Bukit Jugra summit request shifts sunrise and sunset",async()=>{
 const {calculateJakimHistoricalZone:calcZone}=await import("../dist/index.js");
 const site="bukit-jugra-summit",zone="SGR03";
 for(let i=0;i<365;i++){
   const date=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10);
   const usual=calcZone({date,zone}),actual=calcZone({date,zone,site});
   assert.deepEqual(JSON.parse(JSON.stringify(browser.calculateJakimHistoricalZone({date,zone,site}))),actual);
   for(const k of names){
     const delta=k==="sunrise"?-1:k==="maghrib"?1:0;
     if(!delta){assert.deepEqual(actual[k],usual[k]);continue;}
     assert.equal(actual[k].utcMinute,usual[k].utcMinute+delta);
     assert.equal(actual[k].dayOffset,0);
     assert.equal(actual[k].time,new Date((actual[k].utcMinute+480)*60000).toISOString().slice(11,16));
     assert.equal(actual[k].estimated,true);
   }
   assert.deepEqual(calcZone({date,zone}),usual);
 }
 const {summit}=review("selangor-history").find(d=>d.id==="zone3-26");
 assert.deepEqual(summit.events.map(t=>t[2]),Array(6).fill(365));
 assert.equal(summit.baseline[4][2],286);
 for(const invalid of [{site:null},{site:"jugra"},{zone:"SGR02"},{zone:"WLY01"},{zone:"WLY02"},
     {date:"2025-12-31"},{date:"2027-01-01"},{date:"2026-02-29"}])
   assert.throws(()=>calcZone({zone,site,date:"2026-06-10",...invalid}),RangeError);
});

test("Malaysia five-zone totals count each annual PDF once and exclude the derived summit",()=>{
 const calendars=[...review("malaysia-years"),...review("selangor-history")];
 assert.equal(new Set(calendars.map(d=>d.url)).size,28);
 const counts=calendars.flatMap(d=>d.events);
 assert.equal(counts.length,168);
 assert.ok(counts.every(([n,,w])=>100*w>=99*n));
 const rows=file("calendar/review/events.csv").split("\n").filter(l=>l.startsWith("malaysiaSummary,")).map(l=>l.split(","));
 assert.equal(rows.length,30);
 assert.ok(rows.every(r=>r[8]==="diagnostic"));
 assert.deepEqual([4,5,3].map(i=>rows.reduce((s,r)=>s+Number(r[i]),0)),[61362,54118,61360]);
 assert.deepEqual(rows.filter(r=>r[3]!==r[4]).map(r=>r.slice(1,3)),[["WLY02","asr"],["SGR03","asr"]]);
});

test("Moscow historical trial keeps held months separate and rejects extrapolation",async()=>{
 const {calculateMoscowTimetableTrial:trial}=await import("../dist/index.js");
 const studies=review("moscow-timetable");
 assert.deepEqual(studies.map(d=>[d.id,d.days,d.gained,d.exactLost,d.events.reduce((s,e)=>s+e[1],0)]),[
  ["ruTrial2020",30,61,2,70],["ruTrial2021",30,47,3,103],
  ["ruWinter2025",120,480,36,527],["ruTrial2025",245,1065,31,1210],["ruCheck2025",122,488,26,593],
  ["ruTrial2026",365,1556,57,1786],["ruCheck2026",89,356,21,433]
 ]);
 assert.deepEqual(studies[3].summerTransfer,[[123,63,118],[123,54,87]]);
 assert.deepEqual(studies[5].shared,[365,365,365,365,365,313]);
 let previous;
 for(const s of studies){
  assert.equal(s.lost,0);
  assert.deepEqual(s.misses,[]);
  for(const rows of [s.events,...(s.id.slice(-4)>="2025"?[s.geometry]:[])]){
   assert.equal(rows.length,6);
   assert.ok(rows.every(([n,,within])=>n===s.days&&within===n));
  }
  if(!s.first)continue;
  const year=s.first.slice(0,4);
  s.baselineLimits.forEach(([two,three],i)=>{
    assert.ok(s.baseline[i][2]<=two&&two<=three&&three<=s.days);
    assert.deepEqual(s.trialLimits[i],[s.days,s.days]);
  });
  if(year<"2025")assert.deepEqual(s.events,review("moscow-spring").find(d=>d.id==="moscow"+year.slice(2)).events);
  assert.equal(new Set(s.sources).size,year==="2026"?12:s.id==="ruTrial2025"?8:1);
  for(let i=0;i<s.days;i++){
   const date=new Date(Date.parse(s.first)+i*86400000).toISOString().slice(0,10);
   if(i===s.days-1)assert.equal(date,s.last);
   const p=trial({date});
   assert.deepEqual(JSON.parse(JSON.stringify(browser.calculateMoscowTimetableTrial({date}))),p);
   assert.deepEqual(p.asr,calc({date,latitude:55.741469,longitude:37.615561,timezone:"Europe/Moscow",method:"russia"}).asr);
   assert.equal(p.fajr.utcMinute-p.imsak.utcMinute,10);
   for(const name of names){
    const e=p[name];
    assert.equal(e.dayOffset,0);
    assert.equal(Date.parse(date+"T"+e.time+":00+03:00")/60000,e.utcMinute);
    if(previous)assert.ok(e.utcMinute>previous);
    previous=e.utcMinute;
   }
  }
 }
 for(const date of ["2020-04-23","2020-05-24","2021-04-12","2021-05-13","2024-12-31","2027-01-01","2026-02-29","toString"])
  assert.throws(()=>trial({date}));
});

test("Kingston print-only delays remain separate from 15-degree estimates",()=>{
 const rows=review("kingston-print");
 assert.deepEqual(rows.map(d=>[d.id,d.days,d.checked,d.events[0][2],d.over60,d.maxSeconds]),[
  ["printKing02",28,28,28,0,28.196],["printKing05",31,31,31,0,19.091],
  ["printKing24",184,366,184,21,103.849],["printKing25",304,365,304,33,83.343],["printKing26",365,365,362,60,103.65]
 ]);
 for(const r of rows){
  assert.equal(r.lost+r.exactLost+r.boundedLoss+r.boundedExactLoss,0);
  assert.equal(r.gained,r.events[0][2]-r.baseline[0][2]);
  for(const a of [r.events,r.baseline,r.bounded])assert.deepEqual(a.slice(1),Array(5).fill([0,0,0]));
  if(r.checked>31){
   const b=review("regional").find(d=>d.id==="kingGuard"+r.id.slice(-2));
   assert.deepEqual(r.bounded[0],b.events[0]);
   assert.deepEqual(r.baseline[0],b.baseline[0]);
  }
 }
 assert.deepEqual(rows.at(-1).misses,[["2026-07-02",-2],["2026-07-26",-2],["2026-08-03",-2]]);
});

test("Other-five-clock diagnostic never replaces the observed Diyanet baseline",()=>{
 const {regions,affected}=review("clock-consensus");
 const area=id=>regions.find(r=>r.id===id);
 const world=area("world");
 assert.equal(affected.length,19);
 assert.equal(world.days,273587);
 assert.equal(world.disputed,1753);
 assert.equal(world.lost,0);
 assert.equal(area("AS").disputed,503);
 assert.equal(area("OC").disputed,0);
 const prior=review("regional");
 for(const id of ["AS","OC"]){
  const pair=prior.find(r=>r.id===id);
  assert.deepEqual(area(id).baseline,pair.baseline);
  assert.deepEqual(area(id).events,pair.events);
 }
 for(const field of ["baseline","events","four","strict"]){
  world[field].forEach((a,i)=>a.forEach((v,j)=>{
   assert.equal(v,regions.filter(r=>r!==world).reduce((n,r)=>n+r[field][i][j],0));
  }));
 }
 assert.deepEqual(area("AS").events.map(e=>e[2]),[88224,88756,88733,88729,88733,88307]);
 assert.deepEqual(area("AS").four.map(e=>e[2]),[88224,88650,88627,88623,88627,88307]);
 assert.deepEqual(area("AS").strict.map(e=>e[2]),[88224,88642,88619,88615,88619,88299]);
 assert.deepEqual(affected.filter(d=>d.events.some((e,i)=>e[2]!==d.strict[i][2])).map(d=>d.id),["Z9DYF"]);
});

test("Malaysian point omissions show exact losses hidden by a one-minute tolerance",()=>{
 const {summary,table}=review("malaysia-points");
 assert.equal(summary.length,12);assert.equal(table.length,48);
 const calendars=review("malaysia-years");
 for(const r of table)assert.deepEqual(r.baseline,calendars.find(d=>d.id==="my"+r.id).events);
 const rows=Object.fromEntries(summary.map(d=>[d.id,d]));
 const misses=id=>rows[id].events.map(([n,,w])=>n-w);
 assert.deepEqual(misses("wlydrop2"),[75,0,0,4,0,0]);
 assert.deepEqual(misses("sgrdrop2"),[46,0,0,2,0,0]);
 assert.deepEqual(misses("wlyswapEast"),[0,45,0,0,0,0]);
 assert.deepEqual(misses("sgrswapEast"),[0,0,0,0,0,0]);
 assert.deepEqual(rows.sgrswapEast.changed,[0,729,0,0,0,0]);
 assert.equal(rows.sgrswapEast.exactLost,668);assert.equal(rows.sgrswapEast.exactGained,61);
 assert.deepEqual(misses("wly27drop0"),[0,0,0,17,35,41]);
 assert.deepEqual(misses("wly27drop2"),[0,0,0,1,0,0]);
});

test("Singapore local trial uses MUIS fasting boundaries and isolates the 2025 Asr delay",async()=>{
 const {calculateSingaporeTimetableTrial:trial}=await import("../dist/index.js");
 const history=review("singapore-timetable");
 const prior=review("iftar");
 assert.deepEqual(history.map(r=>[r.days,r.changes,r.exactLost,r.originalExactLost,r.transfer[2],r.over60]),
  [[366,0,0,104,360,2],[365,24,0,122,365,25],[365,0,0,123,359,4],[365,0,0,114,355,2]]);
 assert.deepEqual(history.map(r=>r.calibration),[[44,27],[38,55],[40,24],[41,24]]);
 assert.deepEqual(history[1].remaining.map(row=>row.slice(0,4)),
   ["05","16","17","18"].map(day=>["2025-09-"+day,"asr",-2,-1]));
 assert.equal(history[1].maxSeconds,90.971);
 const boundaries=[["03-12","04-10"],["03-02","03-31"],["02-19","03-21"],["02-08","03-10"]];
 let last;
 for(const [i,row] of history.entries()){
  const year=2024+i;
  assert.equal(row.id,"sgLocal"+year);
  assert.deepEqual(row.baseline,prior[year].events);
  assert.ok(row.events.every(([n,,w])=>w===n&&n===row.days));
  assert.equal(row.sources.length,2);
  assert.equal(row.lost,0);
  let changed=0,fastingCount=0;
  for(let j=0;j<row.days;j++){
   const date=new Date(Date.UTC(year,0,1+j)).toISOString().slice(0,10);
   const p=trial({date}),base=calc({...singapore,date,singaporeProfile:"upward"});
   assert.deepEqual(JSON.parse(JSON.stringify(browser.calculateSingaporeTimetableTrial({date}))),p);
   const fasting=date.slice(5)>=boundaries[i][0]&&date.slice(5)<boundaries[i][1];
   fastingCount+=+fasting;
   for(const k of names){
    const shift=p[k].utcMinute-base[k].utcMinute;
    if(k==="maghrib")assert.equal(shift,+fasting);
    else if(k==="asr"&&year===2025){assert.ok(shift===0||shift===1);changed+=shift;}
    else assert.equal(shift,0);
    if(shift)assert.ok(p[k].estimated);
    else assert.deepEqual(p[k],base[k]);
    assert.equal(p[k].dayOffset,0);
    assert.equal(p[k].utcMinute,Date.parse(date+"T"+p[k].time+":00+08:00")/60000);
    if(last)assert.ok(p[k].utcMinute>last);
    last=p[k].utcMinute;
   }
  }
  assert.equal(changed,row.changes);
  assert.equal(fastingCount,prior[year].fasting);
 }
 for(const date of ["2022-12-31","2028-01-01","2025-02-29","invalid"])assert.throws(()=>trial({date}));
});

test("Singapore noon distinguishes a reference timetable from local transits",()=>{
 const rows=review("singapore-noon");
 assert.deepEqual(rows.map(d=>[d.name,d.days,d.base.within,d.point.within,d.point.lost,d.reference.exactLost,d.reference.min]),[
  ["Tuas Link",1461,1387,1458,3,43,7.669],
  ["Example",1461,600,1461,0,0,51.582],
  ["QWGZH",1461,458,1461,0,0,58.846],
  ["Changi Airport",1461,31,1421,0,0,92.023]
 ]);
 for(const r of rows){
  assert.equal(r.reference.exact,1066);
  assert.equal(r.reference.within,r.days);
  assert.equal(r.reference.before,0);
  assert.equal(r.point.before,0);
 }
 const series=review("singapore-timetable");
 assert.equal(series.reduce((a,r)=>a+r.original[2][2],0),rows[2].base.within);
 assert.equal(series.reduce((a,r)=>a+r.events[2][1],0),rows[2].reference.exact);
});

test("Both article languages point directly at the regional controls they discuss",()=>{
 const js=file("research.js");
 for(const [method,id] of Object.entries({isna:"kingstonStudy",singapore:"singaporeStudy",diyanet:"clockStudy",
   portugal:"lisbonStudy",jakim:"malaysiaStudy",russia:"moscowLocalStudy"})){
  const article=file(method==="diyanet"?"diyanet/index.html":"methods/"+method+".html");
  for(const lang of ["tr","en"])assert.ok(article.includes("research.html?lang="+lang+"#"+id),method+" "+lang);
  assert.equal(js.split('id="'+id+'"').length,2);
 }
});

test("Algeria applies the local allowance once and preserves every other clock",()=>{
 const point={date:"2026-07-14",latitude:27.87429,longitude:-0.29388,timezone:"Africa/Algiers",method:"algeria"};
 const a=calc({...point,regionalProfile:"algeria-sunset"}),b=calc(point);
 assert.equal(a.maghrib.time,"20:00");
 assert.equal(b.maghrib.time,"20:03");
 for(const k of names)if(k!=="maghrib")assert.deepEqual(a[k],b[k]);
 for(const [changes,delta] of [[{},3],[{countryCode:"dz"},3],[{method:"ALGERIA",countryCode:"DZ"},3],
  [{countryCode:"MA"},0],[{timezone:"Africa/Tunis"},0],[{countryCode:"DZ",timezone:()=>60},0],
  [{regionalProfile:"algeria-3"},3],[{regionalProfile:"algeria-sunset"},0],
  [{timezone:"Africa/Tunis",regionalProfile:"algeria-3"},3]]){
  const opts={...point,...changes};
  const {events,details}=explain(opts);
  assert.equal(details.maghrib.adjustmentMinutes,delta);
  assert.equal(events.maghrib.utcMinute,a.maghrib.utcMinute+delta);
  assert.deepEqual(calc(opts),events);
  assert.deepEqual(overnight(opts,false).events,events);
  assert.deepEqual(JSON.parse(JSON.stringify(browser.calculatePrayerEvents(opts))),events);
 }
 assert.throws(()=>calc({...point,method:"mwl",regionalProfile:"algeria-sunset"}),/regional profile/);
});

test("Algerian ministry calendars cover all 355 days twice without duplicating earlier controls",()=>{
 const stats=review("algeria-year"),full=review("algeria").sample;
 assert.deepEqual(stats.map(r=>[r.id,r.days,r.gained,r.lost,r.exactLost]),
  [["dzAdrar",355,355,0,0],["dzDjelfa",355,355,0,0],["dzAdditional",626,626,0,0]]);
 assert.equal(full.days-stats[2].days,84);
 assert.deepEqual([full.compared,full.within,full.exact,full.modelled,full.geometryWithin],[4260,4260,2190,4260,4260]);
 for(const row of stats)for(const [i,[n,,w]] of row.events.entries()){
  assert.equal(n,row.days);
  assert.equal(w,n);
  assert.equal(row.baseline[i][2],i===4?0:n);
 }
 const regression=review("algeria-regression");
 assert.deepEqual([regression.catalog,regression.changed,regression.annual],[42450,90,52596]);
 assert.equal(new Set(regression.sites).size,18);
});

test("Tunisia applies each local margin once and keeps solar and evening-only controls",()=>{
 const point={date:"2026-02-19",latitude:36.8,longitude:10.183,timezone:"Africa/Tunis",method:"tunisia"};
 for(const [changes,noon,evening] of [[{},7,2],[{countryCode:"tn"},7,2],[{countryCode:"TN",madhab:"hanafi"},7,2],
  [{countryCode:"DZ"},0,0],[{timezone:"Africa/Algiers"},0,0],[{countryCode:"TN",timezone:()=>60},0,0],
  [{regionalProfile:"tunisia-2"},0,2],[{regionalProfile:"tunis"},7,2],[{regionalProfile:"tunisia-solar"},0,0]]){
  const opts={...point,...changes};
  const base=calc({...opts,regionalProfile:"tunisia-solar"});
  const {events,details}=explain(opts);
  for(const k of names){
   const delta=k==="dhuhr"?noon:k==="maghrib"?evening:0;
   if(!delta)assert.deepEqual(events[k],base[k]);
   assert.equal(events[k].utcMinute,base[k].utcMinute+delta);
  }
  assert.equal(details.dhuhr.adjustmentMinutes,noon);
  assert.equal(details.maghrib.adjustmentMinutes,evening);
  assert.deepEqual(calc(opts),events);
  assert.deepEqual(overnight(opts,false).events,events);
  assert.deepEqual(JSON.parse(JSON.stringify(browser.calculatePrayerEvents(opts))),events);
 }
 assert.throws(()=>calc({...point,method:"mwl",regionalProfile:"tunisia-solar"}),/regional profile/);
 const r=review("tunisia-regression");
 assert.deepEqual([r.catalog,r.changed,r.annual,r.sites.length],[42450,40,23376,8]);
});

test("Tunisia includes all four dates per additional site and retains all disagreements",()=>{
 const d=review("tunisia-sites");
 assert.equal(new Set(Object.values(d.ids)).size,8);
 assert.equal(d.days,68);
 assert.deepEqual(d.margins["6B3BY"],[[7,4],[7,3],[7,3],[7,3]]);
 for(const [id,m] of Object.entries(d.margins))if(id!=="6B3BY")
  assert.deepEqual(m,Array.from({length:4},()=>[7,2]));
 for(const r of [d.official,d.catalog]){
  assert.equal(r.lost+r.exactLost,0);
  assert.deepEqual(r.base.map(e=>e[2]),[35,36,0,40,0,36]);
  assert.deepEqual(r.current.map(e=>e[2]),[35,36,40,40,63,36]);
  assert.equal(r.outside.filter(([id])=>id==="26TG9").length,16);
  assert.equal(r.outside.length,18);
 }
 const h=review("tunisia-horizon");
 assert.deepEqual(h.models.riseSet.map(e=>e[2]),[35,40,40,36]);
 assert.deepEqual(h.models.allFour.map(e=>e[4]),[1,0,0,1]);
 assert.ok(h.places.Gafsa.geometric.every(([n,x])=>n===4&&x===4));
});

test("Gafsa horizon control keeps the independent dates out of the main sample",()=>{
 const {rows}=review("gafsa");
 assert.equal(rows.length,4);
 assert.equal(new Set(rows.flatMap(r=>r.dates)).size,8);
 for(const kind of ["inm","catalog"]){
  const pair=rows.filter(r=>r.kind===kind);
  assert.equal(pair.length,2);
  assert.equal(pair.flatMap(r=>r.events).reduce((s,e)=>s+e[1],0),42);
  for(const r of pair){
   assert.equal(r.lost+r.exactLost,0);
   assert.deepEqual(r.baseline.map(e=>e[2]),[0,0,4,4,0,0]);
   assert.ok(r.events.every(([n,,w])=>n===4&&w===4));
  }
 }
 assert.ok(review("gafsa-control").models.geometric.every(([n,x])=>n===4&&x===4));
});

test("Kingston dual guard changes only three historical dawns and keeps all earlier matches", async()=>{
 const {calculateKingstonTimetableTrial:trial}=await import("../dist/index.js");
 const changes=[];
 for(let i=0;i<1096;i++){
  const date=new Date(Date.UTC(2024,0,i+1)).toISOString().slice(0,10);
  const old=trial({date}),input={date,guard:"dual"},next=trial(input);
  assert.deepEqual(JSON.parse(JSON.stringify(browser.calculateKingstonTimetableTrial(input))),next);
  for(const key of names.slice(2))assert.deepEqual(next[key],old[key]);
  if(old.fajr.utcMinute===next.fajr.utcMinute){assert.deepEqual(old,next);continue;}
  assert.equal(next.fajr.utcMinute-old.fajr.utcMinute,1);
  assert.equal(next.imsak.utcMinute,next.fajr.utcMinute-10);
  assert.ok(next.fajr.estimated&&next.imsak.estimated);
  changes.push(date);
 }
 assert.deepEqual(changes,["2024-08-03","2026-09-18","2026-09-29"]);
 for(const guard of [null,false,"legacy","Dual",0])assert.throws(()=>trial({date:"2026-01-01",guard}),/guard/);
 for(const date of ["2023-12-31","2026-02-29","2027-01-01"])assert.throws(()=>trial({date,guard:"dual"}),RangeError);
 const groups=review("kingston-precision");
 const dual=groups.filter(r=>r.key==="dual");
 assert.deepEqual(dual.map(r=>[r.checked,r.observed,r.prior[1],r.current[1],r.moved,r.unseen]),
 [[366,184,174,174,0,1],[365,304,304,304,0,0],[365,365,301,303,2,0]]);
 assert.equal(groups.length,6);
 for(const r of groups)assert.ok(r.max<=60&&r.lost===0&&r.exactLost===0);
 assert.deepEqual(groups.filter(r=>r.key==="evening").map(r=>r.current),[[43,174],[110,304],[133,303]]);
});

test("Kingston dawn agreement alone does not identify the rule for sunrise",()=>{
 const d=review("kingston-epochs");
 for(const [year,n] of Object.entries({2022:59,2024:184,2025:304,2026:365})){
  assert.equal(Object.keys(d[year]).length,32);
  for(const trial of Object.values(d[year]))assert.ok(trial.events.every(e=>e[0]===n));
 }
 const models=["reflected-up","end-up","evening-up","midnight-up"].map(k=>d[2026][k]);
 assert.deepEqual(models.map(m=>m.events[0][2]),[365,365,365,365]);
 assert.deepEqual(models.map(m=>m.events[1][2]),[365,303,300,267]);
 assert.deepEqual(models.map(m=>m.over),[135,145,150,217]);
 for(const r of review("kingston-precision"))assert.equal(r.current[1],r.ceiling);
});

test("World dawn inspection preserves the calendar and dates the separate solar clock",async()=>{
 const {inspectDiyanetDawn:inspect,calculateDiyanetEstimate:estimate}=await import("../dist/index.js");
 const p={latitude:50.24413,longitude:127.49016,countryCode:"CN",timezone:"Asia/Shanghai",
   diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition:"pre-midnight",date:"2027-07-14"};
 for(const [changes,status,time,offset] of [
   [{},"absent"],[{date:"2027-07-15"},"crossing","23:55",-1],
   [{date:"2027-07-16"},"crossing","00:04",0],
   [{date:"2028-08-07",latitude:55.63657,longitude:51.82447,countryCode:"RU",timezone:"Europe/Moscow"},"uncertain"],
   [{date:"2027-01-01",latitude:-13.83,longitude:-171.75,countryCode:"WS",timezone:"Pacific/Apia"},"crossing","04:43",0],
   [{date:"2027-06-21",latitude:78.22,longitude:15.65,countryCode:"SJ",timezone:"Arctic/Longyearbyen"},"absent"]
 ]){
   const o={...p,...changes};
   const result=inspect(o);
   assert.deepEqual(result.estimate,estimate(o).fajr);
   assert.equal(result.status,status);
   assert.equal(result.solar?.time,time);
   assert.equal(result.solar?.dayOffset,offset);
   assert.deepEqual(result.solar,inspect({...o,diyanetDawnTransition:undefined}).solar);
   assert.deepEqual(result,JSON.parse(JSON.stringify(browser.inspectDiyanetDawn(o))));
 }
 for(const changes of [{polar:"unresolved"},{diyanetProfile:undefined},{date:"2027-02-29"},{countryCode:undefined},{latitude:91}])
   assert.throws(()=>inspect({...p,...changes}),RangeError);
});
test("Dawn inspection counts uncertain crossings as misses and records printed time regressions",()=>{
 const {full,changed,byYear,calendar}=review("dawn-inspection");
 assert.deepEqual([full.days,full.direct,full.uncertain,full.withheld],[13*1461,14315,1,0]);
 assert.deepEqual(changed.gain,[180,36,16]);
 assert.deepEqual([changed.days,changed.direct,changed.uncertain,changed.withheld],[836,800,1,0]);
 for(const r of [full,changed,...Object.values(byYear)]){
   assert.equal(r.spurious+r.missed,0);
   assert.deepEqual(r.loss,[0,0,0]);
   assert.equal(r.direct-r.withheld+r.absent+r.uncertain,r.days);
   assert.deepEqual(r.matched,Array(3).fill(r.direct-r.withheld));
   assert.ok(r.maxSeconds<=45);
 }
 for(const k of ["days","direct","uncertain","withheld","absent"])
   assert.equal(Object.values(byYear).reduce((sum,r)=>sum+r[k],0),changed[k]);
 assert.deepEqual(calendar,{all:365,estimate:[365,365,365],available:320,solar:[277,283,285],lost:[43,37,35]});
});
test("Catalog geometry keeps summer uncertainties and southern scheduling failures separate",()=>{
 const rows=Object.values(review("dawn-catalog"));
 assert.equal(rows.length,4);
 for(const r of rows){
   assert.equal(r.days,8490);
   assert.equal(r.matched+r.withheld,r.direct);
   assert.equal(r.matched+r.uncertain+r.absent+r.unresolved.length,r.days);
 }
 const total=k=>rows.reduce((s,r)=>s+r[k],0);
 assert.deepEqual(["direct","matched","uncertain","withheld"].map(total),[31170,31170,1,0]);
 assert.deepEqual(rows.flatMap(r=>r.unresolved).sort(),["5RY4W","UDYLU","V2MSS"]);
});

test("MUIS 2023 uses the published fasting range without the 2025 Asr adjustment",async()=>{
 const {calculateSingaporeTimetableTrial:trial}=await import("../dist/index.js");
 for(let i=0;i<365;i++){
  const date=new Date(Date.UTC(2023,0,i+1)).toISOString().slice(0,10);
  const fasting=date>="2023-03-23"&&date<"2023-04-22";
  const expected=calc({...singapore,date,singaporeProfile:fasting?"upward-iftar":"upward"});
  if(fasting)expected.maghrib.estimated=true;
  const p=trial({date});
  assert.deepEqual(p,expected);
  assert.deepEqual(JSON.parse(JSON.stringify(browser.calculateSingaporeTimetableTrial({date}))),p);
 }
 const {trial:rows,point}=review("transfer").singapore;
 assert.deepEqual(point.map(r=>r.hits[1]),[357,352,117,363,352,365]);
 assert.deepEqual(rows.map(r=>r.hits[1]),Array(6).fill(365));
 assert.equal(rows.reduce((n,r)=>n+r.exactLoss,0),108);
});

test("Kingston transfer keeps held-out clocks separate from the fitted year and missing data",()=>{
 const {isna,outside,tehran,lisbon,karachi}=review("transfer");
 assert.equal(outside,158);
 assert.deepEqual(isna["king2026-epochs"].map(r=>r.hits[1]),Array(6).fill(365));
 const totals=suffix=>Object.entries(isna).filter(([id])=>!id.startsWith("king2026")&&id===id.split("-")[0]+suffix)
  .flatMap(([,rows])=>rows).reduce(([n,h,l],r)=>[n+r.n,h+r.hits[1],l+r.loss],[0,0,0]);
 assert.deepEqual(totals(""),[9825,9564,0]);
 assert.deepEqual(totals("-epochs"),[9825,9029,630]);
 assert.deepEqual(totals("-ceil"),[9825,9550,75]);
 assert.deepEqual(tehran.UT.map(r=>r.hits[1]),[365,365,365,0,365,0]);
 assert.deepEqual(tehran.UT.map(r=>r.n),[365,365,365,0,365,0]);
 assert.deepEqual(lisbon.trial.map(r=>r.hits[1]),Array(6).fill(28));
 for(const row of Object.values(karachi))assert.equal(row[2].hits[0],31);
});

test("ISNA independent dawn bounds separate city samples, forecasts and provider clocks",()=>{
 const {groups,events,catalog,sources}=review("isna-limits");
 assert.deepEqual(sources.map(s=>s.month),Array.from({length:12},(_,i)=>i+1));
 assert.ok(sources.every(s=>new URL(s.url).hostname==="firstclevelandmasjid.org"));
 assert.deepEqual(events.map(a=>a[0]),[360,365,0,128,365,357]);
 assert.deepEqual(events.map(a=>a[1]),Array(6).fill(365));
 assert.equal(catalog[3][1],354);
 assert.equal(groups.king2026.possible,303);
 assert.deepEqual(groups.king2026.thresholds.map(r=>[r.required,r.forcedBeyond60,r.minRadiusMs]),
  [[329,26,74158],[347,44,83673],[362,59,101557],[365,62,106740]]);
 for(const g of Object.values(groups)){
  assert.deepEqual(g.thresholds.map(r=>r.percent),[90,95,99,100]);
  for(const [i,t] of g.thresholds.entries()){
   assert.equal(t.required,Math.ceil(t.percent*g.days/100));
   assert.equal(t.forcedBeyond60,Math.max(0,t.required-g.possible));
   assert.equal(t.minRadiusMs>60000,t.forcedBeyond60>0);
   if(i)assert.ok(t.minRadiusMs>=g.thresholds[i-1].minRadiusMs);
  }
 }
 assert.equal(groups.king2024.tooLate,10);
 const totals=[0,0,0,0];
 for(const g of Object.values(groups)){
  assert.equal(g.days,g.possible+g.tooEarly+g.tooLate);
  assert.ok(g.peak<=60&&g.disagreement<1);
  for(const a of Object.values(g.models))assert.ok(a.hits[1]<=g.possible);
  assert.equal(g.models.selected.loss,0);
  assert.equal(g.models.selected.exactLoss,0);
  [g.days,g.possible,g.models.base.hits[1],g.models.selected.hits[1]].forEach((n,j)=>totals[j]+=n);
 }
 assert.deepEqual(totals,[2673,2601,2458,2496]);
});

test("Selangor sunrise sensitivity counts all years, retaining the unsupported year",()=>{
 const {years,single,pairs}=review("selangor-sensitivity");
 assert.deepEqual(years.map(r=>r.standard[1]),[366,365,259,365,366,365,365]);
 assert.equal(years.reduce((n,r)=>n+r.standard[0],0),2133);
 assert.equal(years[2].lost,13);
 assert.equal(years.filter(r=>r.year!==2022).reduce((n,r)=>n+r.n-r.west[1],0),261);
 assert.deepEqual(single,{count:20,min:172,max:482});
 assert.deepEqual(pairs.map(r=>[r.allowed,r.count,r.exact,r.leastExactLoss]),[[0,3256,1367,881],[3,4598,1433,816]]);
});

test("Three-noon print forecasts retain the Altay discrepancy and the Abuja counterexample",()=>{
 const r=review("three-noons"),moving=review("moving-sun").groups;
 assert.equal(r.residuals.length,7);
 assert.deepEqual(r.residuals.find(d=>d.id==="AP9XQ").outside,Array(6).fill(365));
 for(const k of ["AS","world"])for(const mode of ["year","monthly","rolling"]){
  const sample=r[mode][k];
  assert.equal(sample.days,moving[k].days);
  assert.deepEqual(sample.base,moving[k].direct);
 }
 const sum=rows=>rows.reduce((s,v)=>s+v[1],0);
 assert.equal(sum(r.year.world.gain),4087);
 assert.equal(sum(r.monthly.world.gain),3714);
 assert.equal(sum(r.year.world.loss)+sum(r.monthly.world.loss),0);
 assert.equal(sum(r.rolling.world.loss),2);
 assert.equal(sum(r.rolling.sites.M3M6P.loss),2);
});

test("ISNA and the multi-method bound keep separate table targets",()=>{
 const js=file("research.js");
 for(const id of ["limitTable","isnaLimitTable","clevelandYear","nightRemainder","noonControls","sgrBounds","sgrPaired"]){
  assert.equal(js.split('id="'+id+'"').length,2,id);
  assert.ok(js.includes('byId("'+id+'").innerHTML'),id);
 }
});

test("Provider options are paired separately, with missing Asr and disputed Amman observations retained",()=>{
 const {moon,kedah,confirmed,amman}=review("profile-controls");
 assert.equal(moon.length,12);
 const sum=(rows,f)=>rows.reduce((s,r)=>s+f(r),0);
 for(const r of moon){
  assert.equal(new URL(r.url).searchParams.get("method"),String(r.m));
  assert.deepEqual(r.rows[r.m+1].map(s=>s[1]),Array(6).fill(365));
  assert.equal(r.losses[1],0);
 }
 assert.equal(sum(moon,r=>sum(r.rows[r.m+1],v=>v[0])),24537);
 assert.equal(sum(moon,r=>r.losses[0]),10);
 assert.equal(sum(moon.find(r=>r.id==="5ZFPR"&&r.m===2).rows[0],v=>v[1]),1197);
 assert.ok(kedah.every(r=>r.events[3]===null));
 assert.equal(sum(kedah,r=>sum(r.events.filter(Boolean),v=>v[1])),14551);
 assert.equal(confirmed,57);
 assert.deepEqual(amman.map(r=>r.delta),[null,2,2,1,2,2,1]);
});

test("Selangor and federal sunrise pairs retain the raw order and independent print check",()=>{
 const data=review("selangor-paired");
 const {years}=data;
 assert.deepEqual(years.map(r=>r.year),[2020,2021,2022,2023,2024,2025,2026]);
 assert.equal(years.reduce((sum,r)=>sum+r.days,0),2557);
 for(const r of years){
  assert.ok(r.minSeparation>0 && r.maxSeparation<1);
  assert.equal(r.later+r.earlierByTwo,r.impossible[0]);
  assert.equal(r.months.reduce((a,b)=>a+b),r.impossible[0]);
  assert.equal(r.robust[0],r.impossible[0]);
 }
 assert.deepEqual(years.map(r=>r.impossible[0]),[5,3,135,1,2,0,0]);
 assert.deepEqual(years[1].federalPrint,{changed:2,impossible:1,misses:0});
 assert.equal(years[1].federalMisses,2);
 assert.deepEqual(years[2].same,[365,118,365,364,365,365]);
 assert.equal(years[2].sameOtherFive,364);
 assert.deepEqual(years[2].impossible,[135,3,16]);
 assert.equal(years[2].later,48);
 assert.equal(years[2].rawMisses,108);
});

test("ISNA prior-calendar forecasts reset at gaps and never override a zero or an outlier",async()=>{
 const {priorFajrShift:shift}=await import("../research/prior-fajr.mjs");
 for(const h of [[2,2,2,2],[2,1,0,1,2],[-1,1,2,2,2],[1,1,1,1,1],[4,2,2,2,2],[1,2,null,2,2],[1,2,1.5,2,2]])
  assert.equal(shift(h),0);
 assert.equal(shift([1,1,2,1,1]),1);
 assert.equal(shift([3,3,3,2,2,0]),2);
 assert.equal(shift([-1,-2,-2,-3,-1]),-2);
 assert.equal(shift([-2,-1],2),-1);
 assert.throws(()=>shift([],0),RangeError);
 const r=review("isna-prior"),g=r.groups.king2026;
 assert.deepEqual([g.base.within,g.five.within,g.five.outside60,g.local.within,g.siteTest.within],[227,363,154,285,360]);
 const all=Object.values(r.groups);
 const sum=(k,v)=>all.reduce((a,g)=>a+g[k][v],0);
 assert.deepEqual(["base","five","local","siteTest","yearTest","forward"].map(k=>sum(k,"within")),[2458,2650,2559,2640,2650,2613]);
 assert.equal(sum("five","days"),2673);
 for(const key of ["five","local","siteTest","yearTest","forward"]){
  assert.equal(sum(key,"exactLost")+sum(key,"lost"),0);
 }
 assert.equal(r.local.outside60,0);
 assert.equal(r.grid[5].outside60,247);
 assert.equal(r.grid[21].lost,1);
 assert.equal(r.groups.king2022.earlier,0);
 assert.equal(r.groups.king2026.otherSite,3);
 assert.equal(r.groups.king2026.earlier,5);
 assert.equal(r.controlLocal.days,251);
 assert.deepEqual([r.control[0].within,r.control[5].within,r.controlLocal.within],[239,241,241]);
 assert.equal(r.controlLocal.outside60,0);
 assert.ok(file("research.js").includes('id="isnaPriorRows"'));
});

test("Asr epoch sensitivity reproduces the software comparison without filling institutional gaps",()=>{
 const {rows,totals,days,year}=review("asr-epochs"),source=review("implementation");
 assert.deepEqual([year,days,rows.length],[2027,365,21]);
 assert.deepEqual(rows.map(r=>r.method),Object.keys(source));
 for(const r of rows){
  const h=source[r.method].hist[3];
  assert.equal(r.point.exact,h[0]??0);
  assert.equal(r.point.within,(h[0]??0)+(h[-1]??0)+(h[1]??0));
  assert.equal(r.withinServiceRules+r.remaining,days-r.point.within);
  assert.equal(r.estimated,r.method==="diyanet"?365:0);
  assert.deepEqual(r.localTimes,{"09:01:01":365});
  assert.equal(r.physical.within,days);
  assert.equal(r.noonPhysical.within,days);
  assert.equal(r.dated.within,days);
  if(!["kemenag","jakim"].includes(r.method))assert.equal(r.policyGain+r.policyLoss,0);
 }
 for(const key of ["point","physical","servicePhysical","noonPhysical","datedPhysical","dated","noon"]){
  for(const metric of ["within","exact"])assert.equal(totals[key][metric],rows.reduce((n,r)=>n+r[key][metric],0));
  assert.equal(totals[key].peak,Math.max(...rows.map(r=>r[key].peak)));
 }
 assert.deepEqual([totals.point.within,totals.dated.exact,totals.datedPhysical.within,totals.noon.within],[6622,6362,6247,7183]);
 assert.deepEqual([totals.policyGain,totals.policyLoss],[369,6]);
});

test("Kingston settings lose matches both locally and at the declared Cleveland point",()=>{
 const {isna,cleveland}=review("transfer");
 assert.deepEqual(cleveland.base.map(r=>r.hits[1]),Array(6).fill(365));
 assert.deepEqual(cleveland.epochs.map(r=>r.loss),[32,0,0,8,0,0]);
 assert.deepEqual(cleveland.epochs.map(r=>r.hits[2]),Array(6).fill(365));
 const trial=isna["king2025-epochs"];
 assert.equal(trial.reduce((n,r)=>n+r.loss,0),106);
 assert.equal(trial.reduce((n,r,i)=>n+r.loss+r.hits[1]-isna.king2025[i].hits[1],0),24);
});

test("Alternative clock explanations retain displaced matches and distinct place IDs",()=>{
 const {days,changes,candidates,selangor:s}=review("clock-identities");
 assert.deepEqual([days,changes.length,candidates.length],[2151,11,61]);
 assert.deepEqual(changes.filter(r=>r.date==="2025-03-09").map(r=>r.diff),[[-2.033,-1.873],[3.416,3.154]]);
 assert.deepEqual(candidates.filter(r=>r.hits.includes(2190)),[{id:"AP9XQ",hits:[2190,0]}]);
 for(const id of ["3A9RX","KhovdAltai"])assert.deepEqual(candidates.find(r=>r.id===id).hits,[0,0]);
 assert.deepEqual(s.trials[1].map(r=>r[1]),[354,365,365,363,365,365]);
 assert.deepEqual(s.trials[3].map(r=>r[1]),[365,259,365,365,365,365]);
 assert.deepEqual([s.paperDays,s.paperMiss,s.zones,s.otherFive,s.fullOnMiss],[14,9,7,364,2]);
});

test("Selangor single-digit study separates zone sunrise from one point and leaves 2022 unsupported",async()=>{
 const d=review("selangor-digits");
 assert.deepEqual([d.count,d.at99,d.perfect],[164,1,0]);
 assert.deepEqual(d.first,{point:1,digit:0,replacement:"3",hits:[266,364,365,365]});
 assert.deepEqual(d.second,[152,320,365,365]);
 assert.deepEqual(d.six.map(r=>r.base),review("selangor-rise-only").find(r=>r.year===2022).base);
 assert.deepEqual(d.six.map(r=>r.changed),[0,251,0,0,0,0]);
 assert.equal(d.six[1].exactLost,2);
 assert.deepEqual(d.six[1].test,d.first.hits);
 assert.deepEqual(d.de421Three,[267,363,365,365]);
 assert.deepEqual(d.solo,[347,365,365,365]);
 assert.deepEqual(d.de421,[348,365,365,365]);
 const {calculateJakimHistoricalZone}=await import("../dist/index.js");
 assert.throws(()=>calculateJakimHistoricalZone({zone:"SGR01",date:"2022-06-15"}),RangeError);
});

test("Singapore date choice remains separate from shadow geometry and the two Malaysian zones",()=>{
 const studies=review("singapore-date-window");
 assert.equal(studies.length,13);
 assert.deepEqual(studies.map(s=>s.choice),[1,1,-1,1,1,0,0,0,0,0,0,0,0]);
 let exact=0,lost=0,over=0,within=0;
 for(const r of studies){
  const best=r.trials.find(d=>d.shift===r.choice);
  for(const d of r.trials){
   assert.equal(d.early+d.rest,d.exact[3]);
   assert.ok(d.early<=r.days-306&&d.rest<=306);
   if(d!==best)assert.ok(d.early<best.early&&d.rest<best.rest);
  }
  assert.ok(best.within.every(n=>n===r.days));
  if(r.zone!=="SG"){assert.equal(r.models,null);continue;}
  for(const model of r.models){
   assert.equal(model.within,model.otherHits);
   assert.ok(model.maxSpread<0.22);
   assert.equal(model.within+model.late.length,r.days);
  }
  exact+=best.exact.reduce((a,b)=>a+b);
  lost+=best.lostExact.reduce((a,b)=>a+b);
  within+=best.within.reduce((a,b)=>a+b);
  over+=best.over60;
 }
 assert.deepEqual([exact,lost,within,over],[9241,689,10956,334]);
 assert.deepEqual(studies[2].models.map(m=>m.within),[361,363,363]);
 assert.deepEqual(studies[2].models[1].late,["2025-09-17","2025-09-18"]);
});

test("ISNA common shifts protect existing one-minute matches in all four centres",()=>{
 const {names,months,annual,monthlyMax}=review("isna-same-day");
 assert.deepEqual(names,["king","ocean","cleveland","newark"]);
 assert.equal(months.length,12);
 assert.deepEqual(annual.counts.map(c=>c.within),[227,365,365,364]);
 for(const [k,c] of annual.counts.entries()){
  for(const key of ["within","plus2","plus3"])assert.equal(months.reduce((n,m)=>n+m.counts[k][key],0),c[key]);
 }
 assert.deepEqual(annual.conflicts,{base:17,raw:3,jpl:3,py:3});
 assert.equal(annual.best.within,264);
 assert.equal(monthlyMax,357);
 assert.equal(months.reduce((n,m)=>n+m.best.within,0),monthlyMax);
 assert.ok(monthlyMax<Math.ceil(.99*annual.days));
});

test("Selangor fasting controls reverse the point preference between years",()=>{
 const {days,results}=review("selangor-ramadan");
 assert.equal(days,29);
 assert.deepEqual(results.map(r=>r.points),[3,2]);
 assert.deepEqual(results.map(r=>r.control[1]),[29,21]);
 for(const [i,r] of results.entries()){
  assert.deepEqual(r.scores.map(s=>s.key),["imsak20","imsak18","iftar"]);
  for(const field of ["engine","independent"])assert.deepEqual(r.scores.map(s=>s[field][1]),[i?29:26,0,29]);
 }
});

test("Distance agreement remains diagnostic after independent season and displacement checks",()=>{
 const {sites}=review("distance-consensus");
 assert.equal(new Set(sites.map(r=>r.id)).size,13);
 assert.equal(sites.filter(r=>r.eligible).length,5);
 assert.deepEqual(sites.filter(r=>r.stable).map(r=>r.id),["BUN4C"]);
 const total=(key,field,n)=>sites.flatMap(r=>r[key][field]).reduce((s,c)=>s+c[n],0);
 assert.equal(total("consensus","gain",1),35);
 assert.equal(total("consensus","loss",1),0);
 assert.equal(total("consensus","loss",0),231);
 assert.equal(total("bounded","gain",1),5);
 assert.equal(total("bounded","loss",0),33);
 for(const r of sites){
  assert.equal(r.stable,r.eligible&&!r.unstableYears.length&&!r.yearsOverOne.length);
  for(const k of ["consensus","bounded"])for(const [i,row] of r[k].hits.entries()){
   for(let j=0;j<4;j++)assert.equal(row[j],r.base.hits[i][j]+r[k].gain[i][j]-r[k].loss[i][j]);
  }
 }
});
