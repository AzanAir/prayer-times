// Fixed-calendar replay. Never infer a catalog ID by distance or use a
// provider-specific choice to improve a default. Run from prayer-times.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents,createCatalogCalculator} from "../dist/index.js";
import {calendars} from "./calendar-sources.mjs";
const dir="site/calendar/review/";
const root="test-data/private/0.5.0/";
const sha=b=>createHash("sha256").update(b).digest("hex");
function read(name,digest){
 const raw=readFileSync(name);
 if(digest)assert.equal(sha(raw),digest,name);
 return name.endsWith(".json")?JSON.parse(raw):raw.toString();
}
const catalog=read("../location-catalog/locations.json");
assert.equal(catalog.length,8490);
const points=new Map(catalog.map(p=>[p.id,p]));
const byId=createCatalogCalculator(catalog);
const {methods,events}=read(root+"manifest.json");
const original=read(dir+"tolerance.json").methods;
const levels=["archive","exactId","mappedPoint","mappedId","localInput"];
// Country metadata for the named archive sites without an exact catalog ID.
// Never infer country from a prayer method, time zone or nearest catalog point.
const countries=new Map(Object.entries({
 GB:["Southall UB2 5NS"],CA:["Islamic Centre of Kingston"],
 MY:"WLY01 WLY02 MLK01 SWK08 KTN01 KTN02 SGR01 JHR02 SBH07 PLS01 TRG01 PNG01".split(" "),
 TN:"Tunis Sfax Kairouan Bizerte Sousse Gabès Gafsa Raoued".split(" ").map(city=>"INM "+city),
 DZ:["Adrar","Djelfa"],ID:["Jakarta"]
}).flatMap(([code,names])=>names.map(name=>[name,code])));
const aliases={tunisia:{"INM Gafsa":"26TG9"},jakim:{KTN01:"PLL9H"}};
const empty=()=>[0,0,0,0];
const count=()=>({hits:empty(),gained:empty(),lost:empty(),changed:0,worse:0});
const minute=t=>{assert.match(t,/^([01]\d|2[0-3]):[0-5]\d$/);return 60*parseInt(t)+Number(t.slice(-2))};
const results=[],sites=[],bySite=[];
for(const [method,info] of Object.entries(methods)){
 const folder=root+method+"/",m=read(folder+"manifest.json",info.sha256);
 const dy=method==="diyanet";
 const group=events.map(event=>({method,event,type:calendars[method][0],days:0,...Object.fromEntries(levels.map(k=>[k,count()]))}));
 const seen=new Set();
 const inputHash=createHash("sha256");
 for(const {point,file,sha256,days} of m.entries){
  if(dy&&!["TR","DE"].includes(point.countryCode))continue;
  const [header,...data]=read(folder+file,sha256).trim().split(/\r?\n/);
  assert.equal(header,["date",...events,"subtractMinutes"].join(","));
  assert.equal(data.length,days);
  const same=points.get(point.id);
  if(same)for(const key of ["latitude","longitude","timezone"])assert.equal(same[key],point[key]);
  const mapped=aliases[method]?.[point.id];
  assert.ok(!(same&&mapped));
  const match=same??points.get(mapped);
  if(mapped)assert.equal(match.timezone,point.timezone);
  const site={method,source:point.id,id:match?.id??null,mode:same?"exact":mapped?"mapped":"point",days,changed:events.map(()=>0)};
  const countryCode=same?.countryCode??countries.get(point.id);
  assert.ok(countryCode,point.id);
  if(point.countryCode)assert.equal(countryCode,point.countryCode);
  const gps={latitude:point.latitude,longitude:point.longitude,timezone:point.timezone,countryCode};
  site.countryCode=countryCode;
  if(!same)site.recovered=Array.from({length:12},()=>[0,0,0,0]);
  sites.push(site);
  const observed=events.map(()=>0),hits=events.map(empty);
  bySite.push({method,source:point.id,countryCode,observed,hits});
  for(const line of data){
   const [date,...fields]=line.split(",");
   const shift=Number(fields.pop());
   assert.equal(fields.length,events.length);
   const tag=point.id+"/"+date;
   assert.ok(!seen.has(tag));seen.add(tag);
   const options=dy?{date,method:"diyanet-experimental",polar:"seasonal",diyanetProfile:"world"}:
    {date,method,madhab:method==="karachi"?"hanafi":"standard",ramadanNight:false};
   const a=calculatePrayerEvents({...point,...options});
   const standard=match?byId(match.id,{...options,catalogProfile:"standard"}):a;
   if(!mapped)assert.deepEqual(a,standard,tag);
   const local=match?byId(match.id,options):a;
   if(!same)assert.deepEqual(byId(gps,options),a,tag);
   const explicit=byId(same?.id??gps,{...options,catalogProfile:"local"});
   if(same)assert.deepEqual(explicit,local,tag);
   const predictions=[a,same?local:a,standard,local,explicit];
   for(const [j,key] of events.entries()){
    if(!fields[j])continue;
    const r=group[j];r.days++;
    const ref=minute(fields[j])-shift;
    const clocks=predictions.map(p=>p[key]);
    const errors=clocks.map(e=>Math.abs((minute(e.time)-ref+2160)%1440-720));
    observed[j]++;
    for(let t=0;t<=3;t++)hits[j][t]+=Number(errors[4]<=t);
    if(!same&&errors[0]>3&&errors[4]<=3){
     assert.ok(method+"/"+key==="jakim/isha" ||
      (method==="tunisia"&&point.id==="INM Gafsa"&&["fajr","maghrib","isha"].includes(key)));
     site.recovered[Number(date.slice(5,7))-1][errors[4]]++;
    }
    inputHash.update(date+"/"+key+"/"+clocks.map(e=>e.utcMinute).join("/")+"\n");
    if(clocks[3].utcMinute!==clocks[2].utcMinute)site.changed[j]++;
    for(const [k,name] of levels.entries()){
     const b=k===3?2:0;
     const c=r[name],v=errors[k],prior=errors[b];
     c.changed+=+(clocks[k].utcMinute!==clocks[b].utcMinute);
     c.worse+=+(v>prior);
     for(let t=0;t<=3;t++){
      c.hits[t]+=+(v<=t);
      c.gained[t]+=+(v<=t&&prior>t);
      c.lost[t]+=+(v>t&&prior<=t);
     }
    }
   }
  }
 }
 for(const [i,r] of group.entries()){
  assert.deepEqual([r.days,...r.archive.hits],original[method][i],method+"/"+r.event);
  assert.equal(r.mappedId.worse,0);
  assert.equal(r.localInput.worse,0);
 }
 results.push({method,locations:m.entries.filter(r=>!dy||["TR","DE"].includes(r.point.countryCode)).length,days:seen.size,sha256:info.sha256,forecast:inputHash.digest("hex"),events:group});
 console.log(method,seen.size);
}
const rows=results.flatMap(m=>m.events);
assert.equal(rows.length,132);
const measured=r=>r.days&&r.type!=="contrast";
const passing=Object.fromEntries(levels.map(k=>[k,empty().map((_,t)=>rows.filter(r=>measured(r)&&r[k].hits[t]*100>=99*r.days).length)]));
const summary={passing,days:results.reduce((a,r)=>a+r.days,0),clocks:rows.reduce((a,r)=>a+r.days,0),scored:rows.filter(measured).length};
console.log(summary);
writeFileSync(dir+"routes67.json",JSON.stringify({summary,levels,sites,results})+"\n");
const csv=["method,event,source_kind,observed,eligible,minutes,archive,exact_id,mapped_point,mapped_id,local_input,id_changes_at_fixed_point,gained_at_fixed_point,lost_at_fixed_point"];
for(const r of rows)for(let t=0;t<4;t++)csv.push([r.method,r.event,r.type,r.days,!!measured(r),t,...levels.map(k=>r[k].hits[t]),r.mappedId.changed,r.mappedId.gained[t],r.mappedId.lost[t]].join(","));
writeFileSync(dir+"routes67.csv",csv.join("\n")+"\n");

// Keep the original day-weighted results. Test for smaller sites hidden by the aggregate.
for(const m of results){
 const series=bySite.filter(s=>s.method===m.method);
 for(const [i,r] of m.events.entries()){
  assert.equal(series.reduce((a,s)=>a+s.observed[i],0),r.days);
  for(let t=0;t<=3;t++)assert.equal(series.reduce((a,s)=>a+s.hits[i][t],0),r.localInput.hits[t]);
 }
}
writeFileSync(dir+"routes147.json",JSON.stringify({events,bySite})+"\n");
const siteCsv=["method,source,country,event,eligible,observed,exact,within_1,within_2,within_3"];
for(const s of bySite)for(const [i,event] of events.entries()){
 const r=results.find(m=>m.method===s.method).events[i];
 assert.ok(!/[",\r\n]/.test(s.source));
 siteCsv.push([s.method,s.source,s.countryCode,event,!!measured(r)&&s.observed[i]>0,s.observed[i],...s.hits[i]].join(","));
}
writeFileSync(dir+"routes147.csv",siteCsv.join("\n")+"\n");
