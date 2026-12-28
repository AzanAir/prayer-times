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
  assert.deepEqual(sums,version==="verified"?summary.world.verified:data.annualClocks.summary.world[version]);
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
