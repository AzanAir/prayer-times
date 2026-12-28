import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { calculatePrayerEvents, estimateAustinPrintedFajr } from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";

const sheets=JSON.parse(readFileSync(process.argv[2],"utf8"));
const year=Number(sheets[0].rows[0][0].slice(0,4));
assert.ok([2024,2025].includes(year));
const catalog=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url))).find(r=>r.id==="4JBSD");
assert.deepEqual([catalog.latitude,catalog.longitude,catalog.timezone],[30.26715,-97.74306,"America/Chicago"]);
const point={latitude:30.1678,longitude:-97.8225};
const events=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const row=()=>[0,0,0,0];
const group=()=>({days:0,months:[],paper:events.map(row),city:events.map(row),solar:events.map(row),geometry:events.map(row),
  bounded:{counts:row(),changed:0,exactLost:0,lost:0,maxJpl:0,maxEphem:0,recovered:[]},reflected:row(),independent:row(),exactLost:0,loss:0,gain:0,over60:0,geometrySeconds:0,outliers:[],dates:[]});
const groups={printed:group(),unconfirmed:group()};
function add(hist,d){
 for(let i=0;i<4;i++)hist[i]+=Number(Math.abs(d)<=i);
}
function schedule(date,p){
 const day=calculatePrayerEvents({...p,date,timezone:"America/Chicago",method:"isna"});
 return events.map(k=>{
  const e=day[k];
  assert.equal(e.dayOffset,0);
  assert.equal(e.estimated,false);
  return parseInt(e.time)*60+Number(e.time.slice(3));
 });
}
const seen=new Set();
const sources=[];
for(const {month,sha256,printed,rows} of sheets){
 const g=groups[printed?"printed":"unconfirmed"];
 const name=new Date(Date.UTC(2025,month-1,1)).toLocaleString("en-US",{timeZone:"UTC",month:"short"});
 const url=year===2025?"https://austinmosque.org/wp-content/uploads/2025/01/"+name+"-2025.pdf":
   "https://austinmosque.org/wp-content/uploads/2024/01/Monthly-prayer-times-"+name+"-24"+(month<=7?"-1":"")+".pdf";
 assert.equal(rows.length,new Date(Date.UTC(year,month,0)).getUTCDate());
 assert.ok(!seen.has(month));
 seen.add(month);
 sources.push({month,printed,sha256,url});
 let day=0;
 g.months.push(month);
 for(const [date,refs,solar,ephem] of rows){
  assert.equal(date,new Date(Date.UTC(year,month-1,++day)).toISOString().slice(0,10));
  g.days++;
  const paper=schedule(date,point),city=schedule(date,catalog);
  for(const [i,target] of refs.entries()){
   if(Math.abs(paper[i]-target)>3)g.outliers.push([date,events[i],paper[i]-target]);
   add(g.paper[i],paper[i]-target);
   add(g.city[i],city[i]-target);
   add(g.solar[i],Math.round(solar[i])-target);
   add(g.geometry[i],paper[i]-Math.round(solar[i]));
  }
  const sun=new SolarTime(new Date(date),point);
  const dawn=sun.hourAngle(-15,false)*60;
  const offset=paper[0]-Math.round(dawn);
  assert.ok([-360,-300].includes(offset));
  g.geometrySeconds=Math.max(g.geometrySeconds,Math.abs(dawn+offset-solar[0])*60);
  const est=estimateAustinPrintedFajr({date});
  const limited=g.bounded,m=paper[0]+est.delayMinutes;
  assert.equal(m,parseInt(est.printedEstimate)*60+Number(est.printedEstimate.slice(3)));
  add(limited.counts,m-refs[0]);
  limited.changed+=+(m!==paper[0]);
  limited.exactLost+=+(m!==paper[0]&&paper[0]===refs[0]);
  limited.lost+=+(Math.abs(paper[0]-refs[0])<=1&&Math.abs(m-refs[0])>1);
  limited.maxJpl=Math.max(limited.maxJpl,Math.abs(m-solar[0])*60);
  limited.maxEphem=Math.max(limited.maxEphem,Math.abs(m-ephem)*60);
  assert.ok(limited.maxJpl<=60&&limited.maxEphem<=60);
  if(Math.abs(paper[0]-refs[0])>1&&Math.abs(m-refs[0])<=1)limited.recovered.push(date);
  // Transfer the 2026 Kingston print rule without changing the timetable.
  const cap=(hint,base=paper[0])=>Math.max(base,Math.min(base+2,Math.ceil(hint)));
  const trial=cap(60*(2*sun.transit-sun.hourAngle(-15,true))+offset);
  const independent=cap(2*solar[2]-solar[5],Math.round(solar[0]));
  add(g.reflected,trial-refs[0]);
  add(g.independent,independent-refs[0]);
  const a=Math.abs(paper[0]-refs[0]),b=Math.abs(trial-refs[0]);
  g.exactLost+=Number(!a&&b>0);
  g.loss+=Number(a<=1&&b>1);
  g.gain+=Number(a>1&&b<=1);
  g.over60+=Number(Math.abs(trial-solar[0])>1);
  if(a>1||b>1)g.dates.push([date,paper[0]-refs[0],trial-refs[0]]);
 }
}
assert.equal(seen.size,12);
writeFileSync(new URL("../site/calendar/review/austin-isna"+(year===2024?"24":"")+".json",import.meta.url),JSON.stringify({sources,groups},null,2)+"\n");
for(const [k,{dates,...g}] of Object.entries(groups))console.log(k,JSON.stringify(g),dates.slice(0,3));
