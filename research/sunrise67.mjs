// Run from prayer-times after building. Indexed source rows stay in the local archive.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {calculateAmmanTimetableTrial,calculatePrayerEvents} from "../dist/index.js";
const digests={},days=new Map();
function read(path){
 const src=readFileSync("test-data/private/"+path,"utf8");
 digests[path.split("/").at(-1)]=createHash("sha256").update(src).digest("hex");
 return src;
}
function clock(t){
 assert.match(t,/^([01]?\d|2[0-3]):[0-5]\d$/);
 return parseInt(t)*60+Number(t.slice(-2));
}
function add(path){
 const fresh=[];
 for(const line of read(path+".csv").trim().split(/\r?\n/)){
  const [date,...cells]=line.split(",");
  if(date==="date"||["2026-06-20","2026-06-26"].includes(date))continue;
  if(cells.length===7)assert.match(cells.pop(),/^\d+$/);
  assert.equal(cells.length,6);
  assert.equal(new Date(date).toISOString().slice(0,10),date);
  const values=cells.map(clock);
  assert.ok(values.every((v,i)=>!i||v>values[i-1]));
  if(days.has(date))assert.deepEqual(days.get(date),values,date);
  else {days.set(date,values);fresh.push(date);}
 }
 return fresh;
}
add("0.5.0/additional/jordan/amman-zarqa");
for(const file of ["sources45/may","years47/jo25","jordan48/spring","jordan48/june-july","jordan52/paired"])add("swarm/"+file);
const prior=[...days.keys()].sort();
assert.equal(prior.length,184);
const fresh=add("swarm/jordan57/march");
const dates=[...days.keys()].sort();
const pinned=JSON.parse(readFileSync("site/calendar/review/jordan57.json")).digests;
for(const [file,sum] of Object.entries(digests))assert.equal(sum,pinned[file]);
const ministry=new Map(dates.map(date=>[date,days.get(date)[1]]));
for(const file of ["jan25","jan26"]){
 for(const line of read("swarm/jordan60/"+file+".csv").trim().split(/\r?\n/)){
  const [date,time]=line.split(",");
  if(date==="2026-01-20")continue;
  if(ministry.has(date))assert.equal(ministry.get(date),clock(time),date);
  ministry.set(date,clock(time));
 }
}
const jan=JSON.parse(readFileSync("site/calendar/review/jordan60.json")).digests;
for(const name of ["jan25.csv","jan26.csv"])assert.equal(digests[name],jan[name]);
const paper=new Map(read("swarm/amman67/alghad.csv").trim().split(/\r?\n/).slice(1).map(l=>{
 const [date,...cells]=l.split(",");
 return [date,cells.map(clock)];
}));
assert.equal(digests["alghad.csv"],"b85a3dab5333056ef6b7d8ef328cbaf8262188be6a9f13e85e3cb1d0a22fe1a8");
digests.januaryPaper=digests["alghad.csv"];
delete digests["alghad.csv"];
for(const line of read("swarm/amman68/alghad.csv").trim().split(/\r?\n/).slice(1)){
 const [date,...cells]=line.split(",");
 assert.equal(cells.length,6);
 paper.set(date,cells.map(clock));
}
assert.equal(digests["alghad.csv"],"86288bd498988e3cad57ae138c457218f2f1de02ec517a27beaccfff40b33fe6");
assert.deepEqual(paper.get("2025-03-03"),days.get("2025-03-06"));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const station={method:"jordan",latitude:31.95522,longitude:35.94503,timezone:"Asia/Amman"};
function review(data){
 const rows=[...data].map(([date,refs])=>{
  const city=calculatePrayerEvents({...station,date});
  const trial=calculateAmmanTimetableTrial({date});
  return [date,...[city,trial].map(p=>keys.map((key,i)=>Math.abs(clock(p[key].time)-refs[i])))];
 });
 const scores=k=>keys.map((_,i)=>[0,1,2,3].map(t=>rows.filter(r=>r[k][i]<=t).length));
 return {days:rows.length,city:scores(1),trial:scores(2),worse:keys.map((_,i)=>rows.filter(r=>r[2][i]>r[1][i]).length),misses:rows.filter(r=>r[2][1]>3).map(r=>r[0]).sort()};
}
const eveningLosses=[];
for(const [date,refs] of days){
 const delta=p=>clock(p.maghrib.time)-refs[4];
 const city=delta(calculatePrayerEvents({...station,date}));
 const trial=delta(calculateAmmanTimetableTrial({date}));
 if(Math.abs(trial)>Math.abs(city))eveningLosses.push({date,city,trial});
}
console.log(eveningLosses);
const indexed=review([...ministry].map(([d,v])=>[d,[,v]]));
const sunrise={days:indexed.days,city:indexed.city[1],trial:indexed.trial[1],worse:indexed.worse[1],misses:indexed.misses};
assert.ok(sunrise.misses.every(d=>paper.has(d)));
const out={eveningLosses,paperDates:[...paper.keys()].sort(),digests,keys,sunrise,complete:review(days),paper:review(paper)};
console.log(sunrise,out.complete.worse,out.paper);
writeFileSync("site/calendar/review/sunrise67.json",JSON.stringify(out,null,2)+"\n");
