// Fixed geographic transfer beyond the original 15 catalog points. Never execute remote JS.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
const root="test-data/private/swarm/morocco57/";
const hashes={};
function checked(file,sha){
 const raw=readFileSync(root+file);
 assert.equal(createHash("sha256").update(raw).digest("hex"),sha);
 hashes[file]=sha;
 return raw.toString();
}
const months=Object.entries({
 "2026-10":"426bec493cc934558c118051b443696734cba27ab4a1a2e7ebabccf117f62b3c",
 "2026-11":"17f3372351fc53c1bcf22d0bb32ffee5b0e13592c8e0950b6710a5150a63c9eb",
 "2026-12":"6616d96c807331cfd1fb720b036b83d79b57c402f7dcc2ce8962afca1e388f69",
 "2027-01":"ff55464f1d84be29732e756d19c7acef1eea5beb4f2ecf12d1d1073b96fe2a81"
}).map(([month,sha])=>{
 const raw=checked(month+".js",sha);
 const table=JSON.parse(raw.match(/\.push\((.*)\);\s*$/)[1]);
 assert.deepEqual([table.annee,table.mois],month.split("-").map(Number));
 assert.equal(table.fuseau,"GMT");
 assert.equal(table.cols[1],"Chorouq");
 assert.equal(table.villes.length,190);
 assert.ok(table.villes.every(v=>v.h.length===(month==="2027-01"?9:month==="2026-11"?30:31)));
 return {month,table};
});
const gazetteer=checked("MA.txt","736a3d9b833d01fb34d0ad1663cc4c01df91ef53486dd83ad80aa4d20b1e4690")
 .split("\n").map(l=>l.split("\t")).filter(p=>p[6]==="P"&&/^(PPL|PPLC|PPLA[234]?)$/.test(p[7]));
const raster=JSON.parse(checked("srtm.json","0c0747bc7019c537fbc1d7faea7ef0f229d8162af7a55e7340339deb5ebb8e3f"));
assert.equal(raster.status,"OK");
assert.equal(raster.results.length,25);
const skip=new Set(JSON.parse(readFileSync("research/calculator-cities.json")).filter(p=>p.countryCode==="MA").map(p=>p.city.split(" ·")[0]));
const counts=()=>[0,0,0,0];
const stats=()=>({days:0,base:counts(),trial:counts(),lost:counts(),gained:counts(),maxError:0});
function add(row,a,b){
 row.days++;
 row.maxError=Math.max(row.maxError,Math.abs(b));
 for(let t=0;t<=3;t++){
  const prior=Math.abs(a)<=t,next=Math.abs(b)<=t;
  row.base[t]+=+prior;
  row.trial[t]+=+next;
  row.lost[t]+=+(prior&&!next);
  row.gained[t]+=+(!prior&&next);
 }
}
const report={hashes,start:"2026-10-01",end:"2027-01-09",dates:101,autumn:stats(),january:stats(),sites:[]};
for(const v of months.at(-1).table.villes){
 if(skip.has(v.n))continue;
 const matches=gazetteer.filter(p=>p[3].split(",").includes(v.n));
 if(matches.length!==1)continue;
 const p=matches[0],latitude=+p[4],longitude=+p[5];
 const elevations=raster.results.filter(x=>x.location.lat===latitude&&x.location.lng===longitude);
 assert.equal(elevations.length,1);
 const {dataset,elevation}=elevations[0];
 assert.equal(dataset,"srtm30m");
 assert.ok(Number.isFinite(elevation)&&elevation>=0);
 const site={geonames:p[0],name:v.n,latitude,longitude,elevation,autumn:stats(),january:stats()};
 const east=Math.acos(6371000/(6371000+elevation))*180/Math.PI;
 for(const {month,table} of months){
  const found=table.villes.filter(r=>r.c===v.c&&r.n===v.n);
  assert.equal(found.length,1);
  const scope=month==="2027-01"?"january":"autumn";
  found[0].h.forEach((clocks,i)=>{
   const date=month+"-"+String(i+1).padStart(2,"0");
   assert.match(clocks[1],/^[0-2]\d:[0-5]\d$/);
   const target=Date.parse(date)/60000+parseInt(clocks[1])*60+Number(clocks[1].slice(3));
   const options={date,method:"morocco",latitude,longitude,timezone:"Africa/Casablanca"};
   const raw=calculatePrayerEvents(options).sunrise.utcMinute;
   const candidate=calculatePrayerEvents({...options,moroccoHorizon:{east,west:0}}).sunrise.utcMinute;
   for(const bucket of [site[scope],report[scope]])add(bucket,raw-target,Math.min(raw,candidate)-target);
  });
 }
 report.sites.push(site);
}
assert.equal(new Set(report.sites.map(s=>s.geonames)).size,25);
writeFileSync("site/calendar/review/morocco57.json",JSON.stringify(report,null,2)+"\n");
