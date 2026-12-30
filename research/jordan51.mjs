import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateAmmanTimetableTrial} from "../dist/index.js";
function checked(path,sha){
 const bytes=readFileSync("test-data/private/swarm/"+path);
 assert.equal(createHash("sha256").update(bytes).digest("hex"),sha);
 return bytes.toString();
}
const digest="ab12c98997c7a83adabb075a9afb67d6c266eafff8d61e16aa12d7d6678be278";
const iftaa=JSON.parse(checked("jordan51/iftaa.json",digest));
const calendar=new Map(checked("sources45/may.csv","d7b2813aea00d47fddcb3ce52dcbbc5bfde1d2cb5e5e59ea0d8a4d5cc33eb59a").trim().split("\n").map(line=>[line.slice(0,10),line.split(",").slice(1)]));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=t=>60*parseInt(t)+Number(t.slice(-2));
const report={digest,keys,sharedDays:iftaa.length,same:0,conflicts:[],trial:[0,0,0,0]};
const predictions=createHash("sha256");
for(const [i,{date,snippet,url}] of iftaa.entries()){
 assert.equal(date,"2026-05-"+(13+i));
 assert.equal(new URL(url).hostname,"www.aliftaa.jo");
 assert.ok(snippet.includes("حسب التوقيت المحلي لمدينة عمّان"));
 assert.ok(snippet.includes((13+i)+" أيار 2026"));
 const pairs=Array.from(snippet.matchAll(/#### (\S+)\s+(\d\d:\d\d)/g));
 assert.deepEqual(pairs.map(p=>p[1]),["الفجر","الشروق","الظهر","العصر","المغرب","العشاء"]);
 const events=calculateAmmanTimetableTrial({date});
 predictions.update([date,...keys.map(k=>events[k].utcMinute)].join(",")+"\n");
 for(const [j,key] of keys.entries()){
  const a=minute(calendar.get(date)[j]),b=minute(pairs[j][2])+(j>2?720:0);
  const delta=minute(events[key].time)-b;
  if(a===b)report.same++;
  else report.conflicts.push({date,key,iftaaMinusAwqaf:b-a,trialMinusIftaa:delta});
  for(let n=0;n<4;n++)report.trial[n]+=+(Math.abs(delta)<=n);
 }
}
report.predictions=predictions.digest("hex");
console.log(report);
writeFileSync("site/calendar/review/jordan51.json",JSON.stringify(report,null,2)+"\n");
