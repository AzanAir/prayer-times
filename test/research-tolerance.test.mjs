import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {calendars} from "../research/calendar-sources.mjs";
const read=name=>readFileSync(new URL("../site/calendar/"+name,import.meta.url),"utf8");
const review=name=>JSON.parse(read("review/"+name+".json"));
const {methods,regions,country}=review("tolerance");
const places=review("places");
const count=(rows,i)=>Array.from({length:5},(_,k)=>rows.reduce((s,r)=>s+r[i][k],0));
test("All three time windows agree with source histograms, 829 samples and the Diyanet auto subset",()=>{
 assert.equal(places.length,829);
 assert.equal(Object.keys(methods).length,22);
 for(const id of Object.keys(calendars)){
  const rows=places.filter(p=>p.method===id);
  const sum=rows.map(d=>d.events.map((r,i)=>[...r,...d.windows[i]]));
  const {hist}=JSON.parse(read(id+".json"));
  for(const [i,h] of hist.entries()){
   const bins=Object.entries(h);
   const expected=[Infinity,0,1,2,3].map(max=>bins.reduce((s,[key,n])=>s+(Math.abs(Number(key))<=max?n:0),0));
   assert.deepEqual(count(sum,i),expected,id);
   assert.deepEqual(id==="diyanet"?regions.world[i]:methods[id][i],expected,id);
   if(id==="diyanet")assert.deepEqual(count([country.TR,country.DE],i),methods[id][i]);
  }
 }
 assert.equal(Object.keys(country).length,204);
 for(let i=0;i<6;i++)assert.deepEqual(count(Object.values(country),i),regions.world[i]);
 assert.deepEqual(regions.AS[0],[89060,76618,83958,84314,84466]);
 for(const r of regions.OC)assert.deepEqual(r.slice(2),[9305,9305,9305]);
});
test("Milestones keep missing events and context separate at every tolerance",()=>{
 const eligible=Object.entries(methods).filter(([id])=>calendars[id][0]!=="contrast").map(([,r])=>r);
 assert.equal(eligible.length,21);
 for(const [k,totals,all] of [[2,[96,89,86],8],[3,[109,104,96],9],[4,[114,114,107],11]]){
  const meets=goal=>r=>r[0]>0&&100*r[k]>=goal*r[0];
  assert.deepEqual([90,95,99].map(g=>eligible.flat().filter(meets(g)).length),totals);
  assert.equal(eligible.filter(d=>d.every(meets(99))).length,all);
 }
 const csv=read("review/tolerance.csv").trim().split("\n").slice(1);
 assert.equal(csv.length,(22+204+Object.keys(regions).length)*6);
 assert.equal(csv.filter(l=>l.endsWith(",missing")).length,3);
 assert.equal(csv.filter(l=>l.endsWith(",contrast")).length,6);
 assert.ok(csv.includes("methods,isna,fajr,365,110,227,352,365,3"));
});
test("Kingston point sensitivity and Kelantan angle controls retain stricter losses",()=>{
 const points=review("kingston-location");
 assert.deepEqual(points.map(d=>d.events[0].within),[[110,227,352,365],[107,222,357,365],[93,226,362,365]]);
 assert.ok(points.every(d=>d.events.every(e=>e.maxShift<=1)));
 const trials=review("kelantan-window");
 assert.equal(trials.length,8);
 for(const zone of ["WLY01","SGR01"])assert.ok(places.find(d=>d.method==="jakim"&&d.name===zone).windows.every(r=>r[1]===365));
 for(const r of trials){
  const p=places.find(d=>d.method==="jakim"&&d.name===r.zone);
  const base=[...p.events[5].slice(1),...p.windows[5]];
  assert.deepEqual(r.counts.map((v,i)=>v-r.gain[i]+r.loss[i]),base);
  if(r.angle===17)assert.equal(r.counts[3],365);
  if(r.angle===17&&r.point==="zone")assert.deepEqual(r.counts.slice(1),[365,365,365]);
 }
 assert.deepEqual(trials.find(d=>d.zone==="KTN02"&&d.angle===17&&d.point==="city").loss,[0,13,41,0]);
});
test("A single noon forecasts printed hours only, with identical January and July control dates",()=>{
 const {summary,checks,sites}=review("first-noon");
 assert.equal(sites.filter(d=>d.january!==0).length,17);
 assert.equal(sites.filter(d=>d.seasonal).length,5);
 for(const d of sites){
  assert.equal(d.july,d.seasonal?0:d.january);
  assert.equal(d.shifted,d.seasonal?182:d.january?364:0);
 }
 for(const [region,size] of [["AS",244],["OC",28]]){
  const d=summary[region],c=checks[region];
  assert.equal(d.days,364*size);
  assert.equal(c.days,363*size);
  assert.ok(d.loss.flat().every(n=>n===0));
  assert.ok(d.trial[3].every(n=>100*n>=99*d.days));
  assert.ok(d.raw[3].every(n=>100*n<99*d.days));
  for(let i=0;i<6;i++)assert.equal(d.days-d.trial[3][i],sites.filter(r=>r.region===region).reduce((sum,r)=>sum+r.remaining[3][i],0));
  for(let k=0;k<4;k++){
   assert.ok(c.pairs[k]<=15*c.days);
   assert.ok(c.spread[k]<=c.days);
   if(k)assert.ok(c.pairs[k]>=c.pairs[k-1]&&c.spread[k]>=c.spread[k-1]);
  }
 }
 assert.deepEqual(summary.AS.trial[3],[88492,88816,88816,88816,88816,88616]);
 assert.deepEqual(summary.OC.trial[1],Array(6).fill(10192));
 assert.deepEqual([checks.OC.january,checks.OC.permanent,checks.OC.july].map(d=>Math.min(...d[3])),[10164,9259,9254]);
 assert.equal(checks.OC.pairs[3],15*10164);
 assert.equal(checks.AS.days-checks.AS.spread[3],304);
 assert.deepEqual(sites.filter(r=>r.remaining[3].some(Boolean)).map(r=>[r.id,r.remaining[3][0],r.remaining[3][5]]).sort(),[
  ["2BJ64",40,9],["5QKY5",12,0],["7JHLD",37,0],["9QUML",125,117],["Z9DYF",110,74]
 ]);
});
test("Doha evening control preserves exact matches at NPZJS and discloses losses at other points",async()=>{
 const periods=review("doha-windows");
 assert.deepEqual(periods.map(d=>d.days),[90,30,29,29,29,30]);
 assert.deepEqual(periods.flatMap(d=>d.misses),["2026-02-25","2026-03-17"].flatMap(date=>["maghrib","isha"].map(key=>[date,key,-4,-1])));
 assert.equal(periods[2].sha256,"33767b62ebc4936f9b8b01caa974f07c380e5eecbe63216d3a6212d7d9fee562");
 assert.equal(periods.reduce((sum,d)=>sum+d.points[0].loss[0][0],0),20);
 assert.equal(periods[1].sha256,"6ce4584fc0bded612523204a3d3d767f98e08129bc061ba8a6a02ab79bebda94");
 assert.deepEqual(periods.slice(3).map(d=>d.sha256),[
  "4afab08ae2a0812e7c1561254cc454e319bb6a900c886450a209a38979b3ddaa",
  "4f829d62be353c49b5075189d7ab6e14de52f6c9b917835ba96486565a92ce80",
  "c5e10451fa1b15a27b99ec22ab70f2391bf5a8587c887af914f3ce24ab02bdd0"
 ]);
 for(const {days,points} of periods)for(const p of points){
  assert.deepEqual(p.rounded.slice(0,4),p.doha.slice(0,4));
  assert.deepEqual(p.rounded[4],p.rounded[5]);
  assert.ok(p.rounded.every(row=>row[1]===days));
  assert.equal(p.check[1],days);
  assert.ok(p.maxSeconds<3.13);
 }
 assert.deepEqual([0,1,2].map(j=>periods.reduce((n,d)=>n+d.points[j].lostExact,0)),[16,13,13]);
 for(const d of periods){
  const [point]=d.points;
  assert.equal(point.id,"NPZJS");
  assert.ok(point.eveningLoss.flat().every(n=>n===0));
  assert.deepEqual(point.evening.slice(0,4),point.raw.slice(0,4));
  assert.ok(point.evening.every(row=>row[2]===d.days&&row[3]===d.days));
  assert.ok(point.doha.every(row=>row[1]===d.days));
  for(let k=4;k<=5;k++)assert.equal(point.evening[k][1],d.days);
 }
 for(let k=4;k<=5;k++)assert.deepEqual([0,1,2].map(j=>periods.reduce((n,d)=>n+d.points[j].eveningLoss[k][1],0)),[0,12,10]);
 const {calculatePrayerEvents:calc}=await import("../dist/index.js");
 const options={latitude:25.251557,longitude:51.564826,timezone:"Asia/Qatar",countryCode:"QA",method:"qatar",date:"2026-02-25"};
 const regionalProfile="doha-evening";
 for(const changed of [{method:"egypt"},{countryCode:"KW"},{timezone:"Asia/Dubai"}])
  assert.throws(()=>calc({...options,...changed,regionalProfile}),/regional profile/);
 for(const madhab of ["standard","hanafi"])for(let i=0;i<365;i++){
  const date=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10);
  const a=calc({...options,date,madhab}),b=calc({...options,date,madhab,regionalProfile});
  for(const key of ["imsak","fajr","sunrise","dhuhr","asr"])assert.deepEqual(a[key],b[key]);
  for(const key of ["maghrib","isha"])assert.equal(b[key].utcMinute-a[key].utcMinute,3);
  assert.equal(b.isha.utcMinute-b.maghrib.utcMinute,90);
 }
});
test("Amman horizon isolates height and keeps the two unresolved indexed times",()=>{
 const {days,events,models,misses,peers}=review("amman-window");
 assert.equal(days,70);
 assert.deepEqual(events.map(e=>e.counts[3]),[69,70,69,70,70,70]);
 assert.deepEqual(misses,[["2026-04-17","fajr",11],["2026-04-02","dhuhr",-5]]);
 assert.deepEqual(models.dip.counts,[0,11,69,70]);
 assert.deepEqual(models.trial.counts,[52,70,70,70]);
 assert.equal(models.marka.counts[3],0);
 assert.deepEqual(peers.map(p=>[p.id,p.minusSix.loss[3]]),[["D4TZU",0],["KZCRJ",0],["CKM7B",5],["X7EGJ",8]]);
});
test("Selective Moroccan calibration protects exact matches in overlapping weekly fits",()=>{
 const trials=review("morocco-rolling");
 assert.equal(trials.length,85);
 trials.forEach(({start,days,sunrise,maghrib},i)=>{
  assert.equal(start,new Date(Date.UTC(2026,9,1+i)).toISOString().slice(0,10));
  assert.equal(days,(85-i)*40);
  for(const s of [sunrise,maghrib]){
   assert.deepEqual(s.loss,[0,0,0,0]);
   assert.equal(s.counts[3],days);
  }
 });
 for(const {start,days,profiles,switches} of review("morocco-selective")){
  const [base,full,selective]=profiles.map(p=>p.events);
  const row=trials.find(x=>x.start===start);
  assert.equal(row.days,days);
  assert.equal(new Set(switches.map(s=>s.id)).size,40);
  assert.deepEqual(row.sunrise,selective[1]);
  assert.deepEqual(row.maghrib,selective[4]);
  for(const i of [0,2,3,5])assert.deepEqual(selective[i],base[i]);
  if(start==="2026-10-01"){
    assert.equal(full[1].loss[0]+full[4].loss[0],109);
    assert.equal(selective[1].counts[3]-base[1].counts[3],1053);
  }
 }
});
test("Two independent ephemerides separate the pre-midnight calendar trial from physical crossings",()=>{
 const a=review("returning-dawn"),b=review("returning-dawn-jpl");
 const {years}=review("transition");
 assert.equal(a.length,26);
 assert.equal(a.length,b.length);
 assert.equal(new Set(a.map(r=>r.id+"-"+r.year)).size,26);
 for(const [year,expected] of Object.entries(years)){
   const part=a.filter(r=>r.year===Number(year));
   assert.equal(part.length,expected.affected);
   assert.equal(part.reduce((s,r)=>s+r.days,0),expected.changed);
 }
 for(const [i,r] of a.entries()){
   const ref=b[i];
   for(const k of ["id","year","days","direct","base","trial"])assert.deepEqual(r[k],ref[k]);
   assert.deepEqual(r.loss,[0,0,0]);
   assert.equal(r.edges[0].clock,null);
   assert.equal(r.edges[1].clock===null,ref.depth<18);
   assert.ok(Math.abs(r.edges[1].depth-ref.depth)<0.0001);
   if(r.edges[1].clock)assert.equal(r.edges[1].clock,ref.clock);
 }
 assert.equal(b.reduce((s,r)=>s+r.direct,0),800);
 assert.deepEqual([0,1,2].map(n=>b.reduce((s,r)=>s+r.trial[n],0)),[620,764,784]);
 const site=b.find(r=>r.year===2027&&r.id==="7JHLD");
 assert.equal(site.first,"2027-07-15");
 assert.equal(site.clock,"2027-07-14T23:55:00+08:00");
 assert.equal(site.depth,17.966765);
});

test("Jordan peer heights and seasonal transfer preserve conflicting source evidence",()=>{
 const {controls:[irbid,aqaba],secondary}=review("amman-window");
 assert.deepEqual(irbid.ranges,[null,null,null]);
 assert.deepEqual(aqaba.ranges,[[3,3],[2,4],[1,5]]);
 assert.deepEqual(irbid.dip.counts,[3,20,22,23]);
 assert.deepEqual(irbid.dip.loss,[5,5,5,5]);
 assert.deepEqual(aqaba.dip.counts,[0,2,28,28]);
 assert.deepEqual(irbid.transfer.loss,[2,2,2,0]);
 assert.deepEqual(aqaba.transfer.counts,[7,7,7,7]);
 assert.deepEqual(aqaba.outside.filter(([,d])=>d!==3),[["2026-07-13",13]]);
 assert.deepEqual(secondary.raw.counts,[0,0,12,31]);
 assert.deepEqual(secondary.trial.counts,[19,31,31,31]);
 for(const city of [irbid,aqaba]){
  assert.equal(city.errors.length,29);
  assert.equal(city.outside.length,8);
  assert.ok(city.outside.every(([day])=>!day.startsWith("2026-04")));
 }
});

test("Amman complete February adds 26 dates with no earlier hits lost and retains the seven sunset anomalies",()=>{
 const {combined,month,additional,anomalies,aviation}=review("amman-month");
 assert.deepEqual([combined.days,month.days,additional.days],[96,28,26]);
 assert.deepEqual(combined.trial.map(c=>c[1]),[95,96,95,96,89,96]);
 assert.deepEqual(combined.trial[1],[76,96,96,96]);
 assert.deepEqual(combined.angle[0],[51,96,96,96]);
 assert.deepEqual(additional.trial[1],[24,26,26,26]);
 assert.ok(combined.loss.flat().every(v=>v===0));
 const evenings=anomalies.filter(a=>a.key==="maghrib");
 assert.deepEqual(evenings.map(a=>a.date.slice(-2)),["17","20","21","24","26","27","28"]);
 assert.ok(evenings.every(a=>a.delta===10&&a.beforeSunset===4));
 assert.equal(anomalies.length,9);
 assert.ok(aviation.every(r=>r.local[3]===0&&r.utc[3]===91));
});
