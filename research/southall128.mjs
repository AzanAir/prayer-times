import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";

export function bounds({keys,all:{days,differences,officeTrial}}){
  const required=Math.ceil(99*days/100);
  const rows=keys.map((event,j)=>{
    const entries=differences.filter(d=>d.key===event);
    assert.equal(new Set(entries.map(d=>d.date)).size,entries.length);
    return {event,limits:[1,2,3].map(minutes=>{
      const conflicts=entries.filter(d=>Math.abs(d.office-d.southall)>2*minutes).length;
      // Each disjoint interval pair costs at least one miss across the two sources.
      const sharedCeiling=days-Math.ceil(conflicts/2);
      const officeHits=officeTrial[j][minutes];
      const southallCeiling=Math.min(days,2*days-conflicts-officeHits);
      return {minutes,conflicts,sharedCeiling,officeHits,southallCeiling};
    })};
  });
  return {days,required,rows};
}
if(import.meta.main){
  const root="site/calendar/review/";
  const result=bounds(JSON.parse(readFileSync(root+"london51.json")));
  writeFileSync(root+"southall128.json",JSON.stringify(result,null,2)+"\n");
  console.table(result.rows.map(r=>({event:r.event,...r.limits[2]})));
}
