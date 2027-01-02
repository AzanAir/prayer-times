// The ICCV calendar names the angles, not the exact calculation coordinates.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {calculatePrayerEvents} from "../dist/index.js";
const root="test-data/private/swarm/mwl96/";
const sha=x=>createHash("sha256").update(x).digest("hex");
const digest=sha(readFileSync(root+"iccv.pdf"));
assert.equal(digest,"353fdf162b3a3e328eea40c5134e167fbe8e8b0214a23b3fb4be1f5ad6f0e228");
const text=readFileSync(root+"iccv.txt","utf8").replace(/[ \t]+/g," ");
assert.ok(text.includes("Date Day Hijri Suhoor Fajr Iqamah Sunrise Dhuhr Iqamah Asr Iqamah Maghrib Isha Iqamah"));
assert.ok(text.includes("Muslim World League (Fajr 18.0 degree/Isha 17.0 degree)"));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=s=>parseInt(s)*60+Number(s.slice(-2));
const rows=text.split(/\r?\n/).filter(l=>/^ *\d+ [a-z]+ \d+ /i.test(l)).map((l,i)=>{
 const parts=l.trim().split(" ");
 const day=new Date(Date.UTC(2024,2,11+i));
 assert.equal(parts.length,25);
 assert.equal(Number(parts[0]),day.getUTCDate());
 assert.equal(parts[1].toLowerCase(),day.toLocaleDateString("en-US",{weekday:"short",timeZone:"UTC"}).toLowerCase());
 assert.equal(Number(parts[2]),i+1);
 const times=Array.from({length:11},(_,j)=>{
  assert.match(parts[3+j*2],/^(?:[1-9]|1[012]):[0-5]\d$/);
  assert.equal(parts[4+j*2],j<4?"AM":"PM");
  return minute(parts[3+j*2])%720+(j<4?0:720);
 });
 assert.equal(times[1]-times[0],5);
 assert.ok(times.every((t,k)=>!k||times[k-1]<t));
 return [day.toISOString().slice(0,10),...[1,3,4,6,8,9].map(j=>times[j])];
});
assert.equal(rows.length,30);
const site={latitude:34.17851,longitude:-118.93342,timezone:"America/Los_Angeles"};
const {id,latitude,longitude,timezone}=JSON.parse(readFileSync("../location-catalog/locations.json")).find(r=>r.id==="NBHH4");
const city={latitude,longitude,timezone};
function evaluate(point,madhab="standard"){
 const predictions=rows.map(([date])=>{
  const events=calculatePrayerEvents({...point,date,method:"mwl",madhab});
  return keys.map(k=>{assert.equal(events[k].dayOffset,0);return minute(events[k].time)});
 });
 const differences=keys.map((_,j)=>predictions.map((p,i)=>p[j]-rows[i][j+1]));
 return {point,prediction:sha(JSON.stringify(predictions)),counts:differences.map(d=>[0,1,2,3].map(t=>d.filter(v=>Math.abs(v)<=t).length)),range:differences.map(d=>[Math.min(...d),Math.max(...d)])};
}
const report={keys,digest,id,start:rows[0][0],end:rows.at(-1)[0],days:rows.length,site:evaluate(site),city:evaluate(city),hanafi:evaluate(site,"hanafi")};
console.log(JSON.stringify(report));
assert.deepEqual(rows,readFileSync(root+"iccv-second.csv","utf8").trim().split(/\r?\n/).map(s=>{
 const [date,...r]=s.split(",");
 return [date,...r.map(minute)];
}));
writeFileSync("site/calendar/review/mwl96.json",JSON.stringify(report,null,2)+"\n");
