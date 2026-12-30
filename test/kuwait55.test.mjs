import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {calculatePrayerEvents} from "../dist/index.js";
const r=JSON.parse(readFileSync(new URL("../site/calendar/review/kuwait55.json",import.meta.url)));
test("Kuwait December institutional dates remain distinct from the undated image and index",()=>{
 assert.deepEqual(r.dated.map(v=>v.date),["2026-12-30","2026-12-31"]);
 assert.deepEqual(r.dated.map(v=>v.delta),[[0,0,1,0,0,1],[1,0,0,0,0,0]]);
 assert.equal(r.indexOnly.date,"2026-02-04");
 assert.deepEqual(r.indexOnly.delta,[0,0,0,0,1,1]);
 assert.equal(r.unverifiedYear.overlap,2);
 assert.deepEqual(r.unverifiedYear.counts.map(k=>k[0]),[19,18,20,28,23,25]);
 assert.ok(r.unverifiedYear.counts.every(k=>k[1]===31));
});
test("Kuwait City unchanged defaults replay December and the separate February date",()=>{
 const hash=createHash("sha256");
 for(const date of [...Array.from({length:31},(_,i)=>new Date(Date.UTC(2026,11,i+1)).toISOString().slice(0,10)),r.indexOnly.date]){
  const e=calculatePrayerEvents({...r.point,date,method:"kuwait"});
  hash.update([date,...r.keys.map(k=>e[k].utcMinute)].join(",")+"\n");
 }
 assert.equal(hash.digest("hex"),r.engine);
});
