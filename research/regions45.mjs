import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc,calculateMoscowTimetableTrial as moscow} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
const root="test-data/private/swarm/regions45/";
function read(file,hash){
 const data=readFileSync(root+file,"utf8");
 if(hash)assert.equal(createHash("sha256").update(data).digest("hex"),hash);
 return data;
}
const minute=v=>parseInt(v)*60+Number(v.slice(-2));
const clocks=s=>["fajr","sunrise","dhuhr","asr","maghrib","isha"].map(k=>minute(s[k].time));
const score=(r,ref,before,after)=>{
 r.days++;
 for(let i=0;i<6;i++){
  const a=Math.abs(before[i]-ref[i]),b=Math.abs(after[i]-ref[i]);
  r.raw[i]+=+(a<=1);r.within[i]+=+(b<=1);r.lost[i]+=+(a<=1&&b>1);
  r.exact[i]+=+(b===0);r.rawExact[i]+=+(a===0);r.exactLost[i]+=+(a===0&&b!==0);
 }
};
const group=id=>({id,days:0,...Object.fromEntries(["raw","within","lost","exact","rawExact","exactLost"].map(k=>[k,Array(6).fill(0)]))});
const current=new Map(read("../../0.5.0/qatar/NPZJS.csv","8464b587f593c87d41a5528898edc29826548d911a22a6e00cb07ddfde83cc41").trim().split("\n").slice(1).map(l=>{
 const [date,...cells]=l.split(",");
 return [date,cells.slice(0,6).map(minute)];
}));
const doha=JSON.parse(read("doha.json","018f788fa3095d4eb35869b87cb6f0c8e09482d255963630c4270d9d5bc0cac5"));
const physical=new Map(read("sun.csv","a3cced03e1707a625337f6c037ba27089fab719ee2e0302be04add2659087bb5").trim().split("\n").map(line=>{
 const [date,...v]=line.split(",");
 return [date,v.map(Number)];
}));
assert.equal(physical.size,89);
const checks=[],rows=[];
for(const [id,latitude,longitude] of [["NPZJS",25.251557,51.564826],["map",25.2856,51.5264],["city",25.28545,51.53096]]){
 const full=group(id),evening=group(id+"Evening"),rounded=group(id+"Rounded");
 let duplicates=0;
 const check={id,peakSeconds:0,rounded:0,evening:0};
 for(const [date,target] of doha){
  if(current.has(date)){assert.deepEqual(current.get(date),target);duplicates++;continue;}
  const options={latitude,longitude,timezone:"Asia/Qatar",method:"qatar",date};
  const base=clocks(calc(options)),trial=clocks(calc({...options,regionalProfile:"doha"}));
  const pair=clocks(calc({...options,regionalProfile:"doha-evening"}));
  const unrounded=new SolarTime(new Date(date),options).sunset*60+180;
  const sunset=Math.ceil(unrounded)+2;
  const independent=physical.get(date)[checks.length];
  check.peakSeconds=Math.max(check.peakSeconds,+Math.abs(unrounded-independent).toFixed(8)*60);
  check.rounded+=+(Math.abs(Math.ceil(independent)+2-target[4])<=1);
  check.evening+=+(Math.abs(Math.round(independent)+3-target[4])<=1);
  assert.equal(target[5]-target[4],90);
  score(full,target,base,trial);score(evening,target,base,pair);
  score(rounded,target,base,[...trial.slice(0,4),sunset,sunset+90]);
 }
 assert.equal(duplicates,30);
 check.peakSeconds=+check.peakSeconds.toFixed(3);
 checks.push(check);
 rows.push(full,evening,rounded);
}
// Hold the solar date fixed. Swap the two declared Russian declination and
// summer-fraction policies only. Check own-year parity before transfer.
function reconstruct(date,rule){
 const point={latitude:55.741469,longitude:37.615561};
 const sun=new SolarTime(new Date(date),point);
 const rad=Math.PI/180,lat=point.latitude*rad;
 const noon=sun.transit*60+180;
 function arc(deg,h){
  const dec=deg*rad;
  const c=(Math.sin(h*rad)-Math.sin(lat)*Math.sin(dec))/(Math.cos(lat)*Math.cos(dec));
  return Math.acos(Math.max(-1,Math.min(1,c)))*4/rad;
 }
 const middle=(sun.solar.declination+sun.nextSolar.declination)/2;
 const morning=rule===2025?sun.solar.declination:middle;
 const evening=rule===2025?middle:sun.nextSolar.declination;
 const rise=arc(morning,-50/60),set=arc(evening,-50/60);
 const from=md=>(Date.parse(date)-Date.parse(date.slice(0,5)+md))/86400000;
 const x=rule===2025?Math.min(from("05-02"),-from("07-30"))/30:Math.floor(Math.min(from("04-26"),-from("08-05"))/3)/12;
 const f=.25+.05*Math.min(1,Math.max(0,x));
 return [noon-Math.min(arc(morning,-18),rise+.3*(1440-2*rise)),noon-rise-5,noon+5,
  sun.afternoon(1)*60+180,noon+set+5,noon+Math.min(arc(evening,-15),set+f*(1440-2*set))].map(Math.round);
}
for(const [year,path,hash] of [[2025,"ruRegion.csv","2e325e16b8db3c2d10e82b97af24a68d7dd08f6514dec995cb97d2a2d61b6343"],[2026,"ru2026.csv","9a251decc48f0f29e7ecba87056a5ad9afb8fb3a11ea4f5ea8c1a47877a82465"]]){
 const row=group("moscow"+year);
 for(const [i,l] of read(path,hash).trim().split("\n").entries()){
  const [date,...cells]=l.split(",");
  assert.equal(date,new Date(Date.UTC(year,0,1+i)).toISOString().slice(0,10));
  const own=clocks(moscow({date}));
  assert.deepEqual(own,reconstruct(date,year));
  score(row,cells.map(minute),own,reconstruct(date,4051-year));
 }
 assert.equal(row.days,365);rows.push(row);
}
const tnAll=group("kairouanAll"),tnSet=group("kairouanSet");
const hash=createHash("sha256");
for(const date of ["2024-03-20","2024-06-21","2024-09-23","2024-12-21"]){
 const [p,s]=["k","s"].map(prefix=>{
  const data=read(prefix+date+".json");hash.update(data);
  const x=JSON.parse(data).data;
  assert.ok(x.active&&x.delegation.id===630&&x.gouvernorat.id===357);
  assert.deepEqual([x.date,+x.lat,+x.lng],[date+" 00:00",35.677,10.097]);
  return x;
 });
 const ref=[p.sobh,s.lever,p.dhohr,p.aser,p.magreb,p.isha].map(minute);
 const point={latitude:35.677,longitude:10.097};
 const base=clocks(calc({...point,date,timezone:"Africa/Tunis",method:"tunisia"}));
 const solar=new SolarTime(new Date(date),point);
 const dip=Math.acos(6371000/(6371000+68))*180/Math.PI;
 const all=base.map((v,i)=>[0,1,4,5].includes(i)?Math.round(solar.hourAngle(-dip-([0,5].includes(i)?18:50/60),i>=4)*60)+60+2*(i===4):v);
 score(tnAll,ref,base,all);
 score(tnSet,ref,base,base.map((v,i)=>i===4?all[i]:v));
}
rows.push(tnAll,tnSet);
assert.equal(hash.digest("hex"),"e448d688e867f6e9f2f13692682d8407bc80c47c3de9d9b3435ebc210506132e");
writeFileSync(new URL("../site/calendar/review/regions45.json",import.meta.url),JSON.stringify({rows,checks},null,2)+"\n");
