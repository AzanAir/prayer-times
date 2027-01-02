import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc} from "../dist/index.js";
const sites=JSON.parse(readFileSync("../location-catalog/locations.json")).filter(r=>r.latitude>=55);
const output=[];
for(const {id,latitude,longitude,timezone} of sites){
 const changes=[],hash=createHash("sha256");
 for(let i=0;i<1461;i++){
  const date=new Date(Date.UTC(2025,0,1+i)).toISOString().slice(0,10);
  const input={date,latitude,longitude,timezone,method:"moonsighting",madhab:"hanafi"};
  const a=calc({...input,moonsightingProfile:"red-hanafi"});
  const b=calc({...input,moonsightingProfile:"red-hanafi-local-asr"});
  assert.deepEqual({...b,asr:a.asr},a);
  const delta=b.asr.utcMinute-a.asr.utcMinute;
  if(delta){
   assert.ok(!a.asr.estimated&&b.asr.estimated&&Math.abs(delta)===1);
   assert.ok(b.dhuhr.utcMinute<b.asr.utcMinute&&b.asr.utcMinute<b.maghrib.utcMinute);
   changes.push(date);
  }else assert.deepEqual(a.asr,b.asr);
  hash.update(JSON.stringify([a.asr,b.asr]));
 }
 output.push({id,changed:changes.length,digest:hash.digest("hex")});
 if(changes.length)console.log(id,changes.length);
}
console.log(sites.length,sites.length*1461);
writeFileSync("site/calendar/review/polar74.json",JSON.stringify({days:1461,sites:output})+"\n");
