// Run from prayer-times after building. Indexed source rows stay in the local archive.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {calculateAmmanTimetableTrial,calculatePrayerEvents} from "../dist/index.js";
const digests={},days=new Map();
function read(path){
 const src=readFileSync("test-data/private/"+path,"utf8");
 digests[path.split("/").at(-1)]=createHash("sha256").update(src).digest("hex");
 return src;
}
function clock(t){
 assert.match(t,/^([01]?\d|2[0-3]):[0-5]\d$/);
 return parseInt(t)*60+Number(t.slice(-2));
}
function add(path){
 const fresh=[];
 for(const line of read(path+".csv").trim().split(/\r?\n/)){
  const [date,...cells]=line.split(",");
  if(date==="date"||["2026-06-20","2026-06-26"].includes(date))continue;
  if(cells.length===7)assert.match(cells.pop(),/^\d+$/);
  assert.equal(cells.length,6);
  assert.equal(new Date(date).toISOString().slice(0,10),date);
  const values=cells.map(clock);
  assert.ok(values.every((v,i)=>!i||v>values[i-1]));
  if(days.has(date))assert.deepEqual(days.get(date),values,date);
  else {days.set(date,values);fresh.push(date);}
 }
 return fresh;
}
add("0.5.0/additional/jordan/amman-zarqa");
for(const file of ["sources45/may","years47/jo25","jordan48/spring","jordan48/june-july","jordan52/paired"])add("swarm/"+file);
const prior=[...days.keys()].sort();
assert.equal(prior.length,184);
const fresh=add("swarm/jordan57/march");
const dates=[...days.keys()].sort();
const iftaa=new Map(JSON.parse(read("swarm/jordan51/iftaa.json")).map(({date,snippet})=>{
 assert.ok(days.has(date));
 const match=snippet.match(/#### الشروق\s+(\d\d:\d\d)/);
 return [date,clock(match[1])];
}));
assert.equal(iftaa.size,4);
const ministry=d=>days.get(d)[1];
const alternate=d=>iftaa.get(d)??ministry(d);
const station={method:"jordan",latitude:31.95522,longitude:35.94503,timezone:"Asia/Amman"};
const series=new Map(dates.map(date=>[date,[clock(calculatePrayerEvents({...station,date}).sunrise.time),clock(calculateAmmanTimetableTrial({date}).sunrise.time)]]));
const empty=()=>[0,0,0,0];
function score(group,reference){
 const r={days:group.length,base:empty(),trial:empty(),gained:empty(),lost:empty(),outside:[]};
 for(const date of group){
  const [a,b]=series.get(date),v=reference(date);
  if(Math.abs(b-v)>3)r.outside.push([date,b-v]);
  for(let i=0;i<4;i++){
   const x=Math.abs(a-v)<=i,y=Math.abs(b-v)<=i;
   r.base[i]+=+x;r.trial[i]+=+y;r.gained[i]+=+(!x&&y);r.lost[i]+=+(x&&!y);
  }
 }
 return r;
}
const march=dates.filter(d=>d.startsWith("2025-03-")&&d<"2025-03-31");
assert.equal(march.length,30);
const html=read("swarm/amman53/husna.html").split("إمساكية رمضان 2025 لمدينة عمان</h2>")[1].split("</table>")[0];
const cells=[...html.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(([,s])=>s.replace(/<[^>]+>/g," ").trim().split(/\s+/));
assert.equal(cells.shift().join(" "),"رمضان التاريخ الفجر الشروق الظهر العصر المغرب العشاء");
assert.equal(cells.length,march.length);
const differences=[];
for(const [i,[day,md,...values]] of cells.entries()){
 const date=march[i];
 assert.equal(+day,i+1);
 assert.equal(md,date.slice(5).replace("-","/"));
 assert.equal(values.length,6);
 for(const [j,t] of values.entries()){
  const delta=clock(t)+(j>=3?720:0)-days.get(date)[j];
  if(delta)differences.push([date,j,delta]);
 }
}
// Test source consistency only. Adjacent dates never determine a prayer time.
const panels=JSON.parse(read("swarm/jordan57/adjacent.json")).map(r=>r.map(clock));
const localDates=["2025-02-27","2025-02-28","2025-03-01","2025-03-02","2025-03-03","2025-03-04"];
assert.equal(panels.length,6);
panels.forEach((row,i)=>{assert.equal(row.length,15);assert.equal(row[0],ministry(localDates[i]));});
const adjacent=[1,4].map(i=>{
 const delta=panels[i].map((c,j)=>c-(panels[i-1][j]+panels[i+1][j])/2);
 return {date:localDates[i],delta,early:delta.filter(t=>t < -30).length};
});
// The lowest displacement needed for each unresolved minute and its impact on existing matches.
const guard=score(dates,alternate).outside.map(([date,delta])=>{
 const shift=Math.sign(delta)*(3-Math.abs(delta));
 const next=dates.map(d=>[series.get(d)[1]-alternate(d),series.get(d)[1]+shift-alternate(d)]);
 return {date,shift,gained:next.filter(([a,b])=>Math.abs(a)>3&&Math.abs(b)<=3).length,
  lost:next.filter(([a,b])=>Math.abs(a)<=3&&Math.abs(b)>3).length,exactLost:next.filter(([a,b])=>a===0&&b!==0).length};
});
const predictions=createHash("sha256").update(JSON.stringify([...series])).digest("hex");
const result={digests,predictions,station,dates,fresh,adjacent,guard,differences,
 prior:score(prior,ministry),additional:score(fresh,ministry),all:score(dates,ministry),
 priorWithIftaa:score(prior,alternate),allWithIftaa:score(dates,alternate),march:score(march,ministry)};
writeFileSync("site/calendar/review/jordan57.json",JSON.stringify(result,null,2)+"\n");
