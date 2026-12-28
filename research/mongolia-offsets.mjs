// Screen the timestamp convention of each annual table, not a local-time predictor.
import {readFileSync as read, writeFileSync} from "node:fs";
import assert from "node:assert/strict";
const json=p=>JSON.parse(read(p));
const get=p=>json("site/calendar/review/"+p+".json");
const archive=json(process.argv[2]);
const points=json("../location-catalog/locations.json").filter(p=>p.countryCode==='MN'&&archive[p.id]);
const revised=new Set(get("annual-clock-refresh").sites.map(s=>s.id));
const verified=get("verified-clocks");
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const result=[];
assert.equal(points.length,31);
for(const {id,city,longitude,timezone} of points){
 const r=archive[id];
 const rows=revised.has(id)?r.current:r.old;
 assert.equal(rows.length,365);
 const intervals=verified.sites.find(s=>s.id===id)?.periods??[];
 const civil=timezone==='Asia/Hovd'?7:8;
 assert.ok(['Asia/Hovd','Asia/Ulaanbaatar'].includes(timezone));
 const meanUTC=720-4*longitude;
 const mid=[],noon=[],reviewed=[];
 for(const [i,[date,,rise,dhuhr,,set]] of rows.entries()){
  assert.equal(date,new Date(Date.UTC(2027,0,1+i)).toISOString().slice(0,10));
  const shift=intervals.find(s=>date>=s.start&&date<=s.end)?.shift??0;
  mid.push((minute(rise)+minute(set))/2-meanUTC);
  noon.push(minute(dhuhr)-meanUTC);
  reviewed.push((minute(rise)+minute(set))/2-meanUTC-shift-60*civil);
 }
 const compatible=values=>[6,7,8,9].filter(offset=>values.every(m=>Math.abs(m-offset*60)<25));
 const horizon=compatible(mid),meridian=compatible(noon);
 const range=values=>[Math.min(...values),Math.max(...values)].map(n=>Number(n.toFixed(3)));
 result.push({id,city,longitude,civil,horizon,meridian,midRange:range(mid),noonRange:range(noon),reviewedRange:range(reviewed)});
 if(horizon[0]!==civil||meridian[0]!==civil||reviewed.some(m=>Math.abs(m)>=25))console.log(id,civil,horizon,meridian,range(mid),range(noon),range(reviewed));
}
const source=json('../backend/.local/annual103/prior184.json').find(r=>r.id==='AP9XQ');
assert.equal(source.url,'https://namazvakitleri.diyanet.gov.tr/en-US/15521/altay-govi-altay-prayer-times');
assert.deepEqual(source.days,archive.AP9XQ.current);

for(const r of result){
 assert.equal(r.horizon.length,1);
 assert.deepEqual(r.horizon,r.meridian);
 for(const limit of [20,25,29]){
  for(const values of [r.midRange,r.noonRange]){
   assert.deepEqual([6,7,8,9].filter(n=>values.every(x=>Math.abs(x-n*60)<limit)),r.horizon);
  }
 }
}
assert.deepEqual(result.filter(r=>r.reviewedRange.some(x=>Math.abs(x)>25)).map(r=>r.id),['AP9XQ']);
assert.equal(result.filter(r=>r.civil!==r.horizon[0]).length,9);
assert.deepEqual(result.find(r=>r.id==='AP9XQ').horizon,[7]);

writeFileSync('site/calendar/review/mongolia-offsets.json',JSON.stringify(result,null,2)+'\n');
