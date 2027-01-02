// Replay the previously documented spring rules against two new DUM RF posters.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculatePrayerEvents,calculateMoscowTimetableTrial} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const point={latitude:55.741469,longitude:37.615561};
const input={...point,method:"russia",timezone:"Europe/Moscow"};
function minute(s){
  assert.match(s,/^(?:[01]?\d|2[0-3]):[0-5]\d$/);
  return parseInt(s)*60+Number(s.slice(-2));
}
const clocks=x=>keys.map(k=>minute(x[k].time)+x[k].dayOffset*1440);
const ordinary=date=>clocks(calculatePrayerEvents({...input,date}));
function recent(date,version){
  const sun=new SolarTime(new Date(date),point);
  const mid=(sun.solar.declination+sun.nextSolar.declination)/2;
  const am=version===25?sun.solar.declination:mid, pm=version===25?mid:sun.nextSolar.declination;
  const rad=Math.PI/180,lat=point.latitude*rad;
  const arc=(dec,alt)=>{
    const d=dec*rad;
    const c=(Math.sin(alt*rad)-Math.sin(lat)*Math.sin(d))/(Math.cos(lat)*Math.cos(d));
    return Math.acos(Math.min(1,Math.max(-1,c)))*4/rad;
  };
  const n=sun.transit*60+180,r=arc(am,-50/60),s=arc(pm,-50/60);
  const day=md=>(Date.parse(date)-Date.parse(date.slice(0,5)+md))/86400000;
  const p=version===25?Math.min(day("05-02"),-day("07-30"))/30:Math.floor(Math.min(day("04-26"),-day("08-05"))/3)/12;
  const f=.25+.05*Math.max(0,Math.min(p,1));
  return [n-Math.min(arc(am,-18),r+.30*(1440-2*r)),n-r-5,n+5,ordinary(date)[3],n+s+5,n+Math.min(arc(pm,-15),s+f*(1440-2*s))].map(Math.round);
}
function day107(date){
 const anchor=new Date(Date.UTC(+date.slice(0,4),0,107)).toISOString().slice(0,10);
 const days=(Date.parse(date)-Date.parse(anchor))/86400000;
 const r=recent(date,25);
 return days<0?r[0]:Math.min(recent(anchor,25)[0]-days,r[1]-115);
}
const dateAt=(origin,i)=>new Date(Date.parse(origin)+i*86400000).toISOString().slice(0,10);

const hash=b=>createHash("sha256").update(b).digest("hex");
const forecast=Object.fromEntries([2023,2024,2025,2026].map(year=>[year,Array.from({length:91},(_,i)=>{
 const date=dateAt(year+"-04-01",i);
 const baseline=ordinary(date)[0],spring=day107(date);
 const guarded=Math.abs(baseline-spring)<=1?baseline:spring;
 return {date,baseline,spring,guarded,rule25:recent(date,25)[0],rule26:recent(date,26)[0]};
})]));
const digest=hash(JSON.stringify(forecast));
assert.equal(digest,"5bf9d821b9ba0ca22cae0407317183bd1dd79ed2dfcd4f6ef8f7e1b2d3f36c53");
// The separate 57 study fixes June 1 through July 27 at predicted sunrise minus 115 minutes.
for(const rows of Object.values(forecast))for(const r of rows){
 r.seasonal=r.date.slice(5,7)==="06"?recent(r.date,25)[1]-115:r.spring;
 r.protectedSeasonal=Math.abs(r.seasonal-r.baseline)<=1?r.baseline:r.seasonal;
}
const read=(file,digest)=>{
 const bytes=readFileSync("test-data/private/swarm/"+file);
 assert.equal(hash(bytes),digest);
 return bytes;
};
const sources=[
 ["2023-05",1304,"may23","188ff538207c841d106adf450967dfa0578fe42feca0e767f425484a10420231"],
 ["2023-06",1401,"jun23","d6eed62146ca3b7e956b3c6bbda1a75dac9eb2c42eb1cbc1cec7c3274f943148"],
 ["2025-04",3906,"april25","d22f2a878f78b413de65894710cf21ecb8b7cb5e9a5f3bf072a66ddd76d1fcd5"]
].map(([month,post,file,sha256])=>{
 read("moscow58/"+file+".jpg",sha256);
 return {month,url:"https://t.me/DUM_RF/"+post,sha256};
});
const transcription="763ad6b50f381ffdf261d700423747d57ad63970ce50fc3e7ebc6f0e668c3dfa";
const lines=read("moscow58/morning.txt",transcription).toString().trim().split("\n");
const target=new Map();
const compact=s=>minute(s.slice(0,2)+":"+s.slice(2));
for(const [i,{month}] of sources.entries()){
 const [header,a,b]=lines.slice(3*i,3*i+3);
 assert.equal(header,month);
 const dawn=a.split(" ").map(compact),rise=b.split(" ").map(compact);
 assert.equal(dawn.length,month==="2023-05"?31:30);
 assert.equal(rise.length,dawn.length);
 dawn.forEach((v,j)=>{
  assert.ok(rise[j]>v);
  target.set(dateAt(month+"-01",j),[v,rise[j]]);
 });
}
const mayJune=forecast[2023].slice(30);
const gaps=mayJune.map(({date})=>target.get(date)[1]-target.get(date)[0]);
const first115=mayJune.find((r,i)=>gaps.slice(i).every(g=>g===115)).date;
const annual=read("regions45/ruRegion.csv","2e325e16b8db3c2d10e82b97af24a68d7dd08f6514dec995cb97d2a2d61b6343").toString().trim().split("\n");
let duplicate=0;
for(const line of annual){
 const [date,dawn,rise]=line.split(",");
 if(!date.startsWith("2025-04"))continue;
 assert.deepEqual(target.get(date),[minute(dawn),minute(rise)]);
 duplicate+=2;
 assert.equal(forecast[2025].find(r=>r.date===date).rule25,minute(calculateMoscowTimetableTrial({date}).fajr.time));
}
const april24=read("russia51/2024.txt","0c6526e737b1d151a05df2bd4824b6414ba10eb6510e9529e145a46aace8da55").toString().split("\n0401\n")[1].split("\n0501")[0].trim().split("\n");
assert.equal(april24.length,30);
april24.forEach((s,i)=>target.set(dateAt("2024-04-01",i),s.split(" ").slice(0,2).map(compact)));
function compare(id,days){
 const models={};
 const error=(row,key)=>Math.abs(row[key]-target.get(row.date)[0]);
 for(const key of ["baseline","spring","guarded","rule25","rule26","seasonal","protectedSeasonal"]){
  const counts=[0,1,2,3].map(t=>days.filter(r=>error(r,key)<=t).length);
  const lost=[0,1,2,3].map(t=>days.filter(r=>error(r,key)>t&&error(r,"baseline")<=t).length);
  const gained=days.filter(r=>error(r,key)<=3&&error(r,"baseline")>3).length;
  const max=Math.max(...days.map(r=>error(r,key)));
  models[key]={counts,lost,gained,max};
 }
 return {id,days:days.length,models};
}
const rows=[compare("new",mayJune),compare("2023-05",mayJune.slice(0,31)),compare("2023-06",mayJune.slice(31))];
const transitions=[];
for(const year of [2024,2025]){
 const days=forecast[year].slice(0,30);
 rows.push(compare(year+"-04",days));
 const sequence=days.map(r=>target.get(r.date)[0]);
 const start=days.find((r,i)=>i<29&&sequence.slice(i).every((n,j)=>n===sequence[i]-j));
 const firstMiss=k=>days.find(r=>Math.abs(r[k]-target.get(r.date)[0])>3)?.date??null;
 transitions.push({year,oneMinuteSequence:start.date,springMiss:firstMiss("spring"),rule25Miss:firstMiss("rule25")});
}
writeFileSync("site/calendar/review/moscow58.json",JSON.stringify({sources,digest,transcription,duplicate,first115,transitions,rows},null,2)+"\n");
console.log({duplicate,first115,transitions});
for(const r of rows)console.log(r.id,Object.values(r.models).map(m=>m.counts.join("/")+" -"+m.lost.join("/")+" +"+m.gained+" max"+m.max));
