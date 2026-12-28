import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
const {summary,sites}=read("verified-clocks");
test("The reviewed score retains all dates and the original signed clock evidence",()=>{
 assert.equal(sites.length,13);
 assert.equal(new Set(sites.map(r=>r.id)).size,13);
 assert.equal(new Set(sites.map(r=>r.index)).size,13);
 assert.equal(sites.reduce((n,r)=>n+r.days,0),4253);
 assert.deepEqual(summary.world.raw,read("annual-clock-refresh").summary.world.current);
 assert.equal(summary.world.verified[0][0],273587);
 for(const site of sites){
  assert.notEqual(site.id,"AP9XQ");
  assert.equal(site.days,site.periods.reduce((n,p)=>n+1+(Date.parse(p.end)-Date.parse(p.start))/86400000,0));
 }
 for(const v of Object.values(summary))v.raw.forEach((row,i)=>{
  const checked=v.verified[i];
  assert.equal(row[0],checked[0]);
  for(let n=1;n<5;n++){
   assert.ok(checked[n]>=row[n]&&checked[n]-row[n]<=v.days);
   assert.ok(checked[n]<=row[0]);
  }
 });
 assert.ok(summary.OC.verified.every(c=>c[2]===10220));
 assert.ok(summary.world.verified.every(c=>100*c[4]>=99*c[0]));
 assert.ok(summary.AS.verified.every(c=>100*c[4]>=99*c[0]));
 assert.ok(sites.find(r=>r.id==="Z9DYF").verified[0][4]<365);
});
test("Torcy keeps March and never converts another calendar",()=>{
 for(const r of read("ditib-relay")){
  if(r.id==="5XNFW")assert.deepEqual(r.verified.map(c=>c[3]),[362,365,365,365,365,365]);
  else assert.deepEqual(r.verified,r.events);
 }
});
import {runInNewContext} from "node:vm";
test("Standalone country and event scores use the same local-clock review",()=>{
 const js=readFileSync(new URL("../site/world.js",import.meta.url),"utf8");
 const countries=runInNewContext(js+"\n;({...worldResults,...verifiedCountries})");
 const hist=read("verified-hist");
 assert.equal(Object.keys(countries).length,204);
 for(const i of [0,1,2])assert.equal(Object.values(countries).reduce((a,r)=>a+r[i+2],0),
  summary.world.verified.reduce((a,r)=>a+r[i],0));
 for(const [j,h] of hist.entries())for(let n=0;n<4;n++)
  assert.equal(Object.entries(h).reduce((a,[d,count])=>a+(Math.abs(d)<=n?count:0),0),summary.world.verified[j][n+1]);
});

test("Gagra and Gali display conventions preserve UTC instants and both raw scores",()=>{
 const both=sites.filter(r=>r.parallel);
 assert.deepEqual(both.map(s=>s.id),["KS2K8","VR6ZV"]);
 for(const [i,s] of both.entries()){
  assert.equal(s.country,"GE");
  assert.equal(s.zone,"Europe/Moscow");
  assert.deepEqual(s.parallel,{zone:"Asia/Tbilisi",sameInstant:2190,exact:[1995,2075][i],within:2190});
  assert.ok(s.raw.every(r=>r[4]===0));
  assert.ok(s.verified.every(r=>r[2]===365));
  assert.equal(s.verified.reduce((a,r)=>a+r[1],0),s.parallel.exact);
 }
 assert.equal(summary.GE.days,730);
 assert.equal(summary.AS.days,3650);
 assert.equal(summary.AS.verified[0][2],87859);
 assert.equal(summary.AS.verified[5][2],87942);
});
test("The 750 place rows reconcile to each event even when place names repeat",()=>{
 const data=JSON.parse(readFileSync(new URL("../site/research-data.js",import.meta.url),"utf8").split("const reportData = ")[1].trim().replace(/;$/,""));
 const points=data.places.filter(d=>d.method==="diyanet");
 assert.equal(points.length,750);
 const revised=data.annualClocks.sites.filter(r=>r.revisions[60]||r.revisions[-60]);
 for(const r of revised)assert.equal(points.filter(p=>p.name===r.city).length,1);
 for(const version of ["verified","current","archive"]){
  const sums=Array.from({length:6},()=>Array(5).fill(0));
  for(const p of points){
   const review=version==="verified"?sites.find(s=>s.id===p.clockId):null;
   const update=version!=="archive"?revised.find(s=>s.city===p.name):null;
   const events=review?.verified??update?.current??p.events.map((c,i)=>[...c,...p.windows[i]]);
   events.forEach((c,j)=>c.forEach((v,k)=>sums[j][k]+=v));
  }
  assert.deepEqual(sums,version==="verified"?data.verifiedClocks.summary.world.verified:data.annualClocks.summary.world[version]);
  // The archived clock audit predates the solar sample correction. All
  // columns except exact agreement must still reconcile to that snapshot.
  if(version==="verified"){
   const delta=read("date-line").oceania.map(r=>r.gain[0]-r.loss[0]);
   assert.deepEqual(delta,[299,284,142,212,261,268]);
   for(const code of ["world","OC"]){
    const original=summary[code].verified;
    assert.deepEqual(data.verifiedClocks.summary[code].verified,
      original.map(([n,x,...w],i)=>[n,x+delta[i],...w]));
   }
  }
 }
});

test("Altai changes only the assumed reference clock and preserves every regional denominator",()=>{
 const a=read("altai-reference"),utc=read("altai-utc");
 assert.equal(a.id,"AP9XQ");
 assert.equal(a.year,2027);
 assert.equal(a.sameInstant,2190);
 assert.equal(utc.year,2026);
 assert.deepEqual(utc.peak,[1,1,1,1]);
 assert.deepEqual(utc.counts.map(row=>row[1]),[365,365,365,365]);
 for(const code of ["MN","AS","world"]){
  const {verified,interpreted}=a.scenarios[code];
  assert.deepEqual(verified,summary[code].verified);
  for(let i=0;i<6;i++){
   assert.deepEqual(a.raw[i],[365,0,0,0,0]);
   assert.deepEqual(a.alternate[i].slice(2),[365,365,365]);
   assert.deepEqual(interpreted[i].map((n,j)=>n-verified[i][j]),[0,a.alternate[i][1],365,365,365]);
  }
 }
});

test("Country and continent updates reconcile separately across all three clock versions",async()=>{
 const {runInNewContext}=await import("node:vm");
 const src=name=>readFileSync(new URL("../site/"+name,import.meta.url),"utf8");
 const data=JSON.parse(src("research-data.js").split("const reportData = ")[1].trim().replace(/;$/,""));
 const code=src("research.js").split("let selected=")[0];
 const points=data.places.filter(d=>d.method==="diyanet");
 assert.equal(data.countries.length,204);
 for(const version of ["archive","current","verified"]){
  const [results,cities]=JSON.parse(runInNewContext(code+'\nclockVersion=version;JSON.stringify([reportData.countries.map(d=>versionRows(d.code,"country")),points.map(placeVersion)])',{reportData:data,points,version}));
  for(const [j,c] of data.countries.entries()){
   const totals=Array.from({length:6},()=>Array(5).fill(0));
   for(const p of cities.filter(p=>p.code===c.code)){
    p.events.forEach((v,i)=>[...v,...p.windows[i]].forEach((n,k)=>totals[i][k]+=n));
   }
   assert.deepEqual(results[j],totals,c.code+" "+version);
  }
  assert.equal(results[data.countries.findIndex(d=>d.code==="NA")][0][0],365);
 }
});

test("Diyanet per-site target requires a full year for all six events at each site",()=>{
 const {groups,sites}=read("transition-coverage");
 const {regions,country}=read("tolerance"),annual=read("annual-clock-refresh");
 assert.equal(sites.length,43);
 assert.deepEqual(sites.filter(s=>s.days!==365).map(s=>s.days).sort(),[259,308]);
 for(const [code,g] of Object.entries(groups)){
  const rows=summary[code]?.verified??annual.summary[code]?.current??regions[code]??country[code];
  assert.deepEqual(g.original.events,rows.map(r=>r.slice(1)),code);
  assert.equal(g.days,rows[0][0]);
  for(const mode of ["original","direct"]){
   const failures=sites.filter(r=>r.days===365&&(code==="world"||(["US","TR"].includes(code)?r.code===code:code==="americas"?["NA","SA"].includes(r.region):r.region===code))&&r[mode].some(c=>c[1]<362));
   assert.equal(g[mode].all[1],g.full-failures.length);
  }
 }
 assert.deepEqual([groups.world.full,groups.world.original.all[1],groups.world.direct.all[1]],[748,707,712]);
 assert.deepEqual(groups.AS.direct.pass.map(c=>c[1]),[241,242,242,242,242,240]);
 assert.deepEqual(groups.OC.direct.pass.map(c=>c[1]),Array(6).fill(28));
 assert.equal(sites.filter(r=>["AP9XQ","SXHWY"].includes(r.id)).flatMap(r=>r.direct).reduce((s,c)=>s+365-c[1],0),4120);
});

test("Selangor duration isolates 2022 and the Kingston board point preserves observed minutes",()=>{
 const years=read("selangor-duration");
 assert.deepEqual(years.map(r=>r.default.robust),[0,2,182,0,0,0,0]);
 assert.equal(years[2].default.inconsistent,215);
 assert.equal(years.reduce((n,r)=>n+r.days,0),2557);
 const k=read("kingston-board");
 assert.deepEqual(k.changed,[]);
 assert.equal(Object.values(k.counts).flat().reduce((n,r)=>n+r.n,0),5100);
 assert.equal(k.counts[2026][0].current[1],227);
});

test("Accuracy and Diyanet use the same corrected exact totals as Research",()=>{
 const js=readFileSync(new URL("../site/world.js",import.meta.url),"utf8");
 const visible=runInNewContext(js+"\n;({...worldResults,...verifiedCountries,...dateLineCountries})");
 const d=read("date-line");
 const exact=events=>events.reduce((a,r)=>a+r.after[0],0);
 assert.equal(visible.TO[3],exact(d.sites["3FG7R"]));
 assert.equal(visible.WS[3],exact(d.sites["7VBM8"]));
 assert.equal(Object.values(visible).filter(r=>r[0]==="OC").reduce((n,r)=>n+r[3],0),exact(d.oceania));
});

test("Əsgəran uses its own district without moving 64C6Y or adding another annual site",()=>{
 const {groups,sites,pair}=read("district-coverage");
 const old=read("transition-coverage");
 assert.deepEqual([pair.before.id,pair.after.id,pair.oldDistrict,pair.district],["64C6Y","64C6Y",11620,33439]);
 assert.deepEqual(pair.before,old.sites.find(r=>r.id==="64C6Y"));
 assert.deepEqual(pair.changed,[208,146,126,128,116,119]);
 assert.equal(pair.after.days,365);
 assert.deepEqual(pair.after.original,pair.after.direct);
 assert.deepEqual(pair.after.original.map(r=>r[0]),[341,357,358,353,359,351]);
 assert.ok(pair.after.original.every(r=>r.slice(1).every(n=>n===365)));
 assert.deepEqual(sites,old.sites.filter(r=>r.id!=="64C6Y"));
 assert.deepEqual([groups.world.locations,groups.world.full,groups.world.days],[750,748,273587]);
 assert.deepEqual([groups.AS.original.all[1],groups.AS.direct.all[1],groups.world.original.all[1],groups.world.direct.all[1]],[235,240,708,713]);
 const current=read("combined-current").groups;
 for(const code of ["AS","OC","world"])for(const mode of ["original","direct"])
  for(const [i,row] of groups[code][mode].events.entries())
   assert.deepEqual(row,current[code][mode][i].map((n,j)=>code==="OC"?n:n+pair.after[mode][i][j]-pair.before[mode][i][j]));
});

test("Reviewed country totals on Accuracy and Diyanet match the district replay",()=>{
 const js=readFileSync(new URL("../site/world.js",import.meta.url),"utf8");
 const visible=runInNewContext(js+"\n;({...worldResults,...verifiedCountries,...dateLineCountries,...districtCountries})");
 const {groups}=read("district-coverage");
 for(const code of ["world","AS","OC"]){
  const rows=Object.values(visible).filter(r=>code==="world"||r[0]===code);
  for(const n of [0,1])assert.equal(rows.reduce((a,r)=>a+r[3+n],0),groups[code].original.events.reduce((a,r)=>a+r[n],0));
 }
 assert.deepEqual([...visible.AZ],["AS",4,8760,8203,8760,1]);
});
