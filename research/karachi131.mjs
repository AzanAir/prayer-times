import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateDawatDhuhrTrial} from "../dist/index.js";
import {sources,hash} from "./karachi126-plan.mjs";
const files=[["karachi","125/table","karachi"],["rawalpindi-islamabad","125/second","rawalpindi-and-islamabad"],
 ...sources.map(([city,file])=>[city.toLowerCase(),"126/"+file,file])];
const root="test-data/private/swarm/karachi";
const rows=files.map(([site,name,file])=>{
 const raw=readFileSync(root+name+".json");
 const data=JSON.parse(raw);
 const days=Object.keys(data).sort();
 assert.equal(days.length,366);
 const duplicates=[];
 for(const [i,d] of days.entries()){
  assert.equal(d,new Date(Date.UTC(2028,0,i+1)).toISOString().slice(5,10));
  assert.equal(data[d].length,7);
  if(i&&data[d].every((v,k)=>v===data[days[i-1]][k]))duplicates.push(d);
 }
 const delta=data["02-29"].map((v,i)=>v-data["02-28"][i]);
 const sameColumns=delta.filter(v=>!v).length;
 const errors=[28,29].map(d=>{
  const date="2028-02-"+d;
  const trial=calculateDawatDhuhrTrial({date,site});
  return (trial.utcMinute-Date.parse(date)/60000+300)*60-data["02-29"][3];
 });
 return {site,url:"https://departments.dawateislami.net/toqeet/ppt/"+file+".pdf#page=2",
  source:hash(readFileSync(root+name.slice(0,3)+"/"+file+".pdf")),table:hash(raw),
  duplicates,sameColumns,noonDelta:delta[3],previousDayError:errors[0],trialError:errors[1]};
});
console.table(rows.map(({site,duplicates,sameColumns,noonDelta,previousDayError,trialError})=>({site,duplicates,sameColumns,noonDelta,previousDayError,trialError})));
writeFileSync("site/calendar/review/karachi131.json",JSON.stringify({rows},null,2)+"\n");
