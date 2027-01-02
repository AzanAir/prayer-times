import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,explainPrayerEvents,calculateJakim2027Trial,calculateJakimHistoricalZone,createCatalogCalculator} from "../dist/index.js";
import rows from "../site/calendar/review/isha58.json" with {type:"json"};
import cities from "../research/calculator-cities.json" with {type:"json"};
import {calculator} from "./calculator-helper.mjs";
const point={method:"jakim",latitude:5.7025,longitude:101.8432,timezone:"Asia/Kuala_Lumpur",countryCode:"MY"};
test("Explicit Kelantan Isha reproduces 4,382 checked times and preserves all other clocks",()=>{
 assert.equal(new Set(rows.map(r=>r.zone+r.year)).size,12);
 const sum=(field,i)=>rows.reduce((n,r)=>n+r[field][i],0);
 assert.deepEqual([0,1,2,3].map(i=>sum("selected",i)),[4024,4382,4382,4382]);
 assert.deepEqual([0,1,2,3].map(i=>sum("base",i)),[0,67,1029,3131]);
 for(const r of rows){
  const times=[];
  assert.equal(r.days,r.year===2024?366:365);
  assert.deepEqual(r.lost,[0,0,0,0]);
  for(let i=0;i<r.days;i++){
   const date=new Date(Date.UTC(r.year,0,1+i)).toISOString().slice(0,10);
   const options={...point,...(r.zone==="KTN01"?{latitude:6.1254,longitude:102.2381}:{}),date,madhab:i%2?"hanafi":"standard"};
   const base=calculatePrayerEvents(options);
   const local=calculatePrayerEvents({...options,jakimIshaZone:r.zone});
   assert.deepEqual({...local,isha:base.isha},base);
   times.push(local.isha.utcMinute);
  }
  assert.equal(createHash("sha256").update(JSON.stringify(times)).digest("hex"),r.sha256);
 }
});
test("Zone choice is explicit, validated and explained at the reference point",()=>{
 const input={...point,date:"2027-01-01",jakimIshaZone:"KTN02"};
 const {events,details}=explainPrayerEvents(input);
 const reference=explainPrayerEvents({...point,date:input.date,latitude:4+57/60,longitude:101.5,jakimRegion:"kelantan"});
 assert.deepEqual(details.isha,reference.details.isha);
 assert.equal(details.isha.solarDepressionDegrees,17);
 assert.deepEqual(events.isha,reference.events.isha);
 assert.deepEqual({...details,isha:null},{...explainPrayerEvents({...point,date:input.date}).details,isha:null});
 for(const change of [{date:"2021-12-31"},{date:"2028-01-01"},{date:"2022-02-29"},{method:"mwl"},{method:"diyanet-experimental"},{countryCode:"ID"},{countryCode:undefined},{timezone:"Asia/Kuching"},{jakimIshaZone:"KTN03"},{jakimIshaZone:null},{jakimRegion:"kelantan"}]){
  assert.throws(()=>calculatePrayerEvents({...input,...change}),RangeError);
 }
 const calc=createCatalogCalculator(cities);
 const args={method:"jakim",date:input.date,jakimIshaZone:"KTN02"};
 assert.throws(()=>calc("PLL9H",args),/conflicts/);
 assert.deepEqual(calc("PLL9H",{...args,jakimIshaZone:"KTN01"}),calc("PLL9H",{method:"jakim",date:input.date}));
});
test("Calculator distinguishes point Isha from a full zone, including 2027 without a city ID",()=>{
 for(const lang of [false,true]) for(const zone of ["KTN01","KTN02"]) for(const year of [2026,2027]){
  const date=year+"-03-15";
  const {get}=calculator("?kelantanIsha="+zone+"&date="+date,lang);
  assert.equal(get("city").value,"");
  assert.equal(get("answer").hidden,false);
  assert.ok(get("warning").textContent.includes(zone==="KTN02"?"Pos Dakoh":"Bandar Rantau Panjang"));
  const args=JSON.parse(get("source").textContent.match(/explainPrayerEvents\((\{[^)]*\})\);/)[1]);
  assert.equal(args.jakimIshaZone,zone);
  const area=year===2027?calculateJakim2027Trial({date,area:zone}):calculateJakimHistoricalZone({date,zone});
  assert.deepEqual(calculatePrayerEvents(args).isha,area.isha);
  const full=calculator("?jakimZone="+zone+"&date="+date,lang).get;
  assert.equal(full("answer").hidden,false);
  assert.match(full("source").textContent,year===2027?/calculateJakim2027Trial/:/calculateJakimHistoricalZone/);
  for(const e of Object.values(area))assert.ok(full("times").innerHTML.includes(e.time));
 }
 for(const zone of ["SGR01","KDH05"])assert.equal(calculator("?jakimZone="+zone+"&date=2027-01-01").get("answer").hidden,true);
});
test("2027 calculator accepts the 24 direct zone codes, keeping Selangor and Kedah boundaries",()=>{
 const {get}=calculator("?jakimZone=KTN02&date=2027-03-15");
 const choices=get("historyZone").options.filter(o=>o.value);
 assert.equal(choices.length,29);
 const accepted=[];
 for(const option of choices){
  const zone=option.value;
  get("historyZone").value=zone;
  get("settings").oninput({target:{id:"historyZone",tagName:"SELECT"}});
  if(/^(SGR0[123]|KDH0[25])$/.test(zone)){
    assert.equal(get("answer").hidden,true);
    assert.ok(get("error").textContent);
    continue;
  }
  assert.equal(get("answer").hidden,false,zone);
  assert.ok(get("source").textContent.includes('"area": "'+zone+'"'));
  const actual=calculateJakim2027Trial({date:"2027-03-15",area:zone});
  for(const time of Object.values(actual))assert.ok(get("times").innerHTML.includes(time.time));
  accepted.push(zone);
 }
 assert.equal(new Set(accepted).size,24);
});
