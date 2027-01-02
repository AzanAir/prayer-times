import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents,calculateAmmanTimetableTrial} from "../dist/index.js";
const digests={};
function read(path){
 const src=readFileSync("test-data/private/"+path);
 digests[path.split("/").at(-1)]=createHash("sha256").update(src).digest("hex");
 return src;
}
read("swarm/amman7/aau.png");
read("swarm/amman7/civil.jpg");
assert.equal(digests["aau.png"],"df09102a4957c4ade985d75bf0bbbf15b77347c54b45ecd7299e692c9fedf88e");
assert.equal(digests["civil.jpg"],"9e2abcacac61d45ba090ee06d49aefdfdca16d0425e5b681fd1dad8f02b26acd");
const visual=JSON.parse(read("swarm/amman62/visual.json"));
const solar=JSON.parse(read("swarm/amman62/models.json"));
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const ref=new Map(Object.entries(visual.index));
for(const file of ["0.5.0/additional/jordan/amman-zarqa","swarm/jordan48/spring"]){
 for(const line of read(file+".csv").toString().trim().split("\n")){
  const [date,,time]=line.split(",");
  if(!date.startsWith("2026-")) continue;
  if(ref.has(date))assert.equal(ref.get(date),minute(time));
  ref.set(date,minute(time));
 }
}
const jan=read("swarm/jordan60/jan26.csv").toString().trim().split("\n");
for(const line of jan){
 const [date,time]=line.split(",");
 if(["2026-01-01","2026-01-18","2026-01-19"].includes(date))ref.set(date,minute(time));
}
const models=["city","marka","trial","flat","dip","atmosphere"];
const empty=()=>Object.fromEntries(models.map(m=>[m,[0,0,0,0]]));
const report={digests,models,university:empty(),ministry:empty(),sharedUniversity:empty(),jan:[],absent:[],paired:0,delta:{},civil:{}};
const hash=createHash("sha256");
function clocks(date){
 const params={date,method:"jordan",timezone:"Asia/Amman"};
 const times=[
  minute(calculatePrayerEvents({...params,latitude:31.95522,longitude:35.94503}).sunrise.time),
  minute(calculatePrayerEvents({...params,latitude:31.98333,longitude:35.98333}).sunrise.time),
  minute(calculateAmmanTimetableTrial({date}).sunrise.time)
 ];
 hash.update([date,...times].join(",")+"\n");
 const physical=solar[date].map(Math.round);
 assert.ok(Math.abs(physical[0]-times[1])<=1);
 assert.equal(times[1]-times[2],6);
 return [...times,...physical];
}
function compare(row,times,target){
 for(const [i,key] of models.entries())for(let n=0;n<4;n++)row[key][n]+=+(Math.abs(times[i]-target)<=n);
}
for(const date of ["2026-01-01","2026-01-18","2026-01-19"]){
 report.jan.push({date,delta:clocks(date).map(t=>t-ref.get(date))});
}
assert.equal(visual.university.length,30);
for(const [i,target] of visual.university.entries()){
 const date=new Date(Date.UTC(2026,1,19+i)).toISOString().slice(0,10);
 const times=clocks(date);
 compare(report.university,times,target);
 if(!ref.has(date)){report.absent.push(date);continue;}
 const v=ref.get(date);
 report.paired++;
 compare(report.sharedUniversity,times,target);
 report.delta[target-v]=(report.delta[target-v]??0)+1;
 compare(report.ministry,times,v);
 if(date==="2026-03-01")report.civil={date,vsMinistry:visual.civil-v,vsUniversity:visual.civil-target};
}
report.predictions=hash.digest("hex");
writeFileSync("site/calendar/review/amman62.json",JSON.stringify(report,null,2)+"\n");
