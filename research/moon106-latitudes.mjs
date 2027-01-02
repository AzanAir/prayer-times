import {readFileSync as read} from "node:fs";
import assert from "node:assert/strict";
import Solar from "../dist/vendor/adhan/SolarTime.js";
const sites=JSON.parse(read("../location-catalog/locations.json")).filter(p=>p.latitude>60&&p.latitude<65);
assert.equal(sites.length,136);
let min=Infinity,closest,seen=0;
for(const s of sites){
 let sunset;
 for(let i=0;i<=1826;i++){
  const date=new Date(Date.UTC(2025,0,i+1)),solar=new Solar(date,s);
  if(i){
   const minutes=1440+Math.round(60*solar.sunrise)-sunset;
   assert.ok(Number.isFinite(minutes)&&Math.round(minutes/7)>5);
   if(minutes<min){min=minutes;closest={id:s.id,morning:date.toISOString().slice(0,10)}}
   seen++;
  }
  sunset=Math.round(60*solar.sunset);
 }
}
console.log({seen,min,closest});
