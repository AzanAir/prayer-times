// Fixed standard Asr. Rows predict Isha, columns identify the published calendar.
import {readFileSync as read,writeFileSync as write} from "node:fs";
import assert from "node:assert/strict";
import {createCatalogCalculator} from "../dist/index.js";
import {hash,folder} from "./moon140-plan.mjs";
import {minute,readCalendar} from "./moonsighting-calendar.mjs";
const dir="site/calendar/review/";
const json=f=>JSON.parse(read(dir+f+".json"));
const general=json("moon123").rows;
const review=json("moonsighting-clocks").auckland;
const calc=createCatalogCalculator(JSON.parse(read("../location-catalog/locations.json")));
function table(path,digest){
 const html=read(path,"utf8");
 assert.equal(hash(html),digest);
 return [...html.matchAll(/<tr\b[^>]*>(.*?)<\/tr>/gs)].map(m=>[...m[1].matchAll(/<td\b[^>]*>(.*?)<\/td>/gs)].map(t=>t[1].trim())).filter(r=>r.length);
}
const profiles=[undefined,"white-standard","method-2"];
const rows=json("moon140").rows.map(site=>{
 const {id,city,year,days}=site;
 const ref=general.find(r=>r.id===id&&r.year===year);
 const g=table("test-data/private/swarm/"+(ref.precomputed?"moon123":"moon65")+"/"+id+"-"+year+".html",ref.sha256);
 const w=table(folder+id+".html",site.sha256);
 const red=readCalendar(year===2027?process.argv[2]:"test-data/private/swarm/moon48",site,year,2);
 assert.equal(red.sha256,ref.redHash);
 for(const a of [g,w,red.days])assert.equal(a.length,days);
 const matrix=()=>profiles.map(()=>profiles.map(()=>[0,0,0,0]));
 const raw=matrix(),checked=matrix();
 for(const [i,{date,clocks}] of red.days.entries()){
  assert.deepEqual(g[i].slice(0,7),w[i].slice(0,7));
  assert.equal(g[i][0].replace(/\s+/g," "),new Date(date).toUTCString().replace(/^(\w+), (\d+) (\w+) .*/,"$3 $2 $1"));
  assert.deepEqual([1,2,3,4,6].map(k=>minute(g[i][k])),clocks.slice(0,5));
  const refs=[g[i],w[i]].map(r=>minute(r[7])+(minute(r[7])<clocks[4]?1440:0)).concat(clocks[5]);
  const shift=red.sha256===review.sha256?review.decisions.find(x=>x.date===date)?.shift??0:0;
  profiles.forEach((moonsightingProfile,p)=>{
   const e=calc(id,{date,method:"moonsighting",moonsightingProfile}).isha;
   refs.forEach((v,j)=>{
    const delta=minute(e.time)+1440*e.dayOffset-v;
    for(let n=0;n<=3;n++){
     raw[p][j][n]+=Number(Math.abs(delta)<=n);
     checked[p][j][n]+=Number(Math.abs(delta-shift)<=n);
    }
   });
  });
 }
 assert.deepEqual(checked[0],[ref.general,checked[0][1],ref.cross]);
 assert.deepEqual(checked[1][1],site.checked[0][5]);
 assert.deepEqual(checked[2][2],ref.red);
 console.log(city,checked.flat().map(h=>h[3]).join(" "));
 return {id,city,year,days,urls:[ref.url,site.url,ref.redUrl],raw,checked};
});
write(dir+"moon149.json",JSON.stringify({order:["general","white-standard","method-2"],rows})+"\n");
