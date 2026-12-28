// Run from research with the 2027 reference JSON and the physical validation directory.
import assert from "node:assert/strict";
import {readFileSync as read, writeFileSync} from "node:fs";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
import {calendarPoint} from "./calendar-point.mjs";
import {byCode} from "./continent-groups.mjs";
const json=p=>JSON.parse(read(p));
const get=p=>json("../site/calendar/review/"+p+".json");
const archive=json(process.argv[2]);
const points=new Map(json("../../location-catalog/locations.json").map(p=>[p.id,p]));
const revised=new Set(get("annual-clock-refresh").sites.map(s=>s.id));
const verified=get("verified-clocks");
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const gap=(a,b)=>Math.abs((a-b+2160)%1440-720);
const zeros=()=>keys.map(()=>[0,0,0,0]);
const bucket=()=>({locations:0,days:0,original:zeros(),direct:zeros(),gain:zeros(),loss:zeros()});
const groups={world:bucket(),AS:bucket(),OC:bucket()};
const result={year:2027,groups,sites:[]};
for(const [id,r] of Object.entries(archive)){
 const p=calendarPoint(points,{id,url:id==="NMV5Q"?"https://namazvakitleri.diyanet.gov.tr/en-US/16010/":r.url});
 const rows=revised.has(id)?r.current:r.old,region=byCode[p.countryCode];
 const targets=[groups.world,groups[region]].filter(Boolean);
 for(const t of targets){t.locations++;t.days+=rows.length;}
 const periods=verified.sites.find(s=>s.id===id)?.periods??[];
 const series=diyanetDawnTransition=>rows.map(([date])=>calc({...p,date,diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition}));
 const old=series(),trial=series("moving-sun");
 const site={id,region,fajr:0,isha:0};
 for(const [i,[date,...clocks]] of rows.entries()){
  const shift=periods.find(s=>date>=s.start&&date<=s.end)?.shift??0;
  const base=old[i],v=trial[i];
  assert.deepEqual(v.imsak,v.fajr);
  if(i&&v.fajr.utcMinute<=trial[i-1].isha.utcMinute)
   assert.ok(base.fajr.utcMinute<=old[i-1].isha.utcMinute,id+" "+date);
  for(const [j,k] of keys.entries()){
   if(j>0&&j<5)assert.deepEqual(v[k],base[k]);
   else if(v[k].utcMinute!==base[k].utcMinute)site[k]++;
   const ref=minute(clocks[j])-shift;
   const a=gap(minute(base[k].time),ref),b=gap(minute(v[k].time),ref);
   for(const g of targets)for(let n=0;n<=3;n++){
    g.original[j][n]+=+(a<=n);g.direct[j][n]+=+(b<=n);
    g.gain[j][n]+=+(a>n&&b<=n);g.loss[j][n]+=+(a<=n&&b>n);
   }
  }
 }
 if(site.fajr||site.isha)result.sites.push(site);
}
for(const [name,g] of Object.entries(groups)){
 const base=get("combined-forecast").groups[name];
 assert.deepEqual(g.original,base.original);
 assert.equal(g.days,base.days);
 assert.ok(g.loss.flat().every(n=>n===0));
 console.log(name,g.locations,g.days,g.direct.map(r=>r[1]));
}
const folder=process.argv[3];
const physical=json(folder+"/validate.json");
const scan=Object.values(json(folder+"/screen-half.json")).flat();
const guarded=physical.filter(r=>r.delta>r.approxDark/2+1);
assert.ok(guarded.every(r=>Math.min(r.jplDelta,r.ephemDelta)>r.approxDark/2));
assert.deepEqual(groups.world.direct,json(folder+"/all-half.json").final);
result.screen={candidates:physical.length,guarded:guarded.length,tangent:scan.filter(r=>r.kind==="tangent").length};
console.log(result.sites,result.screen);
writeFileSync("../site/calendar/review/moving-sun.json",JSON.stringify(result)+"\n");
