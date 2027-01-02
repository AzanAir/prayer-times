// Indexed monthly clocks, never republish raw rows. Use the date in the monthly heading.
import {readFileSync as read,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
import older from "../site/calendar/review/karachi58.json" with {type:"json"};
import control from "../site/calendar/review/karachi48.json" with {type:"json"};
const root="test-data/private/swarm/";
const catalog=JSON.parse(read("../location-catalog/locations.json"));
const hash=b=>createHash("sha256").update(b).digest("hex");
const keys=control.keys;
const tables=[
 ["VSUY9",2026,"karachi","76dad168393db4185d86497f94a7ddc9c04833e86277d5db9d547511f4ac4974"],
 ["YT8KA",2027,"lahore","19ba93eded6c08878c754816615ea56fd754acda6956c725bfbc57a0ea6f0d0d"],
 ["VHDDV",2027,"faisalabad","f8b6a3d8fd3c2c8320d55ac4e3685411ddfad636d9c4e12c1b6af90e5bfa9e8b"],
 ["WWVW4",2027,"multan","8dff06425df879f6e0508844456351e82e208a0a189419554f8db84650775703"],
 ...older.rows.map(r=>[r.id,2027,r.id==="VSUY9"?"karachi":"gujranwala",r.digest])
];
const html=read(root+"karachi48/Karachi.html","utf8");
const table=html.match(/<table .*?<\/table>/s)[0];
assert.equal(hash(table),control.banuri[0].tableDigest);
const zawal=[...table.matchAll(/<tr[^>]*>(.*?)<\/tr>/gs)].slice(1).map((r,i)=>{
 const cells=[...r[1].matchAll(/<td[^>]*>(.*?)<\/td>/gs)].map(t=>t[1]);
 assert.equal(cells[0],String(i+1).padStart(2,"0")+" دسمبر");
 return parseInt(cells[3])*60+Number(cells[3].slice(-2));
});
function seconds(t){
 const m=/^(0[1-9]|1[0-2]):([0-5]\d):([0-5]\d) (AM|PM)$/.exec(t);
 assert.ok(m,t);
 return (+m[1]%12+(m[4]==="PM"?12:0))*3600+60*m[2]+Number(m[3]);
}
const rows=[],diff=[],dawatErrors=keys.map(()=>[]);
const thresholds=[0,1,2,3];
for(const [id,year,city,digest] of tables){
 const {latitude,longitude,timezone}=catalog.find(r=>r.id===id&&r.countryCode==="PK");
 assert.equal(timezone,"Asia/Karachi");
 const path=id==="VSUY9"&&year===2027?"karachi58/VSUY9.csv":"karachi93/"+id+"-"+year+".csv";
 const raw=read(root+path);
 assert.equal(hash(raw),digest);
 const [header,...lines]=raw.toString().trim().split("\n");
 assert.equal(header,"December,Fajr,Sunrise,Dahwa-e-Kubra,Zuhr,Asr(Shafi),Asr(Hanafi),Maghrib,Isha(Shafi),Isha(Hanafi)");
 assert.equal(lines.length,31);
 const forecast=[],errors=keys.map(()=>[]);
 for(const [i,l] of lines.entries()){
  const [day,...cells]=l.split(",");
  assert.equal(+day,i+1);assert.equal(cells.length,9);
  const t=cells.map(seconds);
  assert.ok(t.every((s,j)=>!j||s>t[j-1]));
  const date=year+"-12-"+day.padStart(2,"0");
  const events=calculatePrayerEvents({latitude,longitude,timezone,date,method:"karachi",madhab:"hanafi"});
  const values=keys.map(k=>events[k].utcMinute-Date.parse(date)/60000+300);
  forecast.push([date,...values]);
  if(year===2026)diff.push(t[3]-zawal[i]*60);
  for(const [j,col] of [0,1,3,5,6,8].entries())errors[j].push(values[j]*60-t[col]);
 }
 errors.forEach((v,j)=>dawatErrors[j].push(...v));
 const scores=errors.map((e,i)=>({
  key:keys[i],min:Math.min(...e),max:Math.max(...e),
  within:thresholds.map(t=>e.filter(v=>Math.abs(v)<=60*t).length),
  rounded:thresholds.map(t=>e.filter(v=>Math.abs(Math.round(-v/60))<=t).length),
  plusOne:thresholds.map(t=>e.filter(v=>Math.abs(v+60)<=60*t).length)
 }));
 const url="https://www.dawateislami.net/prayer-times/world/pakistan/"+city+"-prayer-times"+(path.startsWith("karachi58")?"/":"");
 rows.push({id,year,city,url,digest,latitude,longitude,timezone,forecast:hash(JSON.stringify(forecast)),scores});
 console.log(city,year,scores.map(s=>s.min+"…"+s.max).join(" "));
}
// Apply the same one-minute changes to both publishers. Keep Zawal out of Dhuhr scoring.
const changes=[0,-1,0,1,1,0];
const paired=keys.map((key,i)=>({key,change:changes[i],banuri:i===2?null:{n:0,before:0,after:0,lost:0},dawat:{n:0,before:0,after:0,lost:0}}));
function compare(score,x,shift){
 const before=Math.abs(x)<=60,after=Math.abs(x+60*shift)<=60;
 score.n++;score.before+=+before;score.after+=+after;score.lost+=+(before&&!after);
}
for(const r of control.banuri){
 const raw=read(root+"karachi48/"+r.city+".html","utf8").match(/<table .*?<\/table>/s)[0];
 assert.equal(hash(raw),r.tableDigest);
 for(const [i,row] of [...raw.matchAll(/<tr[^>]*>(.*?)<\/tr>/gs)].slice(1).entries()){
  const clocks=[...row[1].matchAll(/<td[^>]*>(.*?)<\/td>/gs)].slice(1).map(m=>60*parseInt(m[1])+Number(m[1].slice(-2)));
  const date=new Date(Date.UTC(2026,r.month-1,i+1)).toISOString().slice(0,10);
  const c=calculatePrayerEvents({...r,method:"karachi",timezone:"Asia/Karachi",date,madhab:"hanafi"});
  for(const [j,{key,change,banuri}] of paired.entries())if(banuri)
   compare(banuri,(c[key].utcMinute-Date.parse(date)/60000+300-clocks[j])*60,change);
 }
}
paired.forEach(({dawat,change},j)=>dawatErrors[j].forEach(x=>compare(dawat,x,change)));
console.log(paired);
const summary={rows,paired,zawal:{min:Math.min(...diff),max:Math.max(...diff),earlier:diff.filter(d=>d<0).length,equal:diff.filter(d=>!d).length,later:diff.filter(d=>d>0).length}};
console.log(summary.zawal);
for(const [j,key] of keys.entries())console.log(key,...["within","rounded","plusOne"].map(k=>thresholds.map(t=>rows.reduce((n,r)=>n+r.scores[j][k][t],0))));
writeFileSync("site/calendar/review/karachi93.json",JSON.stringify(summary,null,2)+"\n");
