// MUIS key dates. First day of fasting inclusive, first of Syawal exclusive.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculatePrayerEvents as calc} from "../dist/index.js";
const ranges={2024:["03-12","04-10"],2025:["03-02","03-31"],2026:["02-19","03-21"],2027:["02-08","03-10"]};
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const result={};
const minute=v=>parseInt(v)*60+Number(v.slice(-2));
const rows=process.argv.slice(2).flatMap(f=>readFileSync(f,"utf8").trim().split(/\r?\n/)).sort();
assert.equal(rows.length,1461);
for(const [i,line] of rows.entries()){
 const [date,...clocks]=line.split(",");
 assert.equal(date,new Date(Date.UTC(2024,0,1+i)).toISOString().slice(0,10));
 assert.equal(clocks.length,6);
 for(const clock of clocks)assert.match(clock,/^([01]?\d|2[0-3]):[0-5]\d$/);
 const year=date.slice(0,4),[start,end]=ranges[year];
 const fasting=date>=year+"-"+start&&date<year+"-"+end;
 const o={date,method:"singapore",latitude:1.28967,longitude:103.85007,timezone:"Asia/Singapore"};
 const base=calc({...o,singaporeProfile:"upward"});
 const revised=calc({...o,singaporeProfile:fasting?"upward-iftar":"upward"});
 const r=result[year]??={start,end,days:0,fasting:0,prior:0,lost:0,gained:0,events:keys.map(()=>[0,0,0])};
 r.days++;r.fasting+=+fasting;
 for(const [j,k] of keys.entries()){
  assert.equal(revised[k].utcMinute-base[k].utcMinute,+(k==="maghrib"&&fasting));
  const ref=minute(clocks[j]);
  const before=Math.abs(minute(base[k].time)-ref)<=1;
  const delta=minute(revised[k].time)-ref;
  const after=Math.abs(delta)<=1;
  r.events[j][0]++;r.events[j][1]+=+(delta===0);r.events[j][2]+=+after;
  r.lost+=+(before&&!after);r.gained+=+(!before&&after);
  if(k==="maghrib")r.prior+=+before;
 }
}
console.log(result);
writeFileSync(new URL("../site/calendar/review/iftar.json",import.meta.url),JSON.stringify(result,null,2)+"\n");
