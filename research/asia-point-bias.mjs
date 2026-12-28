import {readFileSync as read, writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
const json=p=>JSON.parse(read(p));
const get=p=>json("site/calendar/review/"+p+".json");
const archive=json(process.argv[2]);
const points=new Map(json("../location-catalog/locations.json").map(p=>[p.id,p]));
const revised=new Set(get("annual-clock-refresh").sites.map(s=>s.id));
const verified=get("verified-clocks");
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const difference=(a,b)=>(a-b+2160)%1440-720;
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const sites=get("asia-oceania-solar");
const result=[],replay={keys,sites:{}};
const probes={
 '78T6L':{node:[40.03472,64.39009],area:[40.04413,64.38599],wikidata:[39+44/60,64+11/60]},
 DDYZY:{county:[30.83706,106.96533],centre:[30.841204,106.964472]},
 '8PA5W':{hall:[-42.86449,147.36863],suburb:[-42.86598,147.37142]},
 WJLZ6:{hall:[-37.87105,145.24549]},
 V83SD:{hall:[-34.76171,138.64573]}
};
for(const {id,region} of sites){
 const p=points.get(id),r=archive[id];
 const rows=revised.has(id)?r.current:r.old;
 assert.equal(rows.length,365);
 const periods=verified.sites.find(s=>s.id===id)?.periods??[];
 const calculate=(latitude=p.latitude,longitude=p.longitude)=>rows.map(([date,...clocks])=>{
  const shift=periods.find(s=>date>=s.start&&date<=s.end)?.shift??0;
  const trial=calc({...p,latitude,longitude,date,diyanetProfile:"world",polar:"seasonal"});
  return keys.map((k,i)=>difference(minute(clocks[i])-shift,minute(trial[k].time)));
 });
 const errors=calculate();
 if(probes[id]){
  const tests=replay.sites[id]={};
  for(const [name,point] of Object.entries(probes[id])){
   const after=calculate(...point);
   const zero=()=>keys.map(()=>0);
   const byTolerance=[0,1,2,3].map(t=>{
    const gain=zero(),loss=zero(),count=zero();
    after.forEach((v,d)=>v.forEach((e,i)=>{
     const was=Math.abs(errors[d][i])<=t,is=Math.abs(e)<=t;
     gain[i]+=+(is&&!was);loss[i]+=+(was&&!is);count[i]+=+is;
    }));
    return {gain,loss,count};
   });
   tests[name]={point,byTolerance};
   const sum=a=>a.reduce((n,x)=>n+x);
   console.log(id,name,byTolerance.slice(0,2).map(r=>[sum(r.count),sum(r.gain),sum(r.loss)]));
  }
 }
 const miss=errors.flat().filter(x=>Math.abs(x)>1).length;
 const exact=errors.flat().filter(x=>!x).length;
 const bias=keys.map((_,i)=>errors.reduce((n,r)=>n+r[i],0));
 const score=Math.abs(bias.reduce((a,b)=>a+b,0));
 result.push({id,region,city:p.city,miss,exact,bias,score});
}
result.sort((a,b)=>b.score-a.score);
assert.equal(result.length,272);
writeFileSync('site/calendar/review/asia-point-bias.json',JSON.stringify(replay,null,2)+'\n');

for(const region of ['AS','OC'])for(const r of result.filter(s=>s.region===region).slice(0,12))console.log(r.id,r.city,r.miss,r.exact,r.bias.join('/'));
