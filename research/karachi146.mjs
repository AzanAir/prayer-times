import {readFileSync as read,writeFileSync as write} from "node:fs";
import assert from "node:assert/strict";
import {hash} from "./karachi126-plan.mjs";
const dir="test-data/private/swarm/",root="site/calendar/review/";
const rows=[];
for(const n of [126,145])for(const p of JSON.parse(read(root+"karachi"+n+".json")).rows){
 const load=(ext,digest)=>{
  const raw=read(dir+"karachi"+n+"/"+p.file+"."+ext);
  assert.equal(hash(raw),digest);
  return JSON.parse(raw);
 };
 const table=load("json",p.table),events=load("events",p.forecast);
 const raw=read(dir+"karachi146/"+p.file+".json"),solar=JSON.parse(raw);
 const [early,height]=p.allowances;
 const gaps=Object.entries(table).map(([md,t])=>{
  const [a,b]=solar[md],e=events[md];
  const model=[e[1]-1000*t[1],e[4]-1000*t[5]];
  const independent=[a-1000*(early+height+t[1]),b+1000*(p.margin+height-t[5])];
  return {md,model,independent};
 });
 assert.equal(gaps.length,366);
 const controls=(p.file==="quetta"?[0,120,180]:[0]).map(seconds=>{
  const summarize=key=>[0,1].map(j=>{
   const residuals=gaps.map(g=>g[key][j]+(j?1:-1)*seconds*1000);
   return {min:Math.min(...residuals),max:Math.max(...residuals),hits:[1,3,15,60,120,180].map(t=>residuals.filter(x=>Math.abs(x)<=1000*t).length)};
  });
  return {seconds,model:summarize("model"),independent:summarize("independent")};
 });
 const unusual=gaps.filter(g=>g.md!=="02-29"&&g.model.some((x,j)=>Math.abs(x+(j?1:-1)*(p.file==="quetta"?120000:0))>4000));
 console.log(p.city,controls.map(c=>[c.seconds,...c.independent.map(s=>s.hits[1]),...c.model.map(s=>s.hits[3])]),unusual);
 rows.push({city:p.city,url:p.url,sha256:hash(raw),controls,unusual});
}
write(root+"karachi146.json",JSON.stringify({thresholds:[1,3,15,60,120,180],unit:"ms",rows})+"\n");
