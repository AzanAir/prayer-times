import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
const {sunrise,complete,paper,paperDates,digests,eveningLosses}=read("sunrise67");
test("Amman combines January and earlier rows without double counting or substituting newspaper times",()=>{
 const prior={...read("jordan57").digests,...read("jordan60").digests};
 for(const [k,v] of Object.entries(digests))if(k.endsWith(".csv")&&k!=="alghad.csv")assert.equal(v,prior[k]);
 assert.equal(complete.days,201);
 assert.equal(sunrise.days,201+61-13);
 assert.deepEqual(sunrise.city,[0,0,0,0]);
 assert.deepEqual(sunrise.trial,[163,242,242,242]);
 assert.equal(sunrise.worse,0);
 assert.equal(sunrise.misses.length,7);
 assert.equal(new Set(paperDates).size,10);
 assert.ok(sunrise.misses.every(d=>paperDates.includes(d)));
 assert.deepEqual(paper.trial[1],[5,9,9,9]);
 assert.deepEqual(paper.misses,["2025-03-03"]);
 assert.deepEqual(paperDates.filter(d=>!sunrise.misses.includes(d)),["2026-01-02","2026-01-03","2026-01-04"]);
});
test("Amman's ten larger evening errors were already outside the three minute window",()=>{
 assert.deepEqual(complete.worse,[0,0,0,0,10,0]);
 assert.equal(new Set(eveningLosses.map(e=>e.date)).size,10);
 assert.ok(eveningLosses.every(e=>e.city>3&&e.trial>e.city));
 assert.equal(complete.city[4][3],191);
 assert.equal(complete.trial[4][3],191);
});
