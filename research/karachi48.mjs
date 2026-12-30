// Dhuhr starts and noon diagnostics are different source columns.
// From the repo root, after extracting the two private GIFs with read.py.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
const dir="test-data/private/swarm/karachi48/";
const read=f=>readFileSync(dir+f);
const hash=v=>createHash("sha256").update(v).digest("hex");
const catalog=JSON.parse(readFileSync("../location-catalog/locations.json"));
const minute=t=>{assert.match(t,/^([01]\d|2[0-3]):[0-5]\d$/);return Number(t.slice(0,2))*60+Number(t.slice(-2));};
const dateAt=(month,i)=>new Date(Date.UTC(2026,month-1,i+1)).toISOString().slice(0,10);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const counts=()=>[0,0,0,0];
const add=(a,x)=>a.forEach((v,i)=>a[i]+=+(Math.abs(x)<=i));
const calc=(point,date)=>calculatePrayerEvents({...point,timezone:"Asia/Karachi",method:"karachi",madhab:"hanafi",date});
const data={keys,yearMapping:2026,banuri:[],academy:[],transcription:hash(read("read.json"))};
for(const [city,id,n,month,m] of [["Karachi","VSUY9",7487,12,"دسمبر"],["Lahore","YT8KA",7488,3,"مارچ"],["Islamabad","6AKY6",7496,6,"جون"],["Quetta","4MFJ8",7495,9,"ستمبر"]]){
 const html=read(city+".html").toString();
 const {latitude,longitude}=catalog.find(r=>r.id===id);
 const url="https://www.banuri.edu.pk/namaz-times?"+new URLSearchParams({_chk:"1",country:"110-Pakistan",city:n+"-"+city+" - ",month:month+"-"+m,method:"1",time_method:"1"});
 assert.ok(html.includes('value="1" selected>جامعہ علوم اسلامیہ بنوری ٹاؤن'));
 assert.ok(html.includes('value="1" selected>حنفی'));
 assert.ok(html.includes('value="'+n+'-'+city+' - " selected'));
 const table=html.match(/<table .*?<\/table>/s)[0];
 assert.deepEqual([...table.matchAll(/<th>(.*?)<\/th>/g)].map(t=>t[1]),["تاریخ","فجر","طلوع","زوال","عصر","غروب","عشاء"]);
 const rows=[...table.matchAll(/<tr[^>]*>(.*?)<\/tr>/gs)].slice(1).map(row=>[...row[1].matchAll(/<td[^>]*>(.*?)<\/td>/gs)].map(t=>t[1]));
 assert.equal(rows.length,new Date(Date.UTC(2026,month,0)).getUTCDate());
 const r={city,id,latitude,longitude,month,url,tableDigest:hash(table),days:rows.length,hits:keys.map(k=>k==="dhuhr"?null:counts()),zawalVsNoon:counts()};
 const digest=createHash("sha256");
 for(const [i,[day,...ref]] of rows.entries()){
  assert.equal(day,String(i+1).padStart(2,"0")+" "+m);
  assert.equal(ref.length,6);
  const date=dateAt(month,i),events=calc(r,date);
  digest.update([date,...keys.map(k=>events[k].utcMinute)].join(",")+"\n");
  keys.forEach((k,j)=>add(r.hits[j]??r.zawalVsNoon,minute(events[k].time)-minute(ref[j])));
 }
 data.banuri.push({...r,predictions:digest.digest("hex")});
}
const readings=JSON.parse(read("read.json"));
assert.equal(data.transcription,"745328c7ca03dc027ed7beca814158b8dedff3290bdb43bb839ac2ab5a5166b4");
const physical=JSON.parse(read("solar.json"));
assert.equal(hash(read("solar.json")),"7b53815d7bf98384c6be12b7d7d1b66f12049d8b4c5451004fff1109a43cb62e");
for(const [city,f,latitude,longitude] of [["Karachi","ka",24+52/60,67+2/60],["Lahore","lah",31+32/60,74+20/60]]){
 const url="https://islamicacademy.org/images/Times/"+city+"_PK.gif";
 const times=physical[f];
 assert.equal(times.length,365);
 const solar={minSeconds:Math.min(...times),maxSeconds:Math.max(...times),before:times.filter(v=>v<0).length,within60:times.filter(v=>Math.abs(v)<=60).length};
 const r={city,url,latitude,longitude,solar,alternateYears:{},gifDigest:hash(read(f+".gif")),days:365,hits:counts(),difference:{},months:[]};
 const digest=createHash("sha256");
 assert.equal(readings[f].length,365);
 for(const [i,t] of readings[f].entries()){
  const date=dateAt(1,i),event=calc(r,date).dhuhr;
  digest.update(date+","+event.utcMinute+"\n");
  const delta=minute(event.time)-minute(t);
  for(const year of [2025,2027,2028]){
   const other=calc(r,year+date.slice(4)).dhuhr;
   add(r.alternateYears[year]??=counts(),minute(other.time)-minute(t));
  }
  const month=Number(date.slice(5,7));
  const stats=r.months[month-1]??={month,days:0,hits:counts()};
  stats.days++;
  add(stats.hits,delta);add(r.hits,delta);
  r.difference[delta]=(r.difference[delta]??0)+1;
 }
 data.academy.push({...r,predictions:digest.digest("hex")});
}
writeFileSync("site/calendar/review/karachi48.json",JSON.stringify(data,null,2)+"\n");
console.log(data.banuri.map(r=>[r.city,r.hits.map(c=>c?.[3]),r.zawalVsNoon]));
console.log(data.academy.map(r=>[r.city,r.hits,r.difference]));
