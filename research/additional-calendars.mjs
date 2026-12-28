// Inputs stay private. The public report contains counts and source links only.
import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents,calculateJakimHistoricalZone,calculateJakimZoneEvents} from "../dist/index.js";
const root=process.argv[2],keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const read=name=>readFileSync(join(root,name));
const json=name=>JSON.parse(read(name));
const hash=name=>createHash("sha256").update(read(name)).digest("hex");
const min=s=>60*Number(s.slice(0,2))+Number(s.slice(3,5));
const empty=()=>keys.map(()=>[0,0,0,0]);
function add(hist,calc,target){
 keys.forEach((k,i)=>{
  assert.equal(calc[k].dayOffset,0);
  const delta=Math.abs(min(calc[k].time)-target[i]);
  hist[i].forEach((_,n)=>hist[i][n]+=+(delta<=n));
 });
}
const years=[];
for(const zone of ["SGR01","WLY01"])for(let year=2020;year<=2025;year++){
 const path="jakim/"+zone+"-"+year+".json";
 const {zone:id,prayerTime,status}=json(path);
 assert.equal(zone,id);assert.equal(status,"OK!");
 const n=(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000;
 assert.equal(prayerTime.length,n);
 const events=empty(),probe=zone==="SGR01"&&year===2022;
 for(const [j,row] of prayerTime.entries()){
  const d=new Date(Date.UTC(year,0,j+1)),date=d.toISOString().slice(0,10);
  assert.equal(row.date,[date.slice(-2),"Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis".split(" ")[d.getUTCMonth()],year].join("-"));
  const v=probe?calculateJakimZoneEvents({date,points:[
   {latitude:3+44/60+30/3600,longitude:101+23/60+3/3600},
   {latitude:2+56/60+24/3600,longitude:101+54/60+41/3600},
   {latitude:2+38/60+5.1/3600,longitude:101+37/60+35.6/3600}
  ]}):calculateJakimHistoricalZone({zone,date});
  add(events,v,keys.map(k=>min(row[k==="sunrise"?"syuruk":k])));
 }
 assert.deepEqual(events,json("jakim/report.json").find(d=>d.zone===zone&&d.year===year).three);
 years.push({zone,year,days:n,events,probe,digest:hash(path)});
}
const {sources,points,rows}=json("isna/inputs.json");
assert.equal(rows.length,61);
for(const [file,,digest] of sources)assert.equal(hash("isna/"+file),digest);
const oak=points.map(([latitude,longitude])=>{
 const events=empty();
 for(const [j,[date,,times]] of rows.entries()){
  assert.equal(date,new Date(Date.UTC(2026,3,j+1)).toISOString().slice(0,10));
  add(events,calculatePrayerEvents({date,latitude,longitude,timezone:"America/Chicago",madhab:"hanafi",method:"isna"}),times);
 }
 return events;
});
assert.deepEqual(oak[0],oak[1]);
const archive=read("../0.5.0/kemenag/Jakarta.csv").toString().trim().split("\n").slice(1);
const dec={events:empty(),sources:[]};
for(const {date,times,links} of Object.values(json("kemenag/report.json").byScope.city)){
 assert.ok(links.every(l=>new URL(l.url).hostname==="simas.kemenag.go.id"&&l.scope==="KOTA JAKARTA"));
 assert.deepEqual(archive.find(r=>r.startsWith(date+",")).split(",").slice(1,7),times);
 add(dec.events,calculatePrayerEvents({date,latitude:-6.1751,longitude:106.8272,timezone:"Asia/Jakarta",method:"kemenag"}),times.map(min));
 dec.sources.push({date,urls:links.map(l=>l.url)});
}
assert.equal(new Set(dec.sources.map(r=>r.date)).size,8);
const austin=[];
for(const name of ["ramadan","december"]){
 const {sources,points,rows}=json("isna2/"+name+".json");
 for(const [file,,digest] of sources)assert.equal(hash("isna2/"+file),digest);
 const events=empty(),[latitude,longitude]=points[0];
 assert.deepEqual(points[0],[30.1678,-97.8225]);
 for(const [date,,times] of rows)
   add(events,calculatePrayerEvents({date,latitude,longitude,timezone:"America/Chicago",madhab:"standard",method:"isna"}),times);
 austin.push({start:rows[0][0],end:rows.at(-1)[0],events,days:rows.length});
}
const western=[];
for(const year of years.filter(r=>r.zone==="SGR01")){
 const {prayerTime}=json("jakim/SGR01-"+year.year+".json");
 const results=[[3+44/60,101+23/60],[3+44/60+30/3600,101+23/60+3/3600]].map(([latitude,longitude])=>{
  const hits=[0,0,0,0];
  for(const [i,row] of prayerTime.entries()){
   const date=new Date(Date.UTC(year.year,0,i+1)).toISOString().slice(0,10);
   const v=calculatePrayerEvents({date,latitude,longitude,method:"jakim",timezone:"Asia/Kuala_Lumpur"});
   const d=Math.abs(min(v.sunrise.time)-2-min(row.syuruk));
   hits.forEach((_,j)=>hits[j]+=+(d<=j));
  }
  return hits;
 });
 const trial=json("jakim2/compare.json")[year.year];
 assert.deepEqual(results,[trial.faqMinus2.hits,trial.westMinus2.hits]);
 western.push({year:year.year,faq:results[0],almanac:results[1]});
}
const remaining={};
for(const {id,delta} of json("asia2/details.json")){
 assert.ok(Math.abs(delta)>3);
 (remaining[id]??=[]).push(delta);
}
const asia=Object.entries(remaining).map(([id,d])=>({id,count:d.length,min:Math.min(...d),max:Math.max(...d)}));
const replay=json("asia2/summary.json").groups;
const combined=JSON.parse(readFileSync(new URL("../site/calendar/review/combined-forecast.json",import.meta.url))).groups;
for(const region of ["AS","OC"])assert.deepEqual(replay[region].direct,combined[region].combined);
assert.equal(replay.AS.misses,asia.reduce((s,r)=>s+r.count,0));
assert.equal(replay.OC.misses,0);
const result={austin,western,asia,years,oak:{events:oak[0],days:rows.length,sources,points},dec};
writeFileSync(new URL("../site/calendar/review/additional-calendars.json",import.meta.url),JSON.stringify(result)+"\n");
console.log(years.length,oak[0],dec.events);
