import {catalogs,hash} from "./moon105-plan.mjs";
import {calculatePrayerEvents as calc} from "../test-data/private/swarm/moon120/before/index.js";
import {writeFileSync} from "node:fs";
const plan=[];
for(const [id,year,option] of [["3EBFT",2025,0],["SYTL9",2027,0],["ERCVS",2028,0],["7TTAQ",2029,0],["WRPXG",2026,1],["NJCPV",2026,1]]){
 const {city,latitude,longitude,timezone}=catalogs.find(s=>s.id===id);
 const days=year===2028?366:365;
 const pin=hash(Array.from({length:days},(_,i)=>JSON.stringify(calc({latitude,longitude,timezone,date:new Date(Date.UTC(year,0,i+1)).toISOString().slice(0,10),method:"moonsighting",madhab:"standard",moonsightingProfile:option?"white-standard":"general-standard"}))).join(""));
 plan.push({id,city,latitude,longitude,timezone,days,year,option,pin,url:"https://www.moonsighting.com/praytable.php?year="+year+"&tz="+timezone+"&lat="+latitude+"&lon="+longitude+"&method="+option+"&both=true&time=0"});
}
writeFileSync("test-data/private/swarm/moon119/plan.json",JSON.stringify(plan),{flag:"wx"});
