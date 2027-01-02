// Fixed points and dates from the original paired study. No new calendar days.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
import years from "../site/calendar/review/kelantan-years.json" with {type:"json"};
import paired from "../site/calendar/review/jakim-region-replay.json" with {type:"json"};
const summaries=[];
const hash=s=>createHash("sha256").update(s).digest("hex");
for(const [zone,latitude,longitude] of [["KTN01",6.1254,102.2381],["KTN02",5.7025,101.8432]]){
 for(let year=2022;year<=2027;year++){
  const path="test-data/private/0.5.0/additional/jakim/"+zone+"/"+year+".csv";
  const table=readFileSync(path,"utf8").trim().split(/\r?\n/).slice(1).map(l=>{
   const [date,...cells]=l.split(",");
   return [date,...cells.map(t=>parseInt(t)*60+Number(t.slice(-2)))];
  });
  const match=r=>r.year===year&&r.zone===zone;
  assert.equal(hash(JSON.stringify(table)),years.find(match).sha256);
  const base=[0,0,0,0],selected=[0,0,0,0],lost=[0,0,0,0],times=[];
  for(const [i,row] of table.entries()){
   const date=row[0];
   assert.equal(Date.parse(date),Date.UTC(year,0,i+1));
   const opts={method:"jakim",latitude,longitude,timezone:"Asia/Kuala_Lumpur",date,countryCode:"MY"};
   const a=calculatePrayerEvents(opts);
   const b=calculatePrayerEvents({...opts,jakimIshaZone:zone});
   assert.deepEqual({...b,isha:a.isha},a);
   const diff=e=>Math.abs(e.isha.utcMinute-Date.parse(date)/60000+480-row[6]);
   for(let j=0;j<4;j++){
    base[j]+=+(diff(a)<=j);
    selected[j]+=+(diff(b)<=j);
    lost[j]+=+(diff(a)<=j&&diff(b)>j);
   }
   times.push(b.isha.utcMinute);
  }
  assert.deepEqual(base,paired.find(match).city[5]);
  assert.deepEqual(selected,paired.find(match).area[5]);
  assert.deepEqual(lost,[0,0,0,0]);
  summaries.push({year,zone,days:table.length,base,selected,lost,sha256:hash(JSON.stringify(times))});
 }
}
writeFileSync("site/calendar/review/isha58.json",JSON.stringify(summaries,null,2)+"\n");
for(const field of ["base","selected","lost"]) console.log(field,[0,1,2,3].map(i=>summaries.reduce((n,r)=>n+r[field][i],0)));
