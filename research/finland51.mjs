import {calculatePrayerEvents} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
const root="test-data/private/swarm/finland51/";
const checked=(path,sha)=>{const bytes=readFileSync(root+path);assert.equal(createHash("sha256").update(bytes).digest("hex"),sha);return bytes};
const digest="f169cd89812da282c2e2aaa5ccb3c5c1d2717b50a7a986366869415b9614c898";
checked("Finland.pdf",digest);
const data=JSON.parse(checked("rows.json","89c4cb19020e83a6f7bc18606475fa08b3b4eecb135b452c099a12bbbe5a5a97"));
const places=JSON.parse(readFileSync("../location-catalog/locations.json"));
const normalize=s=>s.split(" ·")[0].normalize("NFD").replace(/\p{M}/gu,"");
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>({days:0,hits:[0,0,0,0],missing:0});
const minute=t=>parseInt(t.slice(-5))*60+Number(t.slice(-2));
function score(o,t,r){
 o.days++;
 if(!Number.isFinite(t)){o.missing++;return;}
 const delta=Math.abs(((t-r+2160)%1440)-720);
 for(let n=0;n<4;n++)o.hits[n]+=+(delta<=n);
}
const stats=()=>({base:keys.map(empty),original:{fajr18:empty(),isha17:empty(),isha18:empty()},ratio:[empty(),empty()],adjusted:[empty(),empty()]});
const report={url:"https://astronomycenter.net/Finland.pdf",digest,keys,cities:{},overall:stats(),unprinted:[]};
report.internal={ratio:[empty(),empty()],adjustment:[empty(),empty()],unavailable:0};
report.diagnostic={ishaAfterMidnight:empty(),ishaBeforeMidnight:empty(),previousSolarDate:empty(),rise66:empty(),set66:empty(),asrRefraction:empty(),asrBoth:empty()};
const predictions=createHash("sha256");
for(const [city,rows] of Object.entries(data)){
 const matches=places.filter(p=>["FI","AX"].includes(p.countryCode)&&normalize(p.city)===city);
 assert.equal(matches.length,1,city);
 const point=matches[0];
 const {id,latitude,longitude,timezone}=point;
 const part=report.cities[id]={city,latitude,longitude,timezone,...stats()};
 assert.equal(rows.length,365);
 const gap=(x,y)=>(minute(y)-minute(x)+1440)%1440;
 const ratios=rows.filter(r=>!r[7].includes("#")).map(r=>gap(r[6],r[7])/gap(r[6],r[3]));
 const ratio=ratios.reduce((a,b)=>a+b)/ratios.length;
 part.annualIshaFraction=+ratio.toFixed(5);
 const missingSet=t=>t==="----"||t==="######";
 for(const [i,row] of rows.entries()){
  for(const [j,col] of [2,7].entries()){
   const t=row[col];
   if(t.startsWith("*#")){
    const slope=j===0?5:-5;
    const step=i<171?-1:1;
    const neighbor=rows[i+step][col];
    score(report.internal.adjustment[j],minute(neighbor)+slope,minute(t));
   }else if(t.startsWith("#")){
    if(missingSet(row[6])){report.internal.unavailable++;continue;}
    const duration=Math.round(gap(row[6],row[3])*ratio);
    score(report.internal.ratio[j],j===0?minute(row[3])-duration:minute(row[6])+duration,minute(t));
   }
  }
 }
 for(const [i,[date,dst,...refs]] of rows.entries()){
  assert.equal(date,new Date(Date.UTC(2010,0,i+1)).toISOString().slice(0,10));
  const local=calculatePrayerEvents({...point,date,method:"mwl"});
  const solar=new SolarTime(new Date(date),point);
  const offset=dst?180:120;
  const raw=(a,evening)=>Math.round(solar.hourAngle(-a,evening)*60)+offset;
  predictions.update([id,date,...keys.map(k=>local[k].utcMinute)].join(",")+"\n");
  for(const [j,key] of keys.entries()){
   const t=refs[j];
   if(t==="----"||t==="######"){
    assert.equal(key,"maghrib");
    report.unprinted.push({city,date,key,marker:t});
    continue;
   }
   assert.match(t,/^(?:\*?#)?(?:[01]\d|2[0-3]):[0-5]\d$/);
   const v=minute(t),b=minute(local[key].time);
   const d=report.diagnostic;
   if(j===5&&!t.includes("#")){
    const midnight=v<720;
    score(midnight?d.ishaAfterMidnight:d.ishaBeforeMidnight,raw(18,true),v);
    if(midnight){
     const yesterday=new SolarTime(new Date(Date.parse(date)-86400000),point);
     score(d.previousSolarDate,Math.round(yesterday.hourAngle(-18,true)*60)+offset,v);
    }
   }
   if(j===1||j===4)score(j===1?d.rise66:d.set66,raw(66/60,j===4),v);
   if(j===3){
    const R=Math.PI/180;
    const refr=a=>1.02/Math.tan(R*(a+10.3/(a+5.11)))/60;
    const noon=90-Math.abs(latitude-solar.solar.declination);
    for(const both of [false,true]){
     const target=Math.atan(1/(1+1/Math.tan(R*(noon+(both?refr(noon):0)))))/R;
     let h=target;
     for(let step=0;step<5;step++)h=target-refr(h);
     score(both?d.asrBoth:d.asrRefraction,raw(-h,true),v);
    }
   }
   for(const g of [part,report.overall]){
    score(g.base[j],b,v);
    if(t.startsWith("*#"))score(g.adjusted[j===0?0:1],b,v);
    else if(t.startsWith("#"))score(g.ratio[j===0?0:1],b,v);
    else if(j===0)score(g.original.fajr18,raw(18,false),v);
    else if(j===5){
     score(g.original.isha17,raw(17,true),v);
     score(g.original.isha18,raw(18,true),v);
    }
   }
  }
 }
}
report.predictions=predictions.digest("hex");
console.log(JSON.stringify(report.internal));
writeFileSync("site/calendar/review/finland51.json",JSON.stringify(report,null,2)+"\n");
