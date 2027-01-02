// August 2023–24 retrospective review. Dated source images and transcriptions stay in the local archive.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculateMoscowTimetableTrial,calculatePrayerEvents} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const point={latitude:55.741469,longitude:37.615561};
const input={...point,method:"russia",timezone:"Europe/Moscow"};
const hash=b=>createHash("sha256").update(b).digest("hex");
function solar(date){
 const sun=new SolarTime(new Date(date),point);
 const rad=Math.PI/180,lat=point.latitude*rad;
 function arc(deg,alt){
  const dec=deg*rad;
  return Math.acos(Math.min(1,Math.max(-1,
   (Math.sin(alt*rad)-Math.sin(lat)*Math.sin(dec))/(Math.cos(lat)*Math.cos(dec))
  )))*4/rad;
 }
 const noon=sun.transit*60+180,am=sun.solar.declination,pm=(am+sun.nextSolar.declination)/2;
 const rise=Math.round(noon-arc(am,-50/60))-5;
 const set=Math.round(noon+arc(pm,-50/60))+5;
 const length=arc(pm,-50/60);
 const isha=Math.round(noon+Math.min(arc(pm,-15),length+Math.max(120,(1440-2*length)/4)));
 return {isha,rise,set,noon:Math.round(noon)+5,dawn:Math.round(noon-arc(am,-18))};
}
const root="test-data/private/swarm/";
const minute=s=>{assert.match(s,/^([01]\d|2[0-3])[0-5]\d$/);return 60*Number(s.slice(0,2))+Number(s.slice(2))};
const source=readFileSync(root+"moscow57/fajr.txt","utf8");
assert.equal(hash(source),"00f2bfbc807a455105c0bba531052c9e7079e78df0a496cfee5115a71eb60385");
const rows=[];
for(const [year,sha256,poster] of [
 [2023,"45775d35c6ecb6ecfb386c199ff80b4e1f0bbf787e89fe4aff6849a0f3fdf28c","bc931a7fd4201f64f89a828a4b8d1e1ee9022137a29750dc46595dd19d056019"],
 [2024,"04c9ba46a27493bcb850366a0e211f59712644bc88c750bb54140b66fb9fd2b9","fca378a090ab11a61db0950104f9570ef367d1f09678e6b150db692345776e86"]]){
 const anchor=solar(year+"-07-27").rise-115;
 const fajr=source.split("\n").find(s=>s.startsWith(year+"-08")).split(" ").slice(1);
 const raw=readFileSync(root+"moscow71aug/"+year+".txt","utf8");
 assert.equal(hash(raw),sha256);
 assert.equal(hash(readFileSync(root+"moscow57/aug"+String(year).slice(-2)+".jpg")),poster);
 const refs=raw.trim().split("\n").map((line,i)=>[fajr[i],...line.split(" ")].map(minute));
 assert.equal(refs.length,31);
 const controls=[],dates=refs.map((ref,i)=>{
  assert.equal(ref.length,6);
  assert.ok(ref.every((v,j)=>!j||v>ref[j-1]));
  const date=year+"-08-"+String(i+1).padStart(2,"0");
  const values=e=>keys.map(k=>e[k].utcMinute-Date.parse(date)/60000+180);
  const base=values(calculatePrayerEvents({...input,date}));
  const {rise,set,noon,dawn,isha}=solar(date);
  const trial=[Math.max(anchor+i+5,dawn),rise,noon,base[3],set,base[5]];
  const selected=trial.map((v,k)=>Math.abs(v-base[k])<=1?base[k]:v);
  assert.deepEqual(values(calculateMoscowTimetableTrial({date})),trial);
  assert.deepEqual(values(calculateMoscowTimetableTrial({date,mode:"retain-close"})),selected);
  controls.push([set+115,isha,base[5]].map(v=>Math.abs(v-ref[5])));
  return {date,base,trial,selected};
 });
 const scores={};
 for(const m of ["base","trial","selected"]){
  scores[m]=keys.map((key,j)=>{
   const errors=dates.map((d,i)=>Math.abs(d[m][j]-refs[i][j]));
   return {key,hits:[0,1,2,3].map(t=>errors.filter(e=>e<=t).length),worse:errors.filter((e,i)=>e>Math.abs(dates[i].base[j]-refs[i][j])).length};
  });
  console.log(year,m,scores[m].map(r=>r.hits[1]).join("/"),scores[m].map(r=>r.hits[3]).join("/"),scores[m].map(r=>r.worse).join("/"));
 }
 const alternatives=["july","quarter","point"].map((name,k)=>({name,hits:[0,1,2,3].map(t=>controls.filter(r=>r[k]<=t).length),worse:controls.filter(r=>r[k]>r[2]).length}));
 console.log(alternatives);
 rows.push({year,sha256,poster,digest:hash(JSON.stringify(dates)),scores,alternatives});
}
writeFileSync("site/calendar/review/aug71.json",JSON.stringify({keys,rows})+"\n");
