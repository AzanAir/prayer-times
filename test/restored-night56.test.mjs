import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { calculateCheckedOvernightEvents as checked } from "../dist/index.js";

const read=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
const point={latitude:69.683661,longitude:18.975338,timezone:"Europe/Oslo",method:"moonsighting"};
const trial="method-2-previous-night";
const night=(date,moonsightingProfile,highLatitude)=>checked({...point,date,moonsightingProfile,highLatitude},false).events;
test("Restoring a polar sunset applies the previous-night trial only to dawn and its reminder",()=>{
 const date="2027-07-27",a=night(date,"method-2"),b=night(date,trial);
 assert.equal(a.fajr.time,"01:03");
 assert.equal(b.fajr.time,"01:13");
 assert.ok(b.fajr.estimated);
 assert.equal(b.fajr.utcMinute-b.imsak.utcMinute,10);
 assert.deepEqual({...a,imsak:b.imsak,fajr:b.fajr},b);
 const evening=night("2027-07-26",trial);
 assert.equal(evening.isha.time,"00:39");
 assert.equal(evening.isha.dayOffset,1);
 assert.ok(evening.isha.utcMinute<b.imsak.utcMinute);
 assert.deepEqual(night(date,trial,"seventh"),night(date,"method-2","seventh"));
 assert.throws(()=>night(date,trial,"half"),/local_prayer_night_collision/);
});
test("Restored nights keep missing clocks and scheduling failures visible",()=>{
 const {results:r,nights,reference}=read("moon-restored56");
 assert.equal(nights,27);
 assert.equal(reference.ordered,8);
 assert.deepEqual(r[trial].fajr.within,[0,5,14,19]);
 assert.equal(r[trial].orderedLostVsDefault,0);
 assert.equal(r[trial].ordered,25);
 assert.equal(r[trial].isha.published,20);
 assert.equal(r[trial].isha.within[3],0);
 const rows=read("short-night56"),total=k=>rows.reduce((n,r)=>n+r[k],0);
 assert.deepEqual(["days","nights","both","lost","neither","marginClash"].map(total),[42369,104,68,23,13,23]);
});
