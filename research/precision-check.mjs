// Compare the physical boundary with the seasonal model at both points.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
const [points,jpl,ephem]=process.argv.slice(2).map(p=>readFileSync(p,"utf8"));
const {sites}=JSON.parse(jpl),second=JSON.parse(ephem);
const rows=points.trim().split("\n").map(line=>{
 const {id,engine,lat,lon}=JSON.parse(line);
 const {actual,margins}=sites[id],check=second[id];
 assert.deepEqual(check.margins.map(Math.sign),[-1,1,1,-1]);
 assert.deepEqual(margins.map(Math.sign),[-1,1,1,-1]);
 return {id,lat,lon,engine,physical:actual,jpl:margins,ephem:check.margins};
});
assert.equal(new Set(rows.map(r=>r.id)).size,10);
writeFileSync(new URL("../site/calendar/review/precision-edges.json",import.meta.url),JSON.stringify(rows,null,2)+"\n");
