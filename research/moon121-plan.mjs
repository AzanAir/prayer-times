import {catalogs,hash} from "./moon105-plan.mjs";
import {calculateCheckedOvernightEvents as checked} from "../dist/index.js";
import {writeFileSync} from "node:fs";
const plan=[];
for(const [id,year,option] of [["9CKH9",2025,0],["SYUH4",2026,0],["NMV5Q",2027,0],["HNXRV",2029,1]]){
 const {city,latitude,longitude,timezone}=catalogs.find(s=>s.id===id);
 const days=365;
 const pin=hash(Array.from({length:days},(_,i)=>{
  const date=new Date(Date.UTC(year,0,i+1)).toISOString().slice(0,10);
  try{return JSON.stringify(checked({latitude,longitude,timezone,date,method:"moonsighting",madhab:"standard",moonsightingProfile:option?"white-standard":"general-standard"},false))}
  catch(e){if(e.message!=="local_prayer_night_collision")throw e;return "null"}
 }).join(""));
 plan.push({id,city,latitude,longitude,timezone,days,year,option,pin,url:"https://www.moonsighting.com/praytable.php?year="+year+"&tz="+timezone+"&lat="+latitude+"&lon="+longitude+"&method="+option+"&both=true&time=0"});
}
writeFileSync("test-data/private/swarm/moon121/plan.json",JSON.stringify(plan),{flag:"wx"});
