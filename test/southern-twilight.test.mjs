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
