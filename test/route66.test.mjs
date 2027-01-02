import test from "node:test";
import assert from "node:assert/strict";
import {calculatePrayerEvents as calc,createCatalogCalculator,calculateJakimHistoricalZone,explainPrayerEvents} from "../dist/index.js";
import cities from "../research/calculator-cities.json" with {type:"json"};
import results from "../site/calendar/review/kelantan66.json" with {type:"json"};
import routing from "../site/calendar/review/route66.json" with {type:"json"};
import {calculator} from "./calculator-helper.mjs";
const byId=createCatalogCalculator(cities);
const point={countryCode:"MY",timezone:"Asia/Kuala_Lumpur",method:"jakim"};
test("Historical Kelantan additions use only the station Isha, independently of Asr",()=>{
 let count=0;
 for(const {zone,year,days,station,city,controls} of results){
  if(zone==="KTN02"&&year===2021)continue;
  assert.equal(controls.city18.worse,0);
  for(let i=0;i<days;i++){
   const date=new Date(Date.UTC(year,0,1+i)).toISOString().slice(0,10);
   const p={...point,date,latitude:city[0],longitude:city[1]};
   const stationTime=calc({...p,latitude:station[0],longitude:station[1],jakimRegion:"kelantan"}).isha;
   for(const madhab of ["hanafi","standard"]){
    const raw=calc({...p,madhab});
    const trial=calc({...p,madhab,jakimIshaZone:zone});
    assert.deepEqual(trial,{...raw,isha:stationTime});
    if(zone==="KTN01"){
     const opts={method:"jakim",date,madhab};
     assert.deepEqual(byId("PLL9H",opts),trial);
     assert.deepEqual(byId("PLL9H",{...opts,catalogProfile:"standard"}),raw);
     assert.deepEqual(byId("PLL9H",{...opts,jakimRegion:"kelantan"}),calc({...p,madhab,jakimRegion:"kelantan"}));
    }
   }
   count++;
  }
 }
 assert.equal(count,2557);
});
test("Full historical schedules do not change the KTN02 Isha-only restriction in 2021",()=>{
 for(const r of results){
  const date=r.year+"-03-18";
  assert.equal(calculateJakimHistoricalZone({zone:r.zone,date}).fajr.estimated,date<"2020-04-24");
  const input={...point,date,jakimIshaZone:r.zone,latitude:r.city[0],longitude:r.city[1]};
  if(r.zone==="KTN02"&&r.year===2021)assert.throws(()=>calc(input),RangeError);
  else assert.equal(explainPrayerEvents(input).details.isha.solarDepressionDegrees,17);
  for(const date of ["2017-12-31","2028-01-01","2019-02-29"])assert.throws(()=>calc({...input,date}),RangeError);
 }
 for(const tr of [false,true]){
  const {get}=calculator("?catalogId=PLL9H&date=2018-01-01",tr);
  assert.equal(get("catalogProfile").label.hidden,false);
  assert.match(get("source").textContent,/PLL9H/);
  assert.match(calculator("?kelantanIsha=KTN02&date=2021-03-18",tr).get("error").textContent,/2021/);
  assert.equal(calculator("?kelantanIsha=KTN02&date=2020-02-29",tr).get("answer").hidden,false);
 }
});
test("Ten years of Malaysian routes and four worldwide controls isolate the Kota Bharu ID",()=>{
 assert.equal(routing.rows.length,10);
 assert.equal(routing.rows.reduce((a,r)=>a+r.checks,0),3652*31);
 for(const r of routing.rows){
  assert.deepEqual(r.changed,{PLL9H:r.days});
  assert.ok(r.minNight>0);
 }
 assert.equal(routing.all.length,4);
 for(const r of routing.all){
  assert.equal(r.checks,8490);
  assert.deepEqual(r.changed,["PLL9H"]);
 }
});
