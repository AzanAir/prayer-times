import {readFileSync as read,writeFileSync,readdirSync} from "node:fs";
import {pathToFileURL} from "node:url";
import assert from "node:assert/strict";
import {catalogs,hash,diff} from "./moon105-plan.mjs";
import {calculatePrayerEvents as calc} from "../test-data/private/swarm/moon106/before/index.js";
const {calculatePrayerEvents:old}=await import(pathToFileURL(process.argv[2]??"test-data/private/swarm/moon105/before/dist/index.js"));
const dir="test-data/private/swarm/moon85/control/";
const rows=[];
for(const file of readdirSync(dir).filter(v=>/^[A-Z0-9]{5}\.html$/.test(v)).sort()){
 const id=file.slice(0,5),point=catalogs.find(p=>p.id===id);
 const {latitude,longitude,timezone}=point;
 const html=read(dir+file,"utf8");
 assert.ok(html.includes("latitude is "+latitude+", the longitude is "+longitude+", and the timezone is "+timezone));
 assert.deepEqual([...html.matchAll(/<th>(.*?)<\/th>/g)].map(m=>m[1].trim()),["2027","Fajr","Sunrise","Dhuhr","Asr(S)","Maghrib","Isha(S)"]);
 const cells=[...html.matchAll(/<td\b[^>]*>(.*?)<\/td>/gs)].map(t=>t[1].trim());
 assert.equal(cells.length,365*7);
 const r={id,year:2027,sha256:hash(html),changed:0,available:0,missing:0,worse:[],loss:[0,0,0,0],base:[0,0,0,0],now:[0,0,0,0]};
 for(let i=0;i<365;i++){
  const d=new Date(Date.UTC(2027,0,i+1)),date=d.toISOString().slice(0,10);
  assert.equal(cells[i*7].replace(/\s+/g," "),d.toUTCString().replace(/^(\w+), (\d+) (\w+) .*/,"$3 $2 $1"));
  const q={...point,date,method:"moonsighting",moonsightingProfile:"general-standard"};
  const a=old(q),b=calc(q),moved=a.fajr.utcMinute!==b.fajr.utcMinute;
  if(moved)r.changed++;
  const ref=cells[i*7+1];if(ref==="-----"){r.missing+=+moved;continue}
  r.available++;
  const x=Math.abs(diff(a,ref)),y=Math.abs(diff(b,ref));
  if(y>x)r.worse.push({date,x,y});
  for(let k=0;k<4;k++){r.loss[k]+=+(x<=k&&y>k);r.base[k]+=+(x<=k);r.now[k]+=+(y<=k)}
 }
 rows.push(r);
 if(r.worse.length)console.log(id,r.worse);
}
writeFileSync("site/calendar/review/moon105-control.json",JSON.stringify({rows},null,2)+"\n");
