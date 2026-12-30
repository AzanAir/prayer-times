import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
const {digest,data}=JSON.parse(execFileSync(process.argv[2]??"python3",["-B","research/moh55.py"]));
const catalog=JSON.parse(readFileSync("../location-catalog/locations.json"));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>keys.map(k=>k==="sunrise"?null:[0,0,0,0]);
const bucket=()=>({days:0,regular:empty(),extended:empty()});
const result={keys,digest,source:"https://www.moh.gov.sa/Documents/small.pdf",total:bucket(),cities:[]};
for(const {page,id,rows} of data){
 const {latitude,longitude,timezone}=catalog.find(p=>p.id===id);
 const summary={...bucket(),page,id,latitude,longitude,timezone,outliers:[]};
 const hash=createHash("sha256");
 for(const [i,[date,f,d,a,m,y]] of rows.entries()){
  assert.equal(date,new Date(Date.UTC(2023,2,23+i)).toISOString().slice(0,10));
  assert.equal(y-m,90);
  const target=[f,null,d,a,m,y];
  const p={date,latitude,longitude,timezone,method:"umm-al-qura"};
  const regular=calculatePrayerEvents(p),extended=calculatePrayerEvents({...p,ramadanNight:true});
  hash.update([date,...keys.map(k=>regular[k].utcMinute)].join(",")+"\n");
  summary.days++;result.total.days++;
  for(const [j,key] of keys.entries()){
   assert.equal(extended[key].utcMinute-regular[key].utcMinute,key==="isha"?30:0);
   if(target[j]===null)continue;
   for(const [name,calc] of Object.entries({regular,extended})){
    const diff=calc[key].utcMinute-Date.parse(date)/60000+180-target[j];
    if(name==="regular"&&Math.abs(diff)>3)summary.outliers.push({date,key,diff});
    for(const s of [summary,result.total])for(let n=0;n<4;n++)s[name][j][n]+=+(Math.abs(diff)<=n);
   }
  }
 }
 summary.engine=hash.digest("hex");
 result.cities.push(summary);
 console.log(id,summary.regular.map(a=>a?.[3]),summary.outliers.length);
}
console.log(result.total);
writeFileSync("site/calendar/review/moh55.json",JSON.stringify(result,null,2)+"\n");
