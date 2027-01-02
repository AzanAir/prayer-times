// Rebuild solely from the pinned 2027 archive. The displacement control is synthetic.
import {writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {inverse} from "./reference-distance.mjs";
import {compute,observations,de,events,sites,dest} from "./marl-archive.mjs";
const zero=()=>[0,0,0,0];
const group=()=>events.map(key=>({key,n:0,base:zero(),after:zero(),lost:zero(),gain:zero(),worse:0,changed:0,max:0}));
function check(rows,point,reference,obs,mode){
 const hash=createHash("sha256");
 for(const [i,truth] of obs.entries()){
  const values=point[i].map((v,j)=>{
   const c=reference[i][j];
   if(mode==="full")return c;
   if(j!==0&&j!==5)return v;
   return mode==="twilight"||Math.abs(c-v)>1?c:v;
  });
  assert.ok(values.every((v,k)=>Number.isInteger(v)&&(!k||v>values[k-1])));
  hash.update(JSON.stringify(values));
  for(const [j,row] of rows.entries()){
   const a=Math.abs(point[i][j]-truth[j]),b=Math.abs(values[j]-truth[j]);
   row.n++;row.changed+=+(point[i][j]!==values[j]);row.worse+=+(b>a);row.max=Math.max(row.max,b);
   for(let t=0;t<=3;t++){
    row.base[t]+=+(a<=t);row.after[t]+=+(b<=t);
    row.lost[t]+=+(a<=t&&b>t);row.gain[t]+=+(a>t&&b<=t);
   }
  }
 }
 return hash.digest("hex");
}
const result={distanceKm:inverse(sites.marl,sites.hamm).km,study:{},controls:{same:group(),different:group()},cities:[]};
for(const {point:p,file,sha256} of de){
 const obs=observations(p,file,sha256);
 const pt=[p.latitude,p.longitude];
 const base=compute(pt);
 if(p.id==="U3YA6"){
  assert.deepEqual(pt,sites.marl);
  const alt=compute(sites.hamm);
  for(const mode of ["full","twilight","close"]){
   const rows=group();
   const digest=check(rows,base.values,alt.values,obs,mode);
   result.study[mode]={digest,rows};
  }
  result.onsets=[base.onset,alt.onset];
 }else{
  const alt=compute(pt.map((v,i)=>v+(sites.hamm[i]-sites.marl[i])));
  const groupName=alt.onset===base.onset?"same":"different";
  const digest=check(result.controls[groupName],base.values,alt.values,obs,"close");
  result.cities.push({id:p.id,onset:base.onset,shifted:alt.onset,digest});
 }
}
writeFileSync(dest+"marl62.json",JSON.stringify(result,null,2)+"\n");
for(const [k,rows] of Object.entries({...Object.fromEntries(Object.entries(result.study).map(([m,r])=>[m,r.rows])),...result.controls}))
 console.log(k,rows[0].n,rows.map(r=>[r.after[0],r.lost[0],r.after[1],r.lost[3],r.worse,r.max].join("/")).join(" "));
