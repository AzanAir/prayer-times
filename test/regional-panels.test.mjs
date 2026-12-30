import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL("../site/"+path,import.meta.url),"utf8");
const data=JSON.parse(read("research-data.js").split("const reportData = ")[1].trim().replace(/;$/,""));
test("Regional panels keep the original controls and independently generated studies separate",()=>{
 const studies={africaPoints:"africa-points",africaHistory:"africa45",transitionDates:"transition-dates",
  austinTransfer:"isna45",labuan2018:"malaysia45",moroccoStations:"ma45",moonTransfer:"msc45",
  regionalTransfer:"regions45",singaporeShadow:"sg45",additionalSources:"sources45",makkahYear:"umm45",
  portugalYears:"west45",
  karachiPosters:"shadow45",
  adrarYear:"adrar-check",
  localCatalog:"local47",yearChecks:"years47",moroccoSeasons:"morocco47",
  gulfYears:"gulf-years",cairoYear:"season45"};
 for(const [key,file] of Object.entries(studies)){
  assert.deepEqual(data[key],JSON.parse(read("calendar/review/"+file+".json")),file);
 }
});

test("Adrar retains all twelve tables and the three-minute Maghrib margin",()=>{
 const {pages,total,misses}=data.adrarYear;
 assert.equal(pages.length,12);
 assert.equal(pages.reduce((n,r)=>n+r.days,0),166);
 assert.equal(total.plain[4][1],0);
 for(const row of [...total.default,...total.ephem])assert.equal(row[1],166);
 assert.deepEqual(misses,[]);
});

test("Gulf seasonal checks count unresolved clock differences in both models",()=>{
 const {kuwait,dubai}=data.gulfYears;
 for(const model of ["default","ephem"]){
  assert.deepEqual(kuwait[model].map(r=>r[1]),[30,30,30,30,30,29]);
  assert.deepEqual(dubai[model].map(r=>r[1]),[12,12,12,9,12,12]);
 }
 assert.deepEqual([...kuwait.misses,...dubai.misses].map(m=>[m.date,m.key,m.delta,m.independent]),[
  ["2020-04-30","isha",2,2],["2023-09-23","asr",9,9],["2024-01-02","asr",-12,-12],["2024-01-14","asr",-2,-2]]);
});
