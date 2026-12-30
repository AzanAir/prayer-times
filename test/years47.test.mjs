import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {calculatePrayerEvents,calculateAmmanTimetableTrial,calculateMoscowTimetableTrial,calculateLondonTimetableTrial} from "../dist/index.js";
const {keys,pages,invalidJamaat,rows}=JSON.parse(readFileSync(new URL("../site/calendar/review/years47.json",import.meta.url)));
const sites={mwl:[51.497428,-0.399292,"Europe/London"],russia:[55.741469,37.615561,"Europe/Moscow"],jordan:[31.95522,35.94503,"Asia/Amman"]};
const trials={mwl:calculateLondonTimetableTrial,russia:calculateMoscowTimetableTrial,jordan:calculateAmmanTimetableTrial};
const iso=(start,i)=>new Date(Date.parse(start)+i*86400000).toISOString().slice(0,10);
const minute=e=>Number(e.time.slice(0,2))*60+Number(e.time.slice(3))+1440*e.dayOffset;
const clocks=o=>keys.map(k=>minute(o[k]));
const sum=(list,k)=>list.flatMap(r=>r.scores).reduce((a,s)=>a+s[k],0);
test("Calendar year cross-checks reproduce every paired prediction including disjoint Amman dates",()=>{
 assert.equal(rows.length,14);
 assert.deepEqual(pages,[46,56,64,116,122,130,144,180]);
 for(const {id,method,start,end,days,digest,scores} of rows){
  const [latitude,longitude,timezone]=sites[method];
  const hash=createHash("sha256");
  for(let i=0;i<days;i++){
   const date=id==="amman2025"?iso("2025-01-01",(pages[i]-22)/2):
    id==="amman2026"&&i>=3?iso("2026-05-01",i-3):iso(start,i);
   if(i===days-1)assert.equal(date,end);
   const a=clocks(calculatePrayerEvents({method,date,latitude,longitude,timezone}));
   const b=clocks(trials[method]({date}));
   hash.update(JSON.stringify([date,a,b]));
  }
  assert.equal(hash.digest("hex"),digest,id);
  assert.equal(scores.length,6);
  for(const s of scores){
   assert.equal(s.before+s.gained-s.lost,s.after);
   assert.ok(s.oneAfter<=s.after&&s.after<=days&&s.oneBefore<=s.before&&s.before<=days);
  }
 }
});
test("London unified projections are separate from suspect Southall clocks",()=>{
 const london=rows.filter(r=>r.id.startsWith("london"));
 assert.equal(sum(london,"oneAfter"),2557*6);
 assert.equal(sum(london,"exactLost"),114);
 const south=rows.filter(r=>r.id==="southall2027");
 assert.deepEqual(south[0].scores.map(s=>s.after),[0,0,6,6,0,0]);
 assert.equal(sum(south,"lost"),24);
 assert.equal(invalidJamaat,12);
});
test("Moscow fitted rules and Amman sunrise discrepancies stay visible",()=>{
 const moscow=rows.filter(r=>r.method==="russia");
 assert.equal(sum(moscow,"oneAfter"),790*6);
 assert.equal(sum(moscow,"exactLost"),129);
 assert.deepEqual(rows.filter(r=>r.method==="jordan").map(r=>[r.days,r.scores[1].before,r.scores[1].after]),[[8,0,7],[34,0,32]]);
});
