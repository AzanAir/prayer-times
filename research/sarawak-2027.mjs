// UKAS state district assignments and a secondary transcription, independent of the federal score.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {join} from "node:path";
import {calculateJakim2027CatalogTrial} from "../dist/index.js";
import ids from "./malaysia-ids.json" with {type:"json"};
const catalog=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url)));
const [path,html]=process.argv.slice(2);
const data=JSON.parse(readFileSync(html,"utf8").match(/data-times="([^"]+)"/)[1].replaceAll("&quot;",'"'));
assert.equal(Object.keys(data).length,12);
const fields=["fajr","syuruk","dhuhr","asr","maghrib","isha"];
const keys=["fajr","sunrise",...fields.slice(2)];
const controls=[["Y25F9","SWK02",5,"miri"],["7ZSHF","SWK04",8,"sibu"],["XN98D","SWK06",10,"lubok-antu"],["VGY8A","SWK08",12,"kuching"]];
const minute=s=>Number(s.slice(0,2))*60+Number(s.slice(-2));
const root=new URL("../site/calendar/review/",import.meta.url);
const studies=["jakim-extension","jakim-2027"].flatMap(k=>JSON.parse(readFileSync(new URL(k+".json",root))));
const digest=v=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
const out=controls.map(([id,zone,state,district])=>{
 const location=catalog.find(p=>p.id===id);
 assert.deepEqual(ids[id],{zone,district:"SWK-"+district});
 const source=JSON.parse(readFileSync(join(path,zone+"-2027-01-01.json")));
 assert.equal(source.zone,zone);
 const days=source.prayerTime;
 assert.equal(days.length,365);
 const raw=data["SRW"+String(state).padStart(2,"0")];
 assert.match(raw,/^([01]\d[0-5]\d|2[0-3][0-5]\d){2555}$/);
 const values=raw.match(/\d{4}/g).map(minute);
 const trial=keys.map(()=>[0,0,0,0]),differences=keys.map(()=>({}));
 const rows=days.map((r,j)=>{
  const date=new Date(Date.UTC(2027,0,1+j)).toISOString().slice(0,10);
  const {area,events}=calculateJakim2027CatalogTrial({date,location});
  assert.equal(area,zone);
  const row=values.slice(7*j,7*(j+1));
  assert.ok(row.every((n,i)=>i===0||n>row[i-1]));
  return [date,...fields.map((f,i)=>{
   const ref=row[i+1],federal=minute(r[f].slice(0,5)),d=ref-federal;
   differences[i][d]=(differences[i][d]??0)+1;
   const delta=minute(events[keys[i]].time)-ref;
   for(let n=0;n<4;n++)trial[i][n]+=+(Math.abs(delta)<=n);
   return federal;
  })];
 });
 assert.equal(digest(rows),studies.find(s=>s.zone===zone).digest);
 return {id,zone,state,district,trial,differences,digest:digest(values)};
});
writeFileSync(new URL("sarawak-2027.json",root),JSON.stringify(out)+"\n");
