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
const months=["2023-01","2023-12","2024-12"];
const forecasts=months.map(month=>Array.from({length:31},(_,i)=>{
 const date=month+"-"+String(i+1).padStart(2,"0");
 const e=calculatePrayerEvents({...input,date});
 const base=keys.map(k=>e[k].utcMinute-Date.parse(date)/60000+180);
 const prediction=modern=>{
  const {rise,set,noon,dawn,isha}=solar(date,modern);
  return [dawn,rise,noon,base[3],set,isha];
 };
 const winter=prediction(true),autumn=prediction(false);
 autumn[5]=base[5];
 const retained=winter.map((v,k)=>Math.abs(v-base[k])<=1?base[k]:v);
 return {date,base,autumn,winter,retained};
}));
console.log(hash(JSON.stringify(forecasts)));
assert.equal(hash(JSON.stringify(forecasts)),"df6e735abe9725f704d2e54397f06ccef40ed30e22e867ed4c2abbd9d15b26a9");
const root="test-data/private/swarm/moscow77/";
const sources=[
 ["jan23",880,"3627464a64600166deb0c39efe490759d36da2b39282dc6d52f6b4c02aacfb5f"],
 ["dec24",3458,"e9f412d820d5858a7cfe5ac29ada098cb42e62ce8800fb1677efcd2a9b70de6d"],
 ["dec23",2161,"618d6597bc6db4ba89bf1212430ff9cf49550855ea93e93cb5fe955e1f3c0a74"],
];
const rows=sources.map(([file,id,pin])=>{
 const raw=readFileSync(root+file+".txt","utf8");
 assert.equal(hash(raw),pin);
 assert.equal(raw,readFileSync(root+"independent-"+file+".txt","utf8"));
 const month="20"+file.slice(-2)+(file.startsWith("jan")?"-01":"-12");
 const days=forecasts[months.indexOf(month)];
 const refs=raw.trim().split("\n").map(line=>line.split(" ").map(v=>{
  assert.match(v,/^([01]\d|2[0-3])[0-5]\d$/);
  return Number(v.slice(0,2))*60+Number(v.slice(2));
 }));
 assert.equal(days.length,refs.length);
 for(const r of refs)assert.ok(r.length===6&&r.every((v,i)=>!i||v>r[i-1]));
 for(const d of days){
  d.selected=month.endsWith("01")?d.retained:d.autumn;
  for(const mode of ["retain-close","reconstruction"]){
   const e=calculateMoscowTimetableTrial({date:d.date,mode});
   assert.deepEqual(keys.map(k=>e[k].utcMinute-Date.parse(d.date)/60000+180),d.selected,d.date);
  }
 }
 const scores={};
 for(const model of ["base","autumn","winter","retained","selected"]){
  scores[model]=keys.map((_,k)=>{
   const errors=days.map((d,i)=>Math.abs(d[model][k]-refs[i][k]));

   const worse=days.filter((d,i)=>errors[i]>Math.abs(d.base[k]-refs[i][k])).length;
   return {hits:[0,1,2,3].map(n=>errors.filter(e=>e<=n).length),worse,max:Math.max(...errors)};
  });
  console.log(month,model,scores[model].map(s=>s.hits.slice(0,2).join("/")+"w"+s.worse+"m"+s.max).join(" "));
 }
 const misses=days.flatMap((d,i)=>d.selected.flatMap((v,k)=>Math.abs(v-refs[i][k])>1?[{date:d.date,key:keys[k],delta:v-refs[i][k]}]:[]));
 return {month,misses,url:"https://t.me/DUM_RF/"+id,pin,image:hash(readFileSync(root+file+".jpg")),days:days.length,engine:hash(JSON.stringify(days.map(r=>r.selected))),scores};
});

const jpl=JSON.parse(readFileSync(root+"jpl.json"));
assert.equal(Object.keys(jpl).length,155);
const solarCheck=keys.map((key,i)=>{
 const differences=forecasts.flat().map(({date,selected})=>Math.abs(selected[i]-jpl[date][i]));
 return {key,exact:differences.filter(v=>v<0.5).length,peakSeconds:Math.ceil(Math.max(...differences)*600)/10};
});
const noon=[];
for(const [year,file,pin] of [
 [2023,"moscow77/dec23.txt",sources.find(s=>s[0]==="dec23")[2]],
 [2024,"moscow77/dec24.txt",sources.find(s=>s[0]==="dec24")[2]],
 [2025,"regions45/ruRegion.csv","2e325e16b8db3c2d10e82b97af24a68d7dd08f6514dec995cb97d2a2d61b6343"],
 [2026,"regions45/ru2026.csv","9a251decc48f0f29e7ecba87056a5ad9afb8fb3a11ea4f5ea8c1a47877a82465"]
]){
 const raw=readFileSync("test-data/private/swarm/"+file);
 assert.equal(hash(raw),pin);
 const errors=raw.toString().trim().split("\n").slice(-31).map((line,i)=>{
  const date=year+"-12-"+String(i+1).padStart(2,"0");
  if(year>=2025)assert.equal(line.slice(0,10),date);
  const t=line.replaceAll(":","").split(/[, ]/).at(-4);
  const ref=60*Number(t.slice(0,2))+Number(t.slice(2));
  const local=calculateMoscowTimetableTrial({date}).dhuhr.utcMinute-Date.parse(date)/60000+180;
  return {date,value:local-ref,solar:jpl[date][2]-ref,gap:Math.abs(local-jpl[date][2])};
 });
 const measures=delta=>[0,1,2,3].map(n=>errors.filter(e=>Math.abs(e.value+delta)<=n).length);
 noon.push({year,current:measures(0),later:measures(1),lost:errors.filter(e=>e.value===0).length,
  peakSeconds:Math.ceil(Math.max(...errors.map(e=>e.gap))*600)/10,
  outside:errors.filter(e=>Math.abs(e.value)>1).map(e=>[e.date,e.value,Number(e.solar.toFixed(3))])});
}
console.log(solarCheck,noon);
rows.sort((a,b)=>a.month.localeCompare(b.month));
writeFileSync("site/calendar/review/moscow77.json",JSON.stringify({keys,rows,solarCheck,noon})+"\n");
