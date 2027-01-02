// Run with the unmodified dist/index.js as argument. Timetables are kept locally.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {pathToFileURL} from "node:url";
import assert from "node:assert/strict";
import {minute} from "./moonsighting-calendar.mjs";
import {explainPrayerEvents} from "../dist/index.js";
const {calculatePrayerEvents:before}=await import(pathToFileURL(process.argv[2]));
const white=process.argv.includes("--white");
const dir="test-data/private/swarm/moon85/";
const archive=white?"test-data/private/swarm/moon86/":dir;
const hashes=white?JSON.parse(readFileSync("research/white86-hashes.json")):{};
const cells=html=>[...html.matchAll(/<tr\b[^>]*>(.*?)<\/tr>/gs)].map(m=>[...m[1].matchAll(/<td\b[^>]*>(.*?)<\/td>/gs)].map(t=>t[1].trim())).filter(r=>r.length);
const hash=html=>createHash("sha256").update(html).digest("hex");
const sites=JSON.parse(readFileSync("../location-catalog/locations.json"));
const shadow=Object.fromEntries(["standard","hanafi"].map(k=>[k,readFileSync(dir+k+".csv","utf8").trim().split("\n")]));
const rows=[];
const blank=()=>[0,0,0,0];
const plan=[
 ["9CKH9",2027,"6a30761ad433801c69f4b992aaa98344bac215fcdecaaacef656c04a0f9dc848"],
 ["SYTL9",2026,"8374270f9a8cb6c9b2e1ef78bea9d9d51236c01244541c2c98bdc24753078916"],
 ["MQ97H",2027,"c1c0c57cf65e0528a5c6aecae8f955ae29743196fd0341149277408f1797880b"],
 ["7TTAQ",2028,"3cb2ca8bfcac0b379018a229a5ab07d6c2ed22a05a7a594f318bb33a5eb374d2"],
 ["NJCPV",2025,"02bb3775b77a97bbceb9ceb44ccda0b7925c1b43c165e7a59e77d610d28bb841"],
 ["WP2YG",2029,"3646e52a09c9ab87eed06fa9031a8d0d05df360ad30fb67183f0ac8081819789"]
];
for(const [id,year,originalHash] of plan){
 const sha256=white?hashes[id]:originalHash;
 const {city,latitude,longitude,timezone}=sites.find(s=>s.id===id);
 const url="https://www.moonsighting.com/praytable.php?year="+year+"&tz="+timezone+"&lat="+latitude+"&lon="+longitude+"&method="+(white?1:0)+"&both=true&time=0";
 const html=readFileSync(archive+id+".html","utf8");
 assert.equal(hash(html),sha256);
 assert.ok(html.includes("latitude is "+latitude+", the longitude is "+longitude+", and the timezone is "+timezone));
 assert.deepEqual([...html.matchAll(/<th>(.*?)<\/th>/g)].map(m=>m[1].trim()),[String(year),"Fajr","Sunrise","Dhuhr","Asr(S)","Asr(H)","Maghrib",white?"Isha(H)":"Isha"]);
 const days=cells(html);
 let ishaDifferences=0;
 if(white){
  const original=readFileSync(dir+id+".html","utf8");
  assert.equal(hash(original),originalHash);
  const reference=cells(original);
  assert.equal(days.length,reference.length);
  for(const [i,row] of days.entries()){
   assert.deepEqual(row.slice(0,7),reference[i].slice(0,7));
   if(row[7]!==reference[i][7])ishaDifferences++;
  }
 }
 assert.equal(days.length,(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000);
 for(const [madhab,moonsightingProfile,column] of [["standard",white?"white-standard":"general-standard",4],["hanafi",white?"method-1":"method-0",5]]){
  const r={id,year,city,latitude,longitude,timezone,url,sha256,madhab,moonsightingProfile,days:days.length,observed:0,changed:0,unordered:0,base:blank(),now:blank(),lost:blank(),jpl:blank(),worse:[],noon:blank(),sunset:blank(),evenings:0};
  if(white)r.ishaDifferences=ishaDifferences;
  const digest=createHash("sha256");
  for(const [i,line] of days.entries()){
   const d=new Date(Date.UTC(year,0,1+i)),date=d.toISOString().slice(0,10);
   assert.equal(line.length,8);
   assert.equal(line[0].replace(/\s+/g," "),d.toUTCString().replace(/^(\w+), (\d+) (\w+) .*/,"$3 $2 $1"));
   const input={date,latitude,longitude,timezone,method:"moonsighting",madhab,moonsightingProfile};
   const a=before(input),{events:b,details}=explainPrayerEvents(input);
   assert.deepEqual({...b,asr:a.asr},a);
   digest.update(JSON.stringify(b));
   const [key,day,value]=shadow[madhab].shift().split(",");
   assert.equal(key+day,id+date);
   const changed=a.asr.utcMinute!==b.asr.utcMinute;
   if(changed){
    r.changed++;
    assert.ok(a.asr.estimated&&!b.asr.estimated&&value);
    assert.equal(details.asr.shadowLengths,column-3);
    const delta=Math.abs(b.asr.utcMinute-d/60000-Math.round(+value));
    for(let k=delta;k<=3;k++)r.jpl[k]++;
   }
   const diff=(e,ref)=>Math.abs(minute(e.time)+e.dayOffset*1440-minute(ref));
   for(let k=diff(b.dhuhr,line[3]);k<=3;k++)r.noon[k]++;
   if(line[6]!=="-----"){
    r.evenings++;
    for(let k=diff(b.maghrib,line[6]);k<=3;k++)r.sunset[k]++;
   }
   if(line[column]==="-----")continue;
   r.observed++;
   if(minute(line[column])<=minute(line[3]))r.unordered++;
   const x=diff(a.asr,line[column]),y=diff(b.asr,line[column]);
   if(y>x)r.worse.push([date,x,y]);
   for(let k=0;k<4;k++){
    if(x<=k)r.base[k]++;
    if(y<=k)r.now[k]++;
    else if(x<=k)r.lost[k]++;
   }
  }
  r.digest=digest.digest("hex");
  rows.push(r);
  console.log(id,madhab,r.changed,r.base.join("/"),r.now.join("/"),r.lost.join("/"),r.jpl.join("/"),r.worse.slice(0,2));
 }
}
writeFileSync(white?"site/calendar/review/moon86.json":"site/calendar/review/moon85.json",JSON.stringify(rows,null,2)+"\n");
