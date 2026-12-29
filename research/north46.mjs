// Re-run with npm run build followed by node research/north46.mjs.
// The dated institution snapshots stay in the local archive.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { calculatePrayerEvents as calc, calculateLondonTimetableTrial as london, calculateMoscowTimetableTrial as moscow } from "../dist/index.js";

const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const read=(path,sha)=>{
 const bytes=readFileSync("test-data/private/"+path);
 if(sha)assert.equal(createHash("sha256").update(bytes).digest("hex"),sha);
 return bytes.toString().trim();
};
function minute(s){
 assert.match(s,/^(?:[01]\d|2[0-3]):[0-5]\d$/);
 return parseInt(s)*60+Number(s.slice(-2));
}
const clocks=o=>keys.map(k=>minute(o[k].time));
const iso=ms=>new Date(ms).toISOString().slice(0,10);
const points={mwl:{latitude:51.497428,longitude:-0.399292,timezone:"Europe/London"},russia:{latitude:55.741469,longitude:37.615561,timezone:"Europe/Moscow"}};
const rows=[];
function compare(id,method,days,alternate){
 const model=createHash("sha256");
 const scores=keys.map(()=>({before:0,after:0,gained:0,lost:0,exactLost:0,oneLost:0}));
 for(const [date,...cells] of days){
  assert.equal(cells.length,6);
  const target=cells.map(minute);
  assert.ok(target.every((v,i)=>!i||v>target[i-1]));
  const base=clocks(calc({...points[method],method,date}));
  const probe=alternate(date,base);
  model.update(JSON.stringify([date,base,probe]));
  scores.forEach((s,i)=>{
   const a=Math.abs(base[i]-target[i]),b=Math.abs(probe[i]-target[i]);
   s.before+=+(a<=3); s.after+=+(b<=3); s.gained+=+(a>3&&b<=3);
   s.lost+=+(a<=3&&b>3); s.exactLost+=+(a===0&&b!==0); s.oneLost+=+(a<=1&&b>1);
  });
 }
 rows.push({id,start:days[0][0],days:days.length,predictions:model.digest("hex"),scores});
}
for(const method of ["mwl","russia"]){
 const dir="0.5.0/"+method+"/";
 const {entries:[entry]}=JSON.parse(read(dir+"manifest.json"));
 const days=read(dir+entry.file,entry.sha256).split("\n").slice(1).map((line,i)=>{
  const cells=line.split(",");
  assert.equal(cells.pop(),"0");
  assert.equal(cells[0],iso(Date.parse(entry.start)+86400000*i));
  return cells;
 });
 assert.equal(days.length,entry.days);
 compare(method,method,days,date=>clocks(method==="mwl"?london({date}):moscow({date})));
}

const months=JSON.parse(read("swarm/north46/months.json","94c2ed453197c835adddb6b95d6a73ece453f6ed8bbb094f500861e5185f9f18"));
let reversed=0;
for(const month of Object.keys(months).sort()){
 const days=months[month].map((r,i)=>{
  const date=month+"-"+String(i+1).padStart(2,"0");
  assert.equal(r.length,13);
  assert.equal(r[0],new Date(date).toLocaleDateString("en-GB",{weekday:"short",timeZone:"UTC"}));
  assert.equal(Number(r[1]),i+1);
  return [date,...[2,4,5,7,9,11].map(k=>r[k])];
 });
 assert.ok(!iso(Date.parse(days.at(-1)[0])+86400000).startsWith(month));
 if(month==="2027-01"){
  reversed=days.filter(r=>minute(r[4])>minute(r[5])).length;
  assert.equal(reversed,days.length);
  continue;
 }
 compare(month,"mwl",days,date=>clocks(london({date})));
}

// Apply the older spring rule to precisely the 2021 month/day window in newer calendars.
for(const [year,file,sha] of [[2025,"ruRegion","2e325e16b8db3c2d10e82b97af24a68d7dd08f6514dec995cb97d2a2d61b6343"],[2026,"ru2026","9a251decc48f0f29e7ecba87056a5ad9afb8fb3a11ea4f5ea8c1a47877a82465"]]){
 const days=read("swarm/regions45/"+file+".csv",sha).split("\n").map(l=>l.split(",")).filter(([date])=>date>=year+"-04-13"&&date<=year+"-05-12");
 assert.equal(days.length,30);
 const start=year+"-04-24";
 const anchor=minute(calc({...points.russia,method:"russia",date:start}).fajr.time);
 compare(year+"-old","russia",days,(date,base)=>{
  const age=(Date.parse(date)-Date.parse(start))/86400000;
  return [age<0?base[0]:Math.min(anchor-age,base[1]-120),...base.slice(1)];
 });
 compare(year+"-local","russia",days,date=>clocks(moscow({date})));
}
writeFileSync("site/calendar/review/north46.json",JSON.stringify({keys,reversed,rows},null,2)+"\n");
