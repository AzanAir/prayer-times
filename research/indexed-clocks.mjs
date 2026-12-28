// node research/indexed-clocks.mjs paired.json
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateDiyanetEstimate} from "../dist/index.js";
const input=JSON.parse(readFileSync(process.argv[2]));
const catalog=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url)));
const events=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const sites=[];
function score(p,rows){
 const within=[1,2,3].map(()=>Array(6).fill(0));
 const noon={local:0,ahead:0,behind:0,other:0};
 let allAhead=0,allBehind=0,allLocal=0;
 for(const {date,values,delta} of rows){
  const schedule=calculateDiyanetEstimate({...p,date,diyanetProfile:"world",polar:"seasonal"});
  const diffs=events.map((event,j)=>{
   const {time,dayOffset}=schedule[event];
   const [hour,minute]=time.split(":").map(Number);
   const raw=values[j]-hour*60-minute-dayOffset*1440;
   const value=raw-1440*Math.round(raw/1440);
   within.forEach((list,k)=>list[j]+=+(Math.abs(value)<=k+1));
   return value;
  });
  noon[Math.abs(delta)<=3?"local":Math.abs(delta-60)<=3?"ahead":Math.abs(delta+60)<=3?"behind":"other"]++;
  allAhead+=+diffs.every(v=>Math.abs(v-60)<=3);
  allBehind+=+diffs.every(v=>Math.abs(v+60)<=3);
  allLocal+=+diffs.every(v=>Math.abs(v)<=3);
 }
 return {days:rows.length,within,noon,allLocal,allAhead,allBehind};
}
for(const {id,num,rows,links,copies=0} of input){
 const p=catalog.find(p=>p.id===id);
 const indexed=rows.filter(r=>r.date.startsWith("2027"));
 const revisions=indexed.filter(r=>!r.archiveEqual);
 const revision=revisions.length?{
    observed:score(p,revisions),original:score(p,revisions.map(r=>r.original)),
    deltas:[...new Set(revisions.flatMap(r=>r.values.map((n,i)=>n-r.original.values[i])))].sort((a,b)=>a-b)
 }:null;
 const earlier=rows.filter(r=>r.paired);
 const groups=[];
 for(const season of [true,false,null]){
  const pairs=earlier.filter(r=>r.paired.summer===season);
  if(!pairs.length)continue;
  const matching=pairs.filter(r=>r.summer===season);
  const old=score(p,pairs),current=score(p,pairs.map(r=>r.paired));
  groups.push({season,dates:pairs.map(r=>r.date.slice(5)),sameSeason:matching.length,old,current});
  console.log(id,season,old.days,old.noon,current.noon,old.allLocal,current.allAhead);
 }
 sites.push({id,num,country:p.countryCode,city:p.city.split(" · ")[0],links,copies,groups,
   crosscheck:{revision,observed:indexed.length,identical:indexed.filter(r=>r.archiveEqual).length,
     conflicts:indexed.filter(r=>!r.archiveEqual).map(r=>r.date)}});
}
assert.equal(new Set(sites.map(r=>r.id)).size,17);
const report={events,sites};
writeFileSync(new URL("../site/calendar/review/indexed-clocks.json",import.meta.url),JSON.stringify(report,null,2)+"\n");
