// Estimate the printed column, never a schedule or an independent 15° crossing.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculatePrayerEvents,calculateKingstonTimetableTrial} from "../dist/index.js";
const [dir,file]=process.argv.slice(2);
const read=path=>readFileSync(path,"utf8").trim();
const rows=name=>read(dir+"/"+name+".csv").split("\n").map(x=>x.split(","));
assert.equal(createHash("sha256").update(read(dir+"/king-may.csv")+"\n").digest("hex"),
 "c6a24cc6d293ee363157e46a9e70cddfea3060d25eb88db876396143baf6397d");
const targets=new Map();
for(const name of ["kingston","kingston-extra","kingston-control","kingston-hold","king22","king-may"]){
 for(const row of rows(name)){
  const s=row[name==="king22"?2:1];
  assert.match(s,/^\d{1,2}:[0-5]\d$/);
  assert(!targets.has(row[0]));
  targets.set(row[0],60*parseInt(s)+Number(s.slice(-2)));
 }
}
for(const line of read(file).split("\n")){
 const r=JSON.parse(line);
 assert.equal(r.lat,44.28452);assert.equal(r.lon,-76.54206);
 assert(!targets.has(r.date));
 targets.set(r.date,{utc:r.utc[0]-r.diff[0]});
}
assert.equal(targets.size,912);
const results={};
const triple=()=>Array.from({length:6},()=>[0,0,0]);
function score([a],delta){
 a[0]++;a[1]+=+(delta===0);a[2]+=+(Math.abs(delta)<=1);
}
for(const [date,value] of [...rows("j22"),...rows("kingston-jpl")]){
 const old=date.startsWith("2022"),actual=targets.get(date);
 if(old&&actual===undefined)continue;
 const id="printKing"+(old?date.slice(5,7):date.slice(2,4));
 const r=results[id]??={id,days:0,checked:0,baseline:triple(),events:triple(),bounded:triple(),
   gained:0,lost:0,exactLost:0,boundedLoss:0,boundedExactLoss:0,changed:0,over60:0,minSeconds:0,maxSeconds:0,misses:[]};
 const point={latitude:44.28452,longitude:-76.54206},start=Date.parse(date);
 const before=calculatePrayerEvents({...point,date,timezone:"America/Toronto",method:"isna"}).fajr;
 const b=before.utcMinute-start/60000;
 const offset=b-60*parseInt(before.time)-Number(before.time.slice(-2));
 const sun=new SolarTime(new Date(start),point);
 const source=date.startsWith("2025")&&offset===240?new SolarTime(new Date(start-86400000),point):sun;
 const reflected=Math.round(60*(2*source.transit-source.hourAngle(-15,true)));
 const crossing=sun.hourAngle(-15,false)*60;
 const bounded=reflected===b-1?b:Math.max(Math.ceil(crossing-1),Math.min(Math.floor(crossing+1),reflected));
 if(!old)assert.equal(bounded,calculateKingstonTimetableTrial({date}).fajr.utcMinute-start/60000);
 const estimate=Math.max(bounded,Math.min(b+2,reflected));
 const seconds=Math.round((estimate-Number(value))*60000)/1000;
 assert.ok(estimate>=bounded&&estimate<=b+2&&estimate>=b-1);
 r.checked++;
 r.maxSeconds=Math.max(r.maxSeconds,seconds);r.minSeconds=Math.min(r.minSeconds,seconds);
 if(actual===undefined)continue;
 const target=actual.utc??(actual+offset);
 r.days++;
 r.changed+=+(estimate!==bounded);
 r.over60+=+(Math.abs(seconds)>60);
 for(const [array,m] of [[r.baseline,b],[r.bounded,bounded],[r.events,estimate]])score(array,m-target);
 const out=Math.abs(estimate-target)>1;
 r.lost+=+(out&&Math.abs(b-target)<=1);
 r.gained+=+(!out&&Math.abs(b-target)>1);
 r.exactLost+=+(estimate!==target&&b===target);
 r.boundedLoss+=+(out&&Math.abs(bounded-target)<=1);
 r.boundedExactLoss+=+(estimate!==target&&bounded===target);
 if(out)r.misses.push([date,estimate-target]);
}
const data=Object.values(results);
assert.deepEqual(data.map(r=>r.days),[28,31,184,304,365]);
for(const r of data)console.log(r.id,r.baseline,r.bounded,r.events,r.changed,r.over60,r.minSeconds,r.maxSeconds,r.lost,r.exactLost,r.boundedLoss,r.boundedExactLoss,r.misses.slice(0,4));
writeFileSync(new URL("../site/calendar/review/kingston-print.json",import.meta.url),JSON.stringify(data,null,2)+"\n");
