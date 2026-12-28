// Score a readable event even if another field on the same row is missing.
import {readFileSync as read,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
const input=read("test-data/private/swarm/polar40/verified.json");
const hash=createHash("sha256").update(input).digest("hex");
assert.equal(hash,"81ff675623ce680c4bfefea5c56218e8d22c082248d39bb4d510715b0437d7e6");
const catalog=JSON.parse(read("../location-catalog/locations.json"));
const coverage=JSON.parse(read("site/calendar/review/district-coverage.json"));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=s=>parseInt(s)*60+Number(s.slice(-2));
const empty=()=>keys.map(()=>[0,0,0,0,0]);
const sites=[];
for(const [id,rows] of Object.entries(JSON.parse(input))){
 const p=catalog.find(r=>r.id===id);
 const old=coverage.sites.find(r=>r.id===id);
 assert.equal(rows.length,365);
 const partial=rows.filter(r=>r[5]===null);
 assert.equal(partial.length,365-old.days);
 const site={id,city:p.city,first:partial[0][0],last:partial.at(-1)[0],partial:partial.length};
 assert.equal((Date.parse(site.last)-Date.parse(site.first))/86400000+1,site.partial);
 for(const mode of ["original","direct"]){
  const full=empty(),extra=empty(),misses=[];
  let nextDay=0;
  for(const [i,[date,...clocks]] of rows.entries()){
   assert.equal(Date.parse(date),Date.UTC(2027,0,i+1));
   assert.equal(clocks.length,6);
   const times=calc({...p,date,diyanetProfile:"world",polar:"seasonal",
    diyanetDawnTransition:mode==="direct"?"moving-sun-first":undefined});
   const target=clocks[4]===null?extra:full;
   if(target===extra&&times.isha.dayOffset===1)nextDay++;
   for(const [j,key] of keys.entries()){
    if(clocks[j]===null){assert.equal(key,"maghrib");continue}
    const delta=(minute(times[key].time)-minute(clocks[j])+2160)%1440-720;
    target[j][0]++;
    for(let n=0;n<4;n++)target[j][n+1]+=+(Math.abs(delta)<=n);
    if(Math.abs(delta)>1)misses.push({date,key,delta});
   }
  }
  assert.deepEqual(full.map(r=>r.slice(1)),old[mode]);
  const all=full.map((r,j)=>r.map((v,n)=>v+extra[j][n]));
  site[mode]={extra,all,nextDay,misses};
 }
 sites.push(site);
 console.log(id,site.first,site.last,site.direct.extra,site.direct.nextDay,site.direct.misses.length);
}
const groups={};
for(const code of ["world","NA","americas"]){
 const g=coverage.groups[code];
 groups[code]={};
 for(const mode of ["original","direct"]){
  groups[code][mode]=g[mode].events.map((r,j)=>[g.days,...r].map((v,n)=>
   v+sites.reduce((sum,s)=>sum+s[mode].extra[j][n],0)));
 }
}
writeFileSync("site/calendar/review/polar-cells.json",JSON.stringify({hash,keys,sites,groups},null,2)+"\n");
