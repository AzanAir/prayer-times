import {calculatePrayerEvents as calc} from "../dist/index.js";
import {writeFileSync,readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const catalog=JSON.parse(readFileSync("../location-catalog/locations.json"));
const dir="test-data/private/swarm/moon112/";
const plan=[];
for(const [id,year] of [["DRCYF",2026],["LUCDZ",2028],["VBB49",2027]])for(const option of [0,2]){
 const {latitude,longitude,timezone}=catalog.find(r=>r.id===id);
 const days=Array.from({length:(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000},(_,i)=>{
  const date=new Date(Date.UTC(year,0,i+1)).toISOString().slice(0,10);
  const o={latitude,longitude,timezone,date,method:"moonsighting"};
  const e=calc({...o,moonsightingProfile:option?"method-2":"general-standard"});
  const h=calc({...o,madhab:"hanafi",moonsightingProfile:option?"red-hanafi":"method-0"});
  return [date,...[e.fajr,e.sunrise,e.dhuhr,e.asr,h.asr,e.maghrib,e.isha].map(t=>t.utcMinute)];
 });
 const bytes=JSON.stringify(days);
 writeFileSync(dir+id+option+".json",bytes,{flag:"wx"});
 plan.push({id,year,option,prediction:createHash("sha256").update(bytes).digest("hex"),url:"https://www.moonsighting.com/praytable.php?year="+year+"&tz="+timezone+"&lat="+latitude+"&lon="+longitude+"&method="+option+"&both=true&time=0"});
}
writeFileSync(dir+"plan.json",JSON.stringify(plan),{flag:"wx"});
console.log(plan[0]);
