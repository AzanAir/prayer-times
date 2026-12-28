import {readFileSync as read, writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculatePrayerEvents as calc} from "../dist/index.js";
import {createHash} from "node:crypto";
const raw=read(process.argv[2]+"/king27/icyk.json");
assert.equal(createHash("sha256").update(raw).digest("hex"),"b8f703cfbefa378fd9687a7f197639c944d586bfee4ec7edf5a1241877f441e5");
const digests={};
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const report={keys,years:{}};

const m=s=>parseInt(s)*60+Number(s.slice(-2));
function record(site,date,times){
 const [latitude,longitude]=[62.4536,-114.37];
 const year=report.years[site+date.slice(0,4)]??={};
 for(const profile of ["isna","moonsighting","method-2","method-2-previous-night","general-standard","method-0"]){
  const events=calc({date,latitude,longitude,timezone:"America/Edmonton",method:profile==="isna"?"isna":"moonsighting",
    madhab:profile==="method-0"?"hanafi":"standard",moonsightingProfile:["general-standard","method-2","method-2-previous-night","method-0"].includes(profile)?profile:undefined});
  if(profile==="general-standard"){
   const name=site+date.slice(0,4);
   (digests[name]??=createHash("sha256")).update([date,...keys.map(k=>events[k].time)].join(",")+"\n");
  }
  const data=year[profile]??=keys.map(()=>null);
  times.forEach((v,j)=>{
   if(!v)return;
   assert.match(v,/^\d\d?:[0-5]\d$/);
   const target=m(v)+(j>=2&&parseInt(v)<12?720:0);
   const gap=m(events[keys[j]].time)-target;
   const cell=data[j]??={n:0,hits:[0,0,0,0],min:Infinity,max:-Infinity};
   cell.n++;
   for(let i=0;i<4;i++)cell.hits[i]+=+(Math.abs(gap)<=i);
   cell.min=Math.min(cell.min,gap);cell.max=Math.max(cell.max,gap);
  });
 }
}
for(const [k,rows] of Object.entries(JSON.parse(raw))){
 const early=k==="24";
 assert.equal(rows.length,early?30:29);
 for(const [i,row] of rows.entries()){
  assert.equal(row[0],i+1);
  assert.equal(row.length,early?9:12);
  const date=new Date(Date.UTC(2000+Number(k),2,i+(early?11:1))).toISOString().slice(0,10);
  record("ICYK",date,(early?[1,3,4,5,6,7]:[1,3,4,6,8,10]).map(j=>row[j]));
 }
}
report.digests=Object.fromEntries(Object.entries(digests).map(([k,h])=>[k,h.digest("hex")]));
writeFileSync("site/calendar/review/yellowknife.json",JSON.stringify(report,null,2)+"\n");
