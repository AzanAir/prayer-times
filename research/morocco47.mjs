// The annual archive has no year. Never merge its counts with the ministry controls.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync as read, writeFileSync} from "node:fs";
import {calculatePrayerEvents as calc, calculateMoroccoCatalogTrial as trial} from "../dist/index.js";
const folder="test-data/private/swarm/morocco47/";
const digest=bytes=>createHash("sha256").update(bytes).digest("hex");
const hashes={cities:"5f98c42a998415b9dbef81803293b864e83ee9ef5c51a06b24548e14b8ad7c03",
 grouped:"9eaa743ea983d11477f3308185d525095488ed1af55f039e0bb344c06a090c13"};
function load(key){
 const bytes=read(folder+key+".json");
 assert.equal(digest(bytes),hashes[key]);
 return JSON.parse(bytes);
}
const cities=load("cities"), data=load("grouped").prayers;
const root="test-data/private/0.5.0/morocco/";
const {entries}=JSON.parse(read(root+"manifest.json"));
const points=JSON.parse(read("research/calculator-cities.json"));
const heights=JSON.parse(read("site/calendar/review/atlas46.json")).moroccoSrtm.sites;
const report={hashes,archive:"https://github.com/kafiln/habous-scraper/tree/f3db4f09144aea378369030983d7caed997877a0",
 sourceYear:null,offsetMinutes:60,official:{},seasonal:{},cities:{},sensitivity:{},joint:{},civil:{},maxNoonError:0};
const minutes=s=>{assert.match(s,/^[0-2]\d:[0-5]\d$/);return parseInt(s)*60+Number(s.slice(3));};
const empty=()=>[0,0,0,0];
function score(row,raw,model,ref){
 if(!row.n)Object.assign(row,{n:0,base:empty(),trial:empty(),lost:empty(),gained:empty()});
 row.n++;
 for(let i=0;i<4;i++){
  const a=Math.abs(raw-ref)<=i,b=Math.abs(model-ref)<=i;
  row.base[i]+=+a;
  row.trial[i]+=+b;
  row.lost[i]+=+(a&&!b);
  row.gained[i]+=+(b&&!a);
 }
}
for(const {point,file,sha256} of entries){
 const p=points.find(p=>p.id===point.id);
 for(const key of ["latitude","longitude","timezone"])assert.equal(point[key],p[key]);
 const name=point.city.split(" ·")[0],joint=name==="الرباط";
 const found=cities.filter(c=>c.names.ar===(joint?"الرباط وسلا":name));
 assert.equal(found.length,1);
 const id=found[0]._id;
 const east=180/Math.PI*Math.acos(6371000/(6371000+heights[p.id].height));
 function predict(date,timezone){
  const o={...p,date,timezone,method:"morocco"};
  const a=calc(o),b=calc({...o,moroccoHorizon:{east,west:0}});
  const raw=minutes(a.sunrise.time);
  return [raw,Math.min(raw,minutes(b.sunrise.time)),minutes(a.dhuhr.time)];
 }
 const bytes=read(root+file);
 assert.equal(digest(bytes),sha256);
 for(const line of bytes.toString().trim().split("\n").slice(1)){
  const [date,,time]=line.split(",");
  const [a,b]=predict(date,p.timezone);
  assert.equal(minutes(trial({location:p,date,model:"elevation-sunrise"}).sunrise.time),b);
  score(report.official,a,b,minutes(time));
 }
 for(const year of [2020,2021,2022,2023]){
  for(let i=0;i<(year===2020?366:365);i++){
   const date=new Date(Date.UTC(year,0,1+i)).toISOString().slice(0,10);
   const [,m,d]=date.split("-").map(Number),ref=data[id+"_"+m+"_"+d];
   assert.deepEqual([ref.city,ref.month,ref.day],[id,m,d]);
   const [a,b,noon]=predict(date,"Etc/GMT-1"),clock=minutes(ref.chorouq);
   if(joint){
    if(year===2020)score(report.joint,a,b,clock);
    continue;
   }
   score(report.sensitivity[year]??={},a,b,clock);
   if(year!==2020)continue;
   report.maxNoonError=Math.max(report.maxNoonError,Math.abs(noon-minutes(ref.dhuhr)));
   const season=["DJF","MAM","JJA","SON"][Math.floor((m%12)/3)];
   score(report.seasonal[season]??={},a,b,clock);
   score(report.cities[p.id]??={},a,b,clock);
   const [aCivil,bCivil]=predict(date,p.timezone);
   score(report.civil,aCivil,bCivil,clock);
  }
 }
}
assert.equal(report.official.n,1380);
assert.deepEqual(report.official.trial,[378,927,1314,1380]);
assert.equal(Object.keys(report.cities).length,14);
assert.ok(report.maxNoonError<10);
writeFileSync("site/calendar/review/morocco47.json",JSON.stringify(report,null,2)+"\n");
