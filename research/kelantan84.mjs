// The April conflict remains in the full-year control, including the 23 unavailable dates.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateJakimHistoricalZone as historical,calculateJakimZoneEvents} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
const root="test-data/private/swarm/kelantan84/";
const solar=JSON.parse(readFileSync("test-data/private/swarm/kelantan83/de421.json"));
const archives=JSON.parse(readFileSync("site/calendar/review/kelantan66.json"));
const digest=b=>createHash("sha256").update(b).digest("hex");
function read(file,sha){
 const raw=readFileSync(root+file);
 assert.equal(digest(raw),sha);
 return JSON.parse(raw);
}
const sheets=read("ramadan.json","b41edd114b42f23b2547b26779b7c8f247fd7462b28db8144049fb999634cb31");
assert.deepEqual(sheets.map(s=>s.length),[30,30,30,30]);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=t=>{
 assert.match(t,/^(?:[01]\d|2[0-3]):[0-5]\d(?::00)?$/);
 return parseInt(t)*60+Number(t.slice(3,5));
};
const rows=[];
for(const [index,zone] of ["KTN01","KTN02"].entries()){
 const raw=read(zone+"-2020-01-01.json",["faa6b44de5973a348456db11e245aec09139cb32a4dc8f6cdf7b37836b839e80","ce65bfe6669261b4a771706f56f8de907a95e25f25f212aada18f2bf9a5bff5f"][index]);
 assert.deepEqual([raw.status,raw.zone,raw.prayerTime.length],["OK!",zone,366]);
 const {sha256,station:[latitude,longitude]}=archives.find(a=>a.zone===zone&&a.year===2020);
 const csv=readFileSync("test-data/private/0.5.0/additional/jakim/"+zone+"/2020.csv");
 assert.equal(digest(csv),sha256);
 const days=csv.toString().trim().split(/\r?\n/).slice(1);
 assert.equal(days.length,366);
 const sums=()=>[0,0,0,0];
 const row={zone,available:0,events:keys.map(sums),allYearFajr:sums(),periods:[0,1,2].map(()=>({n:0,deg19:sums(),deg18:sums()})),jplWithin1:0,reminderExceptions:[],ramadan:[sums(),sums()]};
 const h=createHash("sha256");
 const score=(scores,d)=>{for(let k=Math.abs(d);k<4;k++)scores[k]++};
 for(const [i,line] of days.entries()){
  const [date,...cells]=line.split(","),d=new Date(date);
  assert.equal(+d,Date.UTC(2020,0,1+i));
  const src=raw.prayerTime[i];
  assert.equal(src.date,date.slice(-2)+"-"+"Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis".split(" ")[d.getUTCMonth()]+"-2020");
  const expected=cells.map(minute);
  assert.deepEqual(expected,["fajr","syuruk","dhuhr","asr","maghrib","isha"].map(k=>minute(src[k])));
  const reminder=minute(src.imsak);
  if(expected[0]-reminder!==10)row.reminderExceptions.push([date,expected[0]-reminder]);
  const period=date<"2020-04-01"?0:date<"2020-04-24"?1:2;
  const g=row.periods[period];
  g.n++;
  const point={latitude,longitude};
  const modern=calculateJakimZoneEvents({date,points:[point],jakimRegion:"kelantan"});
  const old=480+Math.ceil(Math.floor(new SolarTime(d,point).hourAngle(-19,false)*3600)/60);
  const recent=minute(modern.fajr.time);
  score(g.deg19,old-expected[0]);score(g.deg18,recent-expected[0]);
  const selected=period===2?recent:old;
  score(row.allYearFajr,selected-expected[0]);
  const independent=solar[zone][date];
  assert.ok(Math.abs(independent.fajr-old)<=1&&Math.abs(independent.fajr18-recent)<=1);
  if(index===1&&period===1){
   assert.throws(()=>historical({zone,date}),/disputed/);
   continue;
  }
  const result=historical({zone,date});
  h.update(JSON.stringify(result));
  row.available++;
  assert.equal(minute(result.fajr.time),selected);
  if(Math.abs((period===2?independent.fajr18:independent.fajr)-expected[0])<=1)row.jplWithin1++;
  for(const [j,key] of keys.entries()){
   if(j)assert.deepEqual(result[key],modern[key]);
   score(row.events[j],minute(result[key].time)-expected[j]);
  }
  if(i>=114&&i<144){
   const [stamp,imsak,iftar]=sheets[index][i-114];
   assert.equal(stamp,date);
   assert.deepEqual(sheets[index+2][i-114],[date,imsak+4,iftar]);
   assert.deepEqual([reminder,expected[4]],[imsak+4,iftar]);
   score(row.ramadan[0],minute(result.imsak.time)-reminder);
   score(row.ramadan[1],minute(result.maghrib.time)-iftar);
  }
 }
 row.digest=h.digest("hex");
 rows.push(row);
 console.log(JSON.stringify(row));
}
writeFileSync("site/calendar/review/kelantan84.json",JSON.stringify(rows,null,2)+"\n");
