// Bundle only cross-checked counts. The source calendars stay in the local archive.
import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import assert from "node:assert/strict";
const input=name=>JSON.parse(readFileSync(join(process.argv[2],name+".json")));
const full=input("asia3/full"),forecast=input("asia3/report"),screen=input("asia3/screen");
const window=input("angle/report");
const base=JSON.parse(readFileSync(new URL("../site/calendar/review/combined-forecast.json",import.meta.url))).groups;
assert.deepEqual(full.base,base.AS.original);
assert.equal(full.days,base.AS.days);
const asia={days:full.days,locations:full.locations,candidates:Object.values(screen).flat().length,sites:Object.keys(forecast.sites),base:full.base,trial:full.final};
for(const [i,row] of full.final.entries()){
 if(i>0&&i<5)assert.deepEqual(row,full.base[i]);
 else{
  const result=forecast.AS.quadratic[i===0?0:1];
  assert.deepEqual(result.after,row);
  assert.deepEqual(result.loss,[0,0,0,0]);
  assert.deepEqual(result.gain,row.map((n,j)=>n-full.base[i][j]));
 }
}
asia.sensitivity=window.world.quadratic.map((v,i)=>{
 assert.deepEqual(v.base,base.world.original[i===0?0:5]);
 return {gain:v.gain,loss:v.loss};
});
const kingston=input("king3/results").results;
const months=Object.values(input("king3/editions").monthly);
for(const m of months)for(const e of m.editions)assert.equal(e.matches,6*m.days);
assert.equal(months.reduce((n,m)=>n+m.editions.length,0),26);
assert.equal(kingston.all.multipleEditions,months.filter(m=>m.editions.length>1).reduce((n,m)=>n+m.days,0));
const kedah=[];
for(const phase of ["report","holdout","next"]){
 for(const {zone,year=2025,stats} of input("jakim3/"+phase)){
  const days=year===2024?366:365;
  const {daily,monthly,engineGuard:g}=stats;
  for(let i=0;i<4;i++){
   assert.equal(daily.hits[i]+g.gain[i]-g.loss[i],g.hits[i]);
   assert.ok(g.hits[i]<=days);
  }
  kedah.push({zone,year,days,phase,daily:daily.hits,monthly:monthly.hits,trial:g.hits,loss:g.loss,gain:g.gain});
 }
}
assert.equal(new Set(kedah.map(r=>r.zone+r.year)).size,13);
writeFileSync(new URL("../site/calendar/review/seasonal-controls.json",import.meta.url),JSON.stringify({asia,kingston,kedah})+"\n");
