import {readFileSync as read,writeFileSync as write} from "node:fs";
import {createHash} from "node:crypto";
import {createCatalogCalculator} from "../dist/index.js";
export const folder="test-data/private/swarm/moon140/";
export const hash=b=>createHash("sha256").update(b).digest("hex");
export const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
export function forecast(site){
 const calc=createCatalogCalculator([site]);
 return Array.from({length:(Date.UTC(site.year+1,0,1)-Date.UTC(site.year,0,1))/86400000},(_,i)=>{
  const date=new Date(Date.UTC(site.year,0,i+1)).toISOString().slice(0,10);
  const event=(madhab,moonsightingProfile)=>calc(site.id,{date,method:"moonsighting",madhab,moonsightingProfile});
  const a=event(undefined,"white-standard"),h=event("hanafi","method-1");
  const minute=e=>Number(e.time.slice(0,2))*60+Number(e.time.slice(-2))+e.dayOffset*1440;
  return [date,...[a,h].map(v=>keys.map(k=>minute(v[k])))];
 });
}
if(import.meta.main){
const sites=JSON.parse(read("../location-catalog/locations.json"));
const cases=JSON.parse(read("site/calendar/review/moon123.json")).rows.filter(r=>["6Y6XR","D8F7Q","Y6DE7","7YLHL","P2VDL","65ZLG"].includes(r.id)).map(r=>{
 const {id,countryCode,latitude,longitude,timezone}=sites.find(s=>s.id===r.id);
 return {id,countryCode,latitude,longitude,timezone,city:r.city,year:r.year,url:r.url.replace("method=0","method=1")};
});
write(folder+"plan.json",JSON.stringify(cases.map(s=>({...s,digest:hash(JSON.stringify(forecast(s)))}))),{flag:"wx"});
}
