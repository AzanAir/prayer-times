// The eight years are detected in combined-screen.mjs without prayer calendars.
import {readFileSync as read,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
import {refinedCrossing} from "../dist/dawn-crossing.js";
const root=process.argv[2];
const catalog=JSON.parse(read("../location-catalog/locations.json"));
const cases=JSON.parse(read(root+"/conflicts.json"));
assert.equal(cases.length,8);
const result=[];
for(const {id,year} of cases){
 const p=catalog.find(q=>q.id===id);
 const first=Date.UTC(year,0,1)/86400000,end=Date.UTC(year+1,0,1)/86400000;
 const days=Array.from({length:end-first},(_,i)=>new Date((first+i)*86400000).toISOString().slice(0,10));
 const series=diyanetDawnTransition=>days.map(date=>calc({...p,date,diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition}));
 const base=series(),pre=series("pre-midnight"),motion=series("moving-sun"),joint=series("moving-sun-first");
 assert.deepEqual(joint,motion);
 const rows=[];
 for(const [i,date] of days.entries()){
  if(pre[i].fajr.utcMinute===base[i].fajr.utcMinute)continue;
  const {status,crossing}=refinedCrossing(first+i,p.latitude,p.longitude,"fajr");
  const candidate=crossing===null?joint[i].fajr.utcMinute:Math.round(crossing);
  const prev=joint[i-1].isha.utcMinute;
  rows.push({date,base:base[i].fajr.utcMinute,pre:pre[i].fajr.utcMinute,joint:joint[i].fajr.utcMinute,
   status,candidate,prev,rise:joint[i].sunrise.utcMinute});
 }
 assert.ok(rows.length>1);
 result.push({id,year,lat:p.latitude,lon:p.longitude,zone:p.timezone,rows});
 console.log(id,year,rows.length,rows.filter(r=>r.status==="crossing").length,Math.min(...rows.map(r=>r.candidate-r.prev)));
}
writeFileSync(root+"/windows.json",JSON.stringify(result));
// Counterexample to applying the physical fallback to every returning dawn.
// Aihui is in the archive in 2027, when only the pre-midnight rule fires.
const archive=JSON.parse(read(process.argv[3]));
const controls=JSON.parse(read("site/calendar/review/returning-dawn-jpl.json")).filter(r=>r.year===2027);
assert.deepEqual(controls.filter(r=>archive[r.id]).map(r=>r.id),["7JHLD"]);
const p=catalog.find(q=>q.id==="7JHLD");
const dates=archive[p.id].old;
assert.equal(dates.length,365);
const replay=diyanetDawnTransition=>dates.map(([date])=>calc({...p,date,diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition}).fajr);
const base=replay(),joint=replay("moving-sun-first"),pre=replay("pre-midnight");
assert.deepEqual(joint,pre);
const stats={id:p.id,year:2027,days:dates.length,window:0,direct:0,calendar:[0,0,0,0],replacement:[0,0,0,0],loss:[0,0,0,0],gain:[0,0,0,0]};
for(const [i,[date,fajr]] of dates.entries()){
 const day=Date.parse(date)/86400000;
 assert.equal(day,Date.UTC(2027,0,i+1)/86400000);
 let candidate=joint[i].utcMinute;
 if(candidate!==base[i].utcMinute){
  stats.window++;
  const {crossing}=refinedCrossing(day,p.latitude,p.longitude,"fajr");
  if(crossing!==null){ candidate=Math.round(crossing); stats.direct++; }
 }
 const printed=parseInt(fajr)*60+Number(fajr.slice(-2));
 const error=m=>Math.abs((m+480-printed+720)%1440-720);
 for(let n=0;n<4;n++){
  const prior=error(joint[i].utcMinute)<=n,after=error(candidate)<=n;
  stats.calendar[n]+=+prior;stats.replacement[n]+=+after;
  stats.loss[n]+=+(prior&&!after);stats.gain[n]+=+(after&&!prior);
 }
}
console.log(stats);
assert.equal(stats.direct,controls.find(r=>r.id===p.id).direct);
writeFileSync("site/calendar/review/combined-control.json",JSON.stringify(stats)+"\n");
