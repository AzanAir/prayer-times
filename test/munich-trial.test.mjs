import test from "node:test";
import assert from "node:assert/strict";
import {calculateMunichTimetableTrial as trial,calculatePrayerEvents} from "../dist/index.js";
import {calculator} from "./calculator-helper.mjs";
import study from "../site/calendar/review/mwl62.json" with {type:"json"};
test("The Munich API reproduces the independent trial across both Asr choices and DST",()=>{
 let count=0;
 for(const month of study.months)for(let d=1;d<=month.days;d++){
  const date=month.id+"-"+String(d).padStart(2,"0");
  count++;
  for(const madhab of ["hanafi","standard"]){
   const times=trial({date,madhab});
   const base=calculatePrayerEvents({...study.point,date,method:"mwl",madhab,highLatitude:"seventh"});
   for(const k of Object.keys(base)){
    const delay=k==="dhuhr"?3:k==="maghrib"?2:0;
    assert.equal(times[k].dayOffset,0);
    if(!delay)assert.deepEqual(times[k],base[k]);
    else {
     assert.equal(times[k].estimated,true);
     assert.equal(times[k].utcMinute,base[k].utcMinute+delay);
     const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(-2));
     assert.equal(minutes(times[k].time),minutes(base[k].time)+delay);
    }
   }
  }
 }
 assert.equal(count,762);
 for(const date of ["2026-11-30","2027-02-29","2029-01-01"])assert.throws(()=>trial({date,madhab:"hanafi"}),RangeError);
 for(const madhab of [undefined,"other",null])assert.throws(()=>trial({date:"2028-02-29",madhab}),RangeError);
});
test("Munich calculator shows its actual fixed point, never silently switches a manual Asr choice",()=>{
 for(const lang of [false,true]){
  const {get}=calculator("?munichTrial=1&madhab=hanafi&date=2028-02-29",lang);
  const city=get("city").value;
  const change=id=>get("settings").oninput({target:{id,tagName:"SELECT"}});
  for(const madhab of ["hanafi","standard"]){
   assert.equal(get("rule").value,madhab);
   assert.equal(get("answer").hidden,false);
   assert.ok(get("city").disabled);
   assert.match(get("caption").textContent,/3MXLP.*Europe\/Berlin/);
   assert.ok(get("source").textContent.includes("calculateMunichTimetableTrial"));
   assert.ok(get("source").textContent.includes(madhab));
   assert.ok(get("times").innerHTML.includes(trial({date:"2028-02-29",madhab}).asr.time));
   get("rule").value="standard";change("rule");
  }
  get("method").value="mwl";change("method");
  assert.equal(get("city").value,city);
  assert.equal(get("city").disabled,false);
  assert.match(get("source").textContent,/explainPrayerEvents/);
  assert.equal(calculator("?munichTrial=1&date=2026-11-30",lang).get("answer").hidden,true);
 }
});
