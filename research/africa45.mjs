// Fixed geographic hypotheses. No calendar times enter coordinate selection.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {inverse} from "./reference-distance.mjs";
import {calculateDiyanetEstimate} from "../dist/index.js";
const read=f=>readFileSync(f,"utf8");
const review="site/calendar/review/";
const ref=JSON.parse(read(review+"africa-points.json"));
const catalog=JSON.parse(read("../location-catalog/locations.json"));
const raw=read("test-data/private/swarm/paired6/diyanet-2027.json");
const digest=s=>createHash("sha256").update(s).digest("hex");
assert.equal(digest(raw),"8de6a5bf3ba0acf3199c13232d509a446174efa9c065f1737a5d5caba5a86390");
const archive=JSON.parse(raw);
const dec=read(process.argv[2]).trim().split(/\r?\n/).map(x=>x.split(","));
assert.equal(digest(JSON.stringify(dec)),ref.digest);
const sites={
 M3M6P:{mosque:[9.0602,7.4898],sulejaGetty:[9.1667,7.1833],sulejaGeo:[9+10/60+50/3600,7+10/60+45/3600],un:[9.21446808038,7.1690038878]},
 TMBJ3:{arp:[9+31/60+5.12/3600,44+5/60+22.95/3600],eastDegree:[9.5612168,45.0669251],eastMinute:[9+33/60,45+4/60]}
};
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const min=v=>60*parseInt(v)+Number(v.slice(-2));
const empty=()=>keys.map(()=>[0,0,0,0]);
const output={};
for(const [id,variants] of Object.entries(sites)){
 const p=catalog.find(c=>c.id===id);
 const origin=[p.latitude,p.longitude];
 const options={...p,diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition:"moving-sun-first"};
 const periods={2027:archive[id].old};
 if(id==="M3M6P")periods[2026]=dec;
 for(const [year,days] of Object.entries(periods)){
  const score=output[id+year]={};
  const known=year==="2027"?ref.checks[id]:ref.prior;
  const base=days.map(([date])=>calculateDiyanetEstimate({...options,date}));
  for(const [name,point] of Object.entries({catalog:origin,...variants})){
   const [latitude,longitude]=point;
   const {angle,km}=inverse(point);
   const bucket=score[name]={point,days:days.length,fromCatalogKm:name==="catalog"?0:+inverse(origin,point,true).km.toFixed(3),
    qibla:[+angle.toFixed(3),+km.toFixed(3)],counts:empty(),loss:empty()};
   if(id==="TMBJ3")bucket.differentFromMinusFour=0;
   if(id==="TMBJ3")bucket.fromAirportKm=name==="arp"?0:+inverse(variants.arp,point,true).km.toFixed(3);
   for(const [i,[date,...times]] of days.entries()){
    const trial=calculateDiyanetEstimate({...options,latitude,longitude,date});
    keys.forEach((key,j)=>{
     if(id==="TMBJ3")bucket.differentFromMinusFour+=+(min(trial[key].time)!==min(base[i][key].time)-4);
     const refMinute=min(times[j]);
     const diff=Math.abs(min(trial[key].time)-refMinute);
     const original=Math.abs(min(base[i][key].time)-refMinute);
     for(let k=0;k<4;k++){
      bucket.counts[j][k]+=+(diff<=k);
      bucket.loss[j][k]+=+(diff>k&&original<=k);
     }
    });
   }
   if(known[name])assert.deepEqual(bucket.counts,known[name].counts);
   const sum=(field,k)=>bucket[field].reduce((n,r)=>n+r[k],0);
   console.log(id,year,name,bucket.fromCatalogKm,bucket.fromAirportKm,sum("counts",0),sum("counts",1),sum("loss",0),sum("loss",1));
  }
 }
}
const checked=JSON.parse(execFileSync(process.argv[3]??"python3",["-B","research/africa45.py",process.argv[2]],{input:JSON.stringify(output)}));
const solar=JSON.parse(read(review+"africa-solar.json"));
for(const [id,score] of Object.entries(checked)){
 assert.deepEqual(score.catalog.ephem,solar[id].catalog);
 if(score.un)assert.deepEqual(score.un.ephem,solar[id].un);
}
writeFileSync(review+"africa45.json",JSON.stringify(checked,null,2)+"\n");
