// Monthly public table as rendered on the London office page, December 2026.
import {readFileSync as read,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents} from "../dist/index.js";
const [head,fields,...rows]=JSON.parse(read(process.argv[2]));
assert.equal(head[0],"December");
assert.equal(rows.length,31);
assert.deepEqual(fields.slice(2),["Begins","Iqamah","Sunrise","Begins","Iqamah","Begins","Iqamah","Begins","Iqamah","Begins","Iqamah"]);
const prior=read(process.argv[3],"utf8").trim().split("\n").map(l=>JSON.parse(l));
assert.equal(prior.length,31);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>keys.map(()=>[0,0,0]);
const events=empty(),southall=empty(),clocks=[];
for(const [i,row] of rows.entries()){
 const day=String(i+1).padStart(2,"0"),date="2026-12-"+day;
 assert.equal(row[0],day+"/12/2026");
 assert.equal(row[1],new Date(date).toLocaleDateString("en-GB",{weekday:"long",timeZone:"UTC"}));
 const previous=prior[i];
 assert.equal(previous.date,date);
 const ref=[2,4,5,7,9,11].map(j=>{
  const [,h,m,p]=row[j].match(/^(\d{1,2}):([0-5]\d) (am|pm)$/);
  assert.ok(+h>=1&&+h<=12);
  return (+h%12+(p==="pm"?12:0))*60+Number(m);
 });
 clocks.push([date,...ref]);
 const e=calculatePrayerEvents({method:"mwl",date,timezone:"Europe/London",latitude:51.519439,longitude:-0.13607});
 keys.forEach((k,j)=>{
  const predicted=e[k].utcMinute-Date.parse(date)/60000;
  for(const [sample,value] of [[events,predicted],[southall,previous.utc[j]-previous.diff[j]]]){
   const d=value-ref[j],v=sample[j];
   v[0]++;v[1]+=+(d===0);v[2]+=+(Math.abs(d)<=1);
  }
 });
}
const digest=createHash("sha256").update(JSON.stringify(clocks)).digest("hex");
assert.equal(digest,"cc4b1cb17c2638f82758fa6f409717c15cddb3dfdf421a61f75f544e6346a863");
writeFileSync(new URL("../site/calendar/review/mwl-office.json",import.meta.url),JSON.stringify({events,southall,digest})+"\n");
