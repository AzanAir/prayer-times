import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {calculatePrayerEvents} from "../dist/index.js";
import {yearModel} from "../research/mwl51-model.mjs";
const r=JSON.parse(readFileSync(new URL("../site/calendar/review/france51.json",import.meta.url)));
const north=r.regions.FR;
test("France historical holdout preserves frozen model outputs and missing reference counts",()=>{
 assert.equal(createHash("sha256").update(readFileSync(new URL("../research/mwl51-model.mjs",import.meta.url))).digest("hex"),r.model);
 assert.equal(north.days,5110);
 assert.equal(north.absent.length,9);
 assert.deepEqual(north.total.map(v=>v.n),[5110,5110,5110,5110,5110,5101]);
 assert.deepEqual(north.total.map(v=>v.base[3]),[4357,3841,5110,5110,3813,8]);
 assert.deepEqual(north.total.map(v=>v.trial[3]),[5043,5110,5110,5110,5110,4991]);
 assert.deepEqual(north.total.map(v=>v.lost[3]),[1,0,0,0,0,6]);
 assert.equal(north.total[3].lost[0],1227);
 for(const [j,key] of [[0,"fajr"],[5,"isha"]]){
  const t=r.twilight[key];
  assert.equal(Object.values(t).reduce((a,v)=>a+v.n,0),north.total[j].n);
  assert.equal(t.unmarked.n-t.unmarked.trial[3],3);
  assert.equal(t.transition.lost[3],north.total[j].lost[3]);
 }
});
test("The six southern cities have no model score or marked twilight",()=>{
 assert.equal(r.outside.days,2190);
 assert.equal(r.outside.marked,0);
 assert.equal(r.outside.absent.length,2);
 assert.ok(r.outside.total.every(e=>!("trial" in e)));
 for(const group of [north,r.outside]){
  assert.equal(group.unmarkedIsha.base[3],0);
  assert.equal(group.unmarkedIsha.trial[3],group.unmarkedIsha.n);
 }
});
test("Replay 14 frozen cities and all 20 unchanged baselines with civil-date offsets",()=>{
 const cities=[...north.cities,...r.outside.cities];
 assert.equal(new Set(cities.map(c=>c.id)).size,20);
 for(const city of cities){
  const {latitude,longitude,timezone,height}=city;
  const p={latitude,longitude,timezone};
  const trial=latitude>=45?yearModel(p,2010,height):null;
  const h=createHash("sha256"),engine=createHash("sha256");
  for(let j=0;j<365;j++){
   const date=new Date(Date.UTC(2010,0,1+j)).toISOString().slice(0,10);
   const shift=date>="2010-03-28"&&date<"2010-10-31"?120:60;
   const v=calculatePrayerEvents({...p,date,method:"mwl"});
   engine.update([date,...r.keys.map(k=>v[k].utcMinute)].join(",")+"\n");
   if(trial)h.update([date,...trial.list[j].map(v=>Math.round(v)+shift)].join(",")+"\n");
  }
  assert.equal(engine.digest("hex"),city.engine);
  if(trial)assert.equal(h.digest("hex"),city.digest);
  else assert.equal(city.digest,undefined);
 }
});
