import {revised} from "./moscow136-plan.mjs";
import {writeFileSync} from "node:fs";
export function fixed(year){
 return revised(year).map(([date,b,c])=>{
  const days=(Date.parse(date)-Date.UTC(year,3,24))/86400000;
  const f=[...c];
  if(days>=0&&date.slice(5)<"06-21"){
   const dawn=Math.min(160-days,b[1]-120);
   f[0]=Math.abs(dawn-b[0])<=1?b[0]:dawn;
  }
  return [date,b,c,f];
 });
}
if(import.meta.main)writeFileSync("test-data/private/swarm/moscow139/plan.json",JSON.stringify(fixed(2018)),{flag:"wx"});
export function cover(year){
 return fixed(year).filter(([date])=>date.slice(5)>="04-24"&&date.slice(5)<=(year===2022?"05-31":"06-20")).map(([date,b,c])=>{
  const days=(Date.parse(date)-Date.UTC(year,3,24))/86400000;
  const dawn=date.slice(5)<"05-14"?160-days:b[1]-120;
  return [date,b[0],c[0],days===0||Math.abs(dawn-b[0])<=1?b[0]:dawn];
 });
}
