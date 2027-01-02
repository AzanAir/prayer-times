// Run from the repository root with the private, pinned calendar extracts.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents,createCatalogCalculator,calculateMoscowTimetableTrial,calculateAmmanTimetableTrial,calculateLondonTimetableTrial} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const read=p=>JSON.parse(readFileSync(p));
const locations=read("../location-catalog/locations.json");
const byId=createCatalogCalculator(locations);
const methods=read("site/calendar/review/tolerance.json").methods;
const minute=s=>{assert.match(s,/^([01]\d|2[0-3]):[0-5]\d$/);return +s.slice(0,2)*60 + +s.slice(-2)};
const zero=()=>[0,0,0,0];
const report={};
for(const method of ["qatar","tunisia","jakim","moonsighting","morocco","russia","mwl","jordan"]){
 const folder="test-data/private/0.5.0/"+method+"/";
 const rows=report[method]=keys.map(key=>({key,n:0,base:zero(),profile:zero(),lost:zero(),gained:zero()}));
 const seen=new Set();
 for(const {point,file,days,sha256} of read(folder+"manifest.json").entries){
  const bytes=readFileSync(folder+file);
  assert.equal(createHash("sha256").update(bytes).digest("hex"),sha256);
  const lines=bytes.toString().trim().split(/\r?\n/).slice(1);
  assert.equal(lines.length,days);
  for(const line of lines){
   const [date,...clocks]=line.split(",");
   const shift=Number(clocks.pop());assert.equal(shift,0);
   assert.equal(clocks.length,6);
   assert.ok(!seen.has(point.id+date));seen.add(point.id+date);
   const options={...point,date,method};
   const a=calculatePrayerEvents(options);
   let b=a;
   if(method==="mwl"){
    assert.deepEqual([point.id,point.latitude,point.longitude,point.timezone],["Southall UB2 5NS",51.497428,-0.399292,"Europe/London"]);
    b=calculateLondonTimetableTrial({date});
   }
   if(method==="jordan"){
    assert.deepEqual([point.id,point.latitude,point.longitude,point.timezone],["D4TZU",31.95522,35.94503,"Asia/Amman"]);
    b=calculateAmmanTimetableTrial({date});
   }
   if(method==="russia"){
    assert.equal(point.id,"629V5");
    assert.deepEqual([point.latitude,point.longitude,point.timezone],[55.741469,37.615561,"Europe/Moscow"]);
    b=calculateMoscowTimetableTrial({date,mode:"retain-close"});
   }
   if(method==="qatar"){assert.equal(point.id,"NPZJS");b=byId(point.id,{date,method});}
   if(method==="tunisia"&&point.id==="INM Gafsa")b=byId("26TG9",{date,method});
   if(method==="moonsighting")b=calculatePrayerEvents({...options,moonsightingProfile:"method-2"});
   if(method==="morocco")b=byId(point.id,{date,method});
   if(method==="jakim"&&["KTN01","KTN02"].includes(point.id))b=calculatePrayerEvents({...options,countryCode:"MY",jakimIshaZone:point.id});
   for(const [i,key] of keys.entries()){
    if(!clocks[i])continue;
    const r=rows[i],t=minute(clocks[i]);r.n++;
    const diff=e=>Math.abs(minute(e.time)+1440*e.dayOffset-t);
    const old=diff(a[key]),now=diff(b[key]);
    for(let n=0;n<4;n++){
     r.base[n]+=+(old<=n);r.profile[n]+=+(now<=n);
     r.lost[n]+=+(old<=n&&now>n);r.gained[n]+=+(old>n&&now<=n);
    }
   }
  }
 }
 for(const [i,r] of rows.entries()){
  assert.deepEqual([r.n,...r.base],methods[method][i],method+" "+r.key);
  if(r.base[3]!==r.profile[3]||r.lost[0])console.log(method,r.key,r.n,r.base,r.profile,r.lost);
 }
}
writeFileSync("site/calendar/review/profile-checks48.json",JSON.stringify(report,null,2)+"\n");
