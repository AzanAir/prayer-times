// Compare against two independent ephemerides before looking at the printed minute.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {kingstonWindow} from "../dist/kingston-window.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculatePrayerEvents,calculateKingstonTimetableTrial} from "../dist/index.js";
const [dir,file]=process.argv.slice(2);
const read=path=>readFileSync(path,"utf8").trim();
const rows=name=>read(dir+"/"+name+".csv").split("\n").map(x=>x.split(","));
const targets=new Map();
for(const name of ["kingston","kingston-extra","kingston-control","kingston-hold"]){
 for(const row of rows(name)){
  const s=row[1];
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
assert.equal(targets.size,853);

const py=new Map(rows('kingston-physical'));
const result=[];
for(const [date,value] of rows('kingston-jpl')){
 const actual=targets.get(date);
 const point={latitude:44.28452,longitude:-76.54206},start=Date.parse(date);
 const before=calculatePrayerEvents({...point,date,timezone:"America/Toronto",method:"isna"}).fajr;
 const b=before.utcMinute-start/60000;
 const offset=b-60*parseInt(before.time)-Number(before.time.slice(-2));
 const sun=new SolarTime(new Date(start),point);
 const source=date.startsWith("2025")&&offset===240?new SolarTime(new Date(start-86400000),point):sun;
 const evening=source.hourAngle(-15,true)*60;
 const hint=Math.round(120*source.transit-evening);
 const bounded=calculateKingstonTimetableTrial({date}).fajr.utcMinute-start/60000;
 const lo=Math.ceil(Math.max(+value,+py.get(date))-1);
 const hi=Math.floor(Math.min(+value,+py.get(date))+1);
 assert.ok(bounded>=lo&&bounded<=hi);
 const dawn=60*sun.hourAngle(-15,false);
 assert.equal(kingstonWindow(start,dawn,-Infinity),lo,date);
 assert.equal(kingstonWindow(start,dawn,Infinity),hi,date);
 const precise=hint===b-1?b:Math.max(lo,Math.min(hi,hint));
 const guarded=calculateKingstonTimetableTrial({date,guard:"dual"});
 assert.equal(guarded.fajr.utcMinute-start/60000,precise,date);
 const phi=point.latitude*Math.PI/180, dec=source.nextSolar.declination*Math.PI/180;
 const arc=Math.acos((Math.sin(-Math.PI/12)-Math.sin(phi)*Math.sin(dec))/(Math.cos(phi)*Math.cos(dec)))*720/Math.PI;
 const frozen=Math.round(evening-2*arc);
 for(const [key,v] of [['dual',precise],['evening',Math.max(precise,Math.min(hi,frozen))]]){
  const year=date.slice(0,4);
  let r=result.find(r=>r.year===year&&r.key===key);
  if(!r)result.push(r={year,key,checked:0,observed:0,prior:[0,0],current:[0,0],max:0,lost:0,exactLost:0,moved:0,unseen:0,ceiling:0});
  r.checked++;
  assert.ok(v>=lo&&v<=hi);
  r.max=Math.max(r.max,Math.round(60000*Math.max(Math.abs(v-value),Math.abs(v-py.get(date))))/1000);
  if(!actual){r.unseen+=+(bounded!==v);continue}
  const target=actual.utc??(actual+offset);
  r.observed++;
  r.ceiling+=+(lo<=target+1&&hi>=target-1);
  if(b===target)assert.equal(v,b);
  if(Math.abs(b-target)<=1)assert.ok(Math.abs(v-target)<=1);
  for(const [a,m] of [[r.prior,bounded],[r.current,v]]){
   a[0]+=+(m===target);a[1]+=+(Math.abs(m-target)<=1);
  }
  r.moved+=+(bounded!==v);
  r.lost+=+(Math.abs(bounded-target)<=1&&Math.abs(v-target)>1);
  r.exactLost+=+(bounded===target&&v!==target);
 }
}
assert.equal(py.size,1096);
assert.equal(result.length,6);
assert.equal(result.filter(r=>r.key==="dual").reduce((n,r)=>n+r.observed,0),targets.size);
for(const r of result){
 assert.equal(r.lost+r.exactLost,0);
 assert.equal(r.current[1],r.ceiling);
 assert.equal(r.checked,r.year==="2024"?366:365);
}
console.table(result);
writeFileSync(new URL("../site/calendar/review/kingston-precision.json",import.meta.url),JSON.stringify(result,null,2)+"\n");
