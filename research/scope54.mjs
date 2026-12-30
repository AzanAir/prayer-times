// Rebuild the exact original goal sample from pinned private files, never publish individual clocks.
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateDiyanetEstimate,calculatePrayerEvents} from "../dist/index.js";
const root="test-data/private/0.5.0/",dest="site/calendar/review/";
function read(path,sha){
 const bytes=readFileSync(root+path);
 if(sha)assert.equal(createHash("sha256").update(bytes).digest("hex"),sha,path);
 return bytes.toString().trim();
}
const {events,methods}=JSON.parse(read("manifest.json"));
const expected=JSON.parse(readFileSync(dest+"tolerance.json")).methods;
const result={};
const time=t=>parseInt(t)*60+Number(t.slice(3));
const bucket=()=>[0,0,0,0,0];
for(const [id,m] of Object.entries(methods)){
 const info=JSON.parse(read(id+"/manifest.json",m.sha256));
 const dy=id==="diyanet";
 const dated=events.map(()=>new Set());
 const rows=result[id]=events.map(key=>({key,total:bucket(),sites:{},quarters:{},bySite:{}}));
 const seen=new Set();
 for(const {point:p,file,sha256,days} of info.entries){
  if(dy&&!["DE","TR"].includes(p.countryCode))continue;
  const [header,...lines]=read(id+"/"+file,sha256).split(/\r?\n/);
  assert.equal(header,["date",...events,"subtractMinutes"].join(","));
  assert.equal(lines.length,days);
  for(const line of lines){
   const [date,...fields]=line.split(",");
   const shift=Number(fields.pop());
   assert.equal(fields.length,events.length);
   const name=p.id+"@"+date;
   assert(!seen.has(name));seen.add(name);
   const q=date.slice(0,4)+"-Q"+Math.ceil(Number(date.slice(5,7))/3);
   const args={date,latitude:p.latitude,longitude:p.longitude,timezone:p.timezone};
   const calc=dy?calculateDiyanetEstimate({...args,countryCode:p.countryCode,diyanetProfile:"world",polar:"seasonal"}):
    calculatePrayerEvents({...args,method:id,madhab:id==="karachi"?"hanafi":"standard",ramadanNight:false});
   fields.forEach((v,i)=>{
    if(!v)return;
    const r=rows[i],e=calc[r.key];
    const d=Math.abs((time(e.time)-time(v)+shift+2160)%1440-720);
    dated[i].add(date);
    for(const a of [r.total,r.sites[p.id]??=bucket(),r.quarters[q]??=bucket(),(r.bySite[p.id]??={})[q]??=bucket()]){
     a[0]++;
     for(let j=0;j<=3;j++)a[1+j]+=+(d<=j);
    }
   });
  }
 }
 for(const [i,r] of rows.entries()){
  assert.deepEqual(r.total,expected[id][i],id+" "+r.key);
  r.dates=dated[i].size;
  if(r.dates){
   const ds=[...dated[i]].sort();
   r.first=ds[0];r.last=ds.at(-1);
  }
  if(r.total[0]&&r.total[4]*100>=99*r.total[0]){
   const fail=v=>Object.entries(v).filter(([,a])=>100*a[4]<99*a[0]).map(([k,a])=>k+"="+a[4]+"/"+a[0]);
   const sites=fail(r.sites),q=fail(r.quarters);
   if(sites.length||q.length)console.log(id,r.key,sites.join(","),q.join(","));
  }
 }
}
const lines=["method,event,source_kind,observations,within_3,unique_dates,first,last,sites,calendar_quarters,sites_in_all_four_quarters,sites_below_99,site_quarters_below_99"];
for(const [id,rows] of Object.entries(result)){
 const type=JSON.parse(read(id+"/manifest.json")).type;
 for(const r of rows){
  const sections=Object.values(r.bySite);
  const below=c=>100*c[4]<99*c[0];
  const comparable=type!=="contrast"&&r.dates>0;
  const allFour=sections.filter(q=>new Set(Object.keys(q).map(k=>k.slice(-1))).size===4).length;
  lines.push([id,r.key,type,r.total[0],r.total[4],r.dates,r.first,r.last,sections.length,Object.keys(r.quarters).length,allFour,
    comparable?Object.values(r.sites).filter(below).length:null,
    comparable?sections.flatMap(Object.values).filter(below).length:null].join(","));
 }
}
writeFileSync(dest+"scope54.csv",lines.join("\n")+"\n");
writeFileSync(dest+"scope54.json",JSON.stringify(result)+"\n");
