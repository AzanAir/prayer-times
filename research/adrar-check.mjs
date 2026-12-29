// Qibla is not a prayer column. The six remaining clocks were transcribed from
// indexed records of the ministry PDF. Keep missing and uncertain dates separate.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
const folder="test-data/private/swarm/dz45/";
const source=readFileSync(folder+"adrar.json");
const hash=createHash("sha256").update(source).digest("hex");
assert.equal(hash,"b36ca2ece2b0acab89ab29d9a413307413aa563e6ef9a56a1ae9ac4717fd1fb0");
const rows=JSON.parse(source),solar=JSON.parse(readFileSync(folder+"solar.json"));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>keys.map(()=>[0,0,0,0]);
const make=page=>({page,days:0,plain:empty(),default:empty(),ephem:empty(),lost:empty()});
const data={hash,url:"https://marw.gov.dz/media/calendrier/1447/Adrar.pdf",keys,total:make(0),pages:[],misses:[],maxSeconds:0};
let prev="";
for(const [date,page,...clocks] of rows){
 assert.ok(date>prev&&date>="2025-06-26"&&date<"2026-06-16");
 prev=date;
 assert.equal(clocks.length,6);
 assert.ok(clocks.every((c,i)=>/^[012]\d:[0-5]\d$/.test(c)&&(!i||c>clocks[i-1])));
 assert.ok(page>=2&&page<=13);
 if(data.pages.at(-1)?.page!==page)data.pages.push(make(page));
 const o={latitude:27.87429,longitude:-0.29388,date,timezone:"Africa/Algiers",method:"algeria"};
 const a=calculatePrayerEvents({...o,regionalProfile:"algeria-sunset"}),b=calculatePrayerEvents(o);
 for(const r of [data.total,data.pages.at(-1)])r.days++;
 for(const [j,k] of keys.entries()){
  const m=c=>parseInt(c)*60+Number(c.slice(-2));
  const target=m(clocks[j]),plain=m(a[k].time)-target,err=m(b[k].time)-target;
  const independent=Math.round(solar[date][j])-target;
  assert.equal(err-plain,j===4?3:0);
  data.maxSeconds=Math.max(data.maxSeconds,+Math.abs((m(b[k].time)-solar[date][j])*60).toFixed(3));
  if(Math.abs(err)>1||Math.abs(independent)>1)data.misses.push({date,k,err,independent});
  for(const r of [data.total,data.pages.at(-1)])for(let t=0;t<4;t++){
   r.plain[j][t]+=+(Math.abs(plain)<=t);
   r.default[j][t]+=+(Math.abs(err)<=t);
   r.ephem[j][t]+=+(Math.abs(independent)<=t);
   r.lost[j][t]+=+(Math.abs(plain)<=t&&Math.abs(err)>t);
  }
 }
}
assert.deepEqual(data.pages.map(r=>r.page),Array.from({length:12},(_,i)=>i+2));
writeFileSync("site/calendar/review/adrar-check.json",JSON.stringify(data,null,2)+"\n");
console.log(data.total.default,data.total.ephem,data.maxSeconds,data.total.plain[4],data.misses.length,data.misses.slice(0,4));
