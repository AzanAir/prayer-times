import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createCatalogCalculator,calculatePrayerEvents,calculateJakimCatalogTrial,calculateJakim2027CatalogTrial} from "../dist/index.js";
const read=name=>JSON.parse(readFileSync(new URL("../"+name+".json",import.meta.url)));
const {catalog,doha,kelantan,keys,winter,dohaModels}=read("site/calendar/review/local47");
const zones=read("research/malaysia-ids");
test("Only Doha and Kota Bharu are identified in the two catalog studies",()=>{
 assert.deepEqual(catalog.QA,["3T3QC","NPZJS","Y6C79"]);
 assert.equal(doha.id,"NPZJS");
 assert.equal(catalog.MY.length,31);
 assert.deepEqual(catalog.MY,Object.keys(zones).sort());
 assert.deepEqual(catalog.MY.filter(id=>zones[id].zone.startsWith("KTN")),[kelantan.id]);
 assert.equal(kelantan.id,"PLL9H");
 assert.equal(zones.PLL9H.zone,"KTN01");
});
test("A full profile moves exact dawn times but evening-only changes retain all earlier matches",()=>{
 for(const g of [doha,kelantan]){
  const {days,base,trial,lost}=g.limited;
  assert.equal(days,g===doha?296:2191);
  assert.deepEqual(base,g.full.base);
  assert.equal(g.full.lost[0][0],g===doha?21:1);
  assert.equal(lost.flat().reduce((a,b)=>a+b),0);
  assert.equal(Object.values(g.years).reduce((n,r)=>n+r.days,0),days);
  for(const s of [g.full,g.limited,...Object.values(g.years)]){
   for(const i of keys.keys())for(let j=0;j<=3;j++){
    assert.equal(s.base[i][j]-s.lost[i][j]+s.gain[i][j],s.trial[i][j]);
    assert.ok(s.trial[i][j]<=s.days);
   }
  }
  const boundary=g===doha?4:5;
  assert.deepEqual(base.slice(0,boundary),trial.slice(0,boundary));
  for(let i=boundary;i<6;i++){
   assert.deepEqual(base[i],g===doha?[0,0,224,294]:[0,0,164,1877]);
   assert.deepEqual(trial[i],[g===doha?70:2022,days,days,days]);
  }
 }
});
test("Offline clock digests cover six events on 384 unique Doha and 2191 Kota Bharu dates",()=>{
 const location={latitude:6.04861,longitude:102.273206,countryCode:"MY",timezone:"Asia/Kuala_Lumpur",id:"PLL9H"};
 const qa={latitude:25.251557,longitude:51.564826,countryCode:"QA",timezone:"Asia/Qatar"};
 const catalogCalc=createCatalogCalculator([location,{...qa,id:"NPZJS"}]);
 for(const g of [doha,winter,kelantan]){
  const digest=createHash("sha256");
  let previous="",count=0;
  for(const [a,b] of g.dates??[["2022-01-01","2027-12-31"]]){
   for(let ms=Date.parse(a);ms<=Date.parse(b);ms+=86400000){
    const date=new Date(ms).toISOString().slice(0,10);
    assert.ok(date>previous);
    previous=date;
    let events;
    if(g!==kelantan){
     events=calculatePrayerEvents({...qa,date,method:"qatar",regionalProfile:"doha-evening"});
     assert.equal(events.isha.utcMinute-events.maghrib.utcMinute,90);
     assert.deepEqual(catalogCalc(g.id,{method:"qatar",date,regionalProfile:"doha-evening"}),events);
     const actual=catalogCalc(g.id,{method:"qatar",date});
     for(const key of ["imsak",...keys.slice(0,4)])assert.deepEqual(actual[key],events[key]);
     const sunset=Math.ceil(new SolarTime(new Date(date),qa).sunset*60)+2;
     for(const [key,offset] of [["maghrib",0],["isha",90]]){
      const utcMinute=Date.parse(date)/60000+sunset+offset;
      assert.deepEqual(actual[key],{utcMinute,estimated:true,dayOffset:0,
       time:new Date((utcMinute+180)*60000).toISOString().slice(11,16)});
     }
    }else{
     const {id,...point}=location;
     const zone=(date<"2027"?calculateJakimCatalogTrial:calculateJakim2027CatalogTrial)({date,location});
     assert.equal(zone.zone??zone.area,"KTN01");
     events={...calculatePrayerEvents({...point,date,method:"jakim"}),isha:zone.events.isha};
     assert.deepEqual(catalogCalc(g.id,{method:"jakim",date}),events);
    }
    const utc=keys.map(key=>events[key].utcMinute);
    assert.ok(utc.every((v,i)=>!i||v>utc[i-1]));
    digest.update([date,...utc].join(",")+"\n");
    count++;
   }
  }
  assert.equal(count,g.limited.days);
  assert.equal(digest.digest("hex"),g.digest);
 }
});

test("Winter holdout isolates the costs of both fixed Doha shifts",()=>{
 assert.equal(winter.limited.days,88);
 assert.equal(dohaModels.independentWithin,88);
 assert.ok(dohaModels.peakSeconds<3);
 assert.deepEqual(winter.exceptions,[["2025-12-13",2],["2025-12-26",2],["2025-12-31",2]]);
 for(const [model,counts,loss] of [["fixedTwo",[308,382,384,384],0],["fixedThree",[71,381,384,384],3],["upward",[233,384,384,384],0]]){
  const r=dohaModels[model];
  assert.equal(r.days,384);
  for(const [i,row] of r.trial.entries()){
   assert.deepEqual(row,i<4?r.base[i]:counts);
   assert.deepEqual(r.lost[i],[0,i<4?0:loss,0,0]);
   for(let j=0;j<=3;j++)assert.equal(r.base[i][j]-r.lost[i][j]+r.gain[i][j],row[j]);
  }
 }
});
