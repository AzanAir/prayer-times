// Local source clocks stay out of public artifacts. Only compare starts, never jamaat.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,calculateAmmanTimetableTrial,calculateMoscowTimetableTrial,calculateLondonTimetableTrial} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const sites={mwl:[51.497428,-0.399292,"Europe/London"],russia:[55.741469,37.615561,"Europe/Moscow"],jordan:[31.95522,35.94503,"Asia/Amman"]};
const trials={mwl:calculateLondonTimetableTrial,russia:calculateMoscowTimetableTrial,jordan:calculateAmmanTimetableTrial};
const root="test-data/private/swarm/";
const hashes={};
const read=name=>{
 const bytes=readFileSync(root+name);
 hashes[name.split("/").pop()]=createHash("sha256").update(bytes).digest("hex");
 return bytes.toString("utf8");
};
function minute(s){
 assert.match(s,/^(?:[01]?\d|2[0-3]):[0-5]\d$/);
 return parseInt(s)*60+Number(s.slice(-2));
}
const csv=name=>read(name).trim().split(/\r?\n/).filter(l=>!l.startsWith("date,")).map(line=>{
 const [date,...cells]=line.split(",");
 if(cells.length===7)assert.equal(cells.pop(),"0");
 return [date,...cells.map(minute)];
});
const clocks=o=>keys.map(k=>minute(o[k].time)+o[k].dayOffset*1440);
const rows=[];
function compare(id,method,list){
 const [latitude,longitude,timezone]=sites[method];
 const hash=createHash("sha256");
 const scores=keys.map(()=>({before:0,after:0,gained:0,lost:0,exactLost:0,oneLost:0,oneBefore:0,oneAfter:0}));
 let previous="";
 for(const [date,...targets] of list){
  assert.ok(date>previous);
  previous=date;
  assert.equal(targets.length,6);
  assert.ok(targets.every((t,i)=>Number.isInteger(t)&&(!i||t>targets[i-1])));
  const a=clocks(calculatePrayerEvents({method,date,latitude,longitude,timezone}));
  const b=clocks(trials[method]({date}));
  hash.update(JSON.stringify([date,a,b]));
  for(const [i,t] of targets.entries()){
   const x=Math.abs(a[i]-t),y=Math.abs(b[i]-t),s=scores[i];
   s.before+=+(x<=3);s.after+=+(y<=3);
   s.gained+=+(x>3&&y<=3);s.lost+=+(x<=3&&y>3);
   s.exactLost+=+(x===0&&y>0);s.oneLost+=+(x<=1&&y>1);
   s.oneBefore+=+(x<=1);s.oneAfter+=+(y<=1);
  }
 }
 rows.push({id,method,start:list[0][0],end:list.at(-1)[0],days:list.length,digest:hash.digest("hex"),scores});
}
const london=JSON.parse(read("years47/london.json"));
assert.deepEqual(london.elm2027,london.lupt2027);
for(let year=2026;year<=2032;year++){
 const list=london[(year===2026?"elm":"lupt")+year];
 assert.equal(list.length,year%4===0?366:365);
 compare("london"+year,"mwl",list.map(([day,f,s,d,a,,m,i])=>[day,f,s,d,a,m,i]));
}
const table=[...read("years47/uk8.html").matchAll(/<tr\b[^>]*>(.*?)<\/tr>/gs)].slice(1);
assert.equal(table.length,31);
let invalidJamaat=0;
const south=table.map(([,html],index)=>{
 const fields=html.replace(/<[^>]+>/g," ").trim().split(/\s+/);
 const date="2027-08-"+String(index+1).padStart(2,"0");
 assert.equal(fields.length,13);
 assert.equal(fields[0],new Date(date).toLocaleDateString("en-GB",{weekday:"short",timeZone:"UTC"}));
 assert.equal(Number(fields[1]),index+1);
 if(Number(fields[12].slice(-2))>59)invalidJamaat++;
 return [date,...[2,4,5,7,9,11].map(k=>minute(fields[k]))];
});
compare("southall2027","mwl",south);
for(const [year,file] of [[2020,"years47/ru20.csv"],[2021,"../0.5.0/russia/629V5.csv"],[2025,"regions45/ruRegion.csv"],[2026,"regions45/ru2026.csv"]])
 compare("moscow"+year,"russia",csv(file));
const jo=csv("years47/jo25.csv");
const pages=[46,56,64,116,122,130,144,180];
assert.deepEqual(jo.map(([date])=>22+2*(Date.parse(date)-Date.parse("2025-01-01"))/86400000),pages);
compare("amman2025","jordan",jo);
compare("amman2026","jordan",[...csv("../0.5.0/jordan/D4TZU.csv"),...csv("sources45/may.csv")]);
writeFileSync("site/calendar/review/years47.json",JSON.stringify({keys,hashes,pages,invalidJamaat,rows},null,2)+"\n");
for(const r of rows)console.log(r.id,r.days,r.scores.map(s=>s.before+"→"+s.after+"["+s.exactLost+"]").join(" "));
console.log({invalidJamaat});
