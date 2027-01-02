// Fixed 2027 private archive. Never download or modify calendar rows.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
import {missingModelDawn,experimentalMinutes} from "../dist/turkey.js";
const hash=b=>createHash("sha256").update(b).digest("hex");
const read=file=>JSON.parse(readFileSync(file));
const bytes=readFileSync("test-data/private/swarm/paired6/diyanet-2027.json");
assert.equal(hash(bytes),"8de6a5bf3ba0acf3199c13232d509a446174efa9c065f1737a5d5caba5a86390");
const archive=JSON.parse(bytes);
const review="site/calendar/review/";
const ref=read(review+"world62-3.json");
const points=new Map(read("../location-catalog/locations.json").map(p=>[p.id,p]));
const revised=new Set(read(review+"annual-clock-refresh.json").sites.map(s=>s.id));
const keys=ref.keys;
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const options={
 "3PTX2":[["CityHall",54.7716032,56.027098,"https://prav.io/refs/addresses/categories/adm/bashkortostan/ufa/administraciya-ufa-prospekt-oktyabrya-120"],
  ["SPbU",54+44/60+35/3600,55+58/60+4/3600,"https://pureportal.spbu.ru/files/84922254/Sbornik_XV_Bolshogo_geograficheskogo_festivalya_compressed.pdf#page=370"],
  ["LE",54+44/60,55+58/60,"https://www.en.herbariumle.ru/?id=909&t=toponyms"],
  ["Air",54+45/60,55+58/60,"https://mgmtmo.ru/edumat/monitoring/zagr_atm_2020.pdf#page=216"]],
 "W4RQX":[["MosRegData",55.5495977,38.2729613,"https://mosregdata.ru/card/settlement/one/28"],
  ["MojGorod",55+34/60,38+14/60,"https://mojgorod.ru/moskovsk_obl/ramenskoje/index.html"],
  ["FotoPlaneta",55+34/60+13/3600,38+13/60+58/3600,"https://foto-planeta.com/np/7030/ramenskoe.html"],
  ["Time",55+34/60+.8/3600,38+13/60+49.1/3600,"https://time-in.ru/coordinates/ramenskoye"]],
 "VG6LA":[["MojGorod",66+5/60,76+41/60,"https://www.mojgorod.ru/janao/novyurengoj/index.html"],
  ["XRAS",66.0739,76.50,"https://xras.ru/weather/station/novyj_urengoj"]]
};
const rows=[];
const threshold=(date,longitude)=>{
 const day=Date.parse(date)/86400000-1;
 let lo=45,hi=70;
 for(let i=0;i<42;i++){
  const m=(lo+hi)/2;
  if(missingModelDawn(day,m,longitude))hi=m;else lo=m;
 }
 return +hi.toFixed(7);
};
const chosen={"3PTX2":"CityHall",W4RQX:"MosRegData"};
const distance=(p,lat,lon)=>{
 const rad=Math.PI/180;
 const half=(v)=>Math.sin(v*rad/2)**2;
 return +(12742*Math.asin(Math.sqrt(half(lat-p.latitude)+half(lon-p.longitude)*Math.cos(lat*rad)*Math.cos(p.latitude*rad)))).toFixed(3);
};
for(const [id,variants] of Object.entries(options)){
 const p=points.get(id);
 const source=ref.exceptions.find(s=>s.id===id);
 assert.equal(source.corrected,0);
 const days=archive[id][revised.has(id)?"current":"old"];
 assert.equal(days.length,365);
 const baseline=[],original=[];
 const alt=variants.find(v=>v[0]===chosen[id]);
 const controls=alt?[["seasonal",alt[1],alt[2],alt[3]],["widen",alt[1],alt[2],alt[3]],["paired",alt[1],alt[2],alt[3]],["twilight",alt[1],alt[2],alt[3]],["retain",alt[1],alt[2],alt[3]],["latitude",alt[1],p.longitude],["longitude",p.latitude,alt[2]]]:[];
 for(const [label,latitude,longitude,url,diyanetDawnTransition] of [["base",p.latitude,p.longitude],["autumn",p.latitude,p.longitude,null,"autumn-retain-close"],...variants,...controls,...(alt?variants.slice(1).map(([v,a,b,u])=>["seasonal-"+v,a,b,u]):[])]){
  const predictions=createHash("sha256");
  const changed=keys.map(()=>0);
  let firstMissing=null;
  const scores=keys.map(key=>({key,worse:0,counts:[0,0,0,0],lost:[0,0,0,0],gained:0,min:Infinity,max:-Infinity}));
  for(const [i,[date,...clocks]] of days.entries()){
   assert.equal(Date.parse(date),Date.UTC(2027,0,i+1));
   const day=Date.parse(date)/86400000;
   if(!firstMissing&&missingModelDawn(day,latitude,longitude))firstMissing=date;
   const opts={...p,date,latitude,longitude,diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition};
   const e=calc(opts);
   const values=keys.map(k=>e[k]);
   if(label==="base")original.push(values);
   if(label.startsWith("seasonal")){
    let sun;
    if(!missingModelDawn(day,p.latitude,p.longitude))
      sun=experimentalMinutes(day,p.latitude,p.longitude,false,"solar-16");
    for(const k of [0,5])if(sun&&sun[k]===original[i][k].utcMinute)values[k]=original[i][k];
   }
   if(label==="widen"||label.startsWith("seasonal")){
    values.splice(1,4,...original[i].slice(1,5));
    if(values[0].utcMinute>original[i][0].utcMinute)values[0]=original[i][0];
    if(values[5].utcMinute<original[i][5].utcMinute)values[5]=original[i][5];
   }
   if(label==="paired"||label==="twilight"){
    const morning=values[0].utcMinute-original[i][0].utcMinute;
    const night=values[5].utcMinute-original[i][5].utcMinute;
    if(label==="paired"&&morning*night>=0)values.splice(0,6,...original[i]);
    else values.splice(1,4,...original[i].slice(1,5));
   }
   if(label==="retain")for(let j=0;j<6;j++){
    if(Math.abs(original[i][j].utcMinute-values[j].utcMinute)<=1)values[j]=original[i][j];
   }
   assert.ok(values.every((v,k)=>!k||v.utcMinute>values[k-1].utcMinute));
   predictions.update(JSON.stringify([date,values.map(v=>v.utcMinute)]));
   if(label==="base")baseline.push([]);
   for(const [k,s] of scores.entries()){
    const signed=(minute(values[k].time)-minute(clocks[k])+2160)%1440-720;
    const err=Math.abs(signed);
    if(label==="base")baseline[i].push(err);
    changed[k]+=+(values[k].utcMinute!==original[i][k].utcMinute);
    for(let t=0;t<=3;t++){
     s.counts[t]+=+(err<=t);
     s.lost[t]+=+(err>t&&baseline[i][k]<=t);
    }
    s.worse+=+(err>baseline[i][k]);
    s.gained+=+(baseline[i][k]>3&&err<=3);
    s.min=Math.min(s.min,signed);s.max=Math.max(s.max,signed);
   }
  }
  if(label==="base")assert.deepEqual(scores.map(s=>s.counts[3]),source.reviewed);
  rows.push({id,label,latitude,longitude,url,km:distance(p,latitude,longitude),firstMissing,northThreshold:threshold(firstMissing,longitude),changed,scores,digest:predictions.digest("hex")});
 }
}
for(const r of rows)console.log(r.id,r.label,r.firstMissing,r.scores.map(s=>s.counts[3]).join(" "),r.scores.reduce((a,s)=>a+s.lost[0],0),r.scores.reduce((a,s)=>a+s.lost[1],0),r.scores.reduce((a,s)=>a+s.worse,0));
writeFileSync(review+"ufa63.json",JSON.stringify({year:2027,keys,rows},null,2)+"\n");
