import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const read=name=>readFileSync(name,"utf8");
const root="test-data/private/";
const catalog=JSON.parse(read("../location-catalog/locations.json"));
const inputs={};
function source(name){
 const data=read(root+name);
 inputs[name.split("/").at(-1)]=createHash("sha256").update(data).digest("hex");
 return data;
}
const minute=t=>{assert.match(t,/^\d{1,2}:[0-5]\d$/);return parseInt(t)*60+Number(t.slice(-2));};
const rows=new Map();
function add(id,date,clocks){
 assert.equal(clocks.length,6);
 assert.ok(clocks.every((m,i)=>Number.isInteger(m)&&m>0&&m<1440&&(!i||m>clocks[i-1])));
 assert.equal(new Date(date).toISOString().slice(0,10),date);
 if(!rows.has(id))rows.set(id,new Map());
 assert.ok(!rows.get(id).has(date),id+date);
 rows.get(id).set(date,clocks);
}
for(const method of ["gulf","kuwait","dubai"]){
 const dir="0.5.0/"+method+"/";
 const {entries}=JSON.parse(read(root+dir+"manifest.json"));
 assert.equal(entries.length,1);
 const [{point,file,sha256,days}]=entries;
 const csv=source(dir+file);
 assert.equal(inputs[file],sha256);
 const p=catalog.find(c=>c.id===point.id);
 for(const key of ["latitude","longitude","timezone"])assert.equal(point[key],p[key]);
 for(const line of csv.trim().split(/\r?\n/).slice(1)){
  const [date,...clocks]=line.split(",");
  assert.equal(clocks.pop(),"0");
  add(p.id,date,clocks.map(minute));
 }
 assert.equal(rows.get(p.id).size,days);
}
const kw=JSON.parse(source("swarm/kw45/index.json"));
assert.equal(inputs["index.json"],JSON.parse(read("site/calendar/review/gulf-years.json")).hash);
for(const [method,id] of [["kuwait","BEZZB"],["dubai","QLB6B"]])
 for(const [date,,...clocks] of kw[method])add(id,date,clocks);
const makkah=JSON.parse(source("swarm/umm45/rows.json"));
assert.equal(makkah.digest,JSON.parse(read("site/calendar/review/umm45.json")).digest);
for(const {date,clocks} of makkah.rows)add("9TBAN",date,clocks);
for(const file of ["qatar","spring","qwinter","may","jun","jul"]){
 for(const line of source("swarm/local47/"+file+".csv").trim().split(/\r?\n/)){
  const [date,...clocks]=line.split(",");
  add("NPZJS",date,clocks.map(minute));
 }
}
let overlaps=0;
for(const file of ["regions45/doha","local47/extra"]){
 for(const [date,clocks] of JSON.parse(source("swarm/"+file+".json"))){
  const found=rows.get("NPZJS").get(date);
  if(found){assert.deepEqual(found,clocks);overlaps++;}
  else add("NPZJS",date,clocks);
 }
}
assert.equal(overlaps,30);
assert.equal(rows.get("NPZJS").size,384);
const oman=catalog.filter(p=>p.countryCode==="OM");
assert.equal(oman.length,6);
for(const date of ["2026-03-20","2026-06-21","2026-09-22","2026-12-30"]){
 const html=source("swarm/gulf48/oman-"+date+".html").replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n));
 // The footer is the retrieval date. The three selected form fields are the inquiry date.
 assert.deepEqual([...html.matchAll(/<option value\s*=\s*(\d+) Selected>/gi)].map(m=>+m[1]),date.split("-").map(Number));
 const table=[...html.matchAll(/<tr[^>]*>(.*?)<\/tr>/gi)].map(m=>m[1].replace(/<[^>]*>/g," ").trim().split(/\s+/));
 assert.equal(table.shift().join(" "),"المنطقة الفجر الشروق الظهر العصر المغرب العشاء");
 for(const p of oman){
  const match=table.filter(r=>r[0]===p.city.split(" · ")[0]);
  assert.equal(match.length,1);
  add(p.id,date,match[0].slice(1).map((clock,i)=>minute(clock)+(i>=3?720:0)));
 }
}
export {catalog,keys,minute,inputs,rows,makkah};
