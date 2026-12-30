import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {yearModel} from "./mwl51-model.mjs";

const dir="test-data/private/swarm/france51/";
const sha=data=>createHash("sha256").update(data).digest("hex");
const checked=(path,digest)=>{
 const data=readFileSync(dir+path);
 assert.equal(sha(data),digest);
 return JSON.parse(data);
};
const digest="b875653dfc772ce43ee287acc6633ab27b64a15c3c21b7a9ef9d88b350a86efd";
const groups=checked("rows.json",digest);
const heightFile=checked("dem.json","c4b83ca8328ef0de5bf48658e608907021f4b08b4250603da00b6538124de8fb");
const model=sha(readFileSync("research/mwl51-model.mjs"));
assert.equal(model,"448b91bc6d3e59205f1117a67a1213d81ea428699460140c8c88b574136f78ab");
const catalog=JSON.parse(readFileSync("../location-catalog/locations.json"));
const normalize=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>[0,0,0,0];
const item=()=>({n:0,base:empty(),trial:empty(),lost:empty(),gain:empty()});
const stats=()=>keys.map(item);
const baseOnly=()=>keys.map(()=>({n:0,base:empty()}));
const gap=(v,t)=>Math.abs((Math.round(v)-t+2160)%1440-720);
function add(r,base,trial,t){
 r.n++;
 const a=gap(base,t),b=gap(trial,t);
 for(let k=0;k<=3;k++){
  r.base[k]+=+(a<=k);
  if(!r.trial)continue;
  r.trial[k]+=+(b<=k);
  r.lost[k]+=+(a<=k&&b>k);r.gain[k]+=+(a>k&&b<=k);
 }
}
const region=()=>({days:0,total:stats(),cities:[],unmarkedIsha:item(),marked:0,absent:[]});
const twilight={fajr:{},isha:{}};
const report={keys,twilight,year:2010,source:"https://astronomycenter.net/France.pdf",digest,model,regions:{FR:region()},outside:{...region(),total:baseOnly()}};
const readClock=s=>s==="----"?null:Number(s.slice(-5,-3))*60+Number(s.slice(-2));
for(const [i,[name,rows]] of Object.entries(groups).entries()){
 const matches=catalog.filter(p=>p.countryCode==="FR"&&normalize(p.city.split(" ·")[0])===normalize(name));
 assert.equal(matches.length,1);
 const {id,latitude,longitude,timezone}=matches[0];
 assert.equal(timezone,"Europe/Paris");
 const p={latitude,longitude,timezone},height=heightFile.elevation[i];
 const inside=latitude>=45&&latitude<=65;
 const group=inside?report.regions.FR:report.outside;
 const frozen=inside?yearModel(p,2010,height):null;
 const city={id,name,...p,height,days:rows.length,events:inside?stats():baseOnly(),afterMidnight:0};
 if(inside)city.ratio=frozen.ratio;
 const hash=createHash("sha256");
 const engine=createHash("sha256");
 assert.equal(rows.length,365);
 for(const [index,[date,summer,raw]] of rows.entries()){
  const ms=Date.parse(date);
  assert.equal(ms,Date.UTC(2010,0,1+index));
  assert.equal(summer,date>="2010-03-28"&&date<"2010-10-31");
  const offset=summer?120:60;
  const clocks=raw.map(readClock);
  const base=calculatePrayerEvents({...p,date,method:"mwl"});
  engine.update([date,...keys.map(k=>base[k].utcMinute)].join(",")+"\n");
  const calculated=inside?frozen.list[index].map(v=>Math.round(v)+offset):[];
  if(inside)hash.update([date,...calculated].join(",")+"\n");
  if(clocks[5]!==null&&clocks[5]<720)city.afterMidnight++;
  for(const [j,key] of keys.entries()){
   if(clocks[j]===null){
    assert.equal(j,5);
    group.absent.push({date,id,key});
    continue;
   }
   if(raw[j].includes("#"))group.marked++;
   const original=readClock(base[key].time);
   for(const r of [city.events[j],group.total[j]])add(r,original,calculated[j],clocks[j]);
   if(inside&&(j===0||j===5)){
    const label=raw[j].startsWith("*#")?"transition":raw[j].startsWith("#")?"relative":"unmarked";
    const r=twilight[key][label]??=item();
    add(r,original,calculated[j],clocks[j]);
   }
   if(j===5&&!raw[j].includes("#")){
    const sun=new SolarTime(new Date(clocks[j]<720?ms-86400000:ms),p);
    add(group.unmarkedIsha,60*sun.hourAngle(-17,true)+offset,60*sun.hourAngle(-18,true)+offset,clocks[j]);
   }
  }
 }
 if(inside)city.digest=hash.digest("hex");
 city.engine=engine.digest("hex");
 group.days+=rows.length;
 group.cities.push(city);
}
assert.equal(report.regions.FR.days,5110);
assert.equal(report.outside.days,2190);
assert.equal(report.outside.marked,0);
writeFileSync("site/calendar/review/france51.json",JSON.stringify(report,null,2)+"\n");
for(const r of [report.regions.FR,report.outside])console.log(r.days,r.total,r.unmarkedIsha,r.marked);
