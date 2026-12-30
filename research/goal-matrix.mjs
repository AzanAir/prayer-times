import {writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calendars} from "./calendar-sources.mjs";

// A result belongs to one source, event and tolerance. Do not mix in tuned
// candidates, alternate locations, missing clocks or conflicting conventions.
export function goalMatrix(methods){
 const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
 const lines=["method,event,source_kind,observed,exact,within_1,within_2,within_3,required_99,additional_needed_3,sample_status"];
 const rows=[];
 for(const [id,[type]] of Object.entries(calendars)){
  const observations=methods[id];
  assert.equal(observations.length,keys.length);
  for(const [i,[n,exact,one,two,three]] of observations.entries()){
   assert.ok(0<=exact&&exact<=one&&one<=two&&two<=three&&three<=n);
   const target=Math.ceil(99*n/100);
   const status=type==="contrast"?"incompatible":!n?"missing":three<target?"below":"within";
   const scored=status==="within"||status==="below";
   const gap=scored?Math.max(0,target-three):null;
   lines.push([id,keys[i],type,n,exact,one,two,three,scored?target:null,gap,status].join(","));
   rows.push({id,event:keys[i],type,n,exact,one,two,three,status,gap});
  }
 }
 assert.equal(rows.length,132);
 writeFileSync(new URL("../site/calendar/review/goal-matrix.csv",import.meta.url),lines.join("\n")+"\n");
 return rows;
}
