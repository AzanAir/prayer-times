import {readFileSync as read, writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
const dir="test-data/private/swarm/shadow45/";
const hash=file=>createHash("sha256").update(read(dir+file)).digest("hex");
assert.equal(hash("isha.json"),"23eb41a8830bfc08dbb03f21b8b648eb93973229d54461680b8bbad7a4f5d38d");
const days=JSON.parse(read(dir+"isha.json")),solar=JSON.parse(read(dir+"ephem.json"));
const catalog=JSON.parse(read("../location-catalog/locations.json"));
const point=catalog.find(p=>p.id==="VSUY9");
assert.deepEqual([point.latitude,point.longitude,point.timezone],[24.8608,67.0104,"Asia/Karachi"]);
const results=[];
for(const [start,url,file,digest] of [
 ["2025-03-02","https://darululoomkarachi.edu.pk/wp-content/uploads/Ramadan_Calender%281446-2025%29.pdf","karachi.pdf","0b761966aa4d7457218bec250f0df37cdaa5fba71c319a2bb3d0349bb33650ad"],
 ["2026-02-19","https://darululoomkarachi.edu.pk/wp-content/uploads/2026/02/Ramzan-CALENDER-2026-scaled.jpg","karachi26.jpg","85228c37c1b2baed363a1c7b4917757b04469e9d87301c696e1c257dc1ed21e7"]]){
 assert.equal(hash(file),digest);
 const r={start,id:point.id,url,digest,event:"isha",days:0,exact:0,earlyOne:0,solarWithin:0};
 for(const [i,t] of days[start.slice(0,4)].entries()){
  const date=new Date(Date.parse(start)+i*86400000).toISOString().slice(0,10);
  const event=calculatePrayerEvents({...point,date,method:"karachi",madhab:"hanafi"}).isha;
  assert.equal(event.dayOffset,0);
  assert.ok(t%100<60);
  const printed=720+60*Math.floor(t/100)+t%100;
  const minute=parseInt(event.time)*60+Number(event.time.slice(-2));
  r.days++;
  r.exact+=+(minute===printed);
  r.earlyOne+=+(minute===printed-1);
  r.solarWithin+=+(Math.abs(minute-solar[date])<=1);
 }
 results.push(r);
}
writeFileSync("site/calendar/review/shadow45.json",JSON.stringify(results,null,2)+"\n");
