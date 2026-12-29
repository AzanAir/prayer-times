// Join only controls that preserve the sample used for the displayed score.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
export function targetProfiles(){
 const north=read("north46"),east=read("east46"),atlas=read("atlas46");
 return read("target-audit").map(r=>{
  const {method,key,days,counts}=r;
  let candidate;
  if(method==="moonsighting"){
   const {hits,gains,lost,displaced}=r.provider;
   candidate={hits,gains,lost,displaced};
  }else if(method==="mwl"||method==="russia"){
   const sample=north.rows.find(x=>x.id===method);
   const s=sample.scores[north.keys.indexOf(key)];
   assert.deepEqual([sample.days,s.before],[days,counts[3]]);
   candidate={hits:s.after,gains:s.gained,lost:s.lost,displaced:s.exactLost};
  }else if(method==="morocco"||method==="tunisia"){
   const s=atlas[method==="morocco"?"moroccoSrtm":method].total[key],a=method==="tunisia"?s.models.large:s.models.earlier;
   assert.deepEqual([s.n,s.base],[days,counts]);
   candidate={hits:a.hits[3],gains:a.gain[3],lost:a.loss[3],displaced:a.loss[0]};
  }else{
   const s=method==="jakim"?east.kelantanZone:east.baseline[method+"."+key];
   assert.deepEqual([s.days,s.before],[days,counts]);
   candidate={hits:s.after[3],gains:s.gained[3],lost:s.lost[3],displaced:s.lost[0]};
  }
  assert.equal(candidate.hits,counts[3]+candidate.gains-candidate.lost);
  return {...r,candidate};
 });
}
