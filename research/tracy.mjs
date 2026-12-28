// The indexed 2024 transcript is not primary evidence. Only replay the 2026 PDF here.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents} from "../dist/index.js";
const dir=process.argv[2];
const point={latitude:37.7646866,longitude:-121.4525833,timezone:"America/Los_Angeles",method:"isna",madhab:"hanafi"};
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const read=name=>JSON.parse(readFileSync(dir+"/"+name+".json"));
const rows=read("inputs").find(r=>r.year===2026).rows;
const jpl=read("jpl").filter(r=>r[0].startsWith("2026-"));
const sha256=createHash("sha256").update(readFileSync(dir+"/tracy26.pdf")).digest("hex");
const counts=()=>keys.map(()=>[0,0,0,0]);
const raw=counts(),local=counts();
assert.equal(rows.length,30);
assert.equal(jpl.length,30);
rows.forEach(([date,times],i)=>{
 assert.equal(date,new Date(Date.parse(rows[0][0])+86400000*i).toISOString().slice(0,10));
 assert.equal(jpl[i][0],date);
 const events=calculatePrayerEvents({...point,date});
 assert.equal(events.fajr.utcMinute,Math.round(Date.parse(jpl[i][1])/60000));
 keys.forEach((key,k)=>{
  const e=events[key];
  assert.equal(e.dayOffset,0);
  const d=parseInt(e.time)*60+Number(e.time.slice(-2))-times[k];
  assert.ok(Number.isInteger(d));
  for(let m=0;m<4;m++){
   raw[k][m]+=+(Math.abs(d)<=m);
   local[k][m]+=+(Math.abs(d+(key==="maghrib"?3:0))<=m);
  }
 });
});
const data={point,sha256,url:"https://www.tracyislamiccenter.org/ramadan2026.pdf",start:rows[0][0],end:rows.at(-1)[0],days:rows.length,raw,local};
writeFileSync(new URL("../site/calendar/review/tracy.json",import.meta.url),JSON.stringify(data)+"\n");
