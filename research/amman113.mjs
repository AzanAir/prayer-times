import {readFileSync as read,writeFileSync as write} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents,calculateAmmanTimetableTrial} from "../dist/index.js";
import previous from "../site/calendar/review/amman75.json" with {type:"json"};
const hash=b=>createHash("sha256").update(b).digest("hex");
function lines(path,pin=previous.files[path]){
 const bytes=read("test-data/private/"+path);
 assert.equal(hash(bytes),pin);
 return bytes.toString().trim().split(/\r?\n/).map(line=>line.split(","));
}
const sources=["swarm/years47/jo25.csv","0.5.0/additional/jordan/amman-zarqa.csv"];
const prior=new Map(sources.flatMap(f=>lines(f)).map(([d,...v])=>[d,v.slice(0,6)]));
const jan=lines("swarm/jordan60/jan25.csv");
const pin="9096ea5356f5abee410d2dd16babf948473a86de556818842a4e4fa2b7761881";
const raw=lines("swarm/amman113/winter.csv",pin);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>[0,0,0,0];
const fresh=keys.map(key=>({key,n:0,base:empty(),trial:empty(),worse:0,lost:empty()}));
const minute=s=>{assert.match(s,/^\d{1,2}:[0-5]\d$/);return 60*parseInt(s)+Number(s.slice(-2))};
const ambiguous=[1,6,7,13].map(d=>"2025-02-"+String(d).padStart(2,"0"));
const misses=[],dates=[],forecast=[];
let repeats=0;
assert.equal(raw.length,47);
for(const [i,[date,line,...cells]] of raw.entries()){
 assert.equal(date,new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10));
 assert.equal(cells.length,6);
 if(ambiguous.includes(date))continue;
 const old=prior.get(date);
 if(i<31)assert.deepEqual(jan[i],[date,cells[1].padStart(5,"0"),line]);
 assert.equal(previous.dates.includes(date),!!old||i<31);
 const base=calculatePrayerEvents({...previous.station,date});
 const trial=calculateAmmanTimetableTrial({date});
 const rise=calculateAmmanTimetableTrial({date,mode:"sunrise-only"});
 assert.deepEqual({...base,sunrise:trial.sunrise},rise);
 const added=[];
 for(const [j,key] of keys.entries()){
  const ref=minute(cells[j])+(j>=3?720:0);
  if(old||i<31&&j===1){
   if(old)assert.equal(minute(old[j]),ref,date);
   repeats++;continue;
  }
  added.push(key);
  const a=minute(base[key].time)-ref,b=minute(trial[key].time)-ref,s=fresh[j];
  s.n++;s.worse+=+(Math.abs(b)>Math.abs(a));
  for(let t=0;t<=3;t++){
   s.base[t]+=+(Math.abs(a)<=t);s.trial[t]+=+(Math.abs(b)<=t);
   s.lost[t]+=+(Math.abs(a)<=t&&Math.abs(b)>t);
  }
  if(Math.abs(b)>3)misses.push({date,key,base:a,trial:b});
 }
 if(added.length){
  dates.push({date,line:+line,added});
  forecast.push([date,...[base,trial].flatMap(e=>keys.map(k=>e[k].utcMinute))]);
 }
}
const combined=previous.rows.find(r=>r.year==="all").events.map((r,j)=>{
 const s=fresh[j];assert.equal(r.key,s.key);
 const result={key:r.key,n:r.n+s.n,worse:r.worse+s.worse};
 for(const k of ["base","trial","lost"])result[k]=r[k].map((v,t)=>v+s[k][t]);
 return result;
});
console.log({repeats,misses},fresh.map(r=>[r.key,r.n,r.base[3],r.trial[3],r.worse]),combined.map(r=>[r.key,r.n,r.trial[3]]));
const date="2025-01-12";
const pdf=read("test-data/private/swarm/amman113/"+date+".pdf");
const sha256=hash(pdf);
assert.equal(sha256,"f320be4c89fae20d33f69f2a1ba21fcdadf17a3cd3be0357cdb2d2a60454036d");
const strip=["06:11","07:31","12:45","15:33","17:58","19:18"];
const calculated=calculateAmmanTimetableTrial({date});
const delta=keys.map((key,i)=>minute(calculated[key].time)-minute(strip[i]));
const audit={date,key:"asr",issue:7317,sha256,delta,trial:delta[3],ministry:delta[3]-misses[0].trial,
 url:"https://legacy.alghad.com/static/newspaper/2025/2025-01/2025-01-12.pdf#page=1"};
console.log(audit);
write("site/calendar/review/amman113.json",JSON.stringify({pin,digest:hash(JSON.stringify(forecast)),dates,repeats,ambiguous,fresh,combined,misses,audit},null,2)+"\n");
