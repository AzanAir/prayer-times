import {readFileSync as read, writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
import {calendarPoint} from "./calendar-point.mjs";
import {byCode} from "./continent-groups.mjs";
const json=p=>JSON.parse(read(p));
const get=p=>json("../site/calendar/review/"+p+".json");
const archive=json(process.argv[2]);
const points=new Map(json("../../location-catalog/locations.json").map(p=>[p.id,p]));
const published=get("moving-sun").groups;
const revised=new Set(get("annual-clock-refresh").sites.map(s=>s.id));
const verified=get("verified-clocks");
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const difference=(a,b)=>(a-b+2160)%1440-720;
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
function estimate(noons){
 if(noons.length!==3)return 0;
 const x=noons.slice().sort((a,b)=>a-b)[1];
 return Math.abs(x)>=2&&Math.abs(x)<=5&&noons.every(n=>Math.abs(x-n)<=1)?x:0;
}
const zeros=()=>keys.map(()=>[0,0,0,0]);
const bucket=()=>({days:0,changed:0,base:zeros(),gain:zeros(),loss:zeros(),shifts:{}});
const result={keys,residuals:[],rolling:{world:bucket(),AS:bucket(),sites:{}},year:{world:bucket(),AS:bucket(),sites:{}},monthly:{world:bucket(),AS:bucket(),sites:{}}};
for(const [id,r] of Object.entries(archive)){
 const p=calendarPoint(points,{id,url:id==="NMV5Q"?"https://namazvakitleri.diyanet.gov.tr/en-US/16010/":r.url});
 const rows=revised.has(id)?r.current:r.old;
 const periods=verified.sites.find(s=>s.id===id)?.periods??[];
 const stats=rows.map(([date,...clocks])=>{
  const shift=periods.find(s=>date>=s.start&&date<=s.end)?.shift??0;
  const trial=calc({...p,date,diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition:"moving-sun"});
  const errors=keys.map((k,i)=>difference(minute(clocks[i])-shift,minute(trial[k].time)));
  return {date,errors};
 });
 assert.ok(stats.every(({date},i)=>date.startsWith("2027-")&&(!i||stats[i-1].date<date)));
 if(byCode[p.countryCode]==='AS'){
  const outside=keys.map((_,j)=>stats.filter(s=>Math.abs(s.errors[j])>1).length);
  if(outside[0]||outside[5])result.residuals.push({id,city:p.city,outside});
 }
 for(const mode of ['year','monthly','rolling']){
  const t=result[mode];
  let prev='',noons=[],v=0,lastDate;
  for(const {date,errors} of stats){
   const period=date.slice(0,mode==='monthly'?7:4);
   if(mode==='rolling'&&prev&&Date.parse(date)-lastDate!==86400e3)noons=[];
   lastDate=Date.parse(date);
   if(period!==prev){prev=period;noons=[];v=0;}
   if(mode==='rolling')v=estimate(noons);
   const targets=[t.world];
   if(byCode[p.countryCode]==='AS')targets.push(t.AS);
   if(v)targets.push(t.sites[id]??={city:p.city,...bucket()});
   for(const a of targets){
    a.days++;
    if(v){a.changed++;a.shifts[v]=(a.shifts[v]??0)+1;}
   }
   for(const [j,err] of errors.entries()){
    for(let n=0;n<4;n++){
     const was=Math.abs(err)<=n,now=Math.abs(err-v)<=n;
     for(const a of targets){
      a.base[j][n]+=+was;
      a.gain[j][n]+=+(!was&&now);
      a.loss[j][n]+=+(was&&!now);
     }
    }
   }
   if(mode==='rolling'&&noons.length===3)noons.shift();
   if(noons.length<3){
    noons.push(errors[2]);
    v=estimate(noons);
   }
  }
 }
}
for(const t of [result.year,result.monthly,result.rolling]){
 for(const k of ['AS','world'])assert.deepEqual(t[k].base,published[k].direct);
 for(const [id,s] of Object.entries(t.sites))console.log(id,s.city,s.days,s.shifts,s.gain.map(r=>r[1]),s.loss.map(r=>r[1]),s.loss.map(r=>r[0]));
}
writeFileSync('../site/calendar/review/three-noons.json',JSON.stringify(result)+'\n');
