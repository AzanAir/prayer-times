// Fixed 2027 archive. Score individual calendars before pooling days by region.
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
import {calendarPoint} from "./calendar-point.mjs";
import {byCode} from "./continent-groups.mjs";
const json=p=>JSON.parse(readFileSync(p));
const review=new URL("../site/calendar/review/",import.meta.url);
const get=p=>json(new URL(p+".json",review));
const archive=json(process.argv[2]);
const points=new Map(json(new URL("../../location-catalog/locations.json",import.meta.url)).map(p=>[p.id,p]));
const revised=new Set(get("annual-clock-refresh").sites.map(s=>s.id));
const verified=get("verified-clocks");
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const gap=(a,b)=>Math.abs((a-b+2160)%1440-720);
const empty=()=>keys.map(()=>[0,0,0,0]);
const corrected=!process.argv.includes("--legacy");
const records=[];
const pairFile=new URL("../test-data/private/swarm/az38/pair.json",import.meta.url);
const pair=corrected?json(pairFile):null;
if(corrected){
 assert.equal(createHash("sha256").update(readFileSync(pairFile)).digest("hex"),"b44097bd65472838ac181ee1a39ac89bedc9ae237594a6463f13d33f4fc8c970");
 assert.deepEqual(pair["11620"],archive["64C6Y"].old);
 assert.ok(!revised.has("64C6Y")&&!verified.sites.some(r=>r.id==="64C6Y"));
 assert.deepEqual([points.get("64C6Y").countryCode,points.get("64C6Y").latitude,points.get("64C6Y").longitude,points.get("64C6Y").timezone],["AZ",39.9391,46.83161,"Asia/Baku"]);
 assert.equal(Object.keys(archive).length,750);
}
for(const [id,r] of Object.entries(archive)){
 const p=calendarPoint(points,{id,url:id==="NMV5Q"?"https://namazvakitleri.diyanet.gov.tr/en-US/16010/":r.url});
 const rows=corrected&&id==="64C6Y"?pair["33439"]:revised.has(id)?r.current:r.old,region=byCode[p.countryCode];
 const periods=verified.sites.find(s=>s.id===id)?.periods??[];
 const site={id:id==="NMV5Q"?"Diyanet 16010":id,city:p.city,code:p.countryCode,region,days:rows.length,original:empty(),direct:empty()};
 let prev="";
 for(const [date,...clocks] of rows){
  assert.ok(date.startsWith("2027-")&&date>prev);
  prev=date;
  assert.equal(clocks.length,6);
  const shift=periods.find(s=>date>=s.start&&date<=s.end)?.shift??0;
  const opts={...p,date,diyanetProfile:"world",polar:"seasonal"};
  const a=calc(opts),b=calc({...opts,diyanetDawnTransition:"moving-sun-first"});
  for(const [i,key] of keys.entries()){
   const ref=minute(clocks[i])-shift;
   const before=gap(minute(a[key].time),ref),after=gap(minute(b[key].time),ref);
   assert.ok(Number.isInteger(before)&&Number.isInteger(after));
   for(let m=0;m<4;m++){
    site.original[i][m]+=+(before<=m);
    site.direct[i][m]+=+(after<=m);
    assert.ok(before>m||after<=m);
   }
  }
 }
 records.push(site);
}
const groups={};
for(const code of ["TR","EU","US","americas","NA","SA","AS","AF","OC","world"]){
 const sites=records.filter(r=>code==="world"||r.region===code||(["TR","US"].includes(code)&&r.code===code)||code==="americas"&&["NA","SA"].includes(r.region));
 const full=sites.filter(r=>r.days===365);
 const g=groups[code]={locations:sites.length,full:full.length,days:sites.reduce((n,r)=>n+r.days,0)};
 for(const key of ["original","direct"]){
  const events=empty(),pass=empty(),all=[0,0,0,0];
  for(const s of sites)for(let m=0;m<4;m++){
   let ok=s.days===365;
   for(let i=0;i<6;i++){
    const n=s[key][i][m];
    events[i][m]+=n;
    pass[i][m]+=+(s.days===365&&n>=362);
    ok&&=n>=362;
   }
   all[m]+=+ok;
  }
  g[key]={events,pass,all};
 }
 const previous=corrected?null:get("combined-current").groups[code];
 if(previous)for(const key of ["original","direct"])assert.deepEqual(g[key].events,previous[key]);
 console.log(code,g.locations,g.full,g.original.all[1],g.direct.all[1],g.direct.pass.map(r=>r[1]));
}
const sites=records.filter(r=>r.days!==365||r.original.some(c=>c[1]<362));
const out={groups,sites};
if(corrected){
 const old=get("transition-coverage"),before=old.sites.find(r=>r.id==="64C6Y"),after=records.find(r=>r.id==="64C6Y");
 const changed=keys.map((_,j)=>pair["33439"].filter((row,i)=>row[j+1]!==pair["11620"][i][j+1]).length);
 out.pair={before,after,changed,oldDistrict:11620,district:33439};
 for(const [code,g] of Object.entries(groups)){
  const prior=old.groups[code];
  if(!["world","AS","OC"].includes(code)){assert.deepEqual(g,prior);continue}
  const current=get("combined-current").groups[code];
  assert.equal(g.days,current.days);
  if(code==="OC"){
   for(const mode of ["original","direct"])assert.deepEqual(g[mode].events,current[mode]);
   assert.equal(g.direct.all[1],28);
   continue;
  }
  for(const mode of ["original","direct"]){
   for(const [j,event] of g[mode].events.entries())for(let m=0;m<4;m++)
    assert.equal(event[m]-current[mode][j][m],after[mode][j][m]-before[mode][j][m]);
   assert.equal(g[mode].all[1],prior[mode].all[1]+1);
  }
 }
 assert.deepEqual(sites,old.sites.filter(r=>r.id!=="64C6Y"));
}
// Do not overwrite the original pre-date-line snapshot.
if(corrected)writeFileSync(new URL("district-coverage.json",review),JSON.stringify(out)+"\n");
