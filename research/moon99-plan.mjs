import {calculatePrayerEvents as calc} from "../dist/index.js";
import {writeFileSync,readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const catalog=JSON.parse(readFileSync("../location-catalog/locations.json"));
for(const id of ["BJU89","A9PTY","5ACS4"]){
 const {latitude,longitude,timezone}=catalog.find(r=>r.id===id);
 const days=Array.from({length:365},(_,i)=>{
  const date=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10);
  const o={latitude,longitude,timezone,date,method:"moonsighting"};
  const e=calc({...o,moonsightingProfile:"general-standard"});
  const h=calc({...o,madhab:"hanafi",moonsightingProfile:"method-0"});
  return [date,...[e.fajr,e.sunrise,e.dhuhr,e.asr,h.asr,e.maghrib,e.isha].map(t=>t.utcMinute)];
 });
 const bytes=JSON.stringify(days);
 writeFileSync("test-data/private/swarm/moon99/"+id+".json",bytes,{flag:"wx"});
 console.log(id,createHash("sha256").update(bytes).digest("hex"),"https://www.moonsighting.com/praytable.php?year=2026&tz="+timezone+"&lat="+latitude+"&lon="+longitude+"&method=0&both=true&time=0");
}
