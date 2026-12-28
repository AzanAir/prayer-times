import {readFileSync as read,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
import {calendarPoint} from "./calendar-point.mjs";
import {solar} from "./summer-trial.mjs";
import {byCode} from "./continent-groups.mjs";
import {offsetResolver} from "../dist/timezone.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const json=(p,hash)=>{
 const data=read(p);
 if(hash)assert.equal(createHash("sha256").update(data).digest("hex"),hash);
 return JSON.parse(data);
};
const review=name=>json("site/calendar/review/"+name+".json");
const all=new Map(json("../location-catalog/locations.json").map(p=>[p.id,p]));
assert.equal(all.size,8490);
const samples=json(process.argv[2],"4f624c482dbd48a141c1d2caa068151d759e68366e5fe0f24823666bf289959d");
const archive=json(process.argv[3],"8de6a5bf3ba0acf3199c13232d509a446174efa9c065f1737a5d5caba5a86390");
const refreshed=new Set(review("annual-clock-refresh").sites.map(s=>s.id));
const verified=review("verified-clocks");
const scores=()=>keys.map(()=>({before:[0,0,0,0],after:[0,0,0,0],gain:[0,0,0,0],loss:[0,0,0,0]}));
function score(r,a,b){
 for(let i=0;i<4;i++){
  const old=a<=i,now=b<=i;
  r.before[i]+=+old;r.after[i]+=+now;
  r.gain[i]+=+(!old&&now);r.loss[i]+=+(old&&!now);
 }
}
const result={keys,affected:{},years:[],sites:{},oceania:scores(),physical:scores(),days:0};
const offsets=new Map();
for(const p of all.values()){
 if(!offsets.has(p.timezone))offsets.set(p.timezone,offsetResolver(p.timezone));
 const offset=offsets.get(p.timezone);
 for(let d=0;d<365;d++){
  const t=Date.UTC(2027,0,1)/60000+1440*d;
  const noon=t+Math.round(720-4*p.longitude);
  if(p.longitude<0&&noon+offset(noon)>=t+1440)result.affected[p.id]=(result.affected[p.id]??0)+1;
 }
}
assert.deepEqual(result.affected,{"7VBM8":365,"3FG7R":365});
const options={diyanetProfile:"world",polar:"seasonal"};
for(const [id,years] of Object.entries(samples)){
 const p=all.get(id),offset=offsets.get(p.timezone);
 for(const [year,{rows,missing}] of Object.entries(years)){
  const digest=createHash("sha256"),events=scores();
  assert.equal(rows.length+missing.length,(Date.UTC(+year+1,0,1)-Date.UTC(+year,0,1))/86400000);
  assert.deepEqual(missing,id==="7VBM8"&&year==="2011"?["2011-12-30"]:[]);
  for(const date of missing)assert.throws(()=>calc({...p,...options,date}),/outside_day/);
  const seen=new Set(missing);
  for(const [date,z,sky] of rows){
   assert.ok(date.startsWith(year+"-")&&!seen.has(date));seen.add(date);
   const day=Date.parse(date)/86400000;
   const anchor=day-Math.floor((Math.round(720-4*p.longitude)+z[2])/1440);
   const old=solar(anchor,p.latitude,p.longitude,17).times;
   const now=calc({...p,...options,date});
   digest.update([date,...keys.map(k=>now[k].utcMinute)].join(",")+"\n");
   for(const [i,k] of keys.entries()){
    const current=now[k].utcMinute;
    assert.equal(offset(current),z[i]);
    assert.equal(now[k].dayOffset,0);
    const prev=anchor*1440+Math.round(old[i]);
    if(anchor===day)assert.equal(current,prev);
    const target=day*1440+Math.round(sky[i]);
    for(const group of [events,result.physical])score(group[i],Math.abs(prev-target),Math.abs(current-target));
   }
  }
  result.years.push({year:+year,id,days:rows.length,digest:digest.digest("hex"),within:events.map(r=>r.after[1])});
 }
}
const m=t=>parseInt(t)*60+Number(t.slice(-2));
for(const [id,r] of Object.entries(archive)){
 const p=calendarPoint(all,{id,url:id==="NMV5Q"?"https://namazvakitleri.diyanet.gov.tr/en-US/16010/":r.url});
 if(byCode[p.countryCode]!=="OC")continue;
 const rows=refreshed.has(id)?r.current:r.old;
 const periods=verified.sites.find(s=>s.id===id)?.periods??[];
 const site=result.sites[id]=scores();
 for(const [date,...v] of rows){
  result.days++;
  const shift=periods.find(s=>date>=s.start&&date<=s.end)?.shift??0;
  const events=calc({...p,...options,date});
  const old=result.affected[id]?solar(Date.parse(date)/86400000-1,p.latitude,p.longitude,17).times:null;
  for(const [i,k] of keys.entries()){
   const actual=m(events[k].time);
   const prior=old?Math.round(old[i])+offsets.get(p.timezone)(events[k].utcMinute):actual;
   const gap=x=>Math.abs((x-m(v[i])+shift+2160)%1440-720);
   for(const group of [site,result.oceania])score(group[i],gap(prior),gap(actual));
  }
 }
}
assert.equal(result.days,10220);
assert.deepEqual(result.oceania.map(r=>r.before[0]),verified.summary.OC.verified.map(r=>r[1]));
assert.ok(result.oceania.every(r=>r.after[1]===10220));
assert.ok(result.physical.every(r=>r.after[1]===6577));
for(const id in result.sites)if(!result.affected[id])delete result.sites[id];
writeFileSync("site/calendar/review/date-line.json",JSON.stringify(result,null,2)+"\n");
