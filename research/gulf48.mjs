// Local institutional calendars are contrasts, never references for the Gulf preset.
// Run after compiling, passing a Python interpreter with PyEphem as argv[2].
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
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
// Independent dawn model. No timetable clock is passed to the solar model.
const tasks=[...rows].flatMap(([id,days])=>{
 const {latitude,longitude}=catalog.find(p=>p.id===id);
 return [...days.keys()].sort().map(date=>[date,latitude,longitude]);
});
const solar=JSON.parse(execFileSync(process.argv[2]??"python3",["-B","-c",`
import ephem,json,sys,datetime
o=ephem.Observer()
o.pressure=0
o.horizon="-19:30"
sun=ephem.Sun()
result=[]
for date,lat,lon in json.load(sys.stdin):
 o.lat,o.lon=str(lat),str(lon)
 o.date=datetime.datetime.fromisoformat(date)+datetime.timedelta(hours=8)
 crossing=o.previous_rising(sun,use_center=True)
 result.append(round(crossing.datetime().replace(tzinfo=datetime.timezone.utc).timestamp()/60))
print(json.dumps([ephem.__version__,result]))
`],{input:JSON.stringify(tasks)}));
assert.equal(solar[1].length,tasks.length);
let next=0;
const sites=[];
const empty=()=>keys.map(()=>[0,0,0,0]);
for(const [id,days] of rows){
 const {countryCode,latitude,longitude,timezone}=catalog.find(p=>p.id===id);
 const s={id,countryCode,latitude,longitude,timezone,days:days.size,ranges:[],counts:empty(),gaps:{},incompatible:0,dawnPairIncompatible:0,solarWithinOne:0,dawnEarly:0};
 const hash=createHash("sha256");
 for(const [date,clocks] of [...days].sort()){
  const prev=s.ranges.at(-1);
  if(prev&&Date.parse(date)-Date.parse(prev[1])===86400000)prev[1]=date;
  else s.ranges.push([date,date]);
  const ev=calculatePrayerEvents({date,method:"gulf",latitude,longitude,timezone});
  const gap=clocks[5]-clocks[4];
  s.gaps[gap]=(s.gaps[gap]??0)+1;
  const dawnGap=ev.sunrise.utcMinute-ev.fajr.utcMinute;
  s.dawnPairIncompatible+=+(Math.abs(dawnGap-(clocks[1]-clocks[0]))>6);
  s.incompatible+=+(Math.abs(gap-90)>6);
  assert.equal(ev.isha.utcMinute-ev.maghrib.utcMinute,90);
  s.solarWithinOne+=+(Math.abs(ev.fajr.utcMinute-solar[1][next++])<=1);
  s.dawnEarly+=+(minute(ev.fajr.time)<clocks[0]);
  for(const [j,key] of keys.entries()){
   assert.equal(ev[key].dayOffset,0);
   const d=Math.abs(minute(ev[key].time)-clocks[j]);
   for(let i=0;i<4;i++)s.counts[j][i]+=+(d<=i);
   hash.update(ev[key].utcMinute+"\n");
  }
 }
 s.digest=hash.digest("hex");
 sites.push(s);
 console.log(id,s.days,s.counts.map(c=>c[3]).join("/"),s.incompatible,s.solarWithinOne,s.dawnEarly,Object.keys(s.gaps).join(","));
}
assert.equal(next,tasks.length);
writeFileSync("site/calendar/review/gulf48.json",JSON.stringify({kind:"contrast",keys,ephem:solar[0],inputs,sites},null,2)+"\n");
