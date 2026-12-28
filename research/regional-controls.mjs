// Offline study. No archive clock correction enters the scheduling API.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { calculateKingstonTimetableTrial, calculateJakim2027Trial, calculateAmmanTimetableTrial, calculatePrayerEvents, calculateJakimZoneEvents, calculateJakimHistoricalZone } from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import { reviewedShift } from "./clock-review.mjs";
import { byCode } from "./continent-groups.mjs";

const [archive, folder] = process.argv.slice(2);
const lines = path => readFileSync(path,"utf8").trim().split(/\r?\n/);
const keys = ["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute = s => parseInt(s)*60+Number(s.slice(-2));
const scores = {};
function score(id, before, after) {
  const d = scores[id] ??= {id,days:0, events:keys.map(()=>[0,0,0]), baseline:keys.map(()=>[0,0,0]), lost:0, exactLost:0, changedOverOne:0};
  d.days++;
  after.forEach((v,i)=>{
    const b = before[i];
    for (const [result,r] of [[d.events,v],[d.baseline,b]]) {
      assert.ok(Number.isInteger(r));
      result[i][0]++;
      result[i][1]+=+(r===0);
      result[i][2]+=+(Math.abs(r)<=1);
    }
    d.lost+=+(Math.abs(v)>1 && Math.abs(b)<=1);
    d.exactLost+=+(b===0 && v!==0);
    d.changedOverOne+=+(Math.abs(b-v)>1);
  });
}
const sites = new Map();
for (const line of lines(archive+"/diyanet.jsonl")) {
  const r = JSON.parse(line);
  if (!["AS","OC"].includes(byCode[r.country])) continue;
  if (!sites.has(r.id)) sites.set(r.id,[]);
  sites.get(r.id).push(r);
}
assert.equal(sites.size,272);
for (const [id,rows] of sites) {
  const {country,tz,date,diff} = rows[0];
  assert.equal(date,"2027-01-01");
  assert.equal(rows.length,365);
  const area = byCode[country];
  // Identify a possible clock convention using only Jan 1 noon.
  const shift = reviewedShift(tz,date);
  const use = ["AU","MN","GE"].includes(country) && shift && Math.abs(diff[2]+shift)<=1;
  if (use) console.log(id,country,tz,shift);
  for (const [i,r] of rows.entries()) {
    assert.equal(r.date,new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10));
    const adjusted = r.diff.map(v=>v+(use?reviewedShift(tz,r.date):0));
    score(area,r.diff,adjusted);
    if(i) score(area+"Control",r.diff,adjusted);
  }
}
// Local printed-table replay only. Compare the two printed horizon events
// before and after the spring change, after removing the one-hour jump.
// No observed dawn enters the choice. This is retrospective, not predictive.
const springPairs={
  2024:[[388,1086],[446,1147]], // March 9–10
  2025:[[390,1085],[450,1145]], // March 8–9
  2026:[[392,1083],[451,1144]]  // March 7–8
};
const physical=new Map(lines(folder+"/kingston-physical.csv").map(l=>l.split(",")));
assert.equal(physical.size,1096);
const allYears={}, requiredSeconds={};
for(const [date,value] of physical){
 const year=date.slice(0,4);
 const b=allYears[year]??={checked:0,changed:0,maxSeconds:0};
 const before=calculatePrayerEvents({date,latitude:44.28452,longitude:-76.54206,timezone:"America/Toronto",method:"isna"});
 const after=calculateKingstonTimetableTrial({date});
 const shift=after.fajr.utcMinute-before.fajr.utcMinute;
 const seconds=Math.abs(after.fajr.utcMinute-Date.parse(date)/60000-Number(value))*60;
 assert.ok(seconds<=60,date+" "+seconds);
 assert.ok(Math.abs(shift)<=1);
 assert.equal(after.imsak.utcMinute,after.fajr.utcMinute-10);
 for(const key of keys.slice(1))assert.deepEqual(before[key],after[key]);
 b.checked++;b.changed+=+(shift!==0);
 b.maxSeconds=Math.max(b.maxSeconds,seconds);
}
for(const b of Object.values(allYears))b.maxSeconds=Number(b.maxSeconds.toFixed(3));
function dawn(id,date,latitude,longitude,angle,previous,reference) {
  const solar = new SolarTime(new Date(date),{latitude,longitude});
  const mirror = Math.ceil(60*(2*solar.transit-solar.hourAngle(-angle,true)));
  score(id,[previous-reference],[mirror-reference]);
  if (id!=="portugal") {
    // Toronto clock changes, 2024–26. Test the suspected row duplication
    // against two other years, without moving the date of the observation.
    const year=date.slice(0,4);
    const [spring,fall]={
      2024:["03-10","11-03"],2025:["03-09","11-02"],2026:["03-08","11-01"]
    }[year];
    const summer=date.slice(5)>=spring&&date.slice(5)<fall;
    const source=summer?new SolarTime(new Date(Date.parse(date)-86400000),{latitude,longitude}):solar;
    const reconstructed=Math.ceil(60*(2*source.transit-source.hourAngle(-15,true)));
    score("row"+year.slice(2),[previous-reference],[reconstructed-reference]);
    const crossing=60*solar.hourAngle(-angle,false);
    const bounded=Math.min(Math.floor(crossing+1),Math.max(Math.ceil(crossing-1),mirror));
    const [before,after]=springPairs[year];
    const repeats=before.every((t,i)=>after[i]-t===60);
    const prediction=repeats?reconstructed:mirror;
    const trial="pair"+year.slice(2);
    score(trial,[previous-reference],[prediction-reference]);
    const d=scores[trial],trueDawn=Number(physical.get(date));
    assert.ok(Math.abs(previous-trueDawn)<1);
    const kept=calculateKingstonTimetableTrial({date}).fajr.utcMinute-Date.parse(date)/60000;
    const projected=Math.min(Math.floor(crossing+1),Math.max(Math.ceil(crossing-1),prediction));
    const old = Math.abs(prediction-previous)>=2?projected:previous;
    const hintSource = repeats ? source : solar;
    const nearest = Math.round(60*(2*hintSource.transit-hintSource.hourAngle(-15,true)));
    const useHint=nearest>previous || nearest<=previous-2;
    assert.equal(kept,useHint?Math.min(Math.floor(crossing+1),Math.max(Math.ceil(crossing-1),nearest)):previous);
    assert.ok(Math.abs(kept-old)<=1);
    if(Math.abs(old-reference)<=1) assert.ok(Math.abs(kept-reference)<=1);
    if(old===reference) assert.equal(kept,reference);
    const safe="kingGuard"+year.slice(2);
    score(safe,[previous-reference],[kept-reference]);
    Object.assign(scores[safe],allYears[year]);
    // Printed P allows exactly three integer minutes. How close could an oracle
    // choosing among them get to the independently computed crossing?
    const errors=requiredSeconds[safe]??=[];
    const gap=Math.min(...[-1,0,1].map(m=>Math.abs(reference+m-trueDawn)*60));
    errors.push(gap);
    if(Math.abs(kept-reference)>1 && gap<=60)
      (scores[safe].unresolved??=[]).push(date);
    d.repeats=repeats;
    d.early=(d.early??0)+Number(prediction<trueDawn-1);
    d.late=(d.late??0)+Number(prediction>trueDawn+1);
    // Whole-minute output must lie in both closed intervals.
    d.impossible=(d.impossible??0)+Number(
      Math.ceil(trueDawn-1)>reference+1||Math.floor(trueDawn+1)<reference-1);
    score("bound"+year.slice(2),[previous-reference],[bounded-reference]);
    const morning = Math.ceil(crossing);
    score("ceil"+year.slice(2),[previous-reference],[morning-reference]);
  }
}
for (const [method,angle] of [["isna",15],["portugal",18]]) {
  for (const l of lines(archive+"/"+method+".jsonl")) {
    const {date,lat,lon,utc,diff,estimated} = JSON.parse(l);
    assert.equal(estimated[0],false);
    if(method==="isna"){
      const printed=utc.map((t,i)=>t-diff[i]);
      assert.ok(Math.abs(printed[0]+printed[5]-2*printed[2])<=1);
    }
    dawn(method,date,lat,lon,angle,utc[0],utc[0]-diff[0]);
  }
}
const controls = {
  "-hold":"662d7437cf8397594ec26f1f739a45395db4be82631a927b212e1993a6322960",
  "-control":"435e47e6c4b118e08cdcf5f1830485ef9024610cc668438c54befe6a103ebc82",
  "":"436869f382be0fe578f191f069c2a5b95e1a291e8c0457ea5777fb2b76400bad",
  "-extra":"e7e657cc9e3805740033421b552e2388b9cc00c4fca86ea9bccd7293e23e53e6"
};
for(const [part,digest] of Object.entries(controls)){
 const rows=lines(folder+"/kingston"+part+".csv");
 assert.equal(createHash("sha256").update(rows.join("\n")+"\n").digest("hex"),digest);
 for(const l of rows){
  const [date,t] = l.split(",");
  const latitude=44.28452, longitude=-76.54206;
  const {fajr} = calculatePrayerEvents({method:"isna",timezone:"America/Toronto",date,latitude,longitude});
  const previous = fajr.utcMinute-Date.parse(date)/60000;
  const sample=part==="-hold"?"kingston24hold":date.startsWith("2024")?"kingston24":part==="-control"?"kingston25-c":"kingston25"+part;
  dawn(sample,date,latitude,longitude,15,previous,previous+minute(t)-minute(fajr.time));
}
}
// A publisher name alone does not establish an angle. Separate contrast.
const icc = lines(folder+"/mississauga.csv");
assert.equal(createHash("sha256").update(icc.join("\n")+"\n").digest("hex"),
  "3997ceaa3752555d25b60e4aa29475a60977b3adfca57a729ce7c870a91f6a48");
const contrast = icc.map((row,i)=>{
  const [date,t]=row.split(",");
  assert.equal(date,new Date(Date.UTC(2026,1,18+i)).toISOString().slice(0,10));
  const {fajr}=calculatePrayerEvents({date,method:"isna",timezone:"America/Toronto",
    latitude:43.52027,longitude:-79.65033});
  return minute(fajr.time)-minute(t);
});
assert.deepEqual([contrast.length,Math.min(...contrast),Math.max(...contrast)],[30,12,15]);
writeFileSync(new URL("../site/calendar/review/icc.json",import.meta.url),
  JSON.stringify({source:"https://www.isnacanada.com/wp-content/uploads/2026/01/Ramadan-Calendar-2026-1.pdf",
    from:"2026-02-18",to:"2026-03-19",minutes:Object.fromEntries([...new Set(contrast)].sort().map(v=>[v,contrast.filter(x=>x===v).length]))})+"\n");
const zones = JSON.parse(readFileSync(new URL("../site/calendar/review/zones.json",import.meta.url)));
const edges = [[3.15534,101.61347],[3.19142,101.75872],[2.89906,101.65841],[2.92907,101.73129]];
const points = pairs => pairs.map(([latitude,longitude])=>({latitude,longitude}));
for (const id of ["sgr25","sgr26","wly25","wly26","wly27"]) {
  for (const l of lines(folder+"/"+id+".csv")){
    const [zone,date,...times] = l.split(",");
    const original = calculateJakimZoneEvents({date,points:points(zones[zone].points)});
    const trial = id==="wly27" ? calculateJakimZoneEvents({date,points:points(edges)})
      : calculateJakimHistoricalZone({zone,date});
    if(id==="wly27")assert.deepEqual(trial,calculateJakim2027Trial({date,area:"WLY01"}));
    const deltas = e=>keys.map((k,i)=>minute(e[k].time)-minute(times[i]));
    score(id,deltas(original),deltas(trial));
  }
}
// A July 2027 query returned December 2026. Verify the printed district
// and month before extracting a single row. Ignore the sitewide clock bar.
const petaling=readFileSync(folder+"/petaling.html","utf8");
assert.match(petaling,/Jadual Waktu Solat Januari 2027/);
assert.match(petaling,/class="prayer-schedule__place">Daerah Petaling</);
const body=petaling.split("<tbody>")[1].split("</tbody>")[0];
const days=[...body.matchAll(/<tr[^>]*>(.*?)<\/tr>/gs)];
assert.equal(days.length,31);
const district=points([[3.19372,101.42695],[3.03426,101.73125]]);
const oldZone=points([...zones.SGR01.points,[2.63475,101+37/60+35.6/3600]]);
const parsed=[];
for(const [i,[,html]] of days.entries()){
  const date="2027-01-"+String(i+1).padStart(2,"0");
  assert.ok(html.includes('class="prayer-schedule__date">'+(i+1)+' Januari<'));
  const clocks=[...html.matchAll(/class="prayer-schedule__time">(\d\d:\d\d)</g)].map(m=>minute(m[1]));
  assert.equal(clocks.length,7);
  assert.equal(clocks[1]-clocks[0],10);
  parsed.push(clocks);
  const deviations=p=>{
    const e=calculateJakimZoneEvents({date,points:p});
    return keys.map((k,j)=>minute(e[k].time)-clocks[j+1]);
  };
  score("petaling27",deviations(oldZone),deviations(district));
}
const januaryDigest=createHash("sha256").update(JSON.stringify(parsed)).digest("hex");
assert.equal(januaryDigest,"0ece63fd59ea90fab058dd42e12eed5e4de9bf9b0850af2c70e137e54254d684");
for(const id of ["wly26","sgr26"]){
  const zone=zones[id.slice(0,3).toUpperCase()+"01"];
  assert.deepEqual(scores[id].baseline.map(e=>e[2]),zone.profiles.extreme);
  assert.deepEqual(scores[id].events.map(e=>e[2]),zone.profiles.historical);
}
for(const [file,digest] of [
  ["amman","dba213d59b2d6f3bbd0e9a081c77a9f2f0f18523a787d484b44ffb5531ccaa4b"],
  ["amman25","6875d57c808d4910687847a87e5e10a21e5fb9c69dff7523f466a7e5b9f3001c"]]){
  const rows=lines(folder+"/"+file+".csv");
  assert.equal(createHash("sha256").update(rows.join("\n")+"\n").digest("hex"),digest);
  for(const l of rows){
    const [date,...clocks]=l.split(",");
    const previous=calculatePrayerEvents({date,latitude:31.95522,longitude:35.94503,
      method:"jordan",timezone:"Asia/Amman"});
    const trial=calculateAmmanTimetableTrial({date});
    const deltas=e=>keys.map((k,i)=>minute(e[k].time)-minute(clocks[i]));
    const group=file==="amman25"?file:date<="2026-01-04"?"ammanFit":"amman26";
    score(group,deltas(previous),deltas(trial));
  }
}
for(const [id,errors] of Object.entries(requiredSeconds)){
  const s=scores[id];
  assert.equal(errors.length,s.days);
  errors.sort((a,b)=>a-b);
  s.minimumSeconds99=Number(errors[Math.ceil(99*s.days/100)-1].toFixed(3));
  s.ceiling=errors.filter(x=>x<=60).length;
  assert.equal(s.ceiling,s.events[0][2]+(s.unresolved?.length??0));
}
for (const s of Object.values(scores)) console.log(s.id,s.days,s.events.map(e=>e[2]).join("/"),s.lost,s.exactLost,s.changedOverOne);
writeFileSync(new URL("../site/calendar/review/regional.json",import.meta.url),JSON.stringify(Object.values(scores))+"\n");

// Compare two printed calendars, independently of any computed result.
// Page 14 ends with a mislabeled Oct 31 box. Do not assign it to December.
const london=lines(folder+"/london.csv");
assert.equal(createHash("sha256").update(london.join("\n")+"\n").digest("hex"),
 "b26ed66c71e4f4a24d2992115ab96e78bb109ed506b64a2e7bddbad7c801866f");
const southall=new Map(lines(archive+"/mwl.jsonl").map(line=>{
 const r=JSON.parse(line);
 return [r.date,r.utc.map((v,i)=>v-r.diff[i])]; // London in December is on GMT.
}));
const counts=keys.map(()=>[0,0,0]);
for(const line of london){
 const [date,...clocks]=line.split(",");
 assert.equal(clocks.length,6);
 clocks.forEach((v,i)=>{
   const d=minute(v)-southall.get(date)[i];
   counts[i][0]++;
   counts[i][1]+=+(d===0);
   counts[i][2]+=+(Math.abs(d)<=1);
 });
}
writeFileSync(new URL("../site/calendar/review/london.json",import.meta.url),
 JSON.stringify({from:"2026-12-01",to:"2026-12-30",events:counts})+"\n");
