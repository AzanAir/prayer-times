// Diagnostic only. Do not feed fitted calendar offsets into production calculations.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {calculatePrayerEvents} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const read=path=>readFileSync(path,"utf8");
const review="site/calendar/review/";
const targets=read(review+"tolerance.csv").trim().split(/\r?\n/).slice(1).map(l=>l.split(","))
 .filter(([scope,m,,n,,,,w])=>scope==="methods"&&m!=="gulf"&&+n>0&&100*w<99*n);
assert.equal(targets.length,16);
function compare(rows,change){
 const r={hits:0,gains:0,lost:0,exact:0,displaced:0};
 for(const row of rows){
  const before=row.error,after=before+change(row);
  const a=Math.abs(before)<=3,b=Math.abs(after)<=3;
  r.hits+=+b;r.gains+=+(!a&&b);r.lost+=+(a&&!b);
  r.exact+=+(after===0);r.displaced+=+(before===0&&after!==0);
 }
 return r;
}
// All integer changes that can improve the count lie at a boundary of a
// seven-minute acceptance interval. Prefer zero and then the smallest change.
function fit(rows){
 const choices=new Set([0]);
 for(const {error} of rows){choices.add(-error-3);choices.add(-error+3);}
 let best=0,hits=-1;
 for(const shift of [...choices].sort((a,b)=>Math.abs(a)-Math.abs(b)||a-b)){
  const score=compare(rows,()=>shift);
  if(score.hits>hits){best=shift;hits=score.hits;}
 }
 return best;
}
const results=[];
for(const [,method,key,n,exact,one,two,three] of targets){
 const dir="test-data/private/0.5.0/"+method+"/";
 const {entries}=JSON.parse(read(dir+"manifest.json"));
 const rows=[],index=keys.indexOf(key);
 for(const {point,file,sha256} of entries){
  const csv=read(dir+file);
  assert.equal(createHash("sha256").update(csv).digest("hex"),sha256);
  for(const line of csv.trim().split(/\r?\n/).slice(1)){
   const cols=line.split(","),date=cols[0],value=cols[index+1];
   if(!value)continue;
   const [h,m]=value.split(":").map(Number);
   const options={...point,date,method};
   const measure=profile=>{
    const e=calculatePrayerEvents({...options,...profile})[key];
    const [hour,min]=e.time.split(":").map(Number);
    return 1440*e.dayOffset+hour*60+min-(h*60+m-Number(cols[7]));
   };
   const error=measure({});
   const group=entries.length>1?point.id:date.slice(0,7);
   const row={error,group,date};
   if(method==="moonsighting"){
    row.provider=measure({moonsightingProfile:"method-2"})-error;
    row.general=measure({moonsightingProfile:"general-standard"})-error;
   }
   rows.push(row);
  }
 }
 const counts=[0,1,2,3].map(t=>rows.filter(r=>Math.abs(r.error)<=t).length);
 console.log(method,key,counts);
 assert.deepEqual([rows.length,...counts],[n,exact,one,two,three].map(Number));
 const shift=fit(rows);
 let unit=entries.length>1?"site":"month";
 if(entries.length===1&&new Set(rows.map(r=>r.group)).size===1){
  unit=rows.length<7?"date":"week";
  for(const r of rows)r.group=unit==="date"?r.date:String(Math.ceil(+r.date.slice(-2)/7));
 }
 const groups=[...new Set(rows.map(r=>r.group))];
 assert.ok(groups.length>=2);
 const folds=groups.map(group=>{
  const training=rows.filter(r=>r.group!==group),held=rows.filter(r=>r.group===group);
  const delta=fit(training);
  for(const r of held)r.delta=delta;
  return {group,days:held.length,delta,...compare(held,()=>delta)};
 });
 const r={method,key,days:rows.length,counts,needed:Math.ceil(99*n/100)-three,shift,
  fitted:compare(rows,()=>shift),unit,folds,transfer:compare(rows,r=>r.delta)};
 if(method==="moonsighting"){
  r.provider=compare(rows,r=>r.provider);r.general=compare(rows,r=>r.general);
 }
 results.push(r);
}
writeFileSync(review+"target-audit.json",JSON.stringify(results,null,2)+"\n");
