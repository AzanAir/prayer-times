import {readFileSync as read,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc} from "../dist/index.js";
// Freeze the original grid for the pre-refinement comparison.
const original=JSON.parse(read("research/kelantan-grid91.json"));
function suggest({latitude,longitude}){
 const x=Math.floor(longitude*200),y=Math.floor(latitude*200);
 const row=original.find(([line,a,b])=>line===y&&a<=x&&x<=b);
 return row?"KTN0"+row[3]:undefined;
}
const hash=b=>createHash("sha256").update(b).digest("hex");
const bytes=read("test-data/private/swarm/kelantan97/places.json");
const digest=hash(bytes);
assert.equal(digest,"f4266d31dbbe8d44b741633e659efe798efcd584eaf3c64636157a940053e2b2");
const places=JSON.parse(bytes);
assert.equal(new Set(places.map(r=>r.v.join())).size,209);
assert.equal(new Set(places.map(r=>r.id)).size,209);
const map=JSON.parse(read("test-data/private/swarm/kelantan97/map.json"));
assert.equal(map.length,167);
const zones={"Kota Bharu":"KTN01",Jeli:"KTN02"};
const report={digest,pages:[...new Set(places.map(p=>p.page))].sort((a,b)=>a-b),groups:[],outside:0,wrong:0};
const root="test-data/private/0.5.0/jakim/";
const meta=JSON.parse(read(root+"manifest.json"));
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const options=([a,b,c,x,y,z],date)=>({latitude:a+b/60+c/3600,longitude:x+y/60+z/3600,date,timezone:"Asia/Kuala_Lumpur",countryCode:"MY",method:"jakim"});
const points=places.map(r=>{
 const o=options(r.v,"2026-01-01"),code=suggest(o);
 if(!zones[r.d])report.outside++;
 if(code&&code!==zones[r.d])report.wrong++;
 return {...r,code};
});
assert.equal(report.wrong,0);
for(const [district,zone] of Object.entries(zones)){
 const subset=points.filter(p=>p.d===district);
 const edges=subset.filter(p=>{
  const check=map.find(m=>m.record===p.id);
  assert.ok(check.exact.every(Boolean));
  if(p.code)assert.ok(check.padded.every(Boolean));
  return !check.padded.every(Boolean);
 }).map(p=>p.id);
 const entry=meta.entries.find(e=>e.point.id===zone);
 const csv=read(root+entry.file);
 assert.equal(hash(csv),entry.sha256);
 const [header,...lines]=csv.toString().trim().split(/\r?\n/);
 assert.equal(header.split(",")[6],"isha");
 assert.equal(lines.length,365);
 const r={district,zone,edges,total:subset.length,skipped:subset.filter(p=>!p.code).map(p=>p.id),sha256:entry.sha256,days:365,station:[0,0,0,0],byPoint:[],worse:0,lostExact:0};
 const reference=[];
 for(const p of subset){
  const before=[0,0,0,0],after=[0,0,0,0];
  for(const [i,l] of lines.entries()){
   const [date,,,,,,isha,shift]=l.split(",");
   assert.equal(Date.parse(date),Date.UTC(2026,0,i+1));
   assert.equal(shift,"0");
   const o=options(p.v,date);
   assert.equal(suggest(o),p.code);
   const a=calc(o),b=p.code?calc({...o,jakimIshaZone:p.code}):a;
   if(p.code){
    assert.deepEqual({...a,isha:b.isha},b);
    if(reference[i]===undefined)reference[i]=b.isha.time;
    assert.equal(b.isha.time,reference[i]);
   }
   const [x,y]=[a,b].map(e=>Math.abs(minute(e.isha.time)-minute(isha)));
   for(let j=0;j<=3;j++){before[j]+=+(x<=j);after[j]+=+(y<=j)}
   r.worse+=+(y>x);r.lostExact+=+(x===0&&y>0);
  }
  if(p.code)r.station=after;
  r.byPoint.push({id:p.id,before,after});
 }
 assert.equal(reference.length,365);
 const summary=key=>[0,1,2,3].map(j=>{
  const hits=r.byPoint.map(v=>v[key][j]);
  return {min:Math.min(...hits),max:Math.max(...hits),passing:hits.filter(n=>n>=.99*r.days).length};
 });
 r.before=summary("before");r.after=summary("after");
 r.byPoint=hash(JSON.stringify(r.byPoint));
 console.log(r);report.groups.push(r);
}
console.log(report.outside);
writeFileSync("site/calendar/review/kelantan97.json",JSON.stringify(report,null,2)+"\n");
