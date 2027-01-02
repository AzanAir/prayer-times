import {calculatePrayerEvents} from "../dist/index.js";
import {createHash} from "node:crypto";
import {mkdirSync,readFileSync,writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
export const dir="test-data/private/swarm/gulf117/";
export const digest=bytes=>createHash("sha256").update(bytes).digest("hex");
export const keys=["Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"];
export function predict({latitude,longitude,timezone,year}){
 return Array.from({length:(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000},(_,i)=>{
  const date=new Date(Date.UTC(year,0,i+1)).toISOString().slice(0,10);
  const events=calculatePrayerEvents({latitude,longitude,timezone,date,method:"gulf"});
  return [date,...keys.map(k=>events[k.toLowerCase()].time)];
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const catalog=JSON.parse(readFileSync("../location-catalog/locations.json"));
 mkdirSync(dir,{recursive:true});
 const plan="WBTPP WWEKF HARGS PALSX NPZJS Y6C79 3K9CM 3QP2L 6LMKN QLB6B BEZZB Z68QA".split(" ").map((id,i)=>{
  const {countryCode,latitude,longitude,timezone}=catalog.find(c=>c.id===id);
  const year=2024+i%3;
  const point={id,countryCode,latitude,longitude,timezone,year};
  const bytes=JSON.stringify(predict(point));
  writeFileSync(dir+id+".json",bytes,{flag:"wx"});
  return {...point,prediction:digest(bytes),url:"https://api.aladhan.com/v1/calendar/"+year+"?latitude="+latitude+"&longitude="+longitude+"&method=8&school=0&timezonestring="+encodeURIComponent(timezone)};
 });
 writeFileSync(dir+"plan.json",JSON.stringify(plan),{flag:"wx"});
}
