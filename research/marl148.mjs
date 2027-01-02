import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {createCatalogCalculator} from "../dist/index.js";
const dir="site/calendar/review/";
const root="test-data/private/0.5.0/";
const sha=b=>createHash("sha256").update(b).digest("hex");
function read(name,digest){
 const raw=readFileSync(name);
 if(digest)assert.equal(sha(raw),digest,name);
 return name.endsWith(".json")?JSON.parse(raw):raw.toString();
}
const catalog=read("../location-catalog/locations.json");
assert.equal(catalog.length,8490);
const points=new Map(catalog.map(p=>[p.id,p]));
const byId=createCatalogCalculator(catalog);
const {methods,events}=read(root+"manifest.json");
const minute=t=>{assert.match(t,/^([01]\d|2[0-3]):[0-5]\d$/);return 60*parseInt(t)+Number(t.slice(-2))};
const prior=read(dir+"routes147.json").bySite;
const folder=root+"diyanet/";
const entries=read(folder+"manifest.json",methods.diyanet.sha256).entries.filter(e=>e.point.countryCode==="DE");
assert.equal(entries.length,39);
const months=Array.from({length:12},(_,i)=>({
 month:i+1,counts:[1,2,3].map(()=>({days:0,otherDays:0,onlyFajr:0,onlyIsha:0,both:0,daytime:0,other:events.map(()=>0)}))
}));
const spans=events.map(()=>[]);
for(const {point,file,sha256} of entries){
 const id=point.id,focus=id==="U3YA6";
 for(const k of ["latitude","longitude","timezone"])assert.equal(point[k],points.get(id)[k]);
 const [header,...rows]=read(folder+file,sha256).trim().split(/\r?\n/);
 assert.equal(header,["date",...events,"subtractMinutes"].join(","));
 assert.equal(rows.length,365);
 const hits=events.map(()=>[0,0,0,0]);
 for(const [index,line] of rows.entries()){
  const [date,...fields]=line.split(",");
  assert.equal(date,new Date(Date.UTC(2027,0,index+1)).toISOString().slice(0,10));
  const shift=Number(fields.pop());
  const a=byId(id,{date,method:"diyanet-experimental",polar:"seasonal",diyanetProfile:"world",catalogProfile:"local"});
  const errors=events.map((key,j)=>{
   const delta=(minute(a[key].time)-minute(fields[j])+shift+2160)%1440-720;
   const error=Math.abs(delta);
   for(let t=0;t<=3;t++)hits[j][t]+=Number(error<=t);
   if(focus&&error>3){
    const list=spans[j],last=list.at(-1);
    if(last&&Date.parse(date)-Date.parse(last.end)===86400000){
     last.end=date;last.days++;last.min=Math.min(last.min,delta);last.max=Math.max(last.max,delta);
    }else list.push({start:date,end:date,days:1,min:delta,max:delta});
   }
   return error;
  });
  for(const [i,c] of months[Number(date.slice(5,7))-1].counts.entries()){
   const miss=errors.map(e=>e>i+1);
   if(focus){
    c.days++;
    if(miss[0]&&miss[5])c.both++;
    else if(miss[0])c.onlyFajr++;
    else if(miss[5])c.onlyIsha++;
    c.daytime+=miss.slice(1,5).filter(Boolean).length;
   }else{
    c.otherDays++;
    miss.forEach((v,j)=>c.other[j]+=Number(v));
   }
  }
 }
 assert.deepEqual(hits,prior.find(s=>s.method==="diyanet"&&s.source===id).hits);
}
writeFileSync(dir+"marl148.json",JSON.stringify({events,months,spans},null,2)+"\n");
console.log(spans,months.map(m=>[m.month,...Object.values(m.counts[2]).flat()]));
