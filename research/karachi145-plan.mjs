import {hash,degree,predict} from "./karachi126-plan.mjs";
import {shadows} from "./karachi126-asr.mjs";
import {series} from "./karachi126-events.mjs";
import {readFileSync as read,writeFileSync as write} from "node:fs";
import assert from "node:assert/strict";
export const folder="test-data/private/swarm/karachi145/";
export const sources=[
 ["Hyderabad","hyderabad","25:23:23","68:22:46",2010,16,8,65,"482ca4d98e01d6338cf56d35b72a208e65216942ec1cfca4acdcd2ce6d3d9ea7"],
 ["Quetta","quetta","30:10:58","66:59:56",2011,12,12,0,"9521df338959f9b1b371018757ed2c4fbc6312ce949e27770768f2e694b471dc"]
];
export function forecast([city,file,lat,lon,startYear,margin,early,height,sha256],save=false){
 const args=[degree(lat),degree(lon),margin];
 const payload={pred:predict(...args,startYear),events:series(...args,early,height,startYear),asr:shadows(...args,startYear)};
 const pins={};
 for(const [key,data] of Object.entries(payload)){
  const bytes=JSON.stringify(data);
  if(save)write(folder+file+"."+key,bytes,{flag:"wx"});
  pins[key]=hash(bytes);
 }
 return {city,file,lat,lon,startYear,margin,early,height,sha256,digest:pins.pred,pins};
}
if(import.meta.main){
 const plan=sources.map(s=>{
  assert.equal(hash(read(folder+s[1]+".pdf")),s.at(-1));
  return forecast(s,true);
 });
 write(folder+"plan.json",JSON.stringify(plan),{flag:"wx"});
 console.log(hash(JSON.stringify(plan)));
}
