import {readFileSync as read, writeFileSync} from "node:fs";
import {catalogs} from "./moon105-plan.mjs";
import {pathToFileURL} from "node:url";
import {calculatePrayerEvents as calc} from "../test-data/private/swarm/moon106/before/index.js";
import Solar from "../dist/vendor/adhan/SolarTime.js";
const dir="test-data/private/swarm/moon105/";
const {calculatePrayerEvents:old}=await import(pathToFileURL(process.argv[2]??dir+"before/dist/index.js"));
const sky=JSON.parse(read(dir+"sweep.json"));
const rows=[];
for(const point of catalogs.filter(p=>Math.abs(p.latitude)>=65)){
 const row={id:point.id,changed:0,missing:[],over1:[],large:[]};
 for(let i=0;i<1826;i++){
  const ms=Date.UTC(2025,0,i+1),date=new Date(ms).toISOString().slice(0,10),q={...point,date,method:"moonsighting",moonsightingProfile:"general-standard"};
  const a=old(q),b=calc(q),shift=b.fajr.utcMinute-a.fajr.utcMinute;
  if(!shift)continue;
  row.changed++;
  const [set,rise]=sky[point.id][date];
  const diff=set&&rise?b.fajr.utcMinute-Math.round(rise-(rise-set)/7):null;
  if(diff===null)row.missing.push(date);
  if(Math.abs(diff)>1)row.over1.push({date,diff});
  if(Math.abs(shift)>15)row.large.push({date,shift,diff,tomorrowRise:Number.isFinite(new Solar(new Date(ms+86400000),point).sunrise)});
 }
 if(row.large.length||row.over1.length||row.missing.length)console.log(row.id,row.changed,row.large.length,row.over1.length,row.missing.length,row.large[0]);
 rows.push(row);
}
writeFileSync("site/calendar/review/moon105-boundary.json",JSON.stringify({rows},null,2)+"\n");
