import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {dir,digest,keys,predict} from "./gulf117-plan.mjs";
const read=name=>readFileSync(dir+name+".json","utf8");
const solar=JSON.parse(read("solar"));
const minutes=s=>{
 assert.match(s,/^([01]\d|2[0-3]):[0-5]\d$/);
 return Number(s.slice(0,2))*60+Number(s.slice(3));
};
const init=()=>keys.map(()=>[0,0,0,0]);
const asrDelta={};
const rows=JSON.parse(read("plan")).map(point=>{
 const {id,latitude,longitude,timezone}=point;
 const forecast=read(id), raw=read(id+".api");
 assert.equal(digest(forecast),point.prediction);
 const days=JSON.parse(forecast);
 assert.deepEqual(days,predict(point));
 const reference=Object.values(JSON.parse(raw).data).flat();
 assert.equal(reference.length,days.length);
 assert.equal(solar[id].length,days.length);
 const hits=init(),independent=init(),providerSolar=init(),outliers=[];
 for(const [i,[date,...clocks]] of days.entries()){
  const {meta,date:stamp,timings}=reference[i];
  assert.equal(stamp.gregorian.date.split("-").reverse().join("-"),date);
  assert.deepEqual([meta.latitude,meta.longitude,meta.timezone,meta.school,meta.method.id],[latitude,longitude,timezone,"STANDARD",8]);
  assert.deepEqual(meta.method.params,{Fajr:19.5,Isha:"90 min"});
  assert.ok(Object.values(meta.offset).every(n=>n===0));
  assert.equal(timings.Maghrib,timings.Sunset);
  const target=keys.map(key=>minutes(timings[key].slice(0,5)));
  assert.equal(target[5]-target[4],90);
  assert.equal(minutes(clocks[5])-minutes(clocks[4]),90);
  for(const [j,key] of keys.entries()){
   const a=minutes(clocks[j]),b=target[j],c=solar[id][i][j];
   assert.ok(Number.isInteger(c));
   if(key==="Asr")asrDelta[a-b]=(asrDelta[a-b]??0)+1;
   if(Math.abs(a-b)>1||Math.abs(a-c)>1)outliers.push([date,key,a-b,a-c]);
   for(let n=0;n<=3;n++){
    hits[j][n]+=+(Math.abs(a-b)<=n);
    independent[j][n]+=+(Math.abs(a-c)<=n);
    providerSolar[j][n]+=+(Math.abs(b-c)<=n);
   }
  }
 }
 console.log(id,days.length,hits.map(h=>h[1]),outliers.length);
 return {...point,sha256:digest(raw),days:days.length,hits,independent,providerSolar,outliers};
});
const total=rows.reduce((s,r)=>s+r.days,0);
const data={type:"software",method:"gulf",events:keys,days:total,asrDelta,rows};
for(const name of ["hits","independent","providerSolar"]){
 data[name]=init().map((a,j)=>a.map((_,n)=>rows.reduce((s,r)=>s+r[name][j][n],0)));
 console.log(name,data[name]);
}
writeFileSync("site/calendar/review/gulf117.json",JSON.stringify(data,null,2)+"\n");
