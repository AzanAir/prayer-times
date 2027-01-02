// January estimates pinned before reading the January 2027 poster. Dated source images and transcriptions stay in the local archive.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculateMoscowTimetableTrial,calculatePrayerEvents} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const point={latitude:55.741469,longitude:37.615561};
const input={...point,method:"russia",timezone:"Europe/Moscow"};
const hash=b=>createHash("sha256").update(b).digest("hex");
function solar(date,modern){
 const sun=new SolarTime(new Date(date),point);
 const rad=Math.PI/180,lat=point.latitude*rad;
 function arc(deg,alt){
  const dec=deg*rad;
  return Math.acos(Math.min(1,Math.max(-1,
   (Math.sin(alt*rad)-Math.sin(lat)*Math.sin(dec))/(Math.cos(lat)*Math.cos(dec))
  )))*4/rad;
 }
 const noon=sun.transit*60+180,a=sun.solar.declination,b=sun.nextSolar.declination,am=modern?(a+b)/2:a,pm=modern?b:(a+b)/2;
 const rise=Math.round(noon-arc(am,-50/60))-5;
 const set=Math.round(noon+arc(pm,-50/60))+5;
 return {isha:Math.round(noon+arc(pm,-15)),rise,set,noon:Math.round(noon)+5,dawn:Math.round(noon-arc(am,-18))};
}
const models=["base","earlier","modern","retained"];
function month(year){
 return Array.from({length:31},(_,i)=>{
 const date=year+"-01-"+String(i+1).padStart(2,"0");
 const e=calculatePrayerEvents({...input,date});
 const base=keys.map(k=>e[k].utcMinute-Date.parse(date)/60000+180);
 const project=mode=>{
  const {rise,set,noon,dawn,isha}=solar(date,mode);
  return [dawn,rise,noon,base[3],set,isha];
 };
 const earlier=project(false),modern=project(true);
 const retained=(year<2026?earlier:modern).map((v,i)=>Math.abs(v-base[i])<=1?base[i]:v);
 return {date,base,earlier,modern,retained};
 });
}
const years=[2024,2025,2026,2027];
const forecasts=years.map(month);
console.log(hash(JSON.stringify(forecasts)),hash(JSON.stringify(forecasts[3])));
assert.equal(hash(JSON.stringify(forecasts)),"af7121bfc0e633dd86076c56a8c2f3c824bbd3e10b2f3cd34017efe8b934b7e5");
const root="test-data/private/swarm/";
const sources=[
 ["moscow71/jan24.txt","3c6d57cc3ef54ab4743b24c8b0a9aebb349b7b3c62473c3d79ca1d28e061404d"],
 ["regions45/ruRegion.csv","2e325e16b8db3c2d10e82b97af24a68d7dd08f6514dec995cb97d2a2d61b6343"],
 ["regions45/ru2026.csv","9a251decc48f0f29e7ecba87056a5ad9afb8fb3a11ea4f5ea8c1a47877a82465"],
 ["moscow71/jan27.txt","2e0fec3a7b65163f906c730f8324a327046e3a965ba19ed469e0ad9e51504ddf"]
];
const rows=[];
for(const [k,[file,sha256]] of sources.entries()){
 const raw=readFileSync(root+file);
 assert.equal(hash(raw),sha256);
 const year=years[k],dates=forecasts[k];
 const refs=raw.toString().trim().split("\n").slice(0,31).map((line,i)=>{
  const cells=line.replaceAll(":","").split(/[, ]/);
  if(file.endsWith(".csv"))assert.equal(cells.shift(),dates[i].date);
  assert.equal(cells.length,6);
  return cells.map(v=>{assert.match(v,/^([01]\d|2[0-3])[0-5]\d$/);return +v.slice(0,2)*60+ +v.slice(2)});
 });
 assert.equal(refs.length,31);
 const forecastDigest=hash(JSON.stringify(dates));
 for(const r of dates){
  r.trial=year===2025?r.earlier:r.modern;
  r.selected=r.trial.map((v,i)=>Math.abs(v-r.base[i])<=1?r.base[i]:v);
  for(const [name,mode] of [["trial","reconstruction"],["selected","retain-close"]]){
   const events=calculateMoscowTimetableTrial({date:r.date,mode});
   assert.deepEqual(keys.map(k=>events[k].utcMinute-Date.parse(r.date)/60000+180),r[name]);
  }
 }
 const scores={};
 for(const m of [...models,"trial","selected"]){
  scores[m]=keys.map((key,j)=>{
   const errors=dates.map((d,i)=>Math.abs(d[m][j]-refs[i][j]));
   return {key,hits:[0,1,2,3].map(t=>errors.filter(e=>e<=t).length),worse:errors.filter((e,i)=>e>Math.abs(dates[i].base[j]-refs[i][j])).length};
  });
  console.log(year,m,scores[m].map(r=>r.hits[1]).join("/"),scores[m].map(r=>r.hits[3]).join("/"),scores[m].map(r=>r.worse).join("/"));
 }
 rows.push({year,sha256,forecastDigest,digest:hash(JSON.stringify(dates.map(({date,base,trial,selected})=>({date,base,trial,selected})))),scores});
}
writeFileSync("site/calendar/review/winter71.json",JSON.stringify({keys,models:[...models,"trial","selected"],rows})+"\n");
