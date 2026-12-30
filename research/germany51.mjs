import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
const dir="test-data/private/swarm/germany51/";
const read=name=>readFileSync(dir+name);
const sha=data=>createHash("sha256").update(data).digest("hex");
const catalog=JSON.parse(readFileSync("../location-catalog/locations.json"));
const ids="D6XRT 4PNP3 EKWN6 3MXLP LDG6U ZC8F3 RBTZ5 SA4K3 QSL95 ZJ9NP 7XY5F VLZDY 5XSHP WMAJ4 R2B5K QWSSD EUH4K 3RLQY V79TH 7Z46E 98YE5".split(" ");
const rows=JSON.parse(read("rows.json"));
const dem=JSON.parse(read("dem.json")).elevation;
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>({n:0,missing:0,counts:[0,0,0,0],sum:0});
function add(s,delta){
 s.n++;
 if(!Number.isFinite(delta)){s.missing++;return;}
 s.sum+=delta;
 for(let i=0;i<4;i++)s.counts[i]+=+(Math.abs(delta)<=i);
}
const groups=()=>({baseline:keys.map(empty),physical:keys.map(empty),terrain:[empty(),empty()],flags:{regular:0,adjusted:0,relative:0,afterMidnight:0},comparison:Object.fromEntries(["asrNearest","raw17","raw18","literal18","afterSame","afterPrevious","literalDefault","standardFajr","standardIsha"].map(k=>[k,empty()]))});
const report={keys,source:"https://astronomycenter.net/Germany.pdf",pdfDigest:sha(read("Germany.pdf")),digest:sha(read("rows.json")),all:groups(),cities:[],absent:[],unmarkedMisses:[]};
assert.equal(report.digest,"45f89500c7993939e60e12bb05fa0ca3edb98bd4b084a66d42581a8928913b77");
assert.equal(report.pdfDigest,"c0c5da1a50339f3c9bda64a04f874e4dfc69e20376668c841d879676481a05e5");
assert.equal(Object.keys(rows).length,21);
assert.deepEqual(dem,[152,465,309,522,97,116,72,3,117,83,24,43,114,94,68,20,65,100,111,29,178]);
for(const [i,[name,dates]] of Object.entries(rows).entries()){
 const {latitude,longitude,id,timezone,countryCode,city}=catalog.find(p=>p.id===ids[i]);
 assert.equal(timezone,"Europe/Berlin");
 assert.equal(countryCode,"DE");
 const p={latitude,longitude,timezone};
 const s={name,id,city,...p,elevation:dem[i],...groups()};
 const engine=createHash("sha256");
 assert.equal(dates.length,365);
 let prev;
 for(const [j,[date,dst,t]] of dates.entries()){
  assert.equal(date,new Date(Date.UTC(2010,0,j+1)).toISOString().slice(0,10));
  assert.equal(dst,date>="2010-03-28"&&date<"2010-10-31");
  const shift=dst?120:60;
  const ref=t.map(v=>v==="----"?null:Number(v.slice(-5,-3))*60+Number(v.slice(-2)));
  const solar=new SolarTime(new Date(date),p);
  const elevated=new SolarTime(new Date(date),p,dem[i],dem[i]);
  const model=calculatePrayerEvents({...p,date,method:"mwl"});
  engine.update([date,...keys.map(k=>model[k].utcMinute)].join(",")+"\n");
  const zero=Date.parse(date)/60000-shift;
  const current=keys.map(k=>model[k].utcMinute-zero);
  const night=ref[5]!==null&&ref[5]<720;
  if(ref[5]===null)report.absent.push({id,date,event:"isha"});
  const isha=night?prev.solar:solar;
  const raw=(a,round=Math.round)=>round(a*60+shift);
  const clock=(sun,angle)=>raw(sun.hourAngle(-angle,true))-(night?1440:0);
  const physical=[raw(solar.hourAngle(-18,false)),raw(solar.sunrise),raw(solar.transit),raw(solar.afternoon(1),Math.ceil),raw(solar.sunset),clock(isha,18)];
  for(const k of [0,5])if(ref[k]!==null&&!t[k].includes("#")&&Math.abs(physical[k]-ref[k])>3)report.unmarkedMisses.push({id,date,event:keys[k],minutes:physical[k]-ref[k]});
  for(const g of [report.all,s]){
   for(const [k,v] of ref.entries()){
    if(v===null)continue;
    const value=(k===5&&night)?prev.current[5]-1440:current[k];
    add(g.baseline[k],value-v);
    if(!t[k].includes("#"))add(g.physical[k],physical[k]-v);
    if(k===0||k===5){
     const key=t[k].startsWith("*#")?"adjusted":t[k].startsWith("#")?"relative":"regular";
     g.flags[key]++;
    }
   }
   if(night)g.flags.afterMidnight++;
   add(g.terrain[0],raw(elevated.sunrise)-ref[1]);
   add(g.terrain[1],raw(elevated.sunset)-ref[4]);
   const c=g.comparison;
   add(c.asrNearest,raw(solar.afternoon(1))-ref[3]);
   if(!t[0].includes("#"))add(c.standardFajr,current[0]-ref[0]);
   if(ref[5]!==null){
    const lit=current[5]-(night?1440:0)-ref[5];
    add(c.literalDefault,lit);
    if(!t[5].includes("#")){
     add(c.standardIsha,(night?prev.current[5]-1440:current[5])-ref[5]);
     add(c.raw17,clock(isha,17)-ref[5]);
     add(c.raw18,clock(isha,18)-ref[5]);
     add(c.literal18,clock(solar,18)-ref[5]);
     if(night){
      add(c.afterSame,clock(solar,18)-ref[5]);
      add(c.afterPrevious,clock(isha,18)-ref[5]);
     }
    }
   }
  }
  prev={solar,current};
 }
 s.engine=engine.digest("hex");
 report.cities.push(s);
}
writeFileSync("site/calendar/review/germany51.json",JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify(report.all));
