// Inputs stay private. Publish counts only, never provider timetables.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import {calculatePrayerEvents as calc,calculateSingaporeTimetableTrial} from "../dist/index.js";
import SolarCoordinates from "../dist/vendor/adhan/SolarCoordinates.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";

const input=(name,hash)=>{
 const data=readFileSync(join(process.argv[2],name),"utf8");
 assert.equal(createHash("sha256").update(data).digest("hex"),hash);
 return data;
};
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=s=>Number(s.split(":")[0])*60+Number(s.slice(-2));
const clocks=e=>keys.map(k=>{assert.equal(e[k].dayOffset,0);return minute(e[k].time)});
const iso=(start,i)=>new Date(Date.parse(start)+i*86400000).toISOString().slice(0,10);
const results={};
function score(group,model,target,values,base=values){
 const data=results[group]??={};
 const events=data[model]??=keys.map(()=>({n:0,hits:[0,0,0,0],loss:0,exactLoss:0}));
 for(const [i,event] of events.entries()){
  if(target[i]===null)continue;
  const error=Math.abs(target[i]-values[i]),original=Math.abs(target[i]-base[i]);
  assert.ok(Number.isInteger(error)&&error<60);
  event.n++;
  for(let m=0;m<=3;m++)event.hits[m]+=+(error<=m);
  event.loss+=+(original<=1&&error>1);
  event.exactLoss+=+(original===0&&error>0);
 }
}

// Reuse the six epochs chosen on odd days in Kingston, without fitting other sites.
const {sites,rows}=JSON.parse(input("king4/samples.json","a8b5b63ef856bc180a151ec95cf1404da0415afcdaa32bbfbf4261f1b21c8037"));
const jpl=new Map(input("king4/frozen/kingston-jpl.csv","bbc02429aa9ab3c8f4f8d25f26ffd43902123f8b96617e995943055f5f9aae98").trim().split("\n").map(line=>line.split(",")));
// Additional full-year control, kept apart from the original transfer sample.
const cleveland=JSON.parse(input("isna6/inputs.json","f655c5cc4818f409b674918e53c4ba4d8c650a1f47a624838d5a6f96ed9778fd"));
sites.cleveland=[...cleveland.points[0],"America/New_York","standard"];
assert.equal(cleveland.rows.length,365);
for(const [i,[date,west,t]] of cleveland.rows.entries()){
 assert.equal(date,iso("2026-01-01",i));
 assert.ok(t.length===6&&t.every(Number.isInteger));
 rows.push({site:"cleveland",date,t:t.map(v=>v+west)});
}
let outside=0;
for(const {site,date,b:stored,t} of rows){
 const [latitude,longitude,timezone,madhab]=sites[site];
 const point={latitude,longitude},start=Date.parse(date);
 const base=calc({...point,date,timezone,madhab,method:"isna"});
 const b=keys.map(k=>base[k].utcMinute-start/60000);
 if(site!=="cleveland")assert.deepEqual(b,stored);
 const solar=new SolarTime(new Date(start),point);
 const noon=solar.transit*60,rad=Math.PI/180,phi=latitude*rad;
 const trial=[465,-315,-270,825,525,750].map((shift,i)=>{
  const time=noon+shift;
  const sun=new SolarCoordinates(start/86400000+2440587.5+time/1440);
  const dec=sun.declination*rad;
  const transit=time-4*(sun.apparentSiderealTime+longitude-sun.rightAscension);
  const centre=transit+1440*Math.round((noon-transit)/1440);
  const shadow=madhab==="hanafi"?2:1;
  const h=[-15*rad,-50/60*rad,0,Math.atan(1/(shadow+Math.tan(Math.abs(phi-dec)))),-50/60*rad,-15*rad][i];
  const arc=Math.acos((Math.sin(h)-Math.sin(phi)*Math.sin(dec))/(Math.cos(phi)*Math.cos(dec)))*720/Math.PI;
  return (i===1?Math.round:Math.ceil)(centre+Math.sign(i-2)*arc);
 });
 if(site==="king"&&date.startsWith("2026")){
  assert.ok(jpl.has(date));outside+=+(Math.abs(trial[0]-Number(jpl.get(date)))>1);
 }
 const label=site==="king"?site+date.slice(0,4):site;
 if(site==="cleveland"){
  score("cleveland","base",t,b);
  score("cleveland","epochs",t,trial,b);
  continue;
 }
 score("isna",label,t,b);
 score("isna",label+"-epochs",t,trial,b);
 score("isna",label+"-ceil",t,[Math.ceil(60*solar.hourAngle(-15,false)),...b.slice(1)],b);
}
results.outside=outside;
const sg=input("muis5/muis2023.csv","41b40e41a078fb2643b59a23e422c3451e1686d2d06cea59a44c323092848cbd").trim().split("\n");
assert.equal(sg.length,365);
for(const [i,line] of sg.entries()){
 const [date,...cells]=line.split(",");
 assert.equal(date,iso("2023-01-01",i));
 const target=cells.map(minute);
 const base=clocks(calc({date,latitude:1.28967,longitude:103.85007,timezone:"Asia/Singapore",method:"singapore"}));
 score("singapore","point",target,base);
 score("singapore","trial",target,clocks(calculateSingaporeTimetableTrial({date})),base);
}
const tehran=JSON.parse(input("tehran5/tehran1405.json","fe83be5745baa991c39049fb3cc81c4aaf8d34098cb184d46be59276fb95a9bb"));
assert.equal(tehran.length,365);
for(const [i,[day,f,r,d,sunset,m,midnight]] of tehran.entries()){
 const date=iso("2026-03-21",i);
 assert.equal(Number(new Intl.DateTimeFormat("en-US-u-ca-persian",{day:"numeric",timeZone:"UTC"}).format(new Date(date))),day);
 assert.ok(minute(sunset)<minute(m)&&minute(m)<minute(midnight));
 for(const [name,latitude,longitude] of [["UT",35.70,51.42],["2MY67",35.69439,51.42151]]){
  score("tehran",name,[minute(f),minute(r),minute(d),null,minute(m),null],
   clocks(calc({latitude,longitude,date,method:"tehran",timezone:"Asia/Tehran",countryCode:"IR"})));
 }
}
const pk=JSON.parse(input("karachi5/inputs.json","e5e7dce4951943ea932e9b0bed5d86ee80cab71069f30efba7a1ce137c06850b"));
const distinct=new Map();
for(const [name,latitude,longitude] of [["hamari",24.8667,67.05],["urdu",24.8608,67.0104]]){
 for(const [date,...cells] of pk[name].rows){
  if(distinct.has(date))assert.equal(distinct.get(date),cells[2]);
  distinct.set(date,cells[2]);
  score("karachi",name,cells.map(minute),clocks(calc({latitude,longitude,date,timezone:"Asia/Karachi",method:"karachi",madhab:"hanafi"})));
 }
}
assert.equal(distinct.size,57);
const lis=JSON.parse(input("portugal5/feb.json","25ac7e69a301272f964f0cda59d4b5e6fd5fd7df623ab4992bdadc2968f9364e"));
assert.equal(lis.length,28);
for(const [i,[date,...cells]] of lis.entries()){
 assert.equal(date,iso("2025-02-01",i));
 const point={latitude:38.72509,longitude:-9.1498};
 const solar=new SolarTime(new Date(date),point);
 const dawn=60*solar.hourAngle(-18,false);
 const mirror=Math.ceil(60*(2*solar.transit-solar.hourAngle(-18,true)));
 const trial=Math.max(Math.ceil(dawn-1),Math.min(Math.floor(dawn+1),mirror));
 const b=clocks(calc({...point,date,timezone:"Europe/Lisbon",method:"portugal"}));
 score("lisbon","point",cells.map(minute),b);
 score("lisbon","trial",cells.map(minute),[trial,...b.slice(1)],b);
}
writeFileSync(new URL("../site/calendar/review/transfer.json",import.meta.url),JSON.stringify(results)+"\n");
