// Fixed points and shadow definitions. No minute offset is chosen by fitting the references.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents,calculateLondonTimetableTrial} from "../dist/index.js";
const hashes={};
const prior=JSON.parse(readFileSync("site/calendar/review/london51.json")).hashes;
const read=path=>{
 const bytes=readFileSync("test-data/private/swarm/"+path);
 const name=path.split("/").pop();
 hashes[name]=createHash("sha256").update(bytes).digest("hex");
 if(name in prior)assert.equal(hashes[name],prior[name]);
 return bytes.toString("utf8");
};
const solar=JSON.parse(read("asr60/solar.json"));
const elm=JSON.parse(read("years47/london.json"));
const cached=JSON.parse(read("north46/months.json"));
const dec=read("../0.5.0/mwl/Southall%20UB2%205NS.csv").trim().split(/\r?\n/).slice(1);
const monthTable=path=>[...read(path).matchAll(/<tr\b[^>]*>(.*?)<\/tr>/gs)].slice(1).map(([,s])=>s.replace(/<[^>]+>/g," ").trim().split(/\s+/));
const minute=s=>{
 assert.match(s,/^[012]\d:[0-5]\d$/);
 return parseInt(s)*60+Number(s.slice(-2));
};
const rows=[];
const local={latitude:51.497428,longitude:-0.399292,timezone:"Europe/London",method:"mwl"};
const empty=()=>[0,0,0,0];
const bounds=()=>[Infinity,-Infinity];
const expand=(r,d)=>{r[0]=Math.min(r[0],d);r[1]=Math.max(r[1],d);};
const summary=id=>({id,days:0,matchOne:0,matchTwo:0,closerOne:0,closerTwo:0,sameTrial:0,shiftSeconds:bounds(),scores:{}});
const total=summary("2026");
const hash=createHash("sha256");
function values(date){
 const [[localOne,localTwo],[centreOne,centreTwo]]=solar[date];
 const nearest=v=>Math.round(v/60);
 const predictions={
  postcode:nearest(localOne),postcodeTwo:nearest(localTwo),centre:nearest(centreOne),centreTwo:nearest(centreTwo),
  centrePlus2:nearest(centreOne)+2,centreTwoPlus2:nearest(centreTwo)+2,
  mwl:minute(calculatePrayerEvents({...local,date}).asr.time),
  mwlTwo:minute(calculatePrayerEvents({...local,date,madhab:"hanafi"}).asr.time),
  london:minute(calculateLondonTimetableTrial({date}).asr.time),
  londonTwo:minute(calculateLondonTimetableTrial({date,madhab:"hanafi"}).asr.time)
 };
 hash.update(JSON.stringify([date,predictions.mwl,predictions.mwlTwo,predictions.london,predictions.londonTwo]));
 return predictions;
}
function add(r,date,ref,v){
 const [,f,s,d,one,two]=elm["elm"+date.slice(0,4)][(Date.parse(date)-Date.parse(date.slice(0,4)+"-01-01"))/86400000];
 r.days++;
 r.matchOne+=+(ref===one);
 r.matchTwo+=+(ref===two);
 r.closerOne+=+(Math.abs(ref-one)<Math.abs(ref-two));
 r.closerTwo+=+(Math.abs(ref-one)>Math.abs(ref-two));
 r.sameTrial+=+(v.london===v.mwl);
 expand(r.shiftSeconds,Math.round((solar[date][0][0]-solar[date][1][0])*1000)/1000);
 for(const [name,time] of Object.entries(v)){
  const score=r.scores[name]??={hits:empty(),lost:empty(),gained:empty(),range:bounds()};
  expand(score.range,time-ref);
  for(let t=0;t<=3;t++){
   const before=Math.abs(v.mwl-ref)<=t,after=Math.abs(time-ref)<=t;
   score.hits[t]+=+after;score.lost[t]+=+(before&&!after);score.gained[t]+=+(!before&&after);
  }
 }
}
const anomalies=[];
for(let n=1;n<=12;n++){
 const month="2026-"+String(n).padStart(2,"0");
 const list=n===12?dec:cached[month]??monthTable("london51/south"+n+".html");
 const section=summary(month);
 assert.equal(list.length,new Date(Date.UTC(2026,n,0)).getUTCDate());
 for(const [i,row] of list.entries()){
  const date=month+"-"+String(i+1).padStart(2,"0");
  if(n===12)assert.equal(row.split(",")[0],date);
  else{
   assert.equal(row.length,13);
   assert.equal(+row[1],i+1);
   assert.equal(row[0],new Date(date).toLocaleDateString("en-GB",{weekday:"short",timeZone:"UTC"}));
  }
  const ref=minute(n===12?row.split(",")[4]:row[7]);
  const v=values(date);
  const [stamp,,,,one,two]=elm.elm2026[total.days];
  assert.equal(stamp,date);
  if(one!==ref)anomalies.push({date,minusOne:ref-one,minusTwo:ref-two});
  for(const s of [total,section])add(s,date,ref,v);
 }
 rows.push(section);
}
const follow=[];
for(const year of [2026,2027]){
 const one=summary(year+"-ELM1"),two=summary(year+"-ELM2");
 for(const [date,,,,a,b] of elm["elm"+year]){
  const v=values(date);
  add(one,date,a,v);
  add(two,date,b,v);
 }
 follow.push(one,two);
}
const aug=summary("2027-08-Southall");
for(const [i,row] of monthTable("years47/uk8.html").entries()){
 const date="2027-08-"+String(i+1).padStart(2,"0");
 assert.equal(+row[1],i+1);
 add(aug,date,minute(row[7]),values(date));
}
const reversed=cached["2027-01"].filter(r=>minute(r[7])>minute(r[9])).length;
const data={hashes,total,rows,anomalies,follow,aug,reversed,engine:hash.digest("hex")};
writeFileSync("site/calendar/review/asr60.json",JSON.stringify(data,null,2)+"\n");
for(const r of [rows.at(-1),total,...follow,aug])console.log(r.id,r.matchOne,r.matchTwo,r.closerOne,r.closerTwo,r.sameTrial,r.shiftSeconds,Object.values(r.scores).map(s=>s.hits.join("/")).join(","));
console.log(anomalies);
