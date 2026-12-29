// Inputs: three ministry GMT schedules, 2026-10 through 2026-12. Never execute provider JS.
import {readFileSync,writeFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents,calculateMoroccoTimetableTrial,fitMoroccoHorizon} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
const hashes=["426bec493cc934558c118051b443696734cba27ab4a1a2e7ebabccf117f62b3c","17f3372351fc53c1bcf22d0bb32ffee5b0e13592c8e0950b6710a5150a63c9eb","6616d96c807331cfd1fb720b036b83d79b57c402f7dcc2ce8962afca1e388f69"];
const tables=hashes.map((hash,i)=>{
 const text=readFileSync(process.argv[i+2],"utf8");
 assert.equal(createHash("sha256").update(text).digest("hex"),hash);
 const m=JSON.parse(text.match(/\.push\((.*)\);\s*$/)[1]);
 assert.deepEqual([m.annee,m.mois,m.fuseau,m.cols],[2026,i+10,"GMT",["Fajr","Chorouq","Dhuhr","Asr","Maghrib","Ishae"]]);
 return m;
});
// HCP Morocco, table 2-1, p.30. West longitude and north latitude in degrees and minutes.
const stations=[
 ["أكادير",9,34,30,23,18],["الحسيمة",3,50,35,11,12.05],["بني ملال",6,24,32,22,468],
 ["الدار البيضاء",7,40,33,34,56],["الداخلة",15,56,23,43,10],["الرشيدية",4,24,31,56,1037.2],
 ["الصويرة",9,47,31,31,7.14],["فاس",4,58,33,55,569.33],["إفران",5,10,33,30,1663.75],
 ["القنيطرة",6,36,34,18,5],["العيون",13,13,27,10,63],["العرائش",6,8,35,11,46.7],
 ["مراكش",8,2,31,37,463.53],["مكناس",5,32,33,53,548.16],["ميدلت",4,44,32,41,1508],
 ["الناظور",2,55,35,9,6.92],["ورزازات",6,54,30,56,1136],["وجدة",1,56,34,47,465.09],
 ["الرباط - سلا",6,46,34,3,75.28],["آسفي",9,14,32,17,43],["طنجة",5,54,35,43,15.4],
 ["تازة",4,0,34,13,509.22],["تطوان",5,20,35,35,5]
];
const minute=v=>parseInt(v)*60+Number(v.slice(-2));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>keys.map(()=>({hits:[0,0,0,0],loss:[0,0,0,0]}));
// Estimate the interval of angles consistent with seven rounded observations.
function intervals(rows,latitude,longitude,evening){
 const lower=[],upper=[];
 for(const {date,times} of rows){
  const sun=new SolarTime(new Date(date),{latitude,longitude});
  const printed=minute(times[evening?4:1]);
  const clock=x=>60*sun.hourAngle(-50/60-x,evening)+(evening?1.8:-1);
  if(Math.min(clock(0),clock(3))>printed+0.5||Math.max(clock(0),clock(3))<printed-0.5)return null;
  const inverse=m=>{
   let lo=0,hi=3;
   for(let j=0;j<40;j++){
    const x=(lo+hi)/2;
    if((clock(x)<m)===evening)lo=x;else hi=x;
   }
   return (lo+hi)/2;
  };
  lower.push(inverse(printed+(evening ? -0.5 : 0.5)));
  upper.push(inverse(printed+(evening ? 0.5 : -0.5)));
 }
 const lo=Math.max(...lower),hi=Math.min(...upper);
 return lo<hi?[lo,hi]:null;
}
const result={unmatched:[],sites:[]},independent=[];
for(const [name,w,wm,n,nm,height] of stations){
 const matches=tables.map(t=>t.villes.filter(v=>v.n===name));
 if(matches.every(a=>a.length===0)){result.unmatched.push(name);continue;}
 assert.ok(matches.every(a=>a.length===1&&a[0].c===matches[0][0].c));
 const latitude=n+nm/60,longitude=-w-wm/60;
 const dip=Math.acos(6371000/(6371000+height))*180/Math.PI;
 const timetable=matches.flatMap(([v],i)=>v.h.map((times,d)=>({date:new Date(Date.UTC(2026,9+i,d+1)).toISOString().slice(0,10),times})));
 independent.push({name,latitude,longitude,rows:timetable});
 const observations=timetable.slice(0,7).map(({date,times})=>({date,sunriseGMT:times[1],maghribGMT:times[4]}));
 const moroccoHorizon=fitMoroccoHorizon({latitude,longitude,observations});
 const angles=[false,true].map(e=>intervals(timetable.slice(0,7),latitude,longitude,e));
 const row={name,height,days:0,base:empty(),elevation:empty(),weekly:empty(),unguarded:empty(),interval:empty(),fit:angles.map(Boolean)};
 for(const {date,times} of timetable.slice(7)){
  assert.equal(date,new Date(Date.UTC(2026,9,row.days+8)).toISOString().slice(0,10));
  const options={date,latitude,longitude,method:"morocco",timezone:"Africa/Casablanca"};
  const base=calculatePrayerEvents(options);
  const elevation=calculatePrayerEvents({...options,moroccoHorizon:{east:dip,west:dip}});
  const unguarded=calculatePrayerEvents({...options,moroccoHorizon});
  const weekly=calculateMoroccoTimetableTrial({date,latitude,longitude,observations});
  const interval={...weekly};
  const sun=new SolarTime(new Date(date),options);
  for(const [j,key] of ["sunrise","maghrib"].entries()){
   if(!angles[j])continue;
   const [low,high]=angles[j].map(d=>Math.round(60*sun.hourAngle(-50/60-d,j===1)+(j?1.8:-1)));
   if(low===high)interval[key]={utcMinute:Date.parse(date)/60000+low};
  }
  keys.forEach((key,i)=>{
   const target=Date.parse(date)/60000+minute(times[i]);
   const original=Math.abs(base[key].utcMinute-target);
   for(const [model,events] of Object.entries({base,elevation,weekly,unguarded,interval})){
    if(i!==1&&i!==4)assert.deepEqual(events[key],base[key]);
    const diff=Math.abs(events[key].utcMinute-target);
    for(let k=0;k<4;k++){
     row[model][i].hits[k]+=+(diff<=k);
     row[model][i].loss[k]+=+(diff>k&&original<=k);
    }
   }
  });
  row.days++;
 }
 assert.equal(row.days,85);
 result.sites.push(row);
}
console.log(result.unmatched,result.sites.length);
for(const model of ["base","elevation","weekly","unguarded","interval"])console.log(model,keys.map((_,i)=>["hits","loss"].map(field=>[0,1].map(k=>result.sites.reduce((v,r)=>v+r[model][i][field][k],0)))));
const solar=JSON.parse(execFileSync(process.argv[5]??"python3",["-B","research/ma45.py"],{input:JSON.stringify(independent)}));
for(const r of result.sites)r.ephem=solar[r.name];
console.log("PyEphem", [0,1].map(i=>result.sites.reduce((v,r)=>v+r.ephem[i][1],0)));
writeFileSync("site/calendar/review/ma45.json",JSON.stringify(result)+"\n");
