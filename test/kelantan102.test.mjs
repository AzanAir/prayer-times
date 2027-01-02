import test from "node:test";
import assert from "node:assert/strict";
import {calculator} from "./calculator-helper.mjs";
import swapped from "../site/calendar/review/kelantan-swap102.json" with {type:"json"};
import sky from "../site/calendar/review/kelantan-solar102.json" with {type:"json"};
test("Kelantan warns about a map conflict without changing the selected zone",()=>{
 for(const lang of [false,true])for(const zone of ["KTN01","KTN02"]){
  const other=zone==="KTN01"?"KTN02":"KTN01";
  const {get,select,point}=calculator("?kelantanIsha="+zone+"&date=2026-03-16",lang);
  const marker=lang?"Seçiminiz korunuyor":"Your selection is still active";
  const warning=()=>get("warning").textContent;
  assert.ok(!warning().includes(marker));
  const choice="jakim-"+other.toLowerCase();
  assert.equal(select(choice).jakimIshaZone,other);
  assert.ok(warning().includes(marker)&&warning().includes(zone)&&warning().includes(other),warning());
  assert.equal(get("method").value,choice);
  assert.equal(select("jakim-"+zone.toLowerCase()).jakimIshaZone,zone);
  assert.ok(!warning().includes(marker));
  point("2026-03-16",5.5,102.2,"Asia/Kuala_Lumpur");
  assert.equal(select(choice).jakimIshaZone,other);
  assert.ok(!warning().includes(marker));
 }
});
test("JAKIM 2022–27 station crossover uses the same dates for each zone and engine",()=>{
 assert.equal(swapped.rows.length,12);
 for(const zone of ["KTN01","KTN02"]){
  const a=swapped.rows.filter(r=>r.zone===zone);
  assert.deepEqual(a.map(r=>r.year),[2022,2023,2024,2025,2026,2027]);
  for(const r of a){
   assert.equal(sky.hashes["jakim/"+zone+"/"+r.year+".csv"],r.sha256);
   assert.equal(r.correct[1],r.days);
   assert.ok(r.swapped[3]<r.days);
  }
  for(const model of ["DE421","PyEphem"]){
   assert.equal(sky[zone][17][model].ceilWholeSec.hits[1],2191);
   assert.equal(sky[zone][18][model].ceilWholeSec.hits[1],0);
  }
 }
 assert.equal(swapped.rows.reduce((n,r)=>n+r.days-r.swapped[3],0),572);
});
import sites from "../site/calendar/review/kelantan102.json" with {type:"json"};
test("Kelantan counts site-years separately from shared zone dates",()=>{
 assert.equal(sites.rows.length,12);
 let samples=0;
 for(const [i,r] of sites.rows.entries()){
  const a=swapped.rows[i];
  assert.deepEqual([r.year,r.zone,r.sha256,r.days,r.stationDays],[a.year,a.zone,a.sha256,a.days,a.correct]);
  assert.equal(r.sites,r.zone==="KTN01"?167:105);
  assert.deepEqual(r.lost,[0,0,0,0]);
  assert.equal(r.worse,0);
  assert.equal(r.pass.point[3],0);
  assert.equal(r.pass.region[3],r.sites);
  assert.equal(r.pass.confirmed[1],r.sites);
  assert.equal(r.region[3],r.sites*r.days);
  assert.deepEqual(r.confirmed,a.correct.map(n=>n*r.sites));
  samples+=r.sites*r.days;
 }
 assert.equal(samples,595952);
});
