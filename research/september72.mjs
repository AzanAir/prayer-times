// Apply the August rule to September before reading either September poster.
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
const predictions=[2023,2024].map(year=>{
 const anchor=solar(year+"-07-27").rise-115;
 return Array.from({length:30},(_,i)=>{
  const date=year+"-09-"+String(i+1).padStart(2,"0");
  const e=calculatePrayerEvents({...input,date});
  const base=keys.map(k=>e[k].utcMinute-Date.parse(date)/60000+180);
  const {rise,set,noon,dawn,isha}=solar(date);
  const trial=[Math.max(anchor+i+36,dawn),rise,noon,base[3],set,base[5]];
  const selected=trial.map((v,k)=>Math.abs(v-base[k])<=1?base[k]:v);
  return {date,base,trial,selected,isha};
 });
});
const digest=hash(JSON.stringify(predictions));
console.log(digest);
assert.equal(digest,"9bc6b595d94ebdd48297044220292a901eafdafc24d82b7921842901233019c3");
const rows=predictions.map(days=>{
 const year=+days[0].date.slice(0,4);
 const dir="test-data/private/swarm/moscow72/";
 const raw=readFileSync(dir+year+".txt","utf8");
 const poster=hash(readFileSync(dir+year+".jpg"));
 const lines=raw.trim().split("\n");
 assert.equal(lines.length,30);
 const ref=lines.map(line=>{
  assert.match(line,/^(?:[012]\d[0-5]\d ){5}[012]\d[0-5]\d$/);
  const a=line.split(" ").map(s=>60*Number(s.slice(0,2))+Number(s.slice(2)));
  assert.ok(a.every((v,i)=>v<1440&&(!i||v>a[i-1])));
  return a;
 });
 const scores={};
 for(const mode of ["base","trial","selected"]){
  scores[mode]=keys.map((key,j)=>{
   const errors=days.map((r,i)=>Math.abs(r[mode][j]-ref[i][j]));
   return {key,hits:[0,1,2,3].map(t=>errors.filter(e=>e<=t).length),worse:errors.filter((e,i)=>e>Math.abs(days[i].base[j]-ref[i][j])).length};
  });
  console.log(year,mode,scores[mode].map(s=>s.hits.join("/")+":"+s.worse).join(" "));
 }
 const alternativeIsha={
  hits:[0,1,2,3].map(t=>days.filter((r,i)=>Math.abs(r.isha-ref[i][5])<=t).length),
  worse:days.filter((r,i)=>Math.abs(r.isha-ref[i][5])>Math.abs(r.base[5]-ref[i][5])).length
 };
 console.log("alternative Isha",alternativeIsha);
 return {year,days:days.length,sha256:hash(raw),poster,scores,alternativeIsha};
});
for(const [i,{year,sha256,poster}] of rows.entries()){
 assert.equal(sha256,["220c4e945d2743eed8902d95fd38841c7bdfc1ae89aa36b5916be41bb16fdc9c","79d1c0cdf5d45ea081840e8ca3a3cd64b00202d5d858ae4e8b54a4d1d3cbf96b"][i]);
 assert.equal(poster,["3ba297fc898183474af7b8a19fd73afeec8c07344ddce2737f59c426bc564932","da0cf4e63054d3f038aa3f7284fb6072aab5eb48fcda332441e8f1eb5f7fea04"][i]);
 const independent=readFileSync("test-data/private/swarm/moscow72/independent"+String(year).slice(-2)+".txt","utf8").trim().split("\n");
 assert.equal(independent.length,30);
 assert.equal(hash(independent.map((line,j)=>{
  assert.equal(line.slice(0,11),predictions[i][j].date+" ");
  return line.slice(11);
 }).join("\n")+"\n"),sha256);
 for(const d of predictions[i])for(const mode of ["reconstruction","retain-close"]){
  const events=calculateMoscowTimetableTrial({date:d.date,mode});
  assert.deepEqual(keys.map(k=>events[k].utcMinute-Date.parse(d.date)/60000+180),mode==="reconstruction"?d.trial:d.selected);
 }
}
const engine=hash(JSON.stringify(predictions.flat().map(({date,base,trial,selected})=>({date,base,trial,selected}))));
writeFileSync("site/calendar/review/september72.json",JSON.stringify({keys,digest,engine,rows})+"\n");
