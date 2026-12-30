import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {calculatePrayerEvents} from "../dist/index.js";
const r=JSON.parse(readFileSync(new URL("../site/calendar/review/germany51.json",import.meta.url)));
test("German 2010 MWL book preserves missing, adjusted and relative rows",()=>{
 assert.equal(new Set(r.cities.map(c=>c.id)).size,21);
 assert.deepEqual(r.absent,[{id:"3MXLP",date:"2010-06-01",event:"isha"}]);
 assert.deepEqual(r.all.flags,{regular:13080,adjusted:1639,relative:610,afterMidnight:972});
 assert.deepEqual(r.all.baseline.map(k=>k.n),[7665,7665,7665,7665,7665,7664]);
 assert.deepEqual(r.all.baseline.map(k=>k.counts[3]),[5908,5171,7665,7665,5190,47]);
 assert.equal(r.unmarkedMisses.length,16);
 assert.equal(r.unmarkedMisses.filter(e=>e.id==="4PNP3").length,14);
});
test("German table civil dates, raw twilight and terrain diagnostics remain distinct",()=>{
 const c=r.all.comparison;
 assert.equal(c.afterSame.n,523);
 assert.equal(c.afterSame.counts[3],88);
 assert.equal(c.afterPrevious.counts[3],515);
 assert.equal(c.raw17.n,6539);
 assert.equal(c.raw17.counts[3],0);
 assert.equal(c.raw18.counts[3],6531);
 assert.equal(r.all.physical[0].counts[3],6533);
 for(const col of r.all.terrain)assert.equal(col.counts[3],7665);
});
test("German 2010 MWL baseline replays 7665 dated library outputs",()=>{
 for(const {latitude,longitude,timezone,engine} of r.cities){
  const hash=createHash("sha256");
  for(let i=1;i<=365;i++){
   const date=new Date(Date.UTC(2010,0,i)).toISOString().slice(0,10);
   const v=calculatePrayerEvents({latitude,longitude,timezone,date,method:"mwl"});
   hash.update([date,...r.keys.map(k=>v[k].utcMinute)].join(",")+"\n");
  }
  assert.equal(hash.digest("hex"),engine);
 }
});
