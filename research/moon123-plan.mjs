import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
import {createCatalogCalculator} from "../dist/index.js";
const dir="test-data/private/swarm/";
const {keys,records}=JSON.parse(readFileSync("site/calendar/review/moon60.json"));
const calc=createCatalogCalculator(JSON.parse(readFileSync("../location-catalog/locations.json")));
export function predict({id,year,days}){
 return Array.from({length:days},(_,i)=>{
 const date=new Date(Date.UTC(year,0,i+1)).toISOString().slice(0,10);
 const opts={method:"moonsighting",date};
 const a=calc(id,opts),h=calc(id,{...opts,madhab:"hanafi"}),r=calc(id,{...opts,moonsightingProfile:"method-2"});
 return [date,...keys.map(k=>a[k].utcMinute),h.asr.utcMinute,r.isha.utcMinute];
 });
}
if(import.meta.main){
 const plan=records.filter(r=>!existsSync(dir+"moon65/"+r.id+"-"+r.year+".html")).map(r=>{
  const code=r.id+"-"+r.year;
  const url=r.url.replace("method=2&both=false","method=0&both=true");
  if(!url.includes("method=0&both=true"))throw Error(url);
  const bytes=JSON.stringify(predict(r));
  writeFileSync(dir+"moon123/"+code+".json",bytes,{flag:"wx"});
  return {code,url,digest:createHash("sha256").update(bytes).digest("hex")};
 });
 writeFileSync(dir+"moon123/plan.json",JSON.stringify(plan),{flag:"wx"});
 console.log(plan.length,plan[0]);
}
