import {readFileSync as read,writeFileSync as write} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateAmmanTimetableTrial} from "../dist/index.js";
import first from "../site/calendar/review/amman75.json" with {type:"json"};
import winter from "../site/calendar/review/amman113.json" with {type:"json"};
import march from "../site/calendar/review/amman141.json" with {type:"json"};
const keys=march.combined.map(r=>r.key);
function median(values){
 const a=values.sort((a,b)=>a-b),mid=Math.floor(a.length/2);
 return a.length%2?a[mid]:(a[mid-1]+a[mid])/2;
}
// Diagnostic only. No library output, newspaper value or mismatch list enters the fit.
export function estimate(series,day,radius=14){
 const near=[];
 for(let d=-radius;d<=radius;d++)if(d&&series.has(day+d))near.push([d,series.get(day+d)]);
 if(near.length<7)return null;
 const slopes=near.flatMap(([x,y],i)=>near.slice(i+1).map(([z,v])=>(v-y)/(z-x)));
 const m=median(slopes);
 return {n:near.length,edge:near[0][0]>0||near.at(-1)[0]<0,value:median(near.map(([d,t])=>t-d*m))};
}
if(import.meta.main){
 const series=keys.map(()=>new Map());
 const day=d=>Date.parse(d)/86400000;
 const minute=s=>parseInt(s)*60+Number(s.slice(-2));
 const add=(date,k,t)=>{
  const m=series[k],d=day(date);
  if(m.has(d))assert.equal(m.get(d),t);
  m.set(d,t);
 };
 function load(path,pin){
  const raw=read("test-data/private/"+path);
  assert.equal(createHash("sha256").update(raw).digest("hex"),pin);
  return raw.toString().trim();
 }
 const csv=s=>s.split(/\r?\n/).map(line=>line.split(","));
 for(const [path,pin] of Object.entries(first.files)){
  if(path.endsWith("visual.json")){
   for(const [date,v] of Object.entries(JSON.parse(load(path,pin)).index))add(date,1,v);
  }else if(path.endsWith(".csv")&&!/alghad|paper/.test(path)){
   for(const [date,...cells] of csv(load(path,pin))){
    if(date==="date"||first.ambiguous.includes(date))continue;
    if(path.includes("jordan60"))add(date,1,minute(cells[0]));
    else cells.slice(0,6).forEach((v,k)=>add(date,k,minute(v)));
   }
  }
 }
 for(const [date,,...cells] of csv(load("swarm/amman113/winter.csv",winter.pin))){
  if(!winter.ambiguous.includes(date))cells.forEach((v,k)=>add(date,k,minute(v)+(k>=3?720:0)));
 }
 for(const [date,,...cells] of csv(load("swarm/amman141/march.csv",march.pin)))cells.forEach((v,k)=>add(date,k,minute(v)));
 const audit=[...first.audit,winter.audit],rows=[];
 const windows=[7,10,14,21].map(radius=>({radius,checked:0,flagged:0,shared:0,missesChecked:0,extra:[]}));
 const scores=series.map((m,k)=>{
  const key=keys[k],s={key,n:m.size,checked:0,flagged:0,shared:0,misses:0};
  assert.equal(s.n,march.combined[k].n);
  for(const [d,t] of m){
   const date=new Date(d*86400000).toISOString().slice(0,10);
   const fit=estimate(m,d),delta=minute(calculateAmmanTimetableTrial({date})[key].time)-t;
   for(const w of windows){
    const e=w.radius===14?fit:estimate(m,d,w.radius);
    if(!e)continue;
    w.checked++;
    const out=Math.abs(t-e.value)>3,miss=Math.abs(delta)>3;
    if(out)w.flagged++;
    if(out&&!miss)w.extra.push({date,key,edge:e.edge,n:e.n,index:Math.round((t-e.value)*10)/10});
    if(miss)w.missesChecked++;
    if(out&&miss)w.shared++;
   }
   const flag=fit&&Math.abs(t-fit.value)>3;
   if(fit)s.checked++;
   if(flag)s.flagged++;
   if(Math.abs(delta)>3){
    s.misses++;
    if(flag)s.shared++;
    const paper=audit.find(r=>r.date===date&&r.key===key);
    assert.equal(delta,paper.trial-paper.ministry);
    const diff=v=>fit?Math.round((v-fit.value)*10)/10:null;
    rows.push({date,key,n:fit?.n??0,edge:fit?.edge??null,index:diff(t),trial:diff(t+delta),paper:diff(t-paper.ministry),url:paper.url});
   }
  }
  assert.equal(s.misses,s.n-march.combined[k].trial[3]);
  return s;
 });
 console.log(windows);
 write("site/calendar/review/amman142.json",JSON.stringify({scores,rows,windows})+"\n");
}
