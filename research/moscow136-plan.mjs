import {calculatePrayerEvents as calc} from "../dist/index.js";
import {point,times} from "./moscow110-plan.mjs";
import {writeFileSync} from "node:fs";
export function predictions(year){
 const base=date=>times(calc({...point,date}));
 const dawn=base(year+"-04-24")[0],late=times(calc({...point,date:year+"-04-26",highLatitude:"half"}))[5]+1;
 const summer=base(year+"-07-27")[1]-120;
 return Array.from({length:year===2020?366:365},(_,i)=>{
  const date=new Date(Date.UTC(year,0,i+1)).toISOString().slice(0,10);
  const a=base(date),days=md=>(Date.parse(date)-Date.parse(year+"-"+md))/86400000;
  const b=[...a];
  if(days("04-24")>=0)b[0]=days("07-27")<=0?Math.min(dawn-days("04-24"),a[1]-120):Math.max(summer+days("07-27"),a[0]);
  b[2]++;
  if(days("04-26")<0)b[5]++;
  else if(days("08-01")<0)b[5]=Math.max(late+days("04-26"),a[4]+120);
  return [date,a,b.map((v,j)=>Math.abs(v-a[j])<=1?a[j]:v)];
 });
}
if(import.meta.main)for(const y of [2021,2020])writeFileSync("test-data/private/swarm/moscow136/"+y+"-plan.json",JSON.stringify(predictions(y)),{flag:"wx"});
export function revised(year){
 const rows=predictions(year);
 const anchor=rows.find(([date])=>date===year+"-07-26");
 return rows.map(([date,a,b])=>{
  if(date<year+"-06-21")return [date,a,b];
  const d=(Date.parse(date)-Date.parse(anchor[0]))/86400000;
  const c=[...a];
  c[0]=d<=0?a[1]-120:Math.max(a[0],anchor[1][1]-120+d);
  if(date<year+"-08-01")c[5]=a[4]+120;
  return [date,a,c.map((v,j)=>Math.abs(v-a[j])<=1?a[j]:v)];
 });
}
if(import.meta.main)for(const y of [2021,2020])writeFileSync("test-data/private/swarm/moscow136/"+y+"-revised.json",JSON.stringify(revised(y)),{flag:"wx"});
