import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,calculateJakimZoneEvents,createCatalogCalculator} from "../dist/index.js";
import rows from "../site/calendar/review/jakim66.json" with {type:"json"};
import pins from "../site/calendar/review/kelantan-years.json" with {type:"json"};
import stations from "../research/malaysia-jupem.json" with {type:"json"};
import cities from "../research/calculator-cities.json" with {type:"json"};
import mappings from "../research/malaysia-ids.json" with {type:"json"};

test("Archived Isha clocks use four distinct zone-years and two KTN01 comparison points",()=>{
 assert.equal(rows.length,6);
 assert.equal(new Set(rows.map(r=>r.source)).size,4);
 for(const r of rows){
  const pin=pins.find(v=>v.zone===r.zone&&v.year===r.year);
  assert.equal(pin.sha256,r.source);
  assert.deepEqual(pin.independent[5],r.independent);
  assert.equal(r.days,r.year===2020?366:365);
  for(const sample of [r.standard,r.regional]){
   assert.deepEqual(sample.after,pin.events[5]);
   for(let j=0;j<=3;j++){
    assert.equal(sample.before[j]+sample.gain[j]-sample.loss[j],sample.after[j]);
    assert.equal(sample.loss[j],sample.worse.filter(v=>v.thresholds.includes(j)).length);
   }
  }
  for(const miss of r.exceptions)assert.equal(miss.selected,miss.independent);
  const [latitude,longitude]=stations[r.zone].points[0].map(([d,m,s])=>d+m/60+s/3600);
  const clocks=Array.from({length:r.days},(_,i)=>{
   const stamp=Date.UTC(r.year,0,i+1),date=new Date(stamp).toISOString().slice(0,10);
   const options={date,latitude:r.latitude,longitude:r.longitude,method:"jakim",countryCode:"MY",timezone:"Asia/Kuala_Lumpur"};
   const base=calculatePrayerEvents(options);
   const regional=calculatePrayerEvents({...options,jakimRegion:"kelantan"});
   const station=calculateJakimZoneEvents({date,points:[{latitude,longitude}],jakimRegion:"kelantan"});
   return [date,...[base,regional,station].map(t=>t.isha.utcMinute-stamp/60000+480)];
  });
  assert.equal(createHash("sha256").update(JSON.stringify(clocks)).digest("hex"),r.engine);
 }
});
test("Station selection retains every standard Kota Bharu match while the Jeli archive loses one",()=>{
 const kota=rows.filter(r=>r.id==="PLL9H"),jeli=rows.filter(r=>r.id==="Jeli");
 assert.equal(kota.reduce((n,r)=>n+r.standard.after[1],0),730);
 assert.equal(kota.reduce((n,r)=>n+r.standard.before[3],0),616);
 assert.deepEqual(kota.flatMap(r=>r.standard.worse),[]);
 assert.deepEqual(jeli.flatMap(r=>r.standard.worse),[{date:"2021-03-18",point:1,station:-2,thresholds:[1]}]);
 assert.equal(rows.filter(r=>r.id==="study").reduce((n,r)=>n+r.regional.loss[0],0),7);
});
test("No non-Kelantan Malaysian record takes a Kelantan Isha zone and all manual region overrides remain explicit",()=>{
 const locations=cities.filter(p=>p.countryCode==="MY");
 assert.equal(locations.length,31);
 const calc=createCatalogCalculator(locations);
 for(const location of locations){
  const {id}=location;
  for(const date of ["2022-01-01","2024-02-29","2027-12-31"]){
   const o={date,method:"jakim",madhab:"hanafi"};
   const standard=calc(id,{...o,catalogProfile:"standard"});
   const regional=calc(id,{...o,jakimRegion:"kelantan"});
   assert.deepEqual({...regional,isha:standard.isha},standard);
   assert.deepEqual(regional,calculatePrayerEvents({...location,...o,jakimRegion:"kelantan"}));
   for(const zone of ["KTN01","KTN02"]){
    const args={...o,jakimIshaZone:zone};
    if(mappings[id].zone!==zone)assert.throws(()=>calc(id,args),RangeError);
    else assert.deepEqual(calc(id,args),calc(id,o));
   }
  }
 }
});
