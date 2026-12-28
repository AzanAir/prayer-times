// Offline comparison. Two inputs: JAKIM duration exports, state PDF extracts.
import {readFileSync as read,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {join} from "node:path";
import assert from "node:assert/strict";
import {calculateJakim2027Trial} from "../dist/index.js";
import districts from "./selangor-2027.json" with {type:"json"};
const [folder,pdfs]=process.argv.slice(2);
const digest=v=>createHash("sha256").update(v).digest("hex");
const fields=["fajr","syuruk","dhuhr","asr","maghrib","isha"];
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5));
const months="Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis".split(" ");
const state=districts.map(({area,digest:hash})=>{
 const bytes=read(join(pdfs,area+".csv"));
 assert.equal(digest(bytes),hash);
 const rows=bytes.toString().trim().split(/\r?\n/).map(s=>s.split(","));
 assert.equal(rows.length,365);
 return {area,rows};
});
const zones=Object.fromEntries(state.map((_,i)=>{
 const code="SGR0"+(i+1);
 const source=JSON.parse(read(join(folder,code+"-2027-01-01.json")));
 assert.equal(source.zone,code);
 assert.equal(source.status,"OK!");
 assert.equal(source.periodType,"duration");
 assert.equal(source.prayerTime.length,365);
 return [code,source.prayerTime.map((r,j)=>{
  const d=new Date(Date.UTC(2027,0,1+j)),date=d.toISOString().slice(0,10);
  assert.equal(r.date,date.slice(-2)+"-"+months[d.getUTCMonth()]+"-2027");
  return fields.map(k=>{
   assert.match(r[k],/^([01]\d|2[0-3]):[0-5]\d:00$/);
   return minute(r[k]);
  });
 })];
}));
const output=[];
for(const {area,rows} of state){
 const differences=Object.entries(zones).map(([code,days])=>{
  const diff=keys.map(()=>0);
  days.forEach((v,j)=>{
   const [date,...values]=rows[j];
   assert.equal(new Date(Date.UTC(2027,0,j+1)).toISOString().slice(0,10),date);
   assert.equal(values.length,6);
   v.forEach((m,k)=>diff[k]+=+(m!==Number(values[k])));
  });
  return {code,diff};
 });
 const matched=differences.filter(d=>d.diff.every(n=>n===0));
 assert.equal(matched.length,1);
 const code=matched[0].code;
 const old=["sabak-bernam","kuala-selangor"].includes(area)?"SGR02":["klang","kuala-langat"].includes(area)?"SGR03":"SGR01";
 const counts=()=>keys.map(()=>[0,0,0,0]);
 const events=counts(),reuse=counts();
 rows.forEach(([date],j)=>{
  const result=calculateJakim2027Trial({date,area,eSolatZone:code});
  assert.deepEqual(result,calculateJakim2027Trial({date,area}));
  keys.forEach((k,i)=>{
   const ref=zones[code][j][i];
   for(let tol=0;tol<=3;tol++){
    events[i][tol]+=+(Math.abs(minute(result[k].time)-ref)<=tol);
    reuse[i][tol]+=+(Math.abs(zones[old][j][i]-ref)<=tol);
   }
  });
 });
 output.push({area,code,old,events,reuse,differences,hash:digest(JSON.stringify(zones[code]))});
}
assert.equal(new Set(output.map(s=>s.code)).size,9);
writeFileSync(new URL("../site/calendar/review/selangor-codes.json",import.meta.url),JSON.stringify(output.sort((a,b)=>a.code.localeCompare(b.code)))+"\n");
