// INM Ramadan sheets, first table only. Never infer a missing reminder hour.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {createCatalogCalculator,calculatePrayerEvents,calculateTunisiaTimetableTrial} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import history from "../site/calendar/review/tunisia-years.json" with {type:"json"};
const points=JSON.parse(readFileSync("../location-catalog/locations.json"));
const catalog={gafsa:["26TG9",314],kairouan:["6B3BY",68],bizerte:["JL2RS",3]};
function table(name,digest){
 const raw=readFileSync("test-data/private/swarm/inm89/"+name+".json");
 assert.equal(createHash("sha256").update(raw).digest("hex"),digest);
 return JSON.parse(raw);
}
const data=table("tables","23c1075b70931ecbe2940a1d2759dfc79827b5f5a3a84a9d1962cab0986814d1");
const march=table("march","15147bfd9711a933ce13a8f3d1fd0efe1b4c04291165f4c9c3bdce4178f0e0f3");
const biz=table("bizerte","5feb9a743fafd7a6642145ffebb8f89dd5e9d8edda0b5580fcf8c535681ab8fa");
const min=(h,m)=>{assert.match(h,/^(?:[01]?\d|2[0-3])$/);assert.match(m,/^[0-5]?\d$/);return Number(h)*60+Number(m)};
const minute=t=>min(...t.split(":"));
const keys=["imsak","maghrib"];
const calc=createCatalogCalculator(points);
const controls={};
const check=(site,date,ref)=>{
 const [id,height]=catalog[site];
 const p=points.find(p=>p.id===id);
 const r=controls[site]??={id,refs:new Map(),base:[0,0,0,0],now:[0,0,0,0],worse:0,overlap:0};
 if(r.refs.has(date)){assert.equal(r.refs.get(date),ref,date);r.overlap++;return;}
 r.refs.set(date,ref);
 const q={method:"tunisia",date};
 const a=calc(id,{...q,catalogProfile:"standard"});
 const sun=new SolarTime(new Date(date),p);
 const angle=50/60+Math.acos(6371000/(6371000+height))*180/Math.PI;
 const proposed=62+Math.round(60*sun.hourAngle(-angle,true));
 if(!process.argv.includes("--preview"))assert.equal(minute(calc(id,q).maghrib.time),proposed);
 const x=Math.abs(minute(a.maghrib.time)-ref),y=Math.abs(proposed-ref);
 r.worse+=+(y>x);
 for(let k=0;k<4;k++){r.base[k]+=+(x<=k);r.now[k]+=+(y<=k)}
};
for(const g of history.filter(g=>g.site!=="gafsa")){
 const code=g.site==="kairouan"?630:634;
 const inputs=[];
 for(const date of g.dates){
  const read=s=>JSON.parse(readFileSync("test-data/private/swarm/inm89/daily/"+code+"-"+date+"-"+s+".json")).data;
  const a=read("prayer"),b=read("solar");
  for(const src of [a,b])assert.deepEqual([src.date,src.active,src.delegation.id],[date+" 00:00",true,code]);
  inputs.push([date,...[a.sobh,b.lever,a.dhohr,a.aser,a.magreb,a.isha].map(minute)]);
  check(g.site,date,minute(a.magreb));
 }
 assert.equal(createHash("sha256").update(JSON.stringify(inputs)).digest("hex"),g.sourceHash);
}
const results=[];
for(const [site,latitude,longitude,slug,slug26] of [["gafsa",34.421,8.787,"Gafsa","Gafsa%201447"],["kairouan",35.677,10.097,"kairouan_0","kairouan%201447"],["bizerte",37.276,9.873,"bizerte","bizerte"]]){
 for(const year of [2025,2026]){
  const start=year===2025?"2025-03-01":"2026-02-19";
  const url="https://www.meteo.tn/sites/default/files/"+year+"-02/imsakia%20"+(year===2025?slug:slug26)+".pdf#page=1";
  const events=keys.map(key=>({key,n:0,base:[0,0,0,0],trial:[0,0,0,0],lost:[0,0,0,0],worse:0,misses:[]}));
  const [id,height]=catalog[site];
  const point=points.find(p=>p.id===id);
  const dip=Math.acos(6371000/(6371000+height))*180/Math.PI;
  const prior=new Set(history.filter(r=>r.site===site).flatMap(r=>r.dates));
  const row={site,year,start,latitude,longitude,url,id,height,events,weekdayIssues:[],overlap:[],reminderDip:[0,0,0,0],catalogLoss:[0,0],catalogHits:[0,0],fresh:[0,0,0,0]};
  const digest=createHash("sha256");
  for(let i=0;i<30;i++){
   const d=new Date(Date.parse(start)+i*86400000),date=d.toISOString().slice(0,10);
   let num,weekday,day,month,ih,im,mh,mm;
   if(year===2026){
    const c=data[site][i];
    if(site==="gafsa")[mh,mm,,ih,im,,month,day,weekday,num]=c;
    if(site==="bizerte")[num,weekday,day,month,im,mm,mh]=c;
    if(site==="kairouan"){
     [num,weekday,day,month,im,ih,mm,mh]=c;
     const other=data.kairouan2[i];
     assert.deepEqual([num,day,month,im,mm,mh],other.filter((_,k)=>k!==1));
    }
   }else if(site==="gafsa"){
    const [dates,early,late]=march.gaf25;
    [num,weekday,day,month]=dates[i];
    assert.equal(early[i][0],num);assert.equal(late[i][0],num);
    [,ih,im]=early[i];[,mh,mm]=late[i];
    assert.equal(min(ih,im),minute(early[i][3]));
    assert.equal(min(mh,mm),minute(late[i][3]));
   }else if(site==="bizerte")[num,day,month,weekday,ih,im,mh,mm]=biz[i];
   else{
    [num,weekday,month,ih,im,mh,mm]=march.kai25[0][i];
    day=num; // Header explicitly starts March 1.
   }
   assert.deepEqual([+num,+month,+day],[i+1,d.getUTCMonth()+1,d.getUTCDate()]);
   if(weekday.replace(/[أإ]/g,"ا")!==["الاحد","الاثنين","الثلاثاء","الاربعاء","الخميس","الجمعة","السبت"][d.getUTCDay()])row.weekdayIssues.push(date);
   if(prior.has(date))row.overlap.push(date);
   const refs=[ih?min(ih,im):null,min(mh,mm)];
   if(site!=="gafsa")check(site,date,refs[1]);
   const a=calculatePrayerEvents({latitude,longitude,timezone:"Africa/Tunis",date,method:"tunisia"});
   const b=calculateTunisiaTimetableTrial({site,date});
   digest.update(JSON.stringify([a,b]));
   const local=calculatePrayerEvents({...point,date,method:"tunisia"});
   const shifted=(p,j)=>{
    const sun=new SolarTime(new Date(date),p);
    return 60+Math.round(60*sun.hourAngle(-(j?50/60:18)-dip,!!j))+(j?2:-10);
   };
   if(ih)for(let k=Math.abs(shifted({latitude,longitude},0)-refs[0]);k<=3;k++)row.reminderDip[k]++;

   for(const [j,key] of keys.entries()){
    if(refs[j]===null)continue;
    const e=events[j],x=minute(a[key].time)-refs[j],y=minute(b[key].time)-refs[j];
    const old=Math.abs(minute(local[key].time)-refs[j]);
    const now=Math.abs((!j&&site==="kairouan"&&year===2026?minute(local[key].time):shifted(point,j))-refs[j]);
    row.catalogLoss[j]+=+(now>old);
    row.catalogHits[j]+=+(now<=1);
    e.n++;
    if(Math.abs(y)>Math.abs(x))e.worse++;
    if(Math.abs(y)>1)e.misses.push({date,y});
    for(let k=0;k<4;k++){
     if(j===1&&!prior.has(date))row.fresh[k]+=+(Math.abs(y)<=k);
     e.base[k]+=+(Math.abs(x)<=k);e.trial[k]+=+(Math.abs(y)<=k);
     e.lost[k]+=+(Math.abs(x)<=k&&Math.abs(y)>k);
    }
   }
  }
  row.digest=digest.digest("hex");
  results.push(row);console.log(site,year,row.reminderDip,row.catalogLoss,row.catalogHits,row.fresh);
 }
}
const summary=Object.entries(controls).map(([site,{refs,...r}])=>({site,...r,days:refs.size}));
console.log(summary);
if(!process.argv.includes("--preview"))writeFileSync("site/calendar/review/inm89.json",JSON.stringify({results,summary},null,2)+"\n");
