import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents,calculateAmmanTimetableTrial} from "../dist/index.js";
const read=path=>readFileSync(path,"utf8");
const dir="test-data/private/swarm/sources45/";
const catalog=JSON.parse(read("../location-catalog/locations.json"));
const ephem=JSON.parse(read(dir+"ephem.json"));
const keys=["Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"];
const mins=t=>{assert.match(t,/^([01]\d|2[0-3]):[0-5]\d$/);return parseInt(t)*60+Number(t.slice(-2));};
const empty=()=>keys.map(()=>[0,0,0,0]);
const group=()=>({days:0,base:empty(),tested:empty(),loss:empty(),solarAgreement:empty()});
const data={};
for(const [method,id,no,sha] of [
 ["mwl","2WFPN",3,"231cfd00ca4445b5270d7ef528fef0938ca370a18cfe00ced75e404ca9cfb482"],
 ["gulf","WBTPP",8,"c8e5142cc977e94c9c7238ad637790123e924665094af2ab764fabf9250c86f9"],
 ["jordan","D4TZU",null,"d7b2813aea00d47fddcb3ce52dcbbc5bfde1d2cb5e5e59ea0d8a4d5cc33eb59a"]]){
 const {latitude,longitude,timezone}=catalog.find(r=>r.id===id);
 const raw=read(dir+(no?method+".json":"may.csv"));
 assert.equal(createHash("sha256").update(raw).digest("hex"),sha);
 const table=no?Object.values(JSON.parse(raw).data).flat():raw.trim().split("\n").map(line=>line.split(","));
 const url=no?"https://api.aladhan.com/v1/calendar/2028?latitude="+latitude+"&longitude="+longitude+"&method="+no+"&school=0&timezonestring="+encodeURIComponent(timezone):
 "https://www.awqaf.gov.jo/ebv4.0/root_storage/ar/eb_list_page/%D8%A7%D9%84%D8%AA%D9%82%D9%88%D9%8A%D9%85_2026_%D9%83%D8%A7%D9%85%D9%84_-%D9%85%D8%B6%D8%BA%D9%88%D8%B7.pdf#page=126";
 const r=data[method]={id,url,sha,type:no?"software":"indexed",all:group(),misses:[]};
 if(!no)r.additional=group();
 assert.equal(table.length,no?366:31);
 for(const [i,row] of table.entries()){
  const date=new Date(Date.UTC(no?2028:2026,no?0:4,i+1)).toISOString().slice(0,10);
  if(no){
   const {meta}=row;
   assert.deepEqual([meta.latitude,meta.longitude,meta.timezone,meta.school,meta.method.id],[latitude,longitude,timezone,"STANDARD",no]);
   assert.deepEqual(meta.method.params,no===3?{Fajr:18,Isha:17}:{Fajr:19.5,Isha:"90 min"});
   assert.ok(Object.values(meta.offset).every(n=>n===0));
  }
  assert.equal(no?row.date.gregorian.date.split("-").reverse().join("-"):row[0],date);
  const target=no?keys.map(k=>mins(row.timings[k].slice(0,5))):row.slice(1).map(mins);
  const base=calculatePrayerEvents({latitude,longitude,timezone,date,method});
  const trial=no?base:calculateAmmanTimetableTrial({date});
  const groups=[r.all];
  if(!no&&date!=="2026-05-12")groups.push(r.additional);
  for(const g of groups)g.days++;
  for(const [j,key] of keys.entries()){
   const k=key.toLowerCase(),a=mins(base[k].time),b=mins(trial[k].time);
   if(Math.abs(b-target[j])>1)r.misses.push([date,k,b-target[j]]);
   for(const g of groups)for(let n=0;n<4;n++){
    const x=Math.abs(a-target[j])<=n,y=Math.abs(b-target[j])<=n;
    g.base[j][n]+=+x;g.tested[j][n]+=+y;g.loss[j][n]+=+(x&&!y);
    g.solarAgreement[j][n]+=+(Math.abs(b-ephem[method][i][j])<=n);
   }
  }
 }
 if(!no){
  const prior=JSON.parse(read("site/calendar/review/amman-month.json")).combined;
  r.combined={days:prior.days+r.additional.days,trial:prior.trial.map((a,j)=>a.map((v,n)=>v+r.additional.tested[j][n]))};
 }
}
writeFileSync("site/calendar/review/sources45.json",JSON.stringify(data,null,2)+"\n");
