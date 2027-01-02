import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { calculatePrayerEvents as calculate, explainPrayerEvents, createCatalogCalculator } from "../dist/index.js";
import solar from "../dist/vendor/adhan/Astronomical.js";
import { dayOfYear } from "../dist/vendor/adhan/DateUtils.js";
import { stats } from "../research/calendar-tables.mjs";

const london={latitude:51.521648,longitude:-0.1067255,timezone:"Europe/London"};
const base={...london,date:"2026-01-01",method:"moonsighting"};
const option={...base,moonsightingProfile:"method-2"};
const clocks=p=>["fajr","sunrise","dhuhr","asr","maghrib","isha"].map(k=>p[k].time);
test("Moonsighting method 2 is explicit and leaves the existing profile intact",()=>{
  assert.deepEqual(clocks(calculate(base)),["06:25","08:06","12:04","13:45","16:02","17:38"]);
  const {events,details}=explainPrayerEvents(option);
  assert.deepEqual(clocks(events),["06:25","08:06","12:09","13:45","16:05","17:18"]);
  assert.deepEqual(events,calculate(option));
  assert.equal(details.dhuhr.adjustmentMinutes,5);
  assert.equal(details.maghrib.adjustmentMinutes,3);
  assert.deepEqual(calculate({...option,method:"MOONSIGHTING"}),events);
  const fromCatalog=createCatalogCalculator([{...london,id:"5ZFPR",countryCode:"GB"}]);
  assert.deepEqual(fromCatalog("5ZFPR",option),events);
  for(const patch of [{method:"mwl"},{method:"diyanet-experimental"},{madhab:"hanafi"},
      {moonsightingProfile:2},{moonsightingProfile:null},{moonsightingProfile:"method-0"}]){
    assert.throws(()=>calculate({...option,...patch}),/Invalid Moonsighting profile/);
  }
});
test("London provider replay preserves default totals and reports preview separately",()=>{
  const read=name=>readFileSync(new URL("../site/calendar/"+name,import.meta.url),"utf8");
  const {hist,method2}=JSON.parse(read("moonsighting.json"));
  assert.deepEqual(stats(hist).slice(0,3),[2190,1043,1197]);
  assert.deepEqual(stats(method2).slice(0,3),[2190,2009,2190]);
  assert.deepEqual(method2.map(h=>h[0]),[328,343,358,291,347,342]);
  assert.match(read("moonsighting-2.csv"),/Total,2190,2009,2190/);
  assert.ok(!read("summary.csv").includes("moonsighting-2"));
});
test("published seasonal anchors use civil dates even in leap years",()=>{
  for(const year of [2026,2027,2028]){
    for(const [lat,month] of [[55,11],[-55,5]]){
      const date=new Date(Date.UTC(year,month,21)),n=dayOfYear(date);
      assert.equal(solar.daysSinceSolstice(n,year,lat),0);
      assert.equal((date-solar.seasonAdjustedMorningTwilight(lat,n,year,date))/1000,6219);
      assert.equal((solar.seasonAdjustedEveningTwilight(lat,n,year,date,"ahmer")-date)/1000,4764);
    }
    assert.equal(solar.daysSinceSolstice(1,year,55),11);
  }
});
test("browser and package agree at both solstices, leap day and the 55 degree boundary",()=>{
  const browser=runInNewContext(readFileSync(new URL("../site/engine.js",import.meta.url),"utf8")+"\nAzanAir");
  for(const latitude of [0,-55,54.999,55,60,68.96778]){
    for(const date of ["2026-06-21","2026-12-21","2028-02-29"]){
      const point={...option,latitude,date,timezone:"UTC",longitude:0};
      const events=calculate(point);
      assert.deepEqual(clocks(browser.calculatePrayerEvents(point)),clocks(events));
      const times=clocks(events);
      assert.equal(times.length,6);
      assert.ok(events.dhuhr.utcMinute<events.asr.utcMinute);
      assert.ok(events.maghrib.utcMinute<events.isha.utcMinute);
    }
  }
});

test("Sydney keeps the local transition dates and includes all twelve provider outliers", () => {
  const data = JSON.parse(readFileSync(new URL("../site/calendar/moonsighting-sydney.json", import.meta.url)));
  assert.deepEqual(stats(data.default).slice(0, 3), [2190, 1024, 1089]);
  assert.deepEqual(stats(data["method-2"]).slice(0, 3), [2190, 2093, 2178]);
  const {latitude, longitude, timezone} = data;
  for (const [day, expected] of [["04-04","13:03"], ["04-05","12:03"], ["10-03","11:49"], ["10-04","12:49"]]) {
    const events = calculate({...option, latitude, longitude, timezone, date: "2026-" + day});
    assert.equal(events.dhuhr.time, expected);
  }
});

test("Murmansk avoids an estimated noon and Asr collision after the five-minute margin", () => {
  const point = {...base, date:"2026-12-21", latitude:68.96778, longitude:33.08333, timezone:"Europe/Moscow"};
  const original = calculate(point);
  assert.equal(original.asr.utcMinute - original.dhuhr.utcMinute, 5);
  const revised = calculate({...point, moonsightingProfile:"method-2"});
  assert.ok(revised.asr.estimated && revised.dhuhr.estimated);
  assert.ok(revised.asr.utcMinute > revised.dhuhr.utcMinute);
  assert.deepEqual(calculate(point), original);
});

test("polar night uses local twilight only when the two crossings bracket the proxy", () => {
  const point = {...option, latitude:68.96778, longitude:33.09922, timezone:"Europe/Moscow", date:"2027-12-21"};
  const {events,details} = explainPrayerEvents(point);
  assert.deepEqual(clocks(events),["07:29","11:08","12:51","12:55","14:26","18:02"]);
  assert.equal(events.fajr.utcMinute-events.imsak.utcMinute,10);
  for (const k of ["imsak","fajr","isha"]) {
    assert.equal(events[k].estimated,false);
    assert.equal(details[k].polarSubstitution,false);
    assert.equal(details[k].solarDepressionDegrees,18);
    const d = details[k];
    assert.equal(d.baseUtcMs+d.adjustmentMinutes*60000+d.roundingMs,events[k].utcMinute*60000);
  }
  for (const k of ["sunrise","dhuhr","asr","maghrib"]) assert.equal(events[k].estimated,true);
  assert.equal(calculate({...point,moonsightingProfile:undefined}).fajr.estimated,true);
  assert.equal(calculate({...point,date:"2027-06-21"}).fajr.estimated,true);
  assert.throws(()=>calculate({...point,polar:"unresolved"}),/unresolved/);
});

test("method 2 keeps its Maghrib margin when the first sunset crosses midnight", async () => {
  const {calculateOvernightEvents} = await import("../dist/index.js");
  const point = {...option,latitude:68.96778,longitude:33.09922,timezone:"Europe/Moscow",date:"2027-07-22"};
  const e = calculateOvernightEvents(point);
  assert.equal(e.maghrib.dayOffset,1);
  assert.equal(e.maghrib.time,"00:46");
  assert.equal(e.maghrib.utcMinute-calculateOvernightEvents({...point,moonsightingProfile:undefined}).maghrib.utcMinute,3);
  assert.ok(e.maghrib.utcMinute<e.isha.utcMinute);
});

test("each of the 118 polar schedule changes has a five-minute noon gap", () => {
  const read = ext=>readFileSync(new URL("../site/calendar/moonsighting-polar."+ext,import.meta.url),"utf8");
  const [header,...lines] = read("csv").trim().split("\n");
  const fields = header.split(",");
  const rows = lines.map(line=>Object.fromEntries(line.split(",").map((v,i)=>[fields[i],v])));
  assert.equal(new Set(rows.map(r=>r.id+r.date)).size,118);
  assert.equal(new Set(rows.map(r=>r.id)).size,21);
  assert.equal(rows.filter(r=>+r.latitude===+r.base_lat).length,14);
  assert.equal(rows.filter(r=>+r.provider_noon_asr_min<=-2).length,33);
  for (const r of rows) {
    assert.equal(+r.base_noon_asr_min,5);
    assert.ok(+r.preview_noon_asr_min>0);
    assert.equal(+r.base_lat-r.preview_lat,0.5);
  }
  const audit=JSON.parse(read("json"));
  const sum=(group,key)=>audit[group].reduce((n,r)=>n+r[key],0);
  assert.deepEqual(["n","base","preview","lost"].map(k=>sum("change",k)),[40193,33833,37258,0]);
  assert.deepEqual(["n","base","preview","lost"].map(k=>sum("moved",k)),[590,54,432,27]);
  assert.equal(sum("nightControl","preview"),1055);
});

test("the preview only borrows Asr when the local horizon can be retained", () => {
  const p={...option,latitude:67.212628,longitude:23.363697,timezone:"Europe/Stockholm",date:"2027-12-04"};
  const {events,details}=explainPrayerEvents(p);
  assert.equal(events.sunrise.utcMinute,calculate({...p,moonsightingProfile:undefined}).sunrise.utcMinute);
  assert.ok(events.dhuhr.utcMinute<events.asr.utcMinute);
  for(const key of Object.keys(events)) assert.equal(details[key].polarSubstitution,key==="asr");
  assert.ok(events.asr.estimated && !events.maghrib.estimated);
});

test("midnight sun does not prevent local Asr", () => {
  const p={...option,latitude:68.96778,longitude:33.09922,timezone:"Europe/Moscow",date:"2027-06-10"};
  const {events,details}=explainPrayerEvents(p);
  assert.equal(events.asr.time,"17:54");
  assert.ok(!events.asr.estimated && events.sunrise.estimated);
  assert.equal(details.asr.polarSubstitution,false);
  assert.equal(details.asr.shadowLengths,1);
});

test("polar reference conflicts distinguish ties, irreconcilable pairs and midnight wraps", async () => {
  const {classifyReference} = await import("../research/moonsighting-order.mjs");
  const ordered = {ordered:true,conflicts:[]};
  assert.deepEqual(classifyReference([null,null,757,1047,24,99]),ordered);
  assert.deepEqual(classifyReference([1382,64,769,1054,null,null]),ordered);
  assert.deepEqual(classifyReference([null,null,740,740,null,null]),{ordered:false,conflicts:[]});
  assert.deepEqual(classifyReference([null,null,740,739,null,null]),{ordered:false,conflicts:[]});
  assert.deepEqual(classifyReference([558,668,740,736,805,885]),{ordered:false,conflicts:[[2,3]]});
  assert.deepEqual(classifyReference([573,682,706,709,707,782]),{ordered:false,conflicts:[[3,4]]});
  assert.throws(()=>classifyReference([null,null,null,null,null,null]),/Missing/);
});

test("each annual polar location reconciles to the full provider sample", () => {
  const csv = readFileSync(new URL("../site/calendar/moonsighting-polar-annual.csv",import.meta.url),"utf8");
  const [, ...rows] = csv.trim().split("\n").map(line=>line.split(","));
  const total = rows.pop().slice(2).map(Number);
  assert.deepEqual(total,[7665,40193,37258,5797,344,211,209,2,2724,35849,38131]);
  assert.equal(new Set(rows.map(r=>r[0])).size,21);
  for(const [, , ...values] of rows){
    const [days,n,hits,blank,bad,forced,noon,afternoon,other] = values.map(Number);
    assert.equal(days,365);
    assert.equal(days*6,n+blank);
    assert.equal(forced,noon+afternoon);
    assert.ok(bad>=forced && other>=0);
    assert.equal(n,hits+forced+other);
  }
  total.forEach((v,i)=>assert.equal(rows.reduce((n,r)=>n+Number(r[i+2]),0),v));
});

test("the polar report links both annual tables and retains the 60 degree counterexample",()=>{
  const text = path=>readFileSync(new URL("../site/"+path,import.meta.url),"utf8");
  const page=text("methods/moonsighting.html");
  assert.equal(page.split("../calendar/moonsighting-polar-annual.csv").length-1,2);
  assert.match(page,/35,849/);
  assert.match(page,/35\.849/);
  const study = JSON.parse(text("calendar/moonsighting-polar.json"));
  assert.deepEqual(study.sixty.filter(r=>r.n).map(r=>[r.n,r.base,r.preview]),[[2312,1516,0],[2312,2133,0]]);
});

test("polar accuracy bound uses separate geometry and noon–Asr conflicts",()=>{
  const read = name=>JSON.parse(readFileSync(new URL("../site/calendar/"+name+".json",import.meta.url)));
  const {events,published,order,geometry,upper}=read("moonsighting-geometry");
  const annual=read("moonsighting-polar").annual;
  const sum=field=>Object.values(events).reduce((s,r)=>s+(r[field]??0),0);
  assert.deepEqual(Object.values(events).map(r=>r.misses??0),annual.map(r=>r.n-r.preview));
  assert.equal(sum("misses"),sum("local")+sum("estimated"));
  assert.equal(sum("within_1"),sum("local"));
  assert.equal(sum("exact_geometry"),617);
  assert.equal(geometry,sum("disjoint")-(events.asr.disjoint??0)-(events.dhuhr.disjoint??0));
  assert.equal(upper,published-order-geometry);
  assert.equal(upper,39744);
  assert.equal(Math.ceil(published*0.99)-upper,48);
});

test("Only the previous-night trial changes high-latitude dawn at the last sunrise",()=>{
 const p={...option,latitude:67.212628,longitude:23.363697,timezone:"Europe/Stockholm",date:"2025-05-30"};
 const prior=calculate(p);
 const trial={...p,moonsightingProfile:"method-2-previous-night"};
 const {events,details}=explainPrayerEvents(trial);
 assert.ok(events.fajr.estimated&&details.fajr.twilightLimited);
 assert.equal(events.imsak.utcMinute,events.fajr.utcMinute-10);
 for(const key of ["fajr","imsak"]){
   const d=details[key];
   assert.equal(d.baseUtcMs+d.adjustmentMinutes*60000+d.roundingMs,events[key].utcMinute*60000);
 }
 for(const key of ["sunrise","dhuhr","asr","maghrib","isha"])assert.deepEqual(events[key],prior[key]);
 assert.deepEqual(calculate({...option,moonsightingProfile:trial.moonsightingProfile}),calculate(option));
 assert.throws(()=>calculate({...trial,method:"isna"}),/Invalid Moonsighting profile/);
 assert.throws(()=>calculate({...trial,madhab:"hanafi"}),/Invalid Moonsighting profile/);
});
test("Hanafi provider options require explicit Asr and preserve next-day white twilight",()=>{
 const browser=runInNewContext(readFileSync(new URL("../site/engine.js",import.meta.url),"utf8")+"\nAzanAir");
 const point={latitude:52.519932,longitude:13.3746841,timezone:"Europe/Berlin",date:"2027-01-01",method:"moonsighting",madhab:"hanafi"};
 const base=calculate(point);
 for(const [moonsightingProfile,isha] of [["method-0","17:39"],["method-1","17:40"]]){
   const p={...point,moonsightingProfile};
   const {events,details}=explainPrayerEvents(p);
   assert.deepEqual(clocks(events),["06:36","08:17","12:15","14:16","16:06",isha]);
   assert.equal(details.dhuhr.adjustmentMinutes,5);
   assert.equal(details.maghrib.adjustmentMinutes,3);
   for(const name of ["fajr","sunrise","asr"])assert.deepEqual(events[name],base[name]);
   assert.equal(JSON.stringify(events),JSON.stringify(browser.calculatePrayerEvents(p)));
   for(const patch of [{madhab:undefined},{madhab:"standard"},{method:"mwl"},{moonsightingProfile:"method-2"}])
     assert.throws(()=>calculate({...p,...patch}),/Invalid Moonsighting profile/);
 }
 const late=calculate({...point,date:"2027-06-17",moonsightingProfile:"method-1"});
 assert.equal(late.isha.time,"00:01");
 assert.equal(late.isha.dayOffset,1);
 assert.ok(late.isha.utcMinute>late.maghrib.utcMinute);
});
test("Six Moonsighting sites separate the 2027 provider options and retain both Auckland discrepancies",()=>{
 const rows=JSON.parse(readFileSync(new URL("../site/calendar/review/moonsighting-world.json",import.meta.url)));
 assert.equal(rows.length,12);
 assert.equal(new Set(rows.map(r=>r.id+":"+r.method)).size,12);
 assert.deepEqual([0,1,2].map(n=>rows.filter(r=>r.method===n).length),[3,3,6]);
 assert.equal(rows.flatMap(r=>r.rollovers).length,13);
 assert.deepEqual(rows.flatMap(r=>r.outliers),[
   {date:"2027-04-03",deltas:[60,60,60,59,60,60]},
   {date:"2027-09-25",deltas:[-60,-60,-60,-60,-60,-60]}
 ]);
 assert.equal(rows.flatMap(r=>r.loss).reduce((sum,c)=>sum+c[0],0),6);
 for(const r of rows){
   assert.equal(r.profile.length,6);
   for(const counts of r.profile)assert.deepEqual(counts.slice(1),Array(3).fill(r.id==="6Y6XR"?363:365));
   for(const lost of r.loss)assert.deepEqual(lost.slice(1),[0,0,0]);
 }
});
test("Hanafi overnight controls retain Kemi rejection and report unresolved polar pairs",async()=>{
 const {calculateCheckedOvernightEvents}=await import("../dist/index.js");
 const read=n=>JSON.parse(readFileSync(new URL("../site/calendar/review/moonsighting-hanafi-"+n+".json",import.meta.url)));
 const stress=read("stress"),check=read("check");
 assert.deepEqual(check.map(c=>c.checks.ok),[145,144,127]);
 for(const [i,row] of stress.entries()){
   assert.equal(row.all,8490*4);
   assert.equal(row.high,578*365);
   assert.equal(row.failures.length,0);
   assert.equal(row.overnight.length,177);
   assert.deepEqual(row.overnight.map(r=>r.slice(0,2)),stress[0].overnight.map(r=>r.slice(0,2)));
   assert.equal(Object.values(check[i].checks).reduce((a,b)=>a+b),177);
 }
 for(const moonsightingProfile of ["method-0","method-1"]){
   const p={latitude:65.745001,longitude:24.580835,timezone:"Europe/Helsinki",date:"2027-06-24",
     method:"moonsighting",madhab:"hanafi",moonsightingProfile};
   assert.throws(()=>calculateCheckedOvernightEvents(p,false),/local_prayer_unresolved/);
 }
});

test("Reviewed southern clocks preserve all dates, both models and residual minutes",()=>{
 const read=p=>readFileSync(new URL("../site/calendar/"+p,import.meta.url),"utf8");
 const {sydney,auckland}=JSON.parse(read("review/moonsighting-clocks.json"));
 for(const [city,dates,offsets,exact] of [
  [sydney,["2026-04-04","2026-10-03"],[660,600],2104],
  [auckland,["2027-04-03","2027-09-25"],[780,720],2088]
 ]){
  assert.deepEqual(city.decisions.map(r=>r.date),dates);
  assert.deepEqual(city.decisions.map(r=>r.offset),offsets);
  assert.deepEqual(city.decisions.map(r=>r.shift),[60,-60]);
  assert.ok(city.peakSeconds.every(s=>s<=34));
  for(const {date,next,deltas,shift} of city.decisions){
   assert.equal(Date.parse(next)-Date.parse(date),86400000);
   assert.equal(deltas.length,6);
   assert.ok(deltas.every(v=>Math.abs(v-shift)<=1));
  }
  for(const profile of ["baseline","profile"]){
   for(const kind of ["raw","verified"]){
    for(const hist of city[kind][profile])assert.equal(Object.values(hist).reduce((a,b)=>a+b),365);
   }
  }
  assert.deepEqual(stats(city.verified.profile).slice(0,3),[2190,exact,2190]);
  assert.equal(stats(city.verified.baseline)[2],1095);
  assert.equal(stats(city.raw.profile)[2],2178);
  assert.equal(stats(city.raw.baseline)[2],1089);
  city.raw.profile.forEach((hist,i)=>{
   const clone={...hist};
   for(const {deltas,shift} of city.decisions){
    const d=deltas[i];
    if(!--clone[d])delete clone[d];
    clone[d-shift]=(clone[d-shift]??0)+1;
   }
   assert.deepEqual(clone,city.verified.profile[i]);
  });
 }
 for(const [suffix,counts] of [["",[2190,2093,2178]],["-local",[2190,2104,2190]]])
  assert.deepEqual(read("moonsighting-sydney"+suffix+".csv").trim().split("\n").at(-1).split(",").slice(8,11).map(Number),counts);
});

test("Local Asr trial changes only a real local shadow and preserves explanation arithmetic",()=>{
 const p={...option,latitude:78.2186,longitude:15.64007,timezone:"Arctic/Longyearbyen",date:"2027-03-11"};
 const moonsightingProfile="method-2-local-asr";
 const raw=calculate(p);
 const {events,details}=explainPrayerEvents({...p,moonsightingProfile});
 assert.equal(raw.asr.time,"13:44");
 assert.equal(events.asr.time,"13:43");
 assert.equal(events.asr.estimated,true);
 assert.equal(details.asr.adjustmentMinutes,-1);
 assert.equal(details.asr.polarSubstitution,false);
 assert.equal(details.asr.baseUtcMs+60000*details.asr.adjustmentMinutes+details.asr.roundingMs,events.asr.utcMinute*60000);
 assert.deepEqual({...events,asr:raw.asr},raw);
 const browser=runInNewContext(readFileSync(new URL("../site/engine.js",import.meta.url),"utf8")+"\nAzanAir");
 assert.equal(JSON.stringify(browser.calculatePrayerEvents({...p,moonsightingProfile})),JSON.stringify(events));
 for(const q of [option,{...p,date:"2027-12-21"},{...p,date:"2027-01-15"}])
  assert.deepEqual(calculate({...q,moonsightingProfile}),calculate(q));
 for(const patch of [{method:"mwl"},{madhab:"hanafi"}])
  assert.throws(()=>calculate({...p,...patch,moonsightingProfile}),RangeError);
});

test("The Asr replay keeps the estimated denominator and excludes mathematical night shadows",()=>{
 const study=JSON.parse(readFileSync(new URL("../site/calendar/review/moonsighting-asr.json",import.meta.url)));
 for(const [year,days,estimated,base,changed] of [[2027,7665,1004,6638,68],[2026,730,236,474,65],[2028,732,238,469,66],[2025,730,235,484,63]]){
  const rows=study.filter(r=>r.year===year);
  assert.equal(new Set(rows.map(r=>r.id)).size,year===2027?21:2);
  const sum=f=>rows.reduce((n,r)=>n+f(r),0);
  assert.equal(sum(r=>r.local.days+r.estimated.days),days);
  assert.equal(sum(r=>r.estimated.days),estimated);
  assert.equal(sum(r=>r.local.baseline[1]),base);
  assert.equal(sum(r=>r.local.changed),changed);
  for(const {local,estimated:e} of rows){
   assert.deepEqual(e.baseline,e.trial);
   assert.equal(e.changed,0);
   assert.equal(local.trial[1],local.days);
   assert.equal(local.nonpositive,0);
   assert.ok(local.peakSeconds<=51);
   for(const g of [local,e])assert.deepEqual(g.loss,[0,0,0,0]);
  }
  if(year===2027){
   assert.equal(sum(r=>r.estimated.nonpositive),815);
   assert.equal(sum(r=>r.estimated.trial[1]+r.local.trial[1]),6748);
   assert.equal(sum(r=>r.estimated.fixed[1]+r.local.fixed[1]),7665);
  }
 }
});

test("Every changed Asr in the four-year catalog check has a provider comparison",()=>{
 const read=k=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+k+".json",import.meta.url)));
 const observed=read("moonsighting-asr");
 const stress=read("moonsighting-asr-stress");
 assert.deepEqual(stress.map(r=>r.year),[2025,2026,2027,2028]);
 for(const r of stress){
  assert.equal(r.annual,(r.year===2028?366:365)*578);
  assert.equal(r.other,(8490-578)*4);
  assert.equal(r.overnight,read("night-stress").find(n=>n.year===r.year).oldOverlap);
  assert.equal(r.changed,r.sites.reduce((n,s)=>n+s.changes,0));
  assert.deepEqual(r.sites.map(s=>s.id).sort(),["MQ97H","RXJ9F"]);
  for(const s of r.sites)
   assert.equal(s.changes,observed.find(o=>o.year===r.year&&o.id===s.id).local.changed);
 }
});

test("General twilight with standard Asr preserves the default except for the two explicit margins",async()=>{
 const {createHash}=await import("node:crypto");
 const report=JSON.parse(readFileSync(new URL("../site/calendar/review/canada-calendar.json",import.meta.url)));
 const web=runInNewContext(readFileSync(new URL("../site/engine.js",import.meta.url),"utf8")+"\nAzanAir");
 const profile={method:"moonsighting",moonsightingProfile:"general-standard",timezone:"America/Toronto"};
 for(const [name,year] of Object.entries(report.years)){
  const [latitude,longitude]=name.startsWith("ICC")?[43.52027,-79.65033]:[43.65332,-79.45448];
  const y=Number(name.slice(-4)),start={2024:"2024-03-11",2025:"2025-03-01",2026:"2026-02-18"}[y];
  const h=createHash("sha256");
  for(let i=0;i<(y===2025?29:30);i++){
   const date=new Date(Date.parse(start)+86400000*i).toISOString().slice(0,10);
   const p={...profile,latitude,longitude,date};
   const actual=calculate(p),defaultEvents=calculate({...p,moonsightingProfile:undefined});
   assert.deepEqual(actual,explainPrayerEvents(p).events);
   assert.equal(JSON.stringify(web.calculatePrayerEvents(p)),JSON.stringify(actual));
   for(const k of Object.keys(defaultEvents)){
    if(k==="dhuhr"||k==="maghrib")assert.equal(actual[k].utcMinute-defaultEvents[k].utcMinute,k==="dhuhr"?5:3);
    else assert.deepEqual(actual[k],defaultEvents[k]);
   }
   h.update([date,...clocks(actual)].join(",")+"\n");
  }
  assert.equal(h.digest("hex"),report.digests[name]);
  const count=year["general-standard"].map(c=>c.hits[1]);
  assert.deepEqual(count,({ICC2024:[30,30,30,0,30,30],ICC2025:Array(6).fill(29),ICC2026:Array(6).fill(30),
   Jami2024:[0,24,0,30,0,4],Jami2025:[29,1,29,29,29,29]})[name]);
 }
 assert.deepEqual(report.years.ICC2024["method-0"].map(c=>c.hits[1]),Array(6).fill(30));
 for(const patch of [{method:"isna"},{madhab:"hanafi"},{method:"diyanet-experimental"}])
  assert.throws(()=>calculate({...base,...profile,...patch}),RangeError);
});

test("Yellowknife retains both failed General dawn controls and the partial ISNA match",async()=>{
 const {createHash}=await import("node:crypto");
 const report=JSON.parse(readFileSync(new URL("../site/calendar/review/yellowknife.json",import.meta.url)));
 const web=runInNewContext(readFileSync(new URL("../site/engine.js",import.meta.url),"utf8")+"\nAzanAir");
 for(const [name,start,n,expected] of [
  ["ICYK2024","2024-03-11",30,[0,30,30,29,30,26]],
  ["ICYK2025","2025-03-01",29,[8,21,29,29,21,21]]
 ]){
  const year=report.years[name],h=createHash("sha256");
  assert.deepEqual(year.isna.map(c=>c.hits[1]),expected);
  assert.equal(year["general-standard"][0].hits[3],0);
  assert.ok(year["general-standard"].every(c=>c.n===n));
  for(let i=0;i<n;i++){
   const date=new Date(Date.parse(start)+86400000*i).toISOString().slice(0,10);
   const p={date,latitude:62.4536,longitude:-114.37,timezone:"America/Edmonton",method:"moonsighting",moonsightingProfile:"general-standard"};
   const v=calculate(p);
   assert.equal(JSON.stringify(web.calculatePrayerEvents(p)),JSON.stringify(v));
   h.update([date,...clocks(v)].join(",")+"\n");
  }
  assert.equal(h.digest("hex"),report.digests[name]);
 }
});
test("Chatham seasonal limits follow the civil day across the date line",()=>{
 const browser=runInNewContext(readFileSync(new URL("../site/engine.js",import.meta.url),"utf8")+"\nAzanAir");
 for(const date of ["2026-01-01","2028-01-01","2028-02-29","2028-12-31"]){
  const day=new Date(date),n=dayOfYear(day),year=day.getUTCFullYear();
  for(const moonsightingProfile of [undefined,"method-0","method-1","method-2","method-2-previous-night","method-2-local-asr","general-standard","red-hanafi","red-hanafi-local-asr","white-standard"]){
   const p={date,method:"moonsighting",latitude:-43.95,longitude:-176.566667,timezone:"Pacific/Chatham",
    moonsightingProfile,madhab:moonsightingProfile?.startsWith("red-hanafi")||moonsightingProfile?.match(/-[01]$/)?"hanafi":"standard"};
   const {events,details:d}=explainPrayerEvents(p);
   assert.equal(JSON.stringify(browser.calculatePrayerEvents(p)),JSON.stringify(events));
   const colour=["method-1","white-standard"].includes(moonsightingProfile)?"abyad":moonsightingProfile?.startsWith("red-hanafi")||moonsightingProfile?.startsWith("method-2")?"ahmer":"general";
   if(d.isha.twilightLimited)assert.equal(d.isha.baseUtcMs,+solar.seasonAdjustedEveningTwilight(p.latitude,n,year,new Date(d.maghrib.baseUtcMs),colour));
   if(d.fajr.twilightLimited)assert.equal(d.fajr.baseUtcMs,+solar.seasonAdjustedMorningTwilight(p.latitude,n,year,new Date(d.sunrise.baseUtcMs)));
   if(date.endsWith("01-01"))assert.ok(d.fajr.twilightLimited&&d.isha.twilightLimited);
  }
 }
});
test("Pacific clock review retains printed misses and separates next-day and solar controls",()=>{
 const data=JSON.parse(readFileSync(new URL("../site/calendar/review/moonsighting-date-line.json",import.meta.url)));
 const total=(r,k)=>r[k].reduce((s,c)=>s+c[1],0);
 assert.deepEqual(data.map(r=>r.file),["tonga","apia","waitangi","wellington"]);
 assert.deepEqual(data.map(r=>total(r,"raw")),[2190,2190,1797,2178]);
 assert.deepEqual(data.map(r=>total(r,"local")),[2190,2190,1805,2190]);
 assert.deepEqual(data.map(r=>total(r,"next")),[2190,2190,2190,1855]);
 assert.deepEqual(data[2].local.map(c=>c[1]),[249,264,365,365,284,278]);
 for(const r of data){
  assert.equal(total(r,"physical"),2190);
  assert.equal(new URL(r.url).hostname,"www.moonsighting.com");
  for(const [i,c] of r.local.entries())for(const [n,hits] of c.entries()){
   assert.equal(hits,r.before[i][n]+r.gain[i][n]-r.loss[i][n]);
   assert.ok(hits<=365&&hits>=(c[n-1]??0));
  }
 }
});
