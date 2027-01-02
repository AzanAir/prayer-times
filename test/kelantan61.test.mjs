import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createCatalogCalculator} from "../dist/index.js";
import cities from "../research/calculator-cities.json" with {type:"json"};
import report from "../site/calendar/review/kelantan61.json" with {type:"json"};

const points=cities.filter(c=>c.countryCode==="MY");
test("The reviewed Malaysian pins contain Kota Bharu and no KTN02 record",()=>{
 const pins=points.map(({id,latitude,longitude,timezone})=>[id,latitude,longitude,timezone]).sort();
 assert.equal(createHash("sha256").update(JSON.stringify(pins)).digest("hex"),report.pins);
 assert.equal(report.catalog,8490);
 assert.equal(report.malaysia,31);
 assert.deepEqual(report.ids,[{id:"PLL9H",district:"KOTA BHARU"}]);
 assert.deepEqual(report.control,{jeli:["JELI"],posDakoh:["LOJING"],village:["LOJING"]});
 const sum=f=>report.records.reduce((s,r)=>s+f(r),0);
 assert.equal(sum(r=>r.checks),67921);
 assert.equal(sum(r=>r.changed),2191);
 assert.deepEqual([0,1].map(n=>sum(r=>r.selected[n])),[2022,2191]);
 assert.deepEqual([0,1].map(n=>sum(r=>r.swapped[n])),[591,1037]);
});
test("No known Malaysian ID takes explicit KTN02 and only Kota Bharu takes automatic Isha",()=>{
 const calc=createCatalogCalculator(points);
 for(const {id} of points)for(const date of ["2017-12-31","2018-01-01","2020-02-29","2021-12-31","2022-01-01","2024-02-29","2027-12-31","2028-01-01"]){
  const options={date,method:"jakim"};
  const a=calc(id,options),b=calc(id,{...options,catalogProfile:"standard"});
  assert.throws(()=>calc(id,{...options,jakimIshaZone:"KTN02"}),RangeError);
  if(id==="PLL9H"&&date>="2018-01-01"&&date<"2028-01-01"){
   assert.deepEqual({...a,isha:b.isha},b);
   assert.deepEqual(a,calc(id,{...options,jakimIshaZone:"KTN01"}));
  }else assert.deepEqual(a,b);
 }
});
