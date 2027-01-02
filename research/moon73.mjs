import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {explainPrayerEvents as calc} from "../dist/index.js";
import {minute} from "./moonsighting-calendar.mjs";
const dir="test-data/private/swarm/moon73/";
const read=name=>readFileSync(dir+name,"utf8");
const hash=v=>createHash("sha256").update(v).digest("hex");
const sites=JSON.parse(readFileSync("../location-catalog/locations.json")).filter(r=>Math.abs(r.latitude)>=65);
const baseline=JSON.parse(read("red-hanafi.json"));
assert.equal(hash(JSON.stringify(baseline.asr)),JSON.parse(readFileSync("site/calendar/review/polar73.json"))[0].before);
const independent=read("shadow.csv").trim().split("\n");
const rows=[];
for(const [id,year,sha256] of [
 ["9CKH9",2027,"900dd4f8169c187c083b99eb2bfec00ec0ab95710f9d6393df684e65d058a0b3"],
 ["SYTL9",2026,"c1fbc4cebf2300667256add8ec3216edcc135ffd66cc155b7d52438a093f2e7c"],
 ["MQ97H",2027,"eaf995fa16757253bd9cf466714d112112ec2cd710707bba8e435e733c4ad5b3"]
]){
 const index=sites.findIndex(p=>p.id===id);
 const {city,latitude,longitude,timezone}=sites[index];
 const url="https://www.moonsighting.com/praytable.php?year="+year+"&tz="+timezone+"&lat="+latitude+"&lon="+longitude+"&method=2&both=true&time=0";
 const html=read(id+".html");
 assert.equal(hash(html),sha256);
 assert.ok(html.includes("latitude is "+latitude+", the longitude is "+longitude+", and the timezone is "+timezone));
 assert.deepEqual([...html.matchAll(/<th> (.*?) <\/th>/g)].map(m=>m[1]),[String(year),"Fajr","Sunrise","Dhuhr","Asr(S)","Asr(H)","Maghrib","Isha(S)"]);
 const lines=[...html.matchAll(/<tr\b[^>]*>(.*?)<\/tr>/gs)].map(m=>[...m[1].matchAll(/<td\b[^>]*>(.*?)<\/td>/gs)].map(t=>t[1].trim())).filter(r=>r.length);
 assert.equal(lines.length,365);
 const empty=()=>[0,0,0,0];
 const row={id,year,city,latitude,longitude,timezone,url,sha256,days:365,observed:0,unordered:0,changed:0,old:empty(),now:empty(),lost:empty(),changedHits:empty(),changedOld:empty(),jpl:empty(),valid:0,misses:[]};
 const engine=[];
 for(const [i,line] of lines.entries()){
  const d=new Date(Date.UTC(year,0,1+i)),date=d.toISOString().slice(0,10);
  assert.equal(line[0].replace(/\s+/g," "),d.toUTCString().replace(/^(\w+), (\d+) (\w+) .*/,"$3 $2 $1"));
  assert.equal(line.length,8);
  const [key,day,value]=independent.shift().split(",");
  assert.equal(key+day,id+date);
  const old=baseline.asr[index*1461+(d-Date.UTC(2025,0,1))/86400000];
  const {events,details}=calc({latitude,longitude,timezone,date,method:"moonsighting",madhab:"hanafi",moonsightingProfile:"red-hanafi"});
  const a=events.asr;
  assert.equal(details.asr.shadowLengths,2);
  engine.push(a);
  const changed=a.utcMinute!==old.utcMinute;
  if(changed){
   row.changed++;
   if(value){
    const err=Math.abs(a.utcMinute-d/60000-Math.round(+value));
    row.valid++;
    for(let k=0;k<4;k++)row.jpl[k]+=+(err<=k);
   }
  }
  if(line[5]==="-----")continue;
  const target=minute(line[5]);
  row.observed++;
  if(target<=minute(line[3]))row.unordered++;
  const error=e=>Math.abs(minute(e.time)+e.dayOffset*1440-target);
  const x=error(old),y=error(a);
  if(changed&&y>1)row.misses.push({date,x,y,estimated:a.estimated});
  for(let k=0;k<4;k++){
   row.old[k]+=+(x<=k);row.now[k]+=+(y<=k);row.lost[k]+=+(x<=k&&y>k);
   if(changed){row.changedHits[k]+=+(y<=k);row.changedOld[k]+=+(x<=k);}
  }
 }
 row.engine=hash(JSON.stringify(engine));
 rows.push(row);
 console.log(id,JSON.stringify({...row,url:null,sha256:null,engine:null,misses:row.misses.slice(0,2)}));
}
assert.equal(independent.length,0);
writeFileSync("site/calendar/review/moon73.json",JSON.stringify({rows})+"\n");
