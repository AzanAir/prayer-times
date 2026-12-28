// Fixed 2027 archive. Score individual calendars before pooling days by region.
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
import {calendarPoint} from "./calendar-point.mjs";
import {byCode} from "./continent-groups.mjs";
const json=p=>JSON.parse(readFileSync(p));
const review=new URL("../site/calendar/review/",import.meta.url);
const get=p=>json(new URL(p+".json",review));
const archive=json(process.argv[2]);
const points=new Map(json(new URL("../../location-catalog/locations.json",import.meta.url)).map(p=>[p.id,p]));
const revised=new Set(get("annual-clock-refresh").sites.map(s=>s.id));
const verified=get("verified-clocks");
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const gap=(a,b)=>Math.abs((a-b+2160)%1440-720);
const empty=()=>keys.map(()=>[0,0,0,0]);
const local=new URL("../test-data/private/swarm/",import.meta.url);
const partial=json(new URL("polar40/verified.json",local));
const pair=json(new URL("az38/pair.json",local));
const controls=get("polar-cells");
assert.equal(createHash("sha256").update(readFileSync(new URL("polar40/verified.json",local))).digest("hex"),controls.hash);
assert.deepEqual(pair["11620"],archive["64C6Y"].old);
const bucket=()=>({n:keys.map(()=>0),base:empty(),trial:empty(),gain:empty(),loss:empty(),full:0,passes:[0,0]});
const groups={world:bucket(),NA:bucket(),EU:bucket(),AS:bucket(),OC:bucket()},changed=[];
const run=(p,rows,diyanetDawnTransition)=>rows.map(([date])=>calc({...p,date,diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition}));
for(const [id,r] of Object.entries(archive)){
 const p=calendarPoint(points,{id,url:id==="NMV5Q"?"https://namazvakitleri.diyanet.gov.tr/en-US/16010/":r.url});
 const rows=partial[id]??(id==="64C6Y"?pair["33439"]:revised.has(id)?r.current:r.old);
 const periods=verified.sites.find(s=>s.id===id)?.periods??[];
 assert.equal(rows.length,365);
 const base=run(p,rows,"moving-sun-first"),trial=run(p,rows,"autumn-dawn");
 const site={...bucket(),id,city:p.city,changes:0};
 const targets=[site,groups.world,groups[byCode[p.countryCode]]].filter(Boolean);
 for(const [i,[date,...clocks]] of rows.entries()){
  assert.equal(Date.parse(date),Date.UTC(2027,0,i+1));
  const shift=periods.find(s=>date>=s.start&&date<=s.end)?.shift??0;
  for(const [j,key] of keys.entries()){
   const a=base[i][key],b=trial[i][key];
   if(j)assert.equal(a.utcMinute,b.utcMinute);
   if(a.utcMinute!==b.utcMinute){
    assert.ok(i&&b.utcMinute>trial[i-1].isha.utcMinute&&b.utcMinute<trial[i].sunrise.utcMinute);
    site.changes++;
   }
   if(clocks[j]===null){assert.equal(key,"maghrib");continue}
   const ref=minute(clocks[j])-shift,x=gap(minute(a.time),ref),y=gap(minute(b.time),ref);
   for(const g of targets){
    g.n[j]++;
    for(let m=0;m<4;m++){
     g.base[j][m]+=+(x<=m);g.trial[j][m]+=+(y<=m);
     g.gain[j][m]+=+(x>m&&y<=m);g.loss[j][m]+=+(x<=m&&y>m);
    }
   }
  }
 }
 if(site.n.every(n=>n===365))for(const g of targets){
  g.full++;
  g.passes[0]+=+site.base.every(c=>c[1]>=362);
  g.passes[1]+=+site.trial.every(c=>c[1]>=362);
 }
 if(site.changes)changed.push(site);
}
assert.equal(Object.keys(archive).length,750);
for(const [key,g] of Object.entries(groups)){
 const prior=controls.groups[key]?.direct??get("district-coverage").groups[key].direct.events.map(r=>[get("district-coverage").groups[key].days,...r]);
 assert.deepEqual(g.base.map((r,j)=>[g.n[j],...r]),prior);
 console.log(key,g.full,g.passes,g.gain[0],g.loss[0]);
}
console.log("changed",changed.length,changed.reduce((n,r)=>n+r.changes,0));
writeFileSync(new URL("autumn-dawn.json",review),JSON.stringify({groups,changed})+"\n");
