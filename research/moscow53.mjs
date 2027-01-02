// Extrapolations stay outside the library, including the independent alternative point check.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculatePrayerEvents} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];

function minute(s){
  assert.match(s,/^(?:[01]?\d|2[0-3]):[0-5]\d$/);
  return parseInt(s)*60+Number(s.slice(-2));
}
const clocks=x=>keys.map(k=>minute(x[k].time)+x[k].dayOffset*1440);

function recent(date,version,point){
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
  return [n-Math.min(arc(am,-18),r+.30*(1440-2*r)),n-r-5,n+5,clocks(calculatePrayerEvents({...point,date,method:"russia",timezone:"Europe/Moscow"}))[3],n+s+5,n+Math.min(arc(pm,-15),s+f*(1440-2*s))].map(Math.round);
}
const digests={};
function raw(name){
 const bytes=readFileSync("test-data/private/swarm/"+name);
 digests[name]=createHash("sha256").update(bytes).digest("hex");
 return bytes;
}
for(const name of ["moscow53/may25.jpg","moscow53/chekhov.jpg","russia51/may24.jpg"])raw(name);
const html=raw("moscow53/chekhov.html").toString();
assert(html.includes("18.04.24")&&html.includes("26.08.24")&&html.includes("55,75579")&&html.includes("37,61763"));
const extracted=[...html.matchAll(/<tr>(.*?)<\/tr>/g)].slice(2).map(([row])=>[...row.matchAll(/\d{1,2}:\d\d/g)].map(([s])=>minute(s)));
const readCompact=s=>s.trim().split("\n").map(line=>line.split(" ").map(t=>minute(t.slice(0,2)+":"+t.slice(2))));
const poster24=readCompact(raw("russia51/2024.txt").toString().split("\n0501\n")[1].split("\n0701\n")[0]);
// Read the corrected 2024 transcription directly, without patching individual cells.
assert.equal(digests["russia51/2024.txt"],"0c6526e737b1d151a05df2bd4824b6414ba10eb6510e9529e145a46aace8da55");
assert.deepEqual(poster24,extracted);
const poster25=readCompact(raw("moscow53/printed.txt").toString());
const rows=path=>raw(path).toString().trim().split(/\r?\n/).filter(s=>s.startsWith("20")).map(line=>{
 const [date,...cells]=line.split(",");
 return {date,target:cells.slice(0,6).map(minute)};
});
const years={2023:rows("russia48/ru23.csv"),2025:rows("regions45/ruRegion.csv"),2026:rows("regions45/ru2026.csv")};
const regional=years[2025].filter(r=>r.date.startsWith("2025-05")).map(r=>r.target);
for(const data of [extracted,poster24,poster25,regional]){
 assert.equal(data.length,31);
 assert(data.every(r=>r.length===6));
}
const exact=(a,b)=>keys.map((_,k)=>a.filter((r,i)=>r[k]===b[i][k]).length);
const comparisons={htmlVs2024:exact(extracted,poster24),htmlVs2025:exact(extracted,poster25),official2025VsRegion:exact(poster25,regional)};
const summary={};
for(const [year,days] of Object.entries(years)){
 const version=year==="2026"?26:25;
 const model=(p)=>{
   return days.map(({date,target})=>recent(date,version,p).map((v,i)=>Math.abs(v-target[i])));
 };
 const base=model({latitude:55.741469,longitude:37.615561});
 const alt=model({latitude:55.75579,longitude:37.61763});
 const out={days:days.length};
 for(const n of [0,1,3]){
  out[n]={base:keys.map((_,i)=>base.filter(a=>a[i]<=n).length),alt:keys.map((_,i)=>alt.filter(a=>a[i]<=n).length),
   loss:keys.map((_,i)=>base.filter((a,j)=>a[i]<=n&&alt[j][i]>n).length)};
 }
 summary[year]=out;
}
console.log(comparisons,JSON.stringify(summary));
writeFileSync("site/calendar/review/moscow53.json",JSON.stringify({keys,digests,comparisons,summary},null,2)+"\n");
