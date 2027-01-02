import {readFileSync as read} from "node:fs";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc} from "../test-data/private/swarm/moon118/before/index.js";
const sites=JSON.parse(read("../location-catalog/locations.json"));
for(const [id,year,option] of [["MQ97H",2028,0],["RXJ9F",2027,0],["SYTL9",2025,1],["7QE3N",2027,1]]){
 const {latitude,longitude,timezone}=sites.find(s=>s.id===id);
 const h=createHash("sha256");
 for(let i=0;i<(year===2028?366:365);i++){
  const date=new Date(Date.UTC(year,0,1+i)).toISOString().slice(0,10);
  const a=calc({method:"moonsighting",moonsightingProfile:option?"white-standard":"general-standard",date,latitude,longitude,timezone});
  h.update(JSON.stringify(a));
 }
 console.log(id,year,option,h.digest("hex"),"https://www.moonsighting.com/praytable.php?year="+year+"&tz="+timezone+"&lat="+latitude+"&lon="+longitude+"&method="+option+"&both=true&time=0");
}
