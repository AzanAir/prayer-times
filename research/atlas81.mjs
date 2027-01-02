import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculateMoroccoCatalogTrial,explainPrayerEvents} from "../dist/index.js";
import cities from "./calculator-cities.json" with {type:"json"};
const read=(file,digest)=>{
 const bytes=readFileSync(file);
 assert.equal(createHash("sha256").update(bytes).digest("hex"),digest);
 return bytes.toString();
};
const months=Object.entries({
 "2026-10":"426bec493cc934558c118051b443696734cba27ab4a1a2e7ebabccf117f62b3c",
 "2026-11":"17f3372351fc53c1bcf22d0bb32ffee5b0e13592c8e0950b6710a5150a63c9eb",
 "2026-12":"6616d96c807331cfd1fb720b036b83d79b57c402f7dcc2ce8962afca1e388f69",
 "2027-01":"ff55464f1d84be29732e756d19c7acef1eea5beb4f2ecf12d1d1073b96fe2a81"
}).map(([month,sha])=>{
 const raw=read("test-data/private/swarm/morocco57/"+month+".js",sha);
 const table=JSON.parse(raw.match(/\.push\((.*)\);\s*$/)[1]);
 assert.deepEqual([table.annee,table.mois],month.split("-").map(Number));
 assert.equal(table.fuseau,"GMT");
 assert.equal(table.cols[1],"Chorouq");
 assert.equal(table.villes.length,190);
 assert.ok(table.villes.every(v=>v.h.length===(month==="2027-01"?9:month==="2026-11"?30:31)));
 return {month,table};
});
import {moroccoCatalog} from "../dist/morocco-catalog.js";
const zeros=()=>[0,0,0,0];
const group=()=>({days:0,elevation:zeros(),fixed:zeros(),fixedLost:zeros(),guarded:zeros(),lost:zeros(),worse:0});
const report={autumn:group(),january:group(),cities:[]};
for(const location of cities.filter(p=>p.countryCode==="MA")){
 const {id,latitude,longitude,timezone}=location;
 const [lat,lon,,,east,west]=moroccoCatalog[id];
 assert.deepEqual([lat,lon],[latitude,longitude]);
 const city={id,autumn:group(),january:group()};
 report.cities.push(city);
 for(const {month,table} of months){
  const found=table.villes.filter(v=>v.n===location.city.split(" ·")[0]);
  assert.equal(found.length,1);
  const scope=month==="2027-01"?"january":"autumn";
  found[0].h.forEach((clocks,i)=>{
   const date=month+"-"+String(i+1).padStart(2,"0");
   if(date<"2026-10-08")return;
   assert.match(clocks[1],/^\d\d:[0-5]\d$/);
   const target=Date.parse(date)/60000+parseInt(clocks[1])*60+Number(clocks[1].slice(3));
   const a=calculateMoroccoCatalogTrial({location,date,model:"elevation-sunrise"}).sunrise.utcMinute;
   const fit=explainPrayerEvents({date,latitude,longitude,timezone,method:"morocco",moroccoHorizon:{east,west}});
   const {baseUtcMs,adjustmentMinutes}=fit.details.sunrise;
   const b=fit.events.sunrise.utcMinute;
   const c=Math.abs(baseUtcMs+(adjustmentMinutes-a)*60000)>60000?b:a;
   const actual=calculateMoroccoCatalogTrial({location,date,model:"calibrated-sunrise"});
   assert.equal(actual.sunrise.utcMinute,c);
   for(const g of [report[scope],city[scope]]){
    g.days++;
    if(Math.abs(c-target)>Math.abs(a-target))g.worse++;
    for(let k=0;k<=3;k++){
     if(Math.abs(a-target)<=k)g.elevation[k]++;
     if(Math.abs(b-target)<=k)g.fixed[k]++;
     else if(Math.abs(a-target)<=k)g.fixedLost[k]++;
     if(Math.abs(c-target)<=k)g.guarded[k]++;
     else if(Math.abs(a-target)<=k)g.lost[k]++;
    }
   }
  });
 }
}
console.log(report.autumn,report.january);
writeFileSync("site/calendar/review/atlas81.json",JSON.stringify(report,null,2)+"\n");
