// Offline cross-check. Keep the volatile serverTime and the clocks out of the public output.
import {readFileSync as read, writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculateJakimHistoricalZone} from "../dist/index.js";
const [folder,archive]=process.argv.slice(2);
const digest=b=>createHash("sha256").update(b).digest("hex");
const bytes=read(archive+"/published.csv");
assert.equal(digest(bytes),"5cfca35c7629442314325471a8b09ae7100f98b4c259f51fb29a784eace41c9e");
const rows=bytes.toString().trim().split(/\r?\n/).slice(1).map(l=>l.split(","));
const zones=[...new Set(rows.map(r=>r[0]))];
assert.equal(zones.length,12);
const months="Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis".split(" ");
const fields=["fajr","syuruk","dhuhr","asr","maghrib","isha"];
const minute=s=>Number(s.slice(0,2))*60+Number(s.slice(3,5));
const results=[];
for(const zone of zones){
 const source=JSON.parse(read(folder+"/"+zone+"-direct.json"));
 assert.equal(source.zone,zone);
 assert.equal(source.status,"OK!");
 assert.equal(source.periodType,"year");
 assert.equal(source.prayerTime.length,365);
 const sample=rows.filter(r=>r[0]===zone);
 assert.equal(sample.length,365);
 const events=fields.map(()=>({same:0,exact:0,within:0}));
 const clocks=source.prayerTime.map((r,j)=>{
  const d=new Date(Date.UTC(2026,0,j+1));
  const date=d.toISOString().slice(0,10);
  assert.equal(r.date,date.slice(-2)+"-"+months[d.getUTCMonth()]+"-2026");
  assert.equal(sample[j][1],date);
  const local=calculateJakimHistoricalZone({zone,date});
  return [date,...fields.map((f,i)=>{
   assert.match(r[f],/^([01]\d|2[0-3]):[0-5]\d:00$/);
   const v=r[f].slice(0,5),p=local[f==="syuruk"?"sunrise":f];
   assert.equal(p.dayOffset,0);
   events[i].same+=+(v===sample[j][i+3]);
   events[i].exact+=+(v===p.time);
   events[i].within+=+(Math.abs(minute(v)-minute(p.time))<=1);
   return v;
  })];
 });
 console.log(zone,events.map(e=>e.same+"/"+e.within).join(" "));
 results.push({zone,year:2026,source:"https://www.e-solat.gov.my/index.php?r=esolatApi/takwimsolat&period=year&zone="+zone,
  sha256:digest(JSON.stringify(clocks)),events});
}
writeFileSync(new URL("../site/calendar/review/jakim-direct.json",import.meta.url),JSON.stringify(results,null,2)+"\n");
