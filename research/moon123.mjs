// Replay the same city, day and Asr against two independent provider settings.
import {readFileSync as read, writeFileSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {minute,readCalendar} from "./moonsighting-calendar.mjs";
import {predict} from "./moon123-plan.mjs";
import {createCatalogCalculator} from "../dist/index.js";
const dir="test-data/private/swarm/",folder=dir+"moon123/";
const json=f=>JSON.parse(read(f));
const {keys,records}=json("site/calendar/review/moon60.json");
const prior=json("site/calendar/review/moon65.json").rows;
const review=json("site/calendar/review/moonsighting-clocks.json").auckland;
const plan=json(folder+"plan.json");
const hash=b=>createHash("sha256").update(b).digest("hex");
const calc=createCatalogCalculator(json("../location-catalog/locations.json"));
const stats=()=>({days:0,gap:0,general:[0,0,0,0],red:[0,0,0,0],cross:[0,0,0,0],other:keys.slice(0,5).map(()=>[0,0,0,0]),hanafi:[0,0,0,0],printed:keys.map(()=>[0,0,0,0]),printedRed:[0,0,0,0],corrected:0,loss:0});
const rows=[],total=stats(),extra=stats();
for(const source of records){
 const {id,city,year,latitude,longitude,timezone}=source;
 const code=id+"-"+year,p=plan.find(v=>v.code===code),old=prior.find(v=>v.id===id&&v.year===year);
 assert.notEqual(!!p,!!old);
 const file=dir+(p?"moon123":"moon65")+"/"+code+".html";
 if(process.argv.includes("--preview")&&!existsSync(file))continue;
 const html=read(file,"utf8");
 const url=source.url.replace("method=2&both=false","method=0&both=true");
 assert.equal(url,(p??old).url);
 const sha256=hash(html);
 if(old)assert.equal(sha256,old.sha256);
 assert.ok(html.includes("latitude is "+latitude+", the longitude is "+longitude+", and the timezone is "+timezone));
 assert.deepEqual([...html.matchAll(/<th>(.*?)<\/th>/g)].map(m=>m[1].trim()),[String(year),"Fajr","Sunrise","Dhuhr","Asr(S)","Asr(H)","Maghrib","Isha"]);
 const days=[...html.matchAll(/<tr\b[^>]*>(.*?)<\/tr>/gs)].map(m=>[...m[1].matchAll(/<td\b[^>]*>(.*?)<\/td>/gs)].map(t=>t[1].trim())).filter(r=>r.length);
 const red=readCalendar(source.old?dir+(year===2028?"msc45":year<2028?"moon7":"moon48"):process.argv[2],source,year,2);
 assert.equal(red.sha256,source.sha256);
 assert.equal(days.length,red.days.length);
 const prediction=hash(JSON.stringify(predict(source)));
 if(p){assert.equal(prediction,p.digest);assert.equal(hash(read(folder+code+".json")),prediction);}
 const row={id,city,year,url,sha256,redUrl:source.url,redHash:red.sha256,precomputed:!!p,prediction,...stats()};
 for(const [i,[day,...clocks]] of days.entries()){
  const {date,clocks:r}=red.days[i];
  assert.equal(day.replace(/\s+/g," "),new Date(date).toUTCString().replace(/^(\w+), (\d+) (\w+) .*/,"$3 $2 $1"));
  assert.equal(clocks.length,7);
  const c=clocks.map(minute),[h]=c.splice(4,1);
  if(c[5]<c[4]){assert.ok(c[5]<180&&c[4]>=1080);c[5]+=1440;}
  assert.deepEqual(c.slice(0,5),r.slice(0,5));
  const gap=Math.abs(c[5]-r[5]);
  if(!row.example||gap>row.example.minutes)row.example={date,minutes:gap};
  const shift=source.sha256===review.sha256?review.decisions.find(x=>x.date===date)?.shift??0:0;
  if(shift){
   const offset=ms=>Date.parse(new Date(ms).toLocaleString("sv-SE",{timeZone:timezone}).replace(" ","T")+"Z")-ms;
   const epoch=Date.parse(date);
   assert.equal((offset(epoch)-offset(epoch+86400000))/60000,shift);
  }
  const opts={method:"moonsighting",date};
  const a=calc(id,opts),b=calc(id,{...opts,moonsightingProfile:"method-2"}),han=calc(id,{...opts,madhab:"hanafi"});
  const err=(e,t,delta=shift)=>Math.abs(minute(e.time)+1440*e.dayOffset-t-delta);
  for(const key of keys)if(key!=="asr")assert.equal(a[key].utcMinute,han[key].utcMinute);
  const hits=(arr,v)=>arr.forEach((_,j)=>arr[j]+=+(v<=j));
  for(const s of p?[row,total,extra]:[row,total]){
   s.days++;s.corrected+=+(shift!==0);
   s.gap+=+(Math.abs(c[5]-r[5])>3);
   for(const [k,key] of keys.slice(0,5).entries()){
    assert.equal(a[key].utcMinute,b[key].utcMinute);
    hits(s.other[k],err(a[key],c[k]));
   }
   keys.forEach((key,k)=>hits(s.printed[k],err(a[key],c[k],0)));
   hits(s.printedRed,err(b.isha,r[5],0));
   hits(s.hanafi,err(han.asr,h));
   hits(s.general,err(a.isha,c[5]));
   hits(s.red,err(b.isha,r[5]));
   hits(s.cross,err(a.isha,r[5]));
   s.loss+=+(err(a.isha,r[5])===0&&err(b.isha,r[5])!==0);
  }
 }
 rows.push(row);
 console.log(code,row.general,row.red,row.gap);
}
console.log(total,extra);
if(!process.argv.includes("--preview"))writeFileSync("site/calendar/review/moon123.json",JSON.stringify({keys,total,extra,rows})+"\n");
