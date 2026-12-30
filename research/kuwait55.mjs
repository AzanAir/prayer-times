import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents} from "../dist/index.js";
const dir="test-data/private/swarm/kuwait55/";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const point={id:"BEZZB",latitude:29.329477,longitude:47.945901,timezone:"Asia/Kuwait"};
const digests={};
function checked(file,digest){
 const raw=readFileSync(dir+file);
 digests[file]=createHash("sha256").update(raw).digest("hex");
 assert.equal(digests[file],digest);return raw;
}
const {december,indexed}=JSON.parse(checked("rows.json","06b4ece5fefd53de53681b3019cef20a21e2ddcc6fb12dc9f00f0b263e418f14"));
checked("dec.jpg","d8fb9e592808953f1d886a38f57caab82e3226c5999b241cb89d663d284201f5");
checked("forecast.pdf","79926f575d7521bb342db546aad8c5631f050db923ee0004ab98eafd1d5c0bf0");
const center=checked("centre.html","1733b374caaacbe55adcff2a87fa4acf6f267a9a2f950c0bf44510ec777ea3a3").toString();
const met=checked("met.html","b9bc5152c2d3e0e32163519d40a69184caffd386e93fc7cabd06b0f46adf9a3e").toString().replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n)).replace(/<[^>]+>/gs," ").trim().replace(/\s+/g," ");
const minute=s=>Number(s.slice(0,2))*60+Number(s.slice(3,5));
assert.ok(center.includes("30 ديسمبر 2026"));
const direct=[...center.matchAll(/<h4>(\d\d:\d\d) (ص|م)<\/h4>/g)].map(([,s,a])=>minute(s)+(a==="م"?720:0));
assert.equal(direct.length,6);
assert.ok(met.includes("31 ديسمبر"));
const state=[...met.split("مواقيت الصلاة ليوم غد ")[1].split("تنبؤ محطات")[0].matchAll(/\d\d:\d\d/g)].map(([s])=>minute(s));
assert.deepEqual(december[29],direct);
assert.deepEqual(december[30],state);
const hash=createHash("sha256");
function compare(date,ref,track=false){
 const e=calculatePrayerEvents({...point,date,method:"kuwait"});
 if(track)hash.update([date,...keys.map(k=>e[k].utcMinute)].join(",")+"\n");
 assert.equal(ref.length,6);
 assert.ok(ref.every((v,i)=>!i||v>ref[i-1]));
 return keys.map((k,i)=>minute(e[k].time)+1440*e[k].dayOffset-ref[i]);
}
const rows=december.map((v,i)=>compare("2026-12-"+String(i+1).padStart(2,"0"),v,true));
const dated=[{date:"2026-12-30",source:"https://alojeiri.com/ar/ojeiri-calendar",delta:rows[29]},
 {date:"2026-12-31",source:"https://met.gov.kw/Forecasts/pdf/ID03PBLP010R12IA0.pdf",delta:rows[30]}];
const indexOnly={date:"2026-02-04",source:dated[1].source,delta:compare("2026-02-04",indexed,true)};
const unverifiedYear={source:"https://awgatalsalat.com/calendar/12.jpg",days:rows.length,overlap:2,
 counts:keys.map((_,j)=>[0,1,2,3].map(t=>rows.filter(v=>Math.abs(v[j])<=t).length))};
const report={keys,point,digests,dated,indexOnly,unverifiedYear,engine:hash.digest("hex")};
writeFileSync("site/calendar/review/kuwait55.json",JSON.stringify(report,null,2)+"\n");
console.log(dated,indexOnly,unverifiedYear);
