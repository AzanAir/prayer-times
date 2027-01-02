import {yearModel} from "./mwl51-model.mjs";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import assert from "node:assert/strict";
export const modes=["original","fractional","ephem","ephemFractional","roundGap","ephemRoundGap"];
export const offset=(code,i)=>({GB:0,IE:0,FI:120}[code]??60)+(i>=86&&i<303?60:0);
export const day=i=>new Date(Date.UTC(2010,0,i+1)).toISOString().slice(0,10);
export function predict(p,code,independent){
 const height=p.height??p.elevation;
 const {direct,list,ratio}=yearModel(p,2010,height);
 const raw=direct.map((r,i)=>[r[0],60*new SolarTime(new Date(day(i)),p,height,height).hourAngle(-18,true)]);
 function variant(source,round,roundGap=false){
  const indices=source.map((_,i)=>i&&source[i-1][1]+offset(code,i)>=1440?i-1:i);
  const values=source.map((pair,i)=>[pair[0],source[indices[i]][1]]);
  const stable=(i,k)=>{
   const j=k?indices[i]:i,x=source[j][k];
   return Number.isFinite(x)&&![(j+364)%365,(j+1)%365].some(v=>(roundGap?Math.round((k?1:-1)*(x-source[v][k])):(k?1:-1)*(round(x)-round(source[v][k])))>10);
  };
  const nights=direct.map(r=>1440+r[1]-r[4]);
  const fractions=values.flatMap((v,i)=>stable(i,1)?[(v[1]-direct[i][4])/nights[i]]:[]);
  const fraction=fractions.reduce((a,b)=>a+b,0)/fractions.length;
  assert.ok(fraction>0&&fraction<.5);
  const bounds=[];
  for(const k of [0,1]){
   const lo=values.findIndex((_,i)=>!stable(i,k)),hi=values.findLastIndex((_,i)=>!stable(i,k));
   bounds.push([lo,hi]);
   if(lo<0)continue;
   assert.ok(lo>0&&hi<364);
   const sign=k?-1:1;
   for(let i=lo;i<=hi;i++){
    const anchor=i-lo<=hi-i?lo-1:hi+1;
    const step=values[anchor][k]+sign*5*Math.abs(i-anchor);
    const target=direct[i][k?4:1]-sign*fraction*nights[i];
    values[i][k]=sign*(target-step)>5?step:target;
   }
  }
  assert.ok(values.flat().every(Number.isFinite));
  return {values,bounds,fraction};
 }
 const original=variant(raw,Math.round);
 assert.equal(original.fraction,ratio);
 assert.deepEqual(original.values,list.map(r=>[r[0],r[5]]));
 const partial={original,fractional:variant(raw,x=>x),roundGap:variant(raw,null,true)};
 if(!independent)return partial;
 const sky=independent.map(r=>r.map(x=>x??NaN));
 return {...partial,ephem:variant(sky,Math.round),ephemFractional:variant(sky,x=>x),ephemRoundGap:variant(sky,null,true)};
}
