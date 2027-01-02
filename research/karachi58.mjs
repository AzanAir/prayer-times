// Offline comparison with Dawat-e-Islami, an independent local timetable.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents} from "../dist/index.js";
const catalog=JSON.parse(readFileSync("../location-catalog/locations.json"));
const rows=[];
for(const [id,path,digest] of [
  ["VSUY9","karachi-prayer-times/","ce2fcdd00ede20a3bb1b757e7eb310148de0e1d8354d4860b324b3e62948fa19"],
  ["Z48SR","gujranwala-prayer-times","02f01bd121354b38be64c8f21e5d6244e85f0421e9ab2c32b3b5015c0e7e05ef"]
]){
  const source="https://www.dawateislami.net/prayer-times/world/pakistan/"+path;
  const {latitude,longitude,timezone}=catalog.find(x=>x.id===id&&x.countryCode==="PK");
  const raw=readFileSync("test-data/private/swarm/karachi58/"+id+".csv","utf8");
  assert.equal(createHash("sha256").update(raw).digest("hex"),digest);
  const [header,...table]=raw.trim().split("\n");
  assert.equal(header,"December,Fajr,Sunrise,Dahwa-e-Kubra,Zuhr,Asr(Shafi),Asr(Hanafi),Maghrib,Isha(Shafi),Isha(Hanafi)");
  assert.equal(table.length,31);
  const hash=createHash("sha256"),errors=[];
  for(const [i,row] of table.entries()){
    const data=row.split(",");
    assert.equal(data.length,10);
    assert.equal(+data[0],i+1);
    const date="2027-12-"+String(i+1).padStart(2,"0");
    const [,h,m,s,period]=/^(11|12):([0-5]\d):([0-5]\d) (AM|PM)$/.exec(data[4]);
    assert.equal(period,h==="11"?"AM":"PM");
    const seconds=Number(h)*3600+Number(m)*60+Number(s);
    const event=calculatePrayerEvents({latitude,longitude,timezone,date,method:"karachi",madhab:"hanafi"}).dhuhr;
    assert.equal(event.estimated,false);
    hash.update(date+","+event.utcMinute+"\n");
    errors.push((event.utcMinute-Date.parse(date)/60000+300)*60-seconds);
  }
  const absoluteSeconds=[60,120,180].map(t=>errors.filter(e=>Math.abs(e)<=t).length);
  const roundedMinutes=[0,1,2,3].map(t=>errors.filter(e=>Math.abs(Math.round(-e/60))<=t).length);
  rows.push({id,source,latitude,longitude,timezone,digest,predictions:hash.digest("hex"),days:table.length,
    minSeconds:Math.min(...errors),maxSeconds:Math.max(...errors),absoluteSeconds,roundedMinutes});
}
writeFileSync("site/calendar/review/karachi58.json",JSON.stringify({month:"2027-12",event:"dhuhr",institution:"Dawat-e-Islami",rows},null,2)+"\n");
