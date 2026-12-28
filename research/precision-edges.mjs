// Pipe the JSONL into the same JPL and PyEphem scripts used for last-dawn studies.
import {readFileSync} from "node:fs";
import {solar} from "./summer-trial.mjs";
const read=path=>JSON.parse(readFileSync(new URL(path,import.meta.url)));
const {focus}=read("../site/calendar/review/coordinate-precision.json");
const start=Date.UTC(2027,0,1)/86400000;
for(const p of read("../../location-catalog/locations.json")){
 if(!focus.includes(p.id)||p.latitude<48.5)continue;
 for(const grid of [0,60]){
  const round=x=>grid?Math.round(x*grid)/grid:x;
  const lat=round(p.latitude),lon=round(p.longitude);
  const missing=Array.from({length:365},(_,i)=>i).filter(i=>!Number.isFinite(solar(start+i,lat,lon,16).times[0]));
  console.log(JSON.stringify({id:p.id+"-"+grid,lat,lon,engine:missing.length?[missing[0],missing.at(-1)]:null}));
 }
}
