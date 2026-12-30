// Public rendered League pages and a separate Madrid institutional series.
// No year, city, time or method is inferred from a missing portal response.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {calculatePrayerEvents} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const read=name=>readFileSync(name,"utf8");
const root="test-data/private/swarm/mwl48/";
const catalogue=JSON.parse(read("../location-catalog/locations.json"));
const date="2026-12-30";
const minute=s=>parseInt(s)*60+Number(s.slice(-2));
const sha=raw=>createHash("sha256").update(raw).digest("hex");
const empty=()=>keys.map(()=>[0,0,0,0]);
const score=(counts,delta)=>delta.forEach((v,i)=>{for(let t=0;t<=3;t++)counts[i][t]+=+(Math.abs(v)<=t);});
const clocks=(p,date,method="mwl")=>{
 const e=calculatePrayerEvents({...p,date,method});
 return keys.map(k=>{assert.equal(e[k].dayOffset,0);return minute(e[k].time);});
};
const delta=(a,b)=>a.map((v,i)=>v-b[i]);
const site="https://portal.themwl.org/ar/applications";
assert.ok(read(root+"jd.html").includes('href="'+site+'">اضغط مواعيد الصلاة بمنهاج'));
const report={keys,date,site,portal:[],rejected:[],madrid:[]};
const sw="test-data/private/0.5.0/mwl/";
const {point,file,sha256}=JSON.parse(read(sw+"manifest.json")).entries[0];
const csv=read(sw+file);
assert.equal(sha(csv),sha256);
const starts=csv.split("\n").find(l=>l.startsWith(date+",")).split(",").slice(1,7).map(minute);
const office={latitude:51.519439,longitude:-0.13607,timezone:"Europe/London"};
for(const [id,city] of Object.entries({STK4J:"مدريد","5ZFPR":"لندن","7Z46E":"برلين","25W9J":"كيب تون","35Z5Y":"مدينة نصر",southall:"لندن",mwllo:"لندن","9TBAN":"محافظة مكة المكرمة","5U7J7":null})){
 const raw=read(root+id+".txt");
 if(raw.includes("لم يتمكن النظام من تحديد موقعك")){
  assert.equal(id,"5U7J7");
  report.rejected.push({id,reason:"location-unconfirmed",digest:sha(raw)});
  continue;
 }
 const lines=raw.trim().split("\n");
 assert.equal(lines[1],city);
 assert.ok(raw.includes("الأربعاء\n30 ديسمبر\n2026\n"));
 const ref=["الفجر","الشروق","الظهر","العصر","المغرب","العشاء"].map((label,i)=>{
  const j=lines.indexOf(label);
  assert.ok(j>=0);
  const m=lines[j+1].match(/^(\d\d:[0-5]\d) (ص|م)$/);
  assert.equal(m[2],i<2||i===2&&id==="35Z5Y"?"ص":"م");
  return minute(m[1])%720+(m[2]==="ص"?0:720);
 });
 assert.ok(ref.every((v,i)=>!i||v>ref[i-1]));
 const {latitude,longitude,timezone}=id==="southall"?point:id==="mwllo"?office:catalogue.find(r=>r.id===id);
 const p={latitude,longitude,timezone};
 const record={id,...p,digest:sha(raw),delta:delta(clocks(p,date),ref)};
 if(id==="southall"||id==="mwllo")record.portalMinusMosque=delta(ref,starts);
 if(id==="9TBAN")record.umm=delta(clocks(p,date,"umm-al-qura"),ref);
 report.portal.push(record);
}
const text=JSON.parse(execFileSync(process.argv[2]??"python3",["-B","-c",`
import pymupdf, json, glob
from pathlib import Path
texts={}
for name in glob.glob("${root}*.pdf"):
 with pymupdf.open(name) as pdf:
  assert len(pdf)==1
  texts[Path(name).stem]=" ".join(pdf[0].get_text().split())
print(json.dumps(texts))
`]));
const madrid=catalogue.find(r=>r.id==="STK4J");
for(const [month,name] of [[3,"Marzo"],[6,"Junio"],[9,"Septiembre"],[12,"Diciembre"]]){
 const s=text[name];
 assert.ok(s.includes(name+" 2026"));
 const samples=[...s.matchAll(/(?<!\S)(\d{1,2}) \d{1,2} .*? (LUN|MAR|MIÉ|JUE|VIE|SÁB|DOM) ((?:\d{1,2}[:.]\d{2} ){5}\d{1,2}[:.]\d{2})/g)];
 assert.equal(samples.length,new Date(Date.UTC(2026,month,0)).getUTCDate());
 const source="https://centro-islamico.com/Doc/Horario/2026/"+name+"-2026.pdf";
 const d={month,source,days:samples.length,hash:sha(readFileSync(root+name+".pdf")),counts:empty(),misses:[]};
 const hash=createHash("sha256");
 for(const [i,[,day,weekday,printed]] of samples.entries()){
  const dt=new Date(Date.UTC(2026,month-1,i+1)),iso=dt.toISOString().slice(0,10);
  assert.equal(+day,i+1);
  assert.equal(weekday,["DOM","LUN","MAR","MIÉ","JUE","VIE","SÁB"][dt.getUTCDay()]);
  const ref=printed.split(" ").map((v,j)=>{
   if(v.includes("."))assert.ok(month===3&&j===2&&((day==="22"&&v==="13.23")||(day==="31"&&v==="14.20")));
   return minute(v);
  });
  assert.ok(ref.every((v,k)=>Number.isInteger(v)&&(!k||v>ref[k-1])));
  const times=clocks(madrid,iso);
  hash.update(iso+","+times.join(",")+"\n");
  const errors=delta(times,ref);
  score(d.counts,errors);
  for(const [j,v] of errors.entries())if(Math.abs(v)>3)d.misses.push({date:iso,event:keys[j],minutes:v});
  if(iso===date)report.portalMinusMadrid=delta(errors,report.portal.find(r=>r.id==="STK4J").delta);
 }
 d.engine=hash.digest("hex");
 report.madrid.push(d);
}
writeFileSync("site/calendar/review/mwl48.json",JSON.stringify(report,null,2)+"\n");
console.log(report.portal.map(r=>[r.id,r.delta.join(","),r.portalMinusMosque?.join(",")]));
console.log(report.madrid.flatMap(r=>r.misses),report.portalMinusMadrid);
console.log(keys.map((_,j)=>[0,1,2,3].map(t=>report.madrid.reduce((a,r)=>a+r.counts[j][t],0))));
