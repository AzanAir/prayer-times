import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";

const privateDir="test-data/private/swarm/";
const publicDir="site/calendar/review/";
const json=f=>JSON.parse(readFileSync(f,"utf8"));
const sha=v=>createHash("sha256").update(v).digest("hex");
const {date,keys,portal,site}=json(publicDir+"mwl48.json");
const {sec}=json(privateDir+"minhaj48/controls.json");
const {before,after}=json(privateDir+"minhaj48/hijri2.json");
const prayerButtons=sec.filter(c=>c[0]==="BUTTON").map(c=>c[1]);
assert.deepEqual(prayerButtons,["تغيير المدينة","الموقع الحالي"]);
assert.ok(before.text.startsWith(site+"\n"));
const target=after.text.split("\n")[0];
assert.equal(target,"https://portal.themwl.org/ar/media-center/events/list/2026-12-15");
const {digest,rows}=json(privateDir+"umm45/rows.json");
assert.equal(digest,sha(readFileSync(privateDir+"umm45/makkah.pdf")));
const rowsForDate=rows.filter(v=>v.date===date);
assert.equal(rowsForDate.length,1);
const [ref]=rowsForDate;
assert.equal(ref.month,7);
const asMinutes=s=>Number(s.slice(0,2))*60+Number(s.slice(3,5));
const delta=(a,b)=>a.map((v,i)=>v-b[i]);
const point=id=>portal.find(r=>r.id===id);
const clocks=(id,method)=>{
 const {latitude,longitude,timezone}=point(id);
 const events=calculatePrayerEvents({date,latitude,longitude,timezone,method});
 return keys.map(k=>{
  assert.equal(events[k].dayOffset,0);
  return asMinutes(events[k].time);
 });
};
const raw=readFileSync(privateDir+"mwl48/9TBAN.txt","utf8");
assert.equal(sha(raw),point("9TBAN").digest);
const displayed=[...raw.matchAll(/^(\d\d:\d\d) (ص|م)$/gm)].map(([,s,ampm])=>asMinutes(s)%720+(ampm==="م"?720:0));
assert.equal(displayed.length,6);
assert.deepEqual(delta(clocks("9TBAN","mwl"),displayed),point("9TBAN").delta);
assert.deepEqual(delta(clocks("9TBAN","umm-al-qura"),displayed),point("9TBAN").umm);
const {latitude,longitude,timezone}=point("southall");
const southall={};
for(const month of [3,6,9,12]){
 const count={days:0,fajr:0,isha:0};
 for(let day=1;day<=new Date(Date.UTC(2026,month,0)).getUTCDate();day++){
  const d=new Date(Date.UTC(2026,month-1,day)).toISOString().slice(0,10);
  const events=calculatePrayerEvents({date:d,latitude,longitude,timezone,method:"mwl"});
  count.days++;
  for(const k of ["fajr","isha"]){
   assert.equal(typeof events[k].estimated,"boolean");
   count[k]+=Number(events[k].estimated);
  }
 }
 southall[month]=count;
}
const report={site,date,keys,prayerButtons,target,newPortalDays:0,
 makkah:{digest,portalMinusPrint:delta(displayed,ref.clocks),mwlMinusPrint:delta(clocks("9TBAN","mwl"),ref.clocks),ummMinusPrint:delta(clocks("9TBAN","umm-al-qura"),ref.clocks)},
 southallEstimatedByEngine:southall};
writeFileSync(publicDir+"minhaj48.json",JSON.stringify(report,null,2)+"\n");
console.log(report);
