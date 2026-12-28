// Retrospective local reconstruction. Raw Russian profile results remain separate.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculatePrayerEvents,calculateMoscowTimetableTrial} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const point={latitude:55.741469,longitude:37.615561,timezone:"Europe/Moscow",method:"russia"};
const lines=f=>readFileSync(process.argv[2]+"/"+f+".csv","utf8").trim().split(/\r?\n/);
const physical=new Map(lines("rujpl").map(l=>{const [date,...v]=l.split(",");return [date,v.map(Number)]}));
assert.equal(physical.size,730);
const source=y=>"https://t.me/DUM_RF/"+y;
const links={
 2020:["https://www.mihrab.ru/news/232-raspisanie-namazov-na-ramadan-2020"],
 2021:["https://dumrf.ru/img/ramadan2021/ramadan2021time.pdf"],
 2025:[4046,4187,4316,4369,4451,4597,4699,4833].map(source),
 2026:[4921,4973,5092,5231,5312,5415,5479,5573,5650,5756,5846,5933].map(source)
};
const counts=()=>keys.map(()=>[0,0,0]);
const make=(id,modern)=>({id,days:0,baseline:counts(),events:counts(),baselineLimits:keys.map(()=>[0,0]),trialLimits:keys.map(()=>[0,0]),...(modern?{geometry:counts()}:{}),
 lost:0,gained:0,exactLost:0,exactGained:0,misses:[]});
function add(e,d){
 assert.ok(Number.isInteger(d));
 e[0]++;e[1]+=Number(!d);e[2]+=Number(Math.abs(d)<=1);
}
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
// Retain the failed transfer before the 2025 variant was derived.
function summerTransfer(date){
 const s=new SolarTime(new Date(date),point);
 const rad=Math.PI/180,phi=point.latitude*rad;
 const middle=(s.solar.declination+s.nextSolar.declination)/2;
 const day=md=>(Date.parse(date)-Date.parse("2025-"+md))/86400000;
 const steps=Math.max(0,Math.min(12,Math.floor(day("04-26")/3),Math.floor(-day("08-05")/3)));
 function twilight(declination,angle,fraction,sign){
  const dec=declination*rad;
  const arc=h=>Math.acos(Math.max(-1,(Math.sin(-h*rad)-Math.sin(phi)*Math.sin(dec))/
    (Math.cos(phi)*Math.cos(dec))))*4/rad;
  const half=arc(50/60);
  return Math.round(s.transit*60+180+sign*Math.min(arc(angle),half+fraction*(1440-2*half)));
 }
 return [twilight(middle,18,.30,-1),twilight(s.nextSolar.declination,15,(60+steps)/240,1)];
}
const output=[],overlap=new Map();
for(const [file,start,n,sha] of [
 ["moscow20","2020-04-24",30,"beb7ac0fdf1bfaff58f78f50cad308af7920eebb9b518f2c71d20b1b8c7d6f85"],
 ["moscow21","2021-04-13",30,"8d5912f0372000bdd4cd522dc3dc037662bc02e744cdc1543712369f8870148c"],
 ["ruRegion","2025-01-01",365,"2e325e16b8db3c2d10e82b97af24a68d7dd08f6514dec995cb97d2a2d61b6343"],
 ["ru2025","2025-05-01",245,"0612f39fd7f9a5ab7b0dde8b3dedf3cdc1fdc8c80abeb027907917203057f22d"],
 ["ru2026","2026-01-01",365,"9a251decc48f0f29e7ecba87056a5ad9afb8fb3a11ea4f5ea8c1a47877a82465"]
]){
 const year=start.slice(0,4),modern=year>="2025",rows=lines(file);
 assert.equal(rows.length,n);
 assert.equal(createHash("sha256").update(rows.join("\n")+"\n").digest("hex"),sha);
 if(year==="2026"){
   const nine=rows.filter(l=>!["01","02","09"].includes(l.slice(5,7)));
   assert.deepEqual(nine,lines("ruannual"));
 }
 const region=file==="ruRegion";
 if(region){
   assert.deepEqual(rows.slice(120),lines("ru2025"));
   rows.length=120; // Only the four previously unseen months add observations.
 }
 const study=make((region?"ruWinter":"ruTrial")+year,modern);
 study.sources=region?["https://www.dummo.ru/files/praytime2025.pdf"]:links[year];
 study.first=start;
 const control=make("ruCheck"+year,true);
 if(year==="2026")study.shared=keys.map(()=>0);
 for(const [j,l] of rows.entries()){
   const [date,...hours]=l.split(",");
   assert.equal(date,new Date(Date.parse(start)+j*86400000).toISOString().slice(0,10));
   assert.equal(hours.length,6);
   const target=hours.map(t=>{assert.match(t,/^\d\d?:[0-5]\d$/);return minute(t)});
   assert(target.every((v,i)=>v<1440&&(!i||v>target[i-1])));
   const md=date.slice(5);
   if(year==="2025"){
     overlap.set(md,target);
     if(!region&&md<"09-01"){
       const transfer=study.summerTransfer??=[[0,0,0],[0,0,0]];
       summerTransfer(date).forEach((value,i)=>add(transfer[i],value-target[i*5]));
     }
   }
   if(year==="2026"&&overlap.has(md))
     target.forEach((v,i)=>study.shared[i]+=Number(v===overlap.get(md)[i]));
   const base=calculatePrayerEvents({...point,date}),trial=calculateMoscowTimetableTrial({date});
   assert.deepEqual(trial.asr,base.asr);
   assert.equal(trial.fajr.utcMinute-trial.imsak.utcMinute,10);
   const extra=year==="2026"?["01","02","09"].includes(md.slice(0,2)):year==="2025"&&md>="09-01";
   for(const group of extra?[study,control]:[study]){
    group.days++;
    keys.forEach((key,i)=>{
      assert.equal(trial[key].dayOffset,0);
      const old=minute(base[key].time)-target[i],d=minute(trial[key].time)-target[i];
      add(group.baseline[i],old);add(group.events[i],d);
      for(const limit of [2,3]){
        group.baselineLimits[i][limit-2]+=Number(Math.abs(old)<=limit);
        group.trialLimits[i][limit-2]+=Number(Math.abs(d)<=limit);
      }
      if(modern)add(group.geometry[i],minute(trial[key].time)-Math.round(physical.get(date)[i]));
      if(Math.abs(d)>1)group.misses.push([date,key,d]);
      group.lost+=+(Math.abs(old)<=1&&Math.abs(d)>1);
      group.gained+=+(Math.abs(old)>1&&Math.abs(d)<=1);
      group.exactLost+=+(old===0&&d!==0);
      group.exactGained+=+(old!==0&&d===0);
    });
   }
   study.last=date;
 }
 output.push(study);
 if(control.days)output.push(control);
}
for(const s of output)console.log(s.id,s.days,s.events.map(e=>e[2]).join("/"),s.gained,s.lost,s.exactLost,s.events.reduce((a,e)=>a+e[1],0),s.geometry?.map(e=>e[2]).join("/"),s.misses.slice(0,3));
writeFileSync(new URL("../site/calendar/review/moscow-timetable.json",import.meta.url),JSON.stringify(output,null,2)+"\n");
