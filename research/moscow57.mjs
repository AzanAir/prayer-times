// Fixed before seeing the August poster. Forward extension of the July 2024 slope.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculatePrayerEvents,calculateMoscowTimetableTrial} from "../dist/index.js";
const root="test-data/private/swarm/moscow57/";
const point={latitude:55.741469,longitude:37.615561};
const input={...point,method:"russia",timezone:"Europe/Moscow"};
const hash=b=>createHash("sha256").update(b).digest("hex");
const minutes=s=>Number(s.slice(0,2))*60+Number(s.slice(-2));
const dateAt=(year,i)=>new Date(Date.UTC(year,5,1+i)).toISOString().slice(0,10);
function solar(date){
 const sun=new SolarTime(new Date(date),point);
 const rad=Math.PI/180,lat=point.latitude*rad,dec=sun.solar.declination*rad;
 const arc=alt=>Math.acos(Math.min(1,Math.max(-1,
  (Math.sin(alt*rad)-Math.sin(lat)*Math.sin(dec))/(Math.cos(lat)*Math.cos(dec))
 )))*4/rad;
 const noon=sun.transit*60+180,rise=arc(-50/60),fajr=arc(-18);
 return {limit:Math.round(noon-Math.min(fajr,rise+.30*(1440-2*rise))),
  dawn:Math.round(noon-fajr),early:Math.round(noon-rise)-120};
}
function forecast(year){
 const anchor=solar(year+"-07-27").early;
 return Array.from({length:92},(_,i)=>{
  const date=dateAt(year,i);
  const {limit,dawn,early}=solar(date);
  const baseline=minutes(calculatePrayerEvents({...input,date}).fajr.time);
  const slope=i<=56?early:anchor+i-56;
  const fixed=i<=86?slope:dawn;
  const physical=i<=56?early:Math.max(slope,dawn);
  return {date,baseline,limit,fixed,physical};
 });
}
const predictions=Object.fromEntries([2023,2024,2025,2026].map(year=>[year,forecast(year)]));
const digest=hash(JSON.stringify(predictions));
assert.equal(digest,"f11f07f37bfa2c794792c6630620736a5f9569ef2f51da94589c6cfd202111a3");
const sources=[
 ["2023-08",1624,"aug23.jpg","bc931a7fd4201f64f89a828a4b8d1e1ee9022137a29750dc46595dd19d056019"],
 ["2024-06",2918,"june24.jpg","eaceb18ebb027b998bf5263c6990f74e6f2b731f93525f9be04fe8a2375fd42c"],
 ["2024-08",3130,"aug24.jpg","fca378a090ab11a61db0950104f9570ef367d1f09678e6b150db692345776e86"],
].map(([month,post,file,sha256])=>{
 assert.equal(hash(readFileSync(root+file)),sha256);
 return {month,url:"https://t.me/DUM_RF/"+post,sha256};
});
const text=readFileSync(root+"fajr.txt");
const transcription=hash(text);
assert.equal(transcription,"00f2bfbc807a455105c0bba531052c9e7079e78df0a496cfee5115a71eb60385");
const target=new Map();
for(const [i,line] of text.toString().trim().split("\n").entries()){
 const [month,...times]=line.split(" ");
 assert.equal(month,sources[i].month);
 assert.equal(times.length,month.endsWith("06")?30:31);
 times.forEach((v,j)=>{
  assert.match(v,/^0[123][0-5]\d$/);
  target.set(month+"-"+String(j+1).padStart(2,"0"),minutes(v));
 });
}
for(const [year,file,sha] of [[2025,"ruRegion","2e325e16b8db3c2d10e82b97af24a68d7dd08f6514dec995cb97d2a2d61b6343"],[2026,"ru2026","9a251decc48f0f29e7ecba87056a5ad9afb8fb3a11ea4f5ea8c1a47877a82465"]]){
 const bytes=readFileSync("test-data/private/swarm/regions45/"+file+".csv");
 assert.equal(hash(bytes),sha);
 for(const line of bytes.toString().trim().split("\n")){
  const [date,fajr]=line.split(",");
  assert.ok(date.startsWith(year+"-"));
  target.set(date,minutes(fajr));
 }
}
const all=Object.values(predictions).flat().map(r=>({...r,
 guarded:Math.abs(r.physical-r.baseline)<=1?r.baseline:r.physical,
}));
for(const row of predictions[2025])assert.equal(row.limit,minutes(calculateMoscowTimetableTrial({date:row.date}).fajr.time));
function group(id,rows){
 const days=rows.length;
 const models={};
 for(const k of ["baseline","limit","fixed","physical","guarded"]){
  const delta=rows.map(r=>Math.abs(r[k]-target.get(r.date)));
  assert.ok(delta.every(Number.isFinite));
  const counts=[0,1,2,3].map(t=>delta.filter(v=>v<=t).length);
  const lost=[0,1,2,3].map(t=>rows.filter((r,i)=>Math.abs(r.baseline-target.get(r.date))<=t&&delta[i]>t).length);
  const gained=rows.filter((r,i)=>Math.abs(r.baseline-target.get(r.date))>3&&delta[i]<=3).length;
  models[k]={counts,lost,gained,max:Math.max(...delta)};
 }
 return {id,days,models};
}
const rows=sources.map(({month})=>group(month,all.filter(r=>r.date.startsWith(month))));
rows.push(group("new",all.filter(r=>r.date<"2025"&&target.has(r.date))),group("2025",all.filter(r=>r.date.startsWith("2025"))),group("2026",all.filter(r=>r.date.startsWith("2026"))));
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
  return [n-Math.min(arc(am,-18),r+.30*(1440-2*r)),n-r-5,n+5,minutes(calculatePrayerEvents({...input,date}).asr.time),n+s+5,n+Math.min(arc(pm,-15),s+f*(1440-2*s))].map(Math.round);
}
// Snapshot of a dated public widget. Cross-check all six printed columns against its epochs.
const widget=readFileSync(root+"dummo.html","utf8");
const sha256=hash(widget);
assert.equal(sha256,"52826d5c49a805845bfad4a4d4609920773d44ffc28abe392421246fde2aea6a");
assert.ok(widget.includes('data-role="date">01 января 2027</p>'));
const date="2027-01-01",keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const fields=[...widget.matchAll(/data-prayer="(\w+)"\s+data-ms="(\d+)"[^>]*>[^]*?<time class="mod-praytimes__time" datetime="(\d\d:\d\d)">\s*(\d\d:\d\d)/g)];
assert.deepEqual(fields.map(m=>m[1]),keys);
const ref=fields.map(([,key,ms,clock,printed])=>{
 assert.equal(clock,printed);
 assert.equal(Number(ms),Date.parse(date+"T"+clock+":00+03:00"));
 return minutes(clock);
});
const base=calculatePrayerEvents({...input,date});
const delta=values=>values.map((v,i)=>v-ref[i]);
const current={date,url:"https://www.dummo.ru/",sha256,keys,baseline:delta(keys.map(k=>minutes(base[k].time))),v25:delta(recent(date,25)),v26:delta(recent(date,26))};
assert.throws(()=>calculateMoscowTimetableTrial({date}),RangeError);
writeFileSync("site/calendar/review/moscow57.json",JSON.stringify({sources,digest,transcription,rows,current},null,2)+"\n");
console.log(current);
