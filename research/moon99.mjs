// Fixed before downloading the three additional General tables. Preserve printed scores alongside two independently verified Sydney clock corrections.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {calculatePrayerEvents,createCatalogCalculator} from "../dist/index.js";
import {minute} from "./moonsighting-calendar.mjs";
import prior from "../site/calendar/review/moon60.json" with {type:"json"};
const points=JSON.parse(readFileSync("../location-catalog/locations.json"));
const calc=createCatalogCalculator(points);
const hash=v=>createHash("sha256").update(v).digest("hex");
const dir="test-data/private/swarm/moon99/";
const plan=[
 ["BJU89",2026,"76b81a47b1b0c7c7120a97cecc3b104cd5ddd1c23fd5c88f65f62cc7a646b376","01ef7af679c838b9a07c70128bf2895b11e4957367687f44f6fbe7cdf0bbb08d"],
 ["A9PTY",2026,"944ca8ad05f50c2545ac36f7ab66c5c2d93947ce5c27903bc938cd08cbc97806","dbc01cbb4e2c8ff90c6382158fc88e43fc680f56dc35ae286f00293b724e84be"],
 ["5ACS4",2026,"baa47eb691c204cd7373dc5e9e3de58e912549dcccad8f9ddf672a0e5a097ce0","a31b11800805f3ea945af24e17e6a2c5d095d359e364689d90d4738a36433877"]
];
const clocks=JSON.parse(readFileSync("site/calendar/review/moonsighting-clocks.json")).sydney;
const solar=JSON.parse(readFileSync(dir+"de421.json"));
const rows=[];
for(const [id,year,prediction,sha256] of plan){
 const {city,latitude,longitude,timezone,countryCode}=points.find(p=>p.id===id);
 assert.ok(!prior.records.some(p=>p.id===id));
 const url="https://www.moonsighting.com/praytable.php?year="+year+"&tz="+timezone+"&lat="+latitude+"&lon="+longitude+"&method=0&both=true&time=0";
 const html=readFileSync(dir+id+".html","utf8");
 assert.equal(hash(html),sha256);
 assert.ok(html.includes("latitude is "+latitude+", the longitude is "+longitude+", and the timezone is "+timezone));
 assert.deepEqual([...html.matchAll(/<th>(.*?)<\/th>/g)].map(m=>m[1].trim()),[String(year),"Fajr","Sunrise","Dhuhr","Asr(S)","Asr(H)","Maghrib","Isha"]);
 const days=[...html.matchAll(/<tr\b[^>]*>(.*?)<\/tr>/gs)].map(m=>[...m[1].matchAll(/<td\b[^>]*>(.*?)<\/td>/gs)].map(t=>t[1].trim())).filter(r=>r.length);
 assert.equal(days.length,(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000);
 const saved=readFileSync(dir+id+".json","utf8");
 assert.equal(hash(saved),prediction);
 const forecast=JSON.parse(saved);
 const stats=()=>Array.from({length:7},()=>[0,0,0,0]);
 const row={id,year,city,latitude,longitude,timezone,countryCode,url,sha256,prediction,printed:stats(),shifts:[],days:days.length,base:stats(),now:stats(),loss:stats()};
 for(const [i,c] of days.entries()){
  const d=new Date(Date.UTC(year,0,i+1)),date=d.toISOString().slice(0,10);
  assert.equal(c.length,8);
  assert.equal(c[0].replace(/\s+/g," "),d.toUTCString().replace(/^(\w+), (\d+) (\w+) .*/,"$3 $2 $1"));
  const shift=id==="5ACS4"?clocks.decisions.find(r=>r.date===date)?.shift??0:0;
  if(shift)row.shifts.push({date,shift});
  for(const madhab of ["standard","hanafi"]){
   const opt={date,madhab,method:"moonsighting"};
   const a=calc(id,{...opt,catalogProfile:"standard"});
   const b=calculatePrayerEvents({...opt,latitude,longitude,timezone,moonsightingProfile:madhab==="standard"?"general-standard":"method-0"});
   assert.equal(forecast[i][0],date);
   assert.deepEqual({...b,dhuhr:a.dhuhr,maghrib:a.maghrib},a);
   if(!process.argv.includes("--preview"))assert.deepEqual(calc(id,opt),b);
   for(const [j,key] of ["fajr","sunrise","dhuhr","asr","asr","maghrib","isha"].entries()){
    if(madhab==="hanafi"?j!==4:j===4)continue;
    let ref=minute(c[j+1]);
    if(key==="isha"&&ref<minute(c[6]))ref+=1440;
    const err=e=>Math.abs(minute(e.time)+1440*e.dayOffset-ref);
    assert.equal(forecast[i][j+1],b[key].utcMinute);
    const raw=err(b[key]);
    if(shift)assert.ok(Math.abs(minute(b[key].time)-ref-shift)<=1);
    ref+=shift;
    const x=err(a[key]),y=err(b[key]);
    assert.ok(y<=1&&y<=x);
    for(let k=0;k<=3;k++)row.printed[j][k]+=+(raw<=k);

    for(let k=0;k<=3;k++){
     row.base[j][k]+=+(x<=k);row.now[j][k]+=+(y<=k);row.loss[j][k]+=+(x<=k&&y>k);
    }
   }
  }
 }
 console.log(id,row.now.map(x=>x[1]),row.loss.flat().reduce((s,x)=>s+x));
 row.solar=[[0,0],[0,0]];
 for(let i=0;i<1826;i++){
  const date=new Date(Date.UTC(year,0,1+i)).toISOString().slice(0,10);
  const a=calc(id,{date,method:"moonsighting",catalogProfile:"standard"});
  for(const [j,key] of ["dhuhr","maghrib"].entries()){
   const delta=Math.abs(a[key].utcMinute+[5,3][j]-solar[id][i][j]);
   assert.ok(delta<=1);
   row.solar[j][delta]++;
  }
 }
 console.log(row.solar);
 rows.push(row);
}
if(!process.argv.includes("--preview"))writeFileSync("site/calendar/review/moon99.json",JSON.stringify(rows,null,2)+"\n");
