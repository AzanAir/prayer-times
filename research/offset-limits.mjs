// Exhaust every integer shift that could match a published clock. Per event,
// a constant shift must keep every previous ±1 match. This is an upper bound
// for additive adjustments only. The best shifts are not policy suggestions.
import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import {calendars} from "./calendar-sources.mjs";
const result={};
for(const method of Object.keys(calendars)){
 if(method==="moonsighting")continue;
 const hist=Array.from({length:6},()=>new Map());
 for(const line of readFileSync(join(process.argv[2],method+".jsonl"),"utf8").trim().split("\n")){
  const {country,diff}=JSON.parse(line);
  if(method==="diyanet"&&!["TR","DE"].includes(country))continue;
  diff.forEach((v,i)=>{if(v!==null)hist[i].set(v,(hist[i].get(v)??0)+1)});
 }
 const events=hist.map(h=>{
  if(!h.size)return null;
  const count=shift=>[-1,0,1].reduce((n,k)=>n+(h.get((k-shift+2160)%1440-720)??0),0);
  let best=count(0);
  for(let i=-720;i<720;i++){
   if([-1,0,1].some(v=>h.has(v)&&Math.abs(v+i)>1))continue;
   best=Math.max(best,count(i));
  }
  return {previous:count(0),best};
 });
 result[method]={events,best:events.reduce((sum,e)=>sum+(e?.best??0),0)};
 console.log(method,result[method].best);
}
writeFileSync(new URL("../site/calendar/review/offsets.json",import.meta.url),JSON.stringify(result,null,2)+"\n");
