// One printed row, both Asr columns. Never combine clocks from different tables.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {calculatePrayerEvents as calc} from "../dist/index.js";
import {minute,readCalendar} from "./moonsighting-calendar.mjs";
const dir="site/calendar/review/";
const read=f=>JSON.parse(readFileSync(dir+f+".json"));
const prior=read("moon60");
const {keys}=prior;
const review=read("moonsighting-clocks").auckland;
const models=["standard","general-standard","method-0"];
const counts=()=>keys.map(()=>[0,0,0,0]);
const stats=()=>({days:0,corrected:0,rollovers:0,models:models.map(()=>({printed:counts(),reviewed:counts(),lost:counts(),worse:keys.map(()=>0)}))});
const total=stats(),rows=[];
const pins={
  "5ZFPR-2026": "0c2e4b2751ab55ec6abff480fe02b718f768e33fddf134f3c1bb017433506ade",
  "7Z46E-2027": "3ef4b027282d8341901215d5b6e745933db6f179a2501d2195e53d8baf26bb9e",
  "XPNZV-2027": "5c09e3556417027b14309e05abdfc891fa982e83ff822d2fdbf2972e504331b5",
  "25W9J-2027": "e859e84932ad0fb6980e2d6f861fca10260df4151641accd19109cf2d7077446",
  "5ZFPR-2028": "e75d0308097f44d1a78ddabf8d2aca45ab02ec99d81c7c7b8ff7f18edadfc03b",
  "7YLHL-2027": "a190d17f203de354ca5385ffad5b87b83c0bf31d080bed4542a465df185b9c95",
  "JK84T-2027": "938b2816a0fa7178f99af7df884a9d7d7c767ad6cc37996d70342bfd5089a86f",
  "6Y6XR-2027": "2c10e9956dd1f5cc8109591cc99a204a3c14f87fe18bf0ddfe4673b382eb92ce",
  "2HJSG-2030": "93b95e91569337dd08fb2f40bfebb75da4c66d16dd6f274ba8939716890a2e0b",
  "4RYBE-2030": "255cddedd4893139710c31ad38d0c3d971453e8f9a462cc2b34795829b227b59",
  "D8F7Q-2030": "4d0df2e680b1cf884c6bcce8c7d75718f348559d3def1365ce9745af9537ab74"
};
const selection=["5ZFPR-2026","7Z46E-2027","XPNZV-2027","25W9J-2027","5ZFPR-2028","7YLHL-2027","JK84T-2027","6Y6XR-2027","2HJSG-2030","4RYBE-2030","D8F7Q-2030"];
for(const code of selection){
 const source=prior.records.find(r=>r.id+"-"+r.year===code);
 const {id,city,year,latitude,longitude,timezone}=source;
 const url=source.url.replace("method=2&both=false","method=0&both=true");
 assert.ok(url.includes("method=0&both=true"));
 const html=readFileSync("test-data/private/swarm/moon65/"+code+".html","utf8");
 assert.ok(html.includes("latitude is "+latitude+", the longitude is "+longitude+", and the timezone is "+timezone));
 assert.deepEqual([...html.matchAll(/<th>(.*?)<\/th>/g)].map(m=>m[1].trim()),[String(year),"Fajr","Sunrise","Dhuhr","Asr(S)","Asr(H)","Maghrib","Isha"]);
 const days=[...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(m=>[...m[1].matchAll(/<td\b[^>]*>(.*?)<\/td>/gs)].map(t=>t[1].trim())).filter(r=>r.length);
 assert.equal(days.length,(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000);
 const row={id,city,year,latitude,longitude,timezone,url,sha256:createHash("sha256").update(html).digest("hex"),...stats(),misses:[]};
 assert.equal(row.sha256,pins[code]);
 const red=readCalendar(source.old?"test-data/private/swarm/"+(year===2028?"msc45":year<2028?"moon7":"moon48"):process.argv[2],source,year,2);
 assert.equal(red.sha256,source.sha256);
 row.redSource=source.url;
 row.redSha256=source.sha256;
 row.differing=keys.map(()=>0);
 row.ishaOverThree=0;
 const hash=createHash("sha256");
 for(const [i,[day,...clocks]] of days.entries()){
  const d=new Date(Date.UTC(year,0,1+i)),date=d.toISOString().slice(0,10);
  assert.equal(day.replace(/\s+/g," "),d.toUTCString().replace(/^(\w+), (\d+) (\w+) .*/,"$3 $2 $1"));
  assert.equal(clocks.length,7);
  const c=clocks.map(minute);
  const rollover=c[6]<c[5];
  if(rollover){assert.ok(c[6]<180&&c[5]>=1080&&c[6]<c[0]);c[6]+=1440;}
  assert.ok(c.every((v,k)=>!k||v>c[k-1]),code+" "+date);
  assert.equal(red.days[i].date,date);
  const reference=[c[0],c[1],c[2],c[3],c[5],c[6]];
  for(const [k,v] of red.days[i].clocks.entries()){
   row.differing[k]+=+(v!==reference[k]);
   if(k===5&&Math.abs(v-reference[k])>3)row.ishaOverThree++;
  }
  const shift=source.sha256===review.sha256?review.decisions.find(r=>r.date===date)?.shift??0:0;
  if(shift){
   const offset=ms=>Date.parse(new Date(ms).toLocaleString("sv-SE",{timeZone:timezone}).replace(" ","T")+"Z")-ms;
   assert.equal((offset(+d)-offset(+d+86400000))/60000,shift);
  }
  for(const s of [row,total]){s.days++;s.corrected+=+(shift!==0);s.rollovers+=+rollover;}
  const options={date,latitude,longitude,timezone,method:"moonsighting"};
  const base=[calc(options),calc({...options,madhab:"hanafi"})];
  for(const [m,mode] of models.entries()){
   const h=m===2;
   const point=base[+h],profile=m===0?point:calc({...options,madhab:h?"hanafi":"standard",moonsightingProfile:mode});
   for(const [k,key] of keys.entries()){
    const ref=k===3&&h?c[4]:reference[k];
    const error=e=>minute(e.time)+e.dayOffset*1440-ref;
    const a=error(point[key])-shift,b=error(profile[key]),v=b-shift;
    hash.update(profile[key].utcMinute+"\n");
    if(m&&Math.abs(v)>1)row.misses.push({date,mode,key,delta:v});
    for(const s of [row.models[m],total.models[m]]){
     s.worse[k]+=+(Math.abs(v)>Math.abs(a));
     for(let t=0;t<=3;t++){
      s.printed[k][t]+=+(Math.abs(b)<=t);
      s.reviewed[k][t]+=+(Math.abs(v)<=t);
      s.lost[k][t]+=+(Math.abs(a)<=t&&Math.abs(v)>t);
     }
    }
   }
  }
 }
 row.calculationHash=hash.digest("hex");
 rows.push(row);
 console.log(code,row.days,row.misses.length,row.models[1].reviewed.map(c=>c[3]));
}
writeFileSync(dir+"moon65.json",JSON.stringify({keys,models,rows,total},null,2)+"\n");
