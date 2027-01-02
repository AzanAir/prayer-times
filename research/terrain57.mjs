import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculateMoroccoCatalogTrial,calculatePrayerEvents,createCatalogCalculator} from "../dist/index.js";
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
const report=[];
const byId=createCatalogCalculator(cities);
for(const location of cities.filter(p=>p.countryCode==="MA").sort((a,b)=>a.id.localeCompare(b.id))){
 const {id}=location;
 const days=months.flatMap(({month,table})=>{
  const rows=table.villes.filter(v=>v.n===location.city.split(" ·")[0]);
  assert.equal(rows.length,1);
  return rows[0].h.map((row,i)=>[month+"-"+String(i+1).padStart(2,"0"),row[1]]);
 });
 assert.equal(days.length,101);
 const r={id,better:0,same:0,worse:0,max:0};
 for(const [i,[date,time]] of days.entries()){
  assert.equal(Date.parse(date),Date.parse("2026-10-01")+86400000*i);
  const input={date,method:"morocco"};
  const a=calculatePrayerEvents({...location,...input});
  const b=calculateMoroccoCatalogTrial({date,location,model:"elevation-sunrise"});
  assert.deepEqual(byId(id,input),b);
  assert.deepEqual({...b,sunrise:a.sunrise},a);
  assert.match(time,/^\d\d:\d\d$/);
  const diff=e=>Math.abs((e.utcMinute-Date.parse(date)/60000)-parseInt(time)*60-Number(time.slice(3)));
  const x=diff(a.sunrise),y=diff(b.sunrise);
  r[y<x?"better":y===x?"same":"worse"]++;
  r.max=Math.max(r.max,y);
 }
 assert.equal(r.worse,0);
 assert.ok(r.max<=3);
 report.push(r);
}
assert.equal(report.length,15);
console.table(report);
writeFileSync("site/calendar/review/terrain57.json",JSON.stringify(report,null,2)+"\n");
