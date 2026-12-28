// Feed the output of moonsighting-curves.php to compare seasonal limits only.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import solar from "../dist/vendor/adhan/Astronomical.js";
import { dayOfYear } from "../dist/vendor/adhan/DateUtils.js";
const rows=readFileSync(process.argv[2],"utf8").trim().split(/\r?\n/);
assert.equal(rows.length,8768);
const seen=new Set(),results=["Fajr","General","Ahmer","Abyad"].map(name=>({name,exact:0,maximum:0}));
let dayMatches=0;
for(const row of rows){
  const [date,latitude,dyy,...values]=row.split(",");
  assert.equal(values.length,4);
  seen.add(date+"/"+latitude);
  const day=new Date(date), n=dayOfYear(day), y=day.getUTCFullYear(), lat=Number(latitude);
  if(solar.daysSinceSolstice(n,y,lat)===Number(dyy))dayMatches++;
  const limits=[day-solar.seasonAdjustedMorningTwilight(lat,n,y,day),
    ...["general","ahmer","abyad"].map(s=>solar.seasonAdjustedEveningTwilight(lat,n,y,day,s)-day)];
  for(const [i,t] of limits.entries()){
    const diff=Math.abs(Math.round(t/60000)-Number(values[i]));
    if(diff===0)results[i].exact++;
    results[i].maximum=Math.max(results[i].maximum,diff);
  }
}
assert.equal(seen.size,rows.length);
console.log({samples:rows.length,dayMatches,results});
