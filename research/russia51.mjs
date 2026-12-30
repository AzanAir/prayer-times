// Extrapolations stay outside the library, including the independent 2024 Moscow posters.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculatePrayerEvents} from "../dist/index.js";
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
const digests={},dates=new Map();
function read(file){
  const b=readFileSync("test-data/private/swarm/russia51/"+file);
  digests[file]=createHash("sha256").update(b).digest("hex");
  return b;
}
for(const name of ["poster24","april24","may24","jul24","mirror24"])read(name+".jpg");
const counts=[];
let start,overlap=0;
for(const line of read("2024.txt").toString().trim().split(/\r?\n/)){
  if(/^\d{4}$/.test(line)){
    start=Date.UTC(2024,Number(line.slice(0,2))-1,Number(line.slice(2)));
    counts.push(0);
    continue;
  }
  const date=new Date(start+86400000*counts[counts.length-1]++).toISOString().slice(0,10);
  const target=line.split(" ").map(x=>minute(x.slice(0,2)+":"+x.slice(2)));
  assert.equal(target.length,6);
  assert(target.every((t,i)=>!i||t>target[i-1]));
  if(dates.has(date)){
    assert.deepEqual(dates.get(date).target,target);
    overlap++;
  }else dates.set(date,{date,target,base:ordinary(date),v25:recent(date,25),v26:recent(date,26)});
}
assert.deepEqual(counts,[31,30,31,31]);
assert.equal(overlap,10);
assert.equal(dates.size,113);
function score(rows) {
  const out={days:rows.length};
  for(const name of ["base","v25","v26"]){
    for(const k of [1,3]){
      out[name+"Within"+k]=keys.map((_,i)=>rows.filter(r=>Math.abs(r[name][i]-r.target[i])<=k).length);
      if(name!=="base")out[name+"Loss"+k]=keys.map((_,i)=>rows.filter(r=>Math.abs(r[name][i]-r.target[i])>k&&Math.abs(r.base[i]-r.target[i])<=k).length);
    }
  }
  return out;
}
const range=(from,to)=>[...dates.values()].filter(r=>r.date>="2024-"+from&&r.date<="2024-"+to);
const periods={ramadanPoster:score(range("03-11","04-10")),before:score(range("03-11","04-16")),
  transition:score(range("04-17","05-12")),lateMay:score(range("05-13","05-31")),
  july:score(range("07-01","07-31")),spring:score(range("03-11","05-31")),all:score([...dates.values()])};
const changes=(from,to,i,step)=>{
  const rows=range(from,to);
  return rows.slice(1).filter((r,j)=>r.target[i]-rows[j].target[i]===step).length;
};
function intervals(from,to){
  const rows=range(from,to);
  return {days:rows.length,dawn115:rows.filter(r=>r.target[1]-r.target[0]===115).length,
    dusk115:rows.filter(r=>r.target[5]-r.target[4]===115).length,
    dawnModel25:rows.filter(r=>Math.abs(r.v25[1]-115-r.target[0])<=1).length,
    duskModel25:rows.filter(r=>Math.abs(r.v25[4]+115-r.target[5])<=1).length};
}
const diagnostics={fajrMinusOne:changes("04-16","05-12",0,-1),ishaPlusOne:changes("04-26","05-12",5,1),
  may:intervals("05-13","05-31"),july:intervals("07-01","07-31"),fajrPlusOne:changes("07-27","07-31",0,1)};
// Inspect transfer of the day-of-year transition observed first on the 2023 sheet.
// Day 107 belongs to the source material. No prayer times are reused as anchors.
const capStudy={};
for(const year of [2023,2024,2025,2026]){
  const anchor=new Date(Date.UTC(year,0,107));
  const day=anchor.toISOString().slice(0,10);
  const a=recent(day,25)[0];
  const errors=[];
  for(const row of range("03-11","05-31")){
    const date=year+row.date.slice(4);
    if(year===2023&&(date<"2023-03-23"||date>"2023-04-21"))continue;
    const days=(Date.parse(date)-anchor.getTime())/86400000;
    const v=recent(date,25);
    const estimated=days<0?v[0]:Math.min(a-days,v[1]-115);
    errors.push([date,estimated]);
  }
  const sources={2023:"russia48/ru23",2025:"regions45/ruRegion",2026:"regions45/ru2026"};
  const truth=new Map();
  if(year===2024)for(const r of dates.values())truth.set(r.date,r.target[0]);
  else {
    const file=sources[year]+".csv";
    const b=readFileSync("test-data/private/swarm/"+file);
    digests[file]=createHash("sha256").update(b).digest("hex");
    for(const l of b.toString().trim().split(/\r?\n/)){
      const [date,fajr]=l.split(",");
      if(date.startsWith(String(year)))truth.set(date,minute(fajr));
    }
  }
  const delta=errors.map(([date,predicted])=>{
    assert(truth.has(date));
    return Math.abs(predicted-truth.get(date));
  });
  capStudy[year]={day,days:errors.length,within1:delta.filter(v=>v<=1).length,
    within3:delta.filter(v=>v<=3).length,max:Math.max(...delta)};
}
// Source pixels were not changed. See moscow53 for the local republication check.
const correction={date:"2024-05-24",event:"dhuhr",deltaMinutes:1,
 previousTranscription:"f44c8c705382a85efb4861f8235dd842229af478713d760d52f134566c367bef",
 source:"https://t.me/DUM_RF/2800"};
assert.equal(digests["2024.txt"],"e5008a88e340c68ad7776ec529f98f29486417ee4d1f7f8e1b083e1e5200e072");
assert.equal(digests["may24.jpg"],"f8b5295d41828be0d38677ce3aa4c87d0c5d81fe7620c775560995245f1ff2b9");
const result={keys,digests,counts,overlap,periods,diagnostics,capStudy,correction};
writeFileSync("site/calendar/review/russia51.json",JSON.stringify(result,null,2)+"\n");
for(const [k,v] of Object.entries(periods)) console.log(k,v.days,v.v25Within3,v.v26Within3);
console.log(diagnostics,periods.all);
