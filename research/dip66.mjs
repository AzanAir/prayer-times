// Fixed points and elevations, no calendar fitting. Four independent date/site blocks.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {calculatePrayerEvents,calculateMoroccoCatalogTrial} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import Coordinates from "../dist/vendor/adhan/Coordinates.js";
import cities from "./calculator-cities.json" with {type:"json"};
const dir="site/calendar/review/";
const read=name=>JSON.parse(readFileSync(dir+name+".json"));
const prior=read("morocco57"),heights=read("atlas46").moroccoSrtm.sites;
const sites=cities.filter(c=>c.countryCode==="MA").map(c=>({...c,name:c.city.split(" ·")[0],elevation:heights[c.id].height})).concat(prior.sites);
assert.equal(new Set(sites.map(r=>r.name)).size,40);
const models=["standard","catalog","dipOnly","adjustmentOnly","published"];
const counts=()=>[0,0,0,0];
const group=()=>({days:0,scores:models.map(()=>({hits:counts(),lost:counts(),gained:counts(),worse:0,max:0}))});
const blocks={},points=[],sources=[];
const tables=["2026-10","2026-11","2026-12","2027-01"].map(month=>{
 const file=month+".js",raw=readFileSync("test-data/private/swarm/morocco57/"+file);
 const sha256=createHash("sha256").update(raw).digest("hex");
 assert.equal(sha256,prior.hashes[file]);
 const table=JSON.parse(raw.toString().match(/\.push\((.*)\);\s*$/)[1]);
 assert.equal(table.fuseau,"GMT");
 assert.equal(table.cols[1],"Chorouq");
 sources.push({month,sha256,url:"https://www.habous.gov.ma/data/horaires-"+file});
 return {month,table};
});
for(const p of sites){
 const {id,latitude,longitude,name,elevation}=p;
 const hash=createHash("sha256");
 const record={id:id??p.geonames,name,latitude,longitude,elevation,autumn:group(),january:group()};
 const east=Math.acos(6371000/(6371000+elevation))*180/Math.PI;
 for(const {month,table} of tables){
  const found=table.villes.filter(r=>r.n===name);
  assert.equal(found.length,1);
  const scope=month==="2027-01"?"january":"autumn";
  const block=(id?"catalog":"transfer")+"-"+scope;
  blocks[block]??=group();
  for(const [i,row] of found[0].h.entries()){
   const date=month+"-"+String(i+1).padStart(2,"0");
   assert.match(row[1],/^\d\d:\d\d$/);
   const target=Date.parse(date)/60000+parseInt(row[1])*60+Number(row[1].slice(3));
   const opt={date,latitude,longitude,method:"morocco",timezone:"Africa/Casablanca"};
   const raw=calculatePrayerEvents(opt).sunrise.utcMinute;
   const solar=new SolarTime(new Date(date),new Coordinates(latitude,longitude));
   const rise=(depression,margin)=>Date.parse(date)/60000+Math.round(solar.hourAngle(-depression,false)*60)+margin;
   const d=0.833+0.0293*Math.sqrt(elevation);
   const geometric=50/60+east;
   const current=Math.min(raw,rise(geometric,-1));
   assert.equal(current,Math.min(raw,calculatePrayerEvents({...opt,moroccoHorizon:{east,west:0}}).sunrise.utcMinute));
   if(id)assert.equal(current,calculateMoroccoCatalogTrial({date,location:p,model:"elevation-sunrise"}).sunrise.utcMinute);
   const values=[raw,current,Math.min(raw,rise(d,-1)),Math.min(raw,rise(geometric,-2)),rise(d,-2)];
   hash.update(values.join("/")+"\n");
   for(const g of [blocks[block],record[scope]]){
    g.days++;
    for(const [j,v] of values.entries()){
     const x=Math.abs(current-target),y=Math.abs(v-target),s=g.scores[j];
     s.worse+=+(y>x);
     s.max=Math.max(s.max,y);
     for(let k=0;k<4;k++){
      s.hits[k]+=+(y<=k);
      s.lost[k]+=+(x<=k&&y>k);
      s.gained[k]+=+(x>k&&y<=k);
     }
    }
   }
  }
 }
 points.push({...record,hash:hash.digest("hex")});
}
for(const [key,g] of Object.entries(blocks))console.log(key,g.scores.map(s=>[s.hits,s.lost,s.worse]));
writeFileSync(dir+"dip66.json",JSON.stringify({models,sources,blocks,points},null,2)+"\n");
