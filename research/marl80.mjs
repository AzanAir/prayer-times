import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {compute,observations,de,sites,dest} from "./marl-archive.mjs";
const {point:p,file,sha256}=de.find(x=>x.point.id==="U3YA6");
const obs=observations(p,file,sha256);
const candidates=JSON.parse(readFileSync(dest+"marl-hamm.json")).models.default;
assert.deepEqual(candidates.catalog.point,[p.latitude,p.longitude]);
const base=compute(candidates.catalog.point).values;
const rows=[];
for(const [id,{point}] of Object.entries({...candidates,geoHamm:{point:sites.hamm}})){
 const {onset,values}=compute(point);
 const row={id,point,onset,q1:0,daytime:0,lost:0,exact:0,summer:[0,0,0,0],annual:[0,0,0,0]};
 for(const [i,times] of obs.entries()){
  for(const [k,t] of times.entries()){
   const delta=Math.abs(values[i][k]-t);
   if(delta===0)row.exact++;
   else if(base[i][k]===t)row.lost++;
   if(k>0&&k<5){
    if(delta===0){row.daytime++;if(i<90)row.q1++;}
   }else for(let j=delta;j<=3;j++){
    row.annual[j]++;
    if(i>=120&&i<243)row.summer[j]++;
   }
  }
 }
 rows.push(row);
 console.log(id,row.q1,row.daytime,row.exact,row.lost,row.summer.join("/"),row.annual.join("/"));
}
writeFileSync(dest+"marl80.json",JSON.stringify({sha256,rows},null,2)+"\n");
