import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {calculateJakimHistoricalZone as calc} from "../dist/index.js";

const read=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
const {years,oak,dec}=read("additional-calendars");
const {events,groups}=read("combined-forecast");

test("SGR01 historical estimates cover 2020–21 without interpolation",()=>{
 const hash=createHash("sha256");
 for(let j=0;j<731;j++){
  const date=new Date(Date.UTC(2020,0,j+1)).toISOString().slice(0,10);
  const row=calc({date,zone:"SGR01"});
  hash.update([date,...events.map(k=>{assert.equal(row[k].dayOffset,0);return row[k].time})].join(",")+"\n");
 }
 assert.equal(hash.digest("hex"),"a8ce8d8c64d9d6bc16ddf0f50b91a15b5dc0b6a00c032ee4b49c7040387cc25d");
 for(const [zone,date] of [["SGR01","2022-01-01"],["SGR01","2022-12-31"],["SGR01","2021-02-29"],["SGR02","2020-03-01"],["SGR03","2021-12-31"]])
  assert.throws(()=>calc({zone,date}),RangeError);
 assert.equal(years.length,12);
 const sel=years.filter(r=>r.zone==="SGR01"&&r.year<=2021);
 assert.equal(sel.flatMap(r=>r.events).reduce((s,e)=>s+e[1],0),4386);
 const probe=years.find(r=>r.probe);
 assert.deepEqual([probe.zone,probe.year,probe.events[1][1],probe.events[1][2]],["SGR01",2022,259,365]);
});
test("additional calendars count each Oakbrook and Jakarta day once",()=>{
 assert.equal(oak.days,61);
 assert.deepEqual(oak.events,[9,26,29,18,23,17].map(n=>[n,61,61,61]));
 assert.equal(new Set(dec.sources.map(r=>r.date)).size,8);
 assert.equal(dec.events.reduce((s,e)=>s+e[0],0),28);
 assert.deepEqual(dec.events.map(e=>e[1]),Array(6).fill(8));
});
test("combined Diyanet replay preserves all earlier matches at each tolerance",()=>{
 assert.equal(groups.world.locations,750);
 assert.equal(groups.world.days,273587);
 assert.deepEqual(groups.world.gain.map(e=>e[1]),[1296,0,0,0,0,1159]);
 for(const g of Object.values(groups)){
  assert.equal(g.replayed,g.days);
  assert.equal(g.overlap,0);
  g.direct.forEach((row,i)=>row.forEach((n,j)=>{
   assert.equal(g.loss[i][j],0);
   assert.equal(n,g.original[i][j]+g.gain[i][j]);
  }));
 }
});
test("supplemental trials keep losses and conflicting civil times visible",()=>{
 const {western,austin,asia}=read("additional-calendars");
 for(const [key,loss] of [["faq",203],["almanac",219]]){
  assert.equal(western.find(r=>r.year===2022)[key][1],365);
  assert.equal(western.filter(r=>r.year!==2022).reduce((s,r)=>s+r[key][3]-r[key][1],0),loss);
 }
 assert.deepEqual([0,1].map(i=>austin.flatMap(r=>r.events).reduce((s,e)=>s+e[i],0)),[103,204]);
 assert.equal(asia.reduce((s,r)=>s+r.count,0),groups.AS.combined.reduce((s,r)=>s+groups.AS.days-r[3],0));
 assert.deepEqual(asia.find(r=>r.id==="AP9XQ"),{id:"AP9XQ",count:2190,min:59,max:61});
});
test("JAKIM 2025 historical zones reproduce all calendar comparisons independently of catalog selection",()=>{
 const samples=read("malaysia-annual25");
 assert.equal(new Set(samples.map(r=>r.zone)).size,12);
 const sum=(k,i)=>samples.flatMap(r=>r[k]).reduce((s,e)=>s+e[i],0);
 assert.deepEqual(["city","area","independent","geometry","loss"].map(k=>sum(k,1)),[20757,26278,26278,26280,0]);
 assert.deepEqual(samples.flatMap(r=>r.misses.map(m=>[r.zone,...m])),
   [["PLS01","2025-03-01","fajr",-720],["PLS01","2025-03-21","sunrise",3]]);
 for(const {zone,area,model} of samples){
  assert.ok(area.every(e=>e[1]>=362));
  const h=createHash("sha256");
  for(let j=0;j<365;j++){
   const date=new Date(Date.UTC(2025,0,j+1)).toISOString().slice(0,10);
   const v=calc({date,zone});
   h.update([date,...events.map(k=>v[k].time)].join(",")+"\n");
  }
  assert.equal(h.digest("hex"),model,zone);
  if(!/^(WLY|SGR|KTN)/.test(zone))assert.throws(()=>calc({date:"2024-12-31",zone}),RangeError);
 }
 assert.throws(()=>calc({date:"2022-12-31",zone:"KDH05"}),RangeError);
});
test("seasonal checks preserve controls, including failures on new years",()=>{
 const {asia,kingston,kedah}=read("seasonal-controls");
 assert.deepEqual(asia.base,groups.AS.original);
 assert.deepEqual(asia.trial.map(r=>r[1]),[88209,88391,88368,88364,88368,88266]);
 assert.deepEqual(asia.sensitivity.map(r=>r.loss[1]),[890,837]);
 assert.deepEqual([asia.sites.length,asia.candidates],[3,50]);
 assert.deepEqual([kingston.all.multipleEditions,kingston.fail.multipleEditions,kingston.all.sharedNoon,kingston.all.sharedNoonWithConstantOffsets],[334,114,220,346]);
 assert.equal(kedah.length,13);
 assert.deepEqual(kedah.filter(r=>r.year===2027).map(r=>[r.zone,r.trial[1],r.loss[1]]),[["KDH02",343,20],["KDH05",335,17]]);
 assert.equal(kedah.filter(r=>r.year===2025).reduce((s,r)=>s+r.trial[1],0),1460);
 for(const r of kedah)for(let i=0;i<4;i++)assert.equal(r.trial[i],r.daily[i]+r.gain[i]-r.loss[i]);
});

test("fifteen additional zone-years use the same validated historical calculation in the browser",async()=>{
 const {runInNewContext}=await import("node:vm");
 const browser=runInNewContext(readFileSync(new URL("../site/engine.js",import.meta.url),"utf8")+"\nAzanAir");
 const rows=read("malaysia-extra25");
 assert.equal(new Set([...rows,...read("malaysia-annual25")].map(r=>r.zone)).size,27);
 assert.deepEqual(rows.flatMap(r=>r.misses.map(m=>[r.zone,...m])),[["SGR03","2025-09-16","asr",-2]]);
 for(const {zone,area,independent,model} of rows){
  assert.ok(area.every(e=>e[1]>=364));
  assert.deepEqual(area.map(e=>e[1]),independent.map(e=>e[1]));
  const hash=createHash("sha256");
  for(let j=0;j<365;j++){
   const date=new Date(Date.UTC(2025,0,j+1)).toISOString().slice(0,10);
   const v=calc({date,zone});
   hash.update([date,...events.map(k=>v[k].time)].join(",")+"\n");
   if(j%30===0)assert.equal(JSON.stringify(browser.calculateJakimHistoricalZone({zone,date})),JSON.stringify(v));
  }
  assert.equal(hash.digest("hex"),model);
  if(!zone.startsWith("SGR"))assert.throws(()=>calc({zone,date:"2024-12-31"}),RangeError);
 }
});

test("moving Sun is opt-in and does not leak through the seasonal cache",async()=>{
 const {calculateDiyanetEstimate:estimate,calculatePrayerEvents}=await import("../dist/index.js");
 const {runInNewContext}=await import("node:vm");
 const browser=runInNewContext(readFileSync(new URL("../site/engine.js",import.meta.url),"utf8")+"\nAzanAir");
 const cities=JSON.parse(readFileSync(new URL("../research/calculator-cities.json",import.meta.url)));
 const {sites,groups:results}=read("moving-sun");
 assert.deepEqual(sites.map(p=>p.id).sort(),["2BJ64","5QKY5","9QUML","Z9DYF"]);
 const options={diyanetProfile:"world",polar:"seasonal"};
 const trial={diyanetDawnTransition:"moving-sun"};
 for(const site of sites){
  const p={...cities.find(r=>r.id===site.id),...options};
  const run=extra=>Array.from({length:365},(_,i)=>estimate({...p,...extra,date:new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10)}));
  const baseline=run({}),candidate=run(trial);
  assert.deepEqual(run({}),baseline);
  for(const key of ["fajr","isha"])
   assert.equal(candidate.filter((r,i)=>r[key].utcMinute!==baseline[i][key].utcMinute).length,site[key]);
  for(const [i,row] of candidate.entries()){
   for(const k of ["sunrise","dhuhr","asr","maghrib"])assert.deepEqual(row[k],baseline[i][k]);
   assert.deepEqual(row.imsak,row.fajr);
   if(i)assert.ok(candidate[i-1].isha.utcMinute<row.fajr.utcMinute);
  }
  const date="2027-06-21";
  assert.equal(JSON.stringify(browser.calculateDiyanetEstimate({...p,date,...trial})),JSON.stringify(candidate[171]));
  for(const change of [{polar:"nearest-latitude"},{diyanetProfile:undefined},{diyanetDawnTransition:"moving"}])
   assert.throws(()=>estimate({...p,date,...trial,...change}),RangeError);
  assert.throws(()=>calculatePrayerEvents({...p,date,...trial,method:"isna"}),RangeError);
 }
 for(const [name,r] of Object.entries(results)){
  assert.deepEqual(r.original,groups[name].original);
  assert.ok(r.loss.flat().every(n=>n===0));
  assert.ok(r.direct.every(row=>row[1]*100>=99*r.days));
 }
 assert.deepEqual(results.world.gain.map(row=>row[1]),[461,0,0,0,0,427]);
 assert.deepEqual(read("moving-screen"),{points:8490,first:2025,last:2036,counts:{tangent:46,earlier:167,held:54},days:97514,changed:29400,overlaps:0,unresolved:0});
});

test("guarded solar crossings keep the uncertain Polish site-year on the original schedule",async()=>{
 const physical=read("moving-crossings"),scan=read("moving-screen");
 for(const [key,n] of Object.entries(scan.counts)){
  assert.equal(physical[key].count,n);
  assert.ok(physical[key].maxSolverGapSeconds<1);
  assert.ok(physical[key].maxEngineGapSeconds<30);
 }
 const {calculateDiyanetEstimate:estimate}=await import("../dist/index.js");
 const p={countryCode:"PL",latitude:51.117344,longitude:20.864338,timezone:"Europe/Warsaw",diyanetProfile:"world",polar:"seasonal"};
 const year=new Date(23885*86400000).getUTCFullYear();
 const annual=transition=>Array.from({length:365},(_,i)=>estimate({...p,date:new Date(Date.UTC(year,0,i+1)).toISOString().slice(0,10),diyanetDawnTransition:transition}));
 assert.deepEqual(annual("moving-sun"),annual());
});

test("moving-sun-first selects a single transition for the season, including overlapping triggers",async()=>{
 const {calculateDiyanetEstimate:calc,calculatePrayerEvents,inspectDiyanetDawn}=await import("../dist/index.js");
 const {runInNewContext}=await import("node:vm");
 const browser=runInNewContext(readFileSync(new URL("../site/engine.js",import.meta.url),"utf8")+"\nAzanAir");
 const opts={latitude:50.24413,longitude:127.49016,countryCode:"CN",timezone:"Asia/Shanghai",
  diyanetProfile:"world",polar:"seasonal",date:"2027-07-14",diyanetDawnTransition:"moving-sun-first"};
 for(const year of [2026,2027]){
  const annual=diyanetDawnTransition=>Array.from({length:365},(_,i)=>calc({...opts,diyanetDawnTransition,
    date:new Date(Date.UTC(year,0,i+1)).toISOString().slice(0,10)}));
  const baseline=annual(),moving=annual("moving-sun"),pre=annual("pre-midnight"),joint=annual("moving-sun-first");
  assert.notDeepEqual(pre,baseline);
  if(year===2026)assert.notDeepEqual(moving,baseline);
  else assert.deepEqual(moving,baseline);
  assert.deepEqual(joint,year===2026?moving:pre);
  assert.deepEqual(annual(),baseline);
  const input={...opts,date:year+"-07-14"};
  assert.equal(JSON.stringify(browser.calculateDiyanetEstimate(input)),JSON.stringify(calc(input)));
 }
 assert.equal(inspectDiyanetDawn(opts).status,"absent");
 const first=calc(opts).fajr;
 assert.equal(first.dayOffset,-1);
 assert.equal(first.estimated,true);
 assert.equal(first.utcMinute-calc({...opts,diyanetDawnTransition:undefined}).fajr.utcMinute,-133);
 const next=inspectDiyanetDawn({...opts,date:"2027-07-15"});
 assert.equal(next.estimate.dayOffset,-1);
 assert.equal(next.estimate.utcMinute-next.solar.utcMinute,3);
 assert.ok(calc({...opts,date:"2027-07-13"}).isha.utcMinute<first.utcMinute);
 assert.ok(calc(opts).isha.utcMinute<next.estimate.utcMinute);
 for(const change of [{polar:"nearest-latitude"},{diyanetProfile:undefined},{diyanetSouthernTwilight:"last-dawn"}])
  assert.throws(()=>calc({...opts,...change}),RangeError);
 assert.throws(()=>calculatePrayerEvents({...opts,method:"isna"}),RangeError);
 const {groups,sites}=read("combined-transition");
 assert.equal(sites.length,5);
 for(const [key,g] of Object.entries(groups)){
  assert.deepEqual(g.original,read("moving-sun").groups[key].original);
  assert.ok(g.loss.flat().every(n=>!n));
  assert.ok(g.direct.every(r=>100*r[1]>=99*g.days));
 }
 assert.deepEqual(groups.world.gain.map(r=>r[1]),[499,0,0,0,0,427]);
 assert.deepEqual(groups.AS.direct.map(r=>r[1]),[88358,88391,88368,88364,88368,88369]);
 const screen=read("combined-screen");
 assert.equal(screen.length,12);
 const sum=k=>screen.reduce((n,r)=>n+r[k],0);
 assert.deepEqual(["days","changed","both","interactions","unresolved","overlap"].map(sum),[13411980,31782,8,0,0,0]);
 assert.equal(Math.min(...screen.map(r=>r.minGap)),152);
});

test("Chinese transit comparison retains both Pingxiang locations and two independent solvers",()=>{
 const {sites,december,west}=read("china-transit");
 assert.equal(Object.keys(sites).length,28);
 for(const [id,r] of Object.entries(sites)){
  assert.ok(r.peakSeconds<0.15);
  for(const solver of ["jpl","py"]){
   assert.equal(r[solver].days,365);
   assert.equal(r[solver].within[2],id==="SXHWY"?29:365);
  }
 }
 for(const r of west){
  assert.deepEqual(r.year.jpl.within,[59,123,365]);
  assert.deepEqual(r.year.py.within,[61,124,365]);
 }
 assert.deepEqual(december.SXHWY.jpl.within,[0,0,0]);
 assert.deepEqual(december["7G83P"].jpl.within,[8,8,8]);
});

test("Raub probes fit one year but fail the other six SGR01 years",()=>{
 const {distinct,rows,bestExact,controls,printed,self}=read("selangor-raub");
 assert.deepEqual([distinct,rows,bestExact],[117,122,137]);
 assert.deepEqual([printed[0],self[0],controls[0].exact],[88,346,91]);
 assert.equal(controls.length,7);
 assert.ok(controls.every(r=>r.within===365&&r.otherYearsMissed>=611));
});

test("Kedah second solver retains the failed 2027 control and the later 2023 sample",()=>{
 const rows=read("kedah-shadow");
 assert.deepEqual(rows.map(r=>[r.year,r.days,r.hits[1]]),[
  [2023,365,365],[2024,366,366],[2025,365,365],[2026,365,365],[2027,365,345]
 ]);
 const monthly=read("kedah-monthly");
 assert.equal(monthly.length,15);
 assert.equal(monthly.filter(r=>r.digest).length,4);
 for(const r of monthly.filter(r=>r.digest)){
  assert.equal(r.zone,"KDH02");
  assert.equal(r.months,13);
  assert.equal(r.stats.asrOnly[3].hit[1],r.days);
  assert.ok(r.stats.asrOnly.every(c=>c.hit[1]*100>=99*r.days&&c.loss===0));
 }
});
test("Solar approximations and Selangor angles preserve all negative controls",()=>{
 const {bound,models,selangor}=read("solar-controls");
 assert.deepEqual(bound,[692,922,973,973]);
 assert.deepEqual(["baseline","noon","event","fao"].map(k=>models.king2026[k].hits[1]),[227,96,78,188]);
 assert.deepEqual(["baseline","noon","event","fao"].map(k=>models.other[k].hits[1]),[2234,1507,1118,1231]);
 const before=[2023,2024,2025,2026].map(y=>selangor.summary[y]);
 assert.equal(before.reduce((s,v)=>s+v.lost,0),36);
 assert.equal(before.reduce((s,v)=>s+v.gained,0),24);
 assert.equal(selangor.summary[2027].within,3285);
});

test("PrayTimes versions share one dawn result and upward rounding loses matches",()=>{
 const a=read("praytimes-versions");
 for(const r of Object.values(a)){
  assert.deepEqual(r.v1,r.v2);
  assert.deepEqual(r.v2,r.v3);
 }
 assert.equal(a.king.days+a.other.days,3217);
 assert.deepEqual([a.king,a.king2026,a.other].map(r=>[r.days,r.baseline.hits[1],r.v3.hits[1],r.v3up.hits[1],r.v3up.loss[1]]),
  [[973,761,758,836,60],[365,227,226,293,10],[2244,2234,2232,2223,21]]);
});
test("Pingxiang's two station points and the distant hypothesis remain separate",()=>{
 const {candidates,webAngle}=read("pingxiang-station");
 assert.equal(webAngle,286);
 assert.deepEqual(Object.values(candidates).map(v=>v.stats[1].count.reduce((a,b)=>a+b)),[197,288,2190]);
 for(const row of Object.values(candidates))assert.equal(Math.round(row.angle),283);
 assert.ok(candidates.cma.separation<1&&candidates.eia.separation<1&&candidates.hypothetical.separation>46);
});

test("Kingston fixed 15° point cannot explain 99% of published dawns",()=>{
 const {coverage}=read("kingston-box");
 assert.deepEqual([30,60,90,120].map(s=>coverage[s+"-"+s].fajr),[151,214,313,365]);
 assert.equal(coverage["90-90"].bothDays,313);
});
test("11620 historical seat and its rounding corners remain comparison points",()=>{
 const {candidates:c}=read("askeran-seat");
 const corners=Object.keys(c).filter(k=>k.startsWith("corner"));
 assert.equal(corners.length,4);
 for(const key of ["official",...corners])
  assert.deepEqual(c[key].stats[1].count,Array(6).fill(365));
 assert.deepEqual(c.official.stats[1].gain,[11,0,0,0,0,0]);
 assert.deepEqual([c.askeranFort,c.askeranOffice].map(p=>p.stats[1].count[0]),[356,352]);
});

test("The Selangor meridian interval improves exact counts but loses previous matches in 2019",()=>{
 const rows=read("malaysia-noon");
 assert.deepEqual(rows.map(r=>r.year),[2019,2020,2021,2022,2023,2024,2025,2026]);
 const [first,...rest]=rows;
 for(const r of rows){
  for(const key of ["original","sixtyFour","guard",...(r.year>2019?["jpl","ephem"]:[])]){
   assert.equal(r[key].within,r.days);
   assert.equal(r[key].exact,r.original.exact+r[key].gain-r[key].loss);
  }
  assert.ok(r.sixtyFour.exact>r.original.exact);
 }
 assert.deepEqual([first.sixtyFour.gain,first.sixtyFour.loss,first.guard.loss],[24,5,2]);
 assert.equal(rest.reduce((s,r)=>s+r.sixtyFour.loss,0),10);
});

test("Distance and fixed declination alternatives preserve the failed external checks",()=>{
 const {distance:d,twilight:t}=read("transfer-controls");
 assert.deepEqual(d.guarded.asia.changes[1],[9,0]);
 assert.deepEqual(d.guarded.control.changes[1],[459,12]);
 assert.deepEqual(d.projected.asia.changes[1],[9,458]);
 assert.equal(new Set([...d.guarded.asia.sites,...d.guarded.control.sites]).size,13);
 assert.deepEqual([t.king,t.king2026,t.other].map(r=>[r.fajr.baseline.hits[1],r.fajr.normal.hits[1],r.fajr.aggressive.hits[1]]),[[761,718,721],[227,217,227],[2234,2205,2202]]);
 assert.equal(t.king2026.isha.aggressive.hits[1],222);
 assert.equal(t.king2026.fajr.aggressive.loss[1],31);
});

test("Pre-year astronomical pairs isolate Jiangxi without altering catalog times",()=>{
 const {samples:s}=read("archive-horizon");
 assert.equal(Object.keys(s).length,102);
 assert.deepEqual(Object.keys(s).filter(k=>s[k].shift),["SXHWY"]);
 assert.equal(s.SXHWY.shift,2);
 assert.equal(s["7G83P"].shift,0);
 assert.ok(Object.values(s).every(r=>r.date<"2027-01-01"));
 const {before,after,loss}=s.SXHWY.replay;
 assert.equal(before.reduce((n,a)=>n+a[1],0),260);
 assert.deepEqual(after.map(v=>v[1]),Array(6).fill(365));
 assert.equal(loss.flat().reduce((n,x)=>n+x,0),0);
 const a=read("altai-seat");
 assert.equal(a.catalog.withinTwoAfter14,365);
 assert.equal(a.southernSeat.withinTwoAfter14,39);
 assert.deepEqual([a.catalog.noonUTC7,a.catalog.noonUTC8],[365,0]);
});

test("Kingston incremental edits affect only the separate ICK Asr column",()=>{
 const rows=read("kingston-editions");
 assert.equal(rows.length,12);
 assert.equal(rows.reduce((n,r)=>n+r.days,0),365);
 assert.equal(rows.reduce((n,r)=>n+r.versions,0),26);
 assert.deepEqual(rows.flatMap(r=>r.changedColumns),Array(7).fill("Asr at ICK"));
 assert.deepEqual(["20250813","20260113"].map(d=>rows.filter(r=>r.created===d).reduce((n,r)=>n+r.misses,0)),[94,44]);
});

test("The 18 degree Kingston column repeats in UTC only at the 2025 spring transition",()=>{
 const [a,b]=read("kingston-ramadan");
 assert.deepEqual([a.monthly[0],b.monthly[0]],[29,30]);
 assert.deepEqual(a.changeUTC,[0,0]);assert.deepEqual(b.changeUTC,[-2,-2]);
 for(const key of ["imsak","fajr"]){
  assert.equal(a[key].priorAfter[1],21);
  assert.equal(b[key].priorAfter[1],0);
  assert.ok(a[key].switchSeconds < -100 && b[key].switchSeconds < -100);
 }
});

test("Horizon fields and adjacent Malaysian calendars expose shared inputs",()=>{
 const r=read("calendar-crosschecks");
 assert.deepEqual(Object.values(r.regions).map(v=>v.regular).sort((a,b)=>a-b),[16,24,60]);
 assert.deepEqual(r.shortDays.map(x=>x.astroSpan).sort(),[248,271]);
 assert.deepEqual(r.paired.petaling,[365,264,365,365,365,365]);
 assert.equal(r.results.plusPetaling.stats.fajr.loss,231);
 assert.deepEqual(r.solar.petaling["60"],[353,365]);
});

test("Eight overlapping transition windows measure solar agreement separately from Aihui print",()=>{
 const rows=read("combined-conflicts");
 assert.equal(rows.length,8);
 for(const r of read("combined-screen"))assert.equal(rows.filter(p=>p.year===r.year).length,r.both);
 const sum=k=>rows.reduce((n,r)=>n+r[k],0);
 assert.deepEqual(["days","direct","prior","joint","pre","candidate"].map(sum),[289,279,11,19,207,279]);
 assert.equal(Math.max(...rows.map(r=>r.peakGap)),135);
 assert.equal(Math.min(...rows.map(r=>r.minGap)),149);
 for(const r of rows){
  assert.ok(r.maxSeconds<0.5&&r.candidate===r.direct&&r.days>r.direct);
  assert.ok(r.joint<=r.direct&&r.pre<=r.direct);
 }
 const c=read("combined-control");
 assert.equal(c.id,"7JHLD");
 assert.equal(c.year,2027);
 assert.deepEqual([c.days,c.window,c.direct],[365,39,37]);
 assert.deepEqual(c.calendar,[340,365,365,365]);
 assert.deepEqual(c.loss,[34,7,2,0]);
 assert.deepEqual(c.gain,[0,0,0,0]);
 assert.deepEqual(c.replacement,c.calendar.map((n,i)=>n-c.loss[i]));
});

test("Both current transition tables retain the frozen comparison except for exact date-line counts",()=>{
 const data=JSON.parse(readFileSync(new URL("../site/research-data.js",import.meta.url),"utf8").split("const reportData = ")[1].trim().slice(0,-1));
 for(const [prior,current,key] of [["combined-transition","combined-current","jointTransition"],["moving-sun","moving-current","moving"]]){
  const frozen=read(prior),result=read(current);
  for(const name of ["world","OC"])for(const version of ["original","direct"]){
   const rows=frozen.groups[name][version];
   read("date-line").oceania.forEach(({before,after},i)=>rows[i][0]+=after[0]-before[0]);
  }
  assert.deepEqual(result,frozen);
  assert.deepEqual(data[key].groups,result.groups);
 }
 assert.deepEqual(data.conflictWindows,read("combined-conflicts"));
});

test("Pingxiang district grid separates the catalog centre from the western scenario",()=>{
 const {districts,locations,limit,nearestKm}=read("pingxiang-map");
 assert.deepEqual(locations,[{label:"city",adcode:360302}]);
 assert.equal(districts.reduce((n,r)=>n+r.samples,0),13962);
 assert.deepEqual(districts.map(r=>r.passes),[0,24,0,0,0]);
 assert.ok(districts.every(r=>Math.min(...r.center.within)<362));
 assert.equal(nearestKm,22.1);
 assert.equal(limit.longitude,districts[0].xMin-0.01);
 assert.equal(limit.within,179);
 const {anyuan}=read("china-transit");
 assert.equal(anyuan.longitude,limit.longitude);
 for(const model of ["jpl","py"])assert.deepEqual(anyuan.year[model].within,[0,0,173]);
});

test("Polar exports keep five readable events without inferring the Maghrib minute",()=>{
 const {sites,groups}=read("polar-cells");
 assert.deepEqual(sites.map(r=>r.partial),[57,106]);
 for(const r of sites){
  assert.deepEqual(r.direct,r.original);
  assert.equal(r.direct.nextDay,r.partial);
  r.direct.extra.forEach(([n,,hits],i)=>assert.deepEqual([n,hits],i===4?[0,0]:[r.partial,r.partial]));
 }
 assert.deepEqual(groups.world.direct.map(a=>a[0]),[273750,273750,273750,273750,273587,273750]);
 assert.equal(sites[1].direct.misses.length,18);
});

test("Autumn dawn is opt-in, keeps the combined trial and isolates the yearly cache",async()=>{
 const {calculateDiyanetEstimate}=await import("../dist/index.js");
 const opts={latitude:68.36166,longitude:-133.72817,countryCode:"CA",timezone:"America/Inuvik",date:"2027-10-04",diyanetProfile:"world",polar:"seasonal"};
 const run=(mode,patch={})=>calculateDiyanetEstimate({...opts,diyanetDawnTransition:mode,...patch});
 const before=run("moving-sun-first"),trial=run("autumn-dawn");
 assert.equal(before.fajr.time,"06:00");
 assert.equal(trial.fajr.time,"06:13");
 assert.deepEqual(trial.imsak,trial.fajr);
 for(const key of ["sunrise","dhuhr","asr","maghrib","isha"])assert.deepEqual(trial[key],before[key]);
 assert.deepEqual(run("moving-sun-first"),before);
 assert.deepEqual(run("autumn-dawn"),trial);
 assert.deepEqual(run(undefined),before);
 for(const patch of [{date:"2027-06-21"},{latitude:78.2186,longitude:15.64007,timezone:"Arctic/Longyearbyen",countryCode:"SJ",date:"2027-11-02"},
  {latitude:68.437705,longitude:17.424586,timezone:"Europe/Oslo",countryCode:"NO",date:"2027-10-05"}])
  assert.deepEqual(run("autumn-dawn",patch),run("moving-sun-first",patch));
 for(const patch of [{polar:"unresolved"},{diyanetProfile:undefined}])assert.throws(()=>run("autumn-dawn",patch));
});

test("Autumn replay covers 750 sites and protects prior one-minute matches",()=>{
 const {groups,changed}=read("autumn-dawn");
 assert.equal(changed.length,21);
 assert.equal(changed.reduce((n,r)=>n+r.changes,0),385);
 assert.deepEqual(groups.world.passes,[713,726]);
 assert.deepEqual(groups.world.gain[0],[305,178,74,43]);
 assert.deepEqual(groups.world.loss[0],[22,0,0,0]);
 assert.deepEqual(groups.world.base,read("polar-cells").groups.world.direct.map(r=>r.slice(1)));
 assert.deepEqual(groups.world.base.slice(1),groups.world.trial.slice(1));
 assert.equal(changed.find(r=>r.id==="ETBMX").trial[0][1],365);
 const years=read("autumn-years");
 assert.equal(years.length,12);
 assert.ok(years.every(r=>r.locations===29&&!r.unresolved&&r.maxJump[1]<=4));
 assert.equal(years.reduce((n,r)=>n+r.days,0),127107);
});

test("Noon-only replay withholds all calibration cells and separates unresolved Altai",()=>{
 const data=read("january-geometry");
 for(const k of ["noon1","noon12","meridian1","meridian12"]){
  const {groups,exceptions}=data[k];
  assert.deepEqual(exceptions.filter(r=>!r.point).map(r=>r.id),["AP9XQ"]);
  for(const [code,n] of [["AS",243],["OC",28]]){
   const g=groups[code];
   assert.equal(g.total,n+Number(code==="AS"));
   assert.equal(g.available,n);
   assert.deepEqual(g.events.map(e=>e.n),[365,365,334,365,365,365].map(v=>n*v));
   for(const e of g.events){
    assert.equal(e.loss,0);
    assert.equal(e.before+e.gain-e.loss,e.after);
   }
   assert.deepEqual(g.events.map(e=>e.n-e.after),code==="AS"?[2,0,0,0,0,k==="meridian12"?4:0]:[0,0,0,0,0,0]);
  }
  assert.deepEqual(exceptions.find(r=>r.id==="Z9DYF").residuals,[["2027-05-30","fajr",2],["2027-06-08","fajr",2]]);
 }
 const total=(key,field)=>data[key].groups.AS.events.reduce((sum,e)=>sum+e[field],0);
 assert.equal(total("free1","loss"),504);
 assert.equal(total("stable1","loss"),219);
 assert.equal(total("noon1","gain"),1911);
 assert.equal(total("noon1","exactLoss"),881);
 assert.equal(total("meridian12","gain"),1905);
});

test("Longitude grid keeps prior one-minute matches separate from exact ones",()=>{
 const rows=read("longitude-window");
 assert.deepEqual(rows.map(r=>r.id),["SHJ5L","BUN4C","SXHWY","Z9DYF"]);
 assert.deepEqual(rows.map(r=>r.protected),[[[1,33]],[[1,50]],[[54,120]],[[0,15]]]);
 assert.deepEqual(rows.map(r=>r.perfect),[[[1,33]],[[4,50]],[[55,120]],[[11,15]]]);
 assert.deepEqual(rows.map(r=>r.minPerfectLost),[6,3,0,290]);
 const original=read("district-coverage").sites;
 for(const r of rows){
  const site=original.find(s=>s.id===r.id);
  if(site){
   assert.deepEqual(r.initial,site.direct.map(e=>365-e[1]));
   assert.equal(r.initialExact,site.direct.reduce((n,e)=>n+e[0],0));
  }
 }
});

test("Selangor whole-second agreements change dates in Klang even when totals agree",()=>{
 const rows=read("selangor-minute");
 assert.equal(new Set(rows.map(r=>r.area)).size,9);
 const sum=k=>rows.reduce((n,r)=>n+r[k],0);
 assert.deepEqual(["n","library","wholeJpl","wholeEphem","jpl","ephem","both","split","loss","exactLoss"].map(sum),
  [3285,3280,3280,3280,3265,3260,20,5,20,63]);
 assert.deepEqual(rows.flatMap(r=>r.swaps.map(s=>[r.area,s.date,s.library,s.jpl,s.ephem])),
  [["klang","2027-01-07",1,2,2],["klang","2027-11-18",2,1,1]]);
 for(const r of rows){
  assert.equal(r.n,365);
  assert.equal(r.n-r.protected,r.misses.length);
  assert.equal(r.both,r.misses.filter(m=>Math.min(m.jplSeconds,m.ephemSeconds)>60).length);
  assert.equal(r.library,r.wholeJpl);
  assert.equal(r.wholeJpl,r.wholeEphem);
 }
 const h=rows.find(r=>r.area==="hulu-selangor");
 assert.deepEqual([h.library,h.jpl,h.ephem,h.protected],[364,361,360,360]);
 const edge=h.misses.find(r=>r.date==="2027-03-28");
 assert.ok(edge.jplSeconds<60&&edge.ephemSeconds>60);
});

test("Same-row reconstruction keeps horizon losses and separate Austin controls visible",()=>{
 const data=read("kingston-horizon");
 const years=["2022","2024","2025","2026"].map(y=>data[y]);
 const sum=fn=>years.reduce((n,r)=>n+fn(r),0);
 assert.deepEqual([sum(r=>r.days),sum(r=>r.raw.hits[1]),sum(r=>r.printed.hits[1]),sum(r=>r.printed.loss[1]),
  sum(r=>r.bounded.hits[1]),sum(r=>r.printed.far)],[973,761,908,23,847,247]);
 assert.equal(data["2025"].printed.loss[1],17);
 assert.deepEqual([data.austin24.printed.hits[1],data.austin.printed.hits[1]],[149,148]);
 assert.equal(data.austin24.printed.loss[0]+data.austin.printed.loss[0],4);
 for(const r of Object.values(data)){
  assert.equal(r.bounded.far,0);
  for(const key of ["raw","printed","bounded"])for(const [i,n] of r[key].hits.entries()){
   assert.ok(n<=(r[key].hits[i+1]??r.days));
   assert.ok(r[key].loss[i]<=r.raw.hits[i]);
  }
 }
});
