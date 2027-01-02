import test from "node:test";
import assert from "node:assert/strict";
import {createCatalogCalculator,calculatePrayerEvents,calculateMoroccoCatalogTrial} from "../dist/index.js";
import cities from "../research/calculator-cities.json" with {type:"json"};
import report from "../site/calendar/review/terrain57.json" with {type:"json"};
import {moroccoCatalog} from "../dist/morocco-catalog.js";

test("Morocco local ID rule matches 1,515 reviewed sunrises without replacing other events",()=>{
 const byId=createCatalogCalculator(cities);
 assert.deepEqual(report.map(r=>r.id).sort(),Object.keys(moroccoCatalog).sort());
 let improvements=0;
 for(const {id,better,same,worse,max} of report){
   assert.equal(better+same,101);
   assert.equal(worse,0);
   assert.ok(max<=3);
   improvements+=better;
   const location=cities.find(p=>p.id===id);
   for(let i=0;i<101;i++){
     const date=new Date(Date.UTC(2026,9,1+i)).toISOString().slice(0,10);
     const options={date,method:"morocco"};
     const point=calculatePrayerEvents({...location,...options});
     const local=byId(id,options);
     assert.deepEqual(local,calculateMoroccoCatalogTrial({date,location,model:"elevation-sunrise"}));
     assert.deepEqual({...local,sunrise:point.sunrise},point);
     assert.deepEqual(byId(id,{...options,catalogProfile:"standard"}),point);
     assert.deepEqual(byId(location,options),point);
     if(local.sunrise.utcMinute!==point.sunrise.utcMinute)assert.equal(local.sunrise.estimated,true);
   }
 }
 assert.equal(improvements,872);
});
test("Explicit horizons, date boundaries, manual Asr and mismatched catalog fields",()=>{
 const location=cities.find(p=>p.id==="JPJKX");
 const byId=createCatalogCalculator([location]);
 const opts={method:"MOROCCO",date:"2026-12-01",madhab:"hanafi"};
 const base=calculatePrayerEvents({...location,...opts});
 const local=byId(location.id,opts);
 assert.notDeepEqual(local.sunrise,base.sunrise);
 assert.deepEqual({...local,sunrise:base.sunrise},base);
 for(const change of [{moroccoHorizon:{east:0.1,west:0.3}},{date:"2026-09-30"},{date:"2027-01-10"},{method:"mwl"}])
   assert.deepEqual(byId(location.id,{...opts,...change}),calculatePrayerEvents({...location,...opts,...change}));
 for(const change of [{id:"ABCDE"},{countryCode:"DZ"},{timezone:"Africa/Algiers"},{latitude:32},{longitude:-7}]){
   const altered={...location,...change};
   assert.deepEqual(createCatalogCalculator([altered])(altered.id,opts),calculatePrayerEvents({...altered,...opts}));
 }
});
