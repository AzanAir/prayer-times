import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { calculateDiyanetEstimate as calc, calculatePrayerEvents } from "../dist/index.js";

const read = file => readFileSync(new URL(file,import.meta.url),"utf8");
const review = JSON.parse(read("../site/calendar/review/southern-twilight.json"));
const points = JSON.parse(read("../research/calculator-cities.json"));
const trial = { diyanetSouthernTwilight:"last-dawn" };
const world = { diyanetProfile:"world", polar:"seasonal" };

test("southern summer across calendar boundaries preserves every complete schedule",()=>{
  const browser = runInNewContext(read("../site/engine.js")+"\nAzanAir");
  assert.equal(review.officialComparisons,0);
  assert.equal(review.cities.length,3);
  let minGap=1440;
  for(const city of review.cities){
    const p=points.find(p=>p.id===city.id);
    const missing={};
    let previous;
    for(let i=0;i<1461;i++){
      const date=new Date(Date.UTC(2025,0,1+i)).toISOString().slice(0,10);
      const opts={...p,...world,date};
      const schedule=calc({...opts,...trial});
      const minutes=review.events.map(e=>schedule[e].utcMinute);
      assert.ok(minutes.every((n,j)=>Number.isInteger(n)&&(!j||n>minutes[j-1])));
      if(previous)minGap=Math.min(minGap,minutes[0]-previous);
      previous=minutes[5];
      let baseline;
      try{baseline=calc(opts)}catch(e){assert.equal(e.message,"local_prayer_unresolved")}
      if(baseline)assert.deepEqual(schedule,baseline);
      else {
        const year=date.slice(0,4);
        missing[year]=(missing[year]||0)+1;
        if(date.endsWith("-12-22"))assert.equal(JSON.stringify(browser.calculateDiyanetEstimate({...opts,...trial})),JSON.stringify(schedule));
      }
    }
    assert.deepEqual(missing,city.missing);
  }
  assert.equal(minGap,64);
  assert.equal(minGap,review.diagnostics.trial.minimumGap);
});

test("southern trial requires the right profile and a local horizon",()=>{
  const o={...points.find(p=>p.id==="5RY4W"),...world,...trial,date:"2027-12-22"};
  for(const change of [{latitude:51},{polar:"nearest-latitude"},{diyanetDawnTransition:"pre-midnight"},
    {diyanetSouthernTwilight:true},{diyanetProfile:"solar-17"}]){
    assert.throws(()=>calc({...o,...change}),/southern twilight/i);
  }
  assert.throws(()=>calculatePrayerEvents({...o,method:"isna"}),RangeError);
  assert.throws(()=>calc({...o,latitude:-80}),/unresolved/);
});

test("Only uncertain crossings use the bounded declination interpolation",async()=>{
 const {apparentDeclination}=await import("../dist/solar-declination.js");
 const {twilightCrossing,refinedCrossing}=await import("../dist/dawn-crossing.js");
 const begin=Date.UTC(2025,0,1)/60000,end=Date.UTC(2037,0,1)/60000;
 for(const t of [NaN,begin-1,end,Infinity])assert.equal(apparentDeclination(t),undefined);
 for(let m=begin;m<end;m+=180)assert.ok(Math.abs(apparentDeclination(m))<23.5);
 const browser=runInNewContext(read("../site/engine.js")+"\nAzanAir");
 const study=JSON.parse(read("../site/calendar/review/southern-extended.json"));
 assert.deepEqual([study.complete,study.estimated,study.days,study.officialComparisons],[10631,2518,13149,0]);
 assert.deepEqual(study.changes,[10,48]);
 assert.equal(study.refined.length,6);
 assert.deepEqual([study.gap,study.jump],[58,26]);
 for(const rows of Object.values(study.references)){
  assert.deepEqual(rows.map(r=>[r.n,r.old,r.within,r.loss,r.spurious]),[[8,7,8,0,0],[317,312,317,0,0]]);
 }
 for(const {id,date,key} of study.refined){
  const p=points.find(p=>p.id===id);
  const day=Date.parse(date)/86400000;
  const args=[day,p.latitude,p.longitude,key];
  assert.equal(twilightCrossing(...args).status,"uncertain");
  const check=refinedCrossing(...args);
  assert.equal(check.status,"crossing");
  const opts={...p,date,...world,...trial};
  const e=calc(opts);
  assert.equal(e[key].utcMinute,Math.round(check.crossing));
  assert.deepEqual(JSON.parse(JSON.stringify(browser.calculateDiyanetEstimate(opts))),e);
 }
 for(const year of [2024,2037]){
  const args=[Date.UTC(year,0,20)/86400000,-53.1,-70.9,"isha"];
  assert.deepEqual(refinedCrossing(...args),twilightCrossing(...args));
 }
});

test("lower culmination controls keep withheld cases separate from timed crossings", () => {
  const grid = JSON.parse(read("../site/calendar/review/tangent-grid.json"));
  assert.equal(grid.cases, 9600);
  assert.equal(grid.officialComparisons, 0);
  for (const offset of [0.5, 1.5, 5, 35]) {
    const b = grid.bands[offset];
    assert.equal(b.cases, 2400);
    assert.equal(b.priorUncertain, 2400);
    assert.equal(b.referenceCrossings, 1200);
    assert.equal(b.uncertain, offset === 0.5 ? 2400 : 0);
    assert.equal(b.crossings, offset === 0.5 ? 0 : 1200);
    assert.equal(b.within60s, b.crossings);
    assert.equal(b.falsePositive + b.falseNegative, 0);
    assert.ok(b.maxDepthErrorArcsec < 0.5);
  }
});
