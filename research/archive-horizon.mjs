// Fixed pre-2027 horizon-midpoint experiment. Replay-only, not a local-time correction.
import {readFileSync as read, writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
const json=p=>JSON.parse(read(p));
const result=json(process.argv[2]),archive=json(process.argv[3]);
const catalog=json("../location-catalog/locations.json");
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const m=t=>parseInt(t)*60+Number(t.slice(-2));
for(const [id,s] of Object.entries(result.samples)){
 assert.ok(s.date<"2027-01-01");
 assert.equal(s.shift,Math.abs(s.seconds[0]-s.seconds[1])<=60&&Math.abs(s.seconds[0]+s.seconds[1])>=180&&Math.abs(s.seconds[0]+s.seconds[1])<=600?Math.round((s.seconds[0]+s.seconds[1])/120):0);
 if(!s.shift)continue;
 const entry=catalog.find(p=>p.id===id);
 const days=archive[id].old;
 assert.equal(days.length,365);
 const counts=()=>keys.map(()=>[0,0,0,0]);
 const before=counts(),after=counts(),loss=counts();
 for(const [i,[date,...clocks]] of days.entries()){
  assert.equal(Date.parse(date),Date.UTC(2027,0,i+1));
  const events=calc({...entry,date,diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition:"moving-sun-first"});
  for(const [j,key] of keys.entries()){
   const d=m(events[key].time)-m(clocks[j]);
   for(let n=0;n<4;n++){
    const a=Math.abs(d)<=n,b=Math.abs(d+s.shift)<=n;
    before[j][n]+=+a;after[j][n]+=+b;loss[j][n]+=+(a&&!b);
   }
  }
 }
 s.replay={before,after,loss};
}
writeFileSync("site/calendar/review/archive-horizon.json",JSON.stringify(result,null,2)+"\n");
