import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {calculatePrayerEvents,calculateLondonTimetableTrial} from "../dist/index.js";
const r=JSON.parse(readFileSync(new URL("../site/calendar/review/london51.json",import.meta.url)));
test("London 2026 publishers differ on 11 office and 15 Southall dates",()=>{
 const a=r.all;
 assert.equal(r.months.length,12);
 assert.equal(a.days,365);
 assert.deepEqual(a.differences,r.months.flatMap(m=>m.differences));
 assert.equal(new Set(a.differences.filter(v=>v.southall).map(v=>v.date)).size,15);
 assert.equal(new Set(a.differences.filter(v=>v.office).map(v=>v.date)).size,11);
 assert.deepEqual(a.officeVsElm,[362,363,361,364,364,365]);
 assert.deepEqual(a.southallVsElm,[350,350,352,351,350,350]);
 assert.deepEqual(a.differences.filter(v=>Math.abs(v.office)>3),[{date:"2026-04-07",key:"fajr",office:10,southall:0}]);
 assert.deepEqual(a.officeTrial.map(k=>k[3]),[364,365,365,365,365,365]);
 assert.deepEqual(a.trial.map(k=>k[3]),[354,352,359,357,352,352]);
 assert.deepEqual(a.mwl.map(k=>k[3]),[3,27,0,358,351,0]);
});
test("London site coordinates and local trial retain separate year-long outputs",()=>{
 const hash=createHash("sha256");
 for(let i=1;i<=365;i++){
  const date=new Date(Date.UTC(2026,0,i)).toISOString().slice(0,10);
  const trial=calculateLondonTimetableTrial({date});
  const [south,office]=[r.point,r.officePoint].map(p=>calculatePrayerEvents({...p,date,method:"mwl"}));
  hash.update([date,...r.keys.flatMap(k=>[south[k].utcMinute,trial[k].utcMinute,office[k].utcMinute])].join(",")+"\n");
 }
 assert.equal(hash.digest("hex"),r.engine);
});
