import {goalMatrix} from "./goal-matrix.mjs";
import {targetProfiles} from "./target-profiles.mjs";
import {readFileSync,writeFileSync} from "node:fs";
import {caveats} from "./method-caveats.mjs";
import {calendars} from "./calendar-sources.mjs";
import {byCode} from "./continent-groups.mjs";
import assert from "node:assert/strict";
const site=new URL("../site/",import.meta.url);
const read=name=>JSON.parse(readFileSync(new URL("calendar/"+name+".json",site)));
const hist=h=>h.map(e=>[Object.values(e).reduce((a,b)=>a+b,0),e[0]??0,(e[-1]??0)+(e[0]??0)+(e[1]??0)]);
const {groups,countries,trials}=read("review/coverage");
// Keep the original study files frozen. Reconcile only the two changed
// cities in the current report, including each clock comparison and CSV.
const dateLine=read("review/date-line");
const dateLineSites={TO:dateLine.sites["3FG7R"],WS:dateLine.sites["7VBM8"]};
function applyDateLine(rows,changes=dateLine.oceania){
 rows.forEach((row,i)=>{
  const {before,after}=changes[i];
  assert.deepEqual(before.slice(1),after.slice(1));
  assert.equal(after[1],after[3]);
  if(changes!==dateLine.oceania)assert.equal(row[1],before[0]);
  row[1]+=after[0]-before[0];
  assert.ok(row[1]<=row[2]);
 });
}
for(const code of ["OC","world"])applyDateLine(groups[code].events);
for(const [code,changes] of Object.entries(dateLineSites))applyDateLine(countries[code].events,changes);
const spring=read("review/first-missing");
const probes=read("review/first-missing-solar");
for(const [year,r] of Object.entries(spring.stats)){
 const days=probes.filter(d=>d.date.startsWith(year));
 assert.equal(days.length,r.checked);
 r.direct=days.filter(d=>d.jpl[0]<0).length;
 r.withheld=days.filter(d=>d.jpl[0]<0&&d.status==="uncertain").length;
 assert.equal(r.direct,r.withheld+r.crossing);
}
const dawnYears=read("review/malaysia-dawn").rows;
const dawnRounding=["historical","district","federal"].flatMap(area=>{
 const rows=dawnYears.filter(r=>(r.year<2027?"historical":r.area==="WLY01"?"federal":"district")===area);
 return ["base","ceiling","nearest","floor","old8"].map(mode=>{
  const sum=field=>rows.reduce((n,r)=>n+r.tests[mode][field],0);
  return {area,mode,n:rows.length*365,within:sum("within"),exact:sum("exact"),lost:sum("lost"),
    early:sum("early"),overMinuteEarly:sum("overMinuteEarly")};
 });
});
const daylight=read("review/daylight");
const twilightSites=read("review/asia-oceania-solar");
assert.deepEqual(twilightSites.map(r=>r.id).sort(),daylight.map(r=>r.id).sort());
const twilightRows=["AS","OC"].flatMap(region=>{
 const sites=twilightSites.filter(r=>r.region===region);
 return [0,1].map(i=>{
  const count=(mode,k)=>sites.reduce((sum,r)=>sum+r[mode][i][k],0);
  const days=count("ordinary","days");
  assert.equal(days+count("seasonal","days")+count("seasonal","missing"),groups[region].days);
  for(const mode of ["midnight","transit","mean"])assert.equal(count(mode,"days"),days);
  return {region,i:i?5:0,days,offset:count("ordinary","offset"),raw:count("ordinary","raw"),
   adjusted:["ordinary","transit","midnight","mean"].map(mode=>count(mode,"matched")),
   missing:count("seasonal","missing"),ceiling:groups[region].days-count("ordinary","conflict"),total:groups[region].days};
 });
});
const eveningTrials=["AS","OC","SHJ5L","BUN4C","78T6L","SXHWY"].map(id=>{
 const rows=daylight.filter(r=>r.region===id||r.id===id);
 const days=rows.reduce((s,d)=>s+d.days,0);
 const within=[0,2,1].map(i=>rows.reduce((s,d)=>s+d.eveningCount[i],0));
 assert.equal(within[0],rows.reduce((s,d)=>s+d.counts[3].near,0));
 return {id,days,within};
});
const daylightRows=["AS","OC"].flatMap(region=>{
 const rows=daylight.filter(r=>r.region===region);
 assert.equal(rows.length,groups[region].locations);
 const days=rows.reduce((n,r)=>n+r.days,0);
 assert.equal(days,groups[region].days);
 const shift=rows.reduce((n,r)=>n+r.intervals.reduce((s,[a,b])=>s+b-a+1,0),0);
 return [0,1,2,3].map(i=>{
  const count=k=>rows.reduce((s,r)=>s+r.counts[i][k],0);
  assert.equal(count("disjoint"),shift+count("residual"));
  return {region,i:i+1,days,shift,near:count("near"),residual:count("residual")};
 });
});
const pointChecks=read("review/table-points");
assert.equal(new Set(pointChecks.map(x=>x.id)).size,groups.world.locations);
const locationStudy=["AS","OC","world"].flatMap(region=>{
 const subset=pointChecks.filter(x=>region==="world"||x.region===region);
 assert.equal(subset.length,groups[region].locations);
 const eligible=subset.filter(x=>x.point);
 const days=eligible.reduce((n,x)=>n+x.days,0);
 return ["base","point","clock","joint","transfer"].map(mode=>({
  id:region+"-"+mode,region,mode,days,available:eligible.length,all:subset.length,
  lost:eligible.reduce((n,x)=>n+x[mode].lost,0),
  events:groups[region].events.map((_,i)=>[days,null,eligible.reduce((n,x)=>n+x[mode].within[i],0)])
 }));
});
const selangor=read("review/selangor-history");
const summitSource=selangor.find(d=>d.id==="zone3-26");
const summit={id:"jugra26",days:summitSource.days,url:summitSource.url,...summitSource.summit};
const consensus=read("review/clock-consensus").regions.map(d=>({...d,id:"peer"+d.id}));
const regional=[...read("review/algeria-year"),...consensus,...read("review/malaysia-points").summary,...read("review/regional"),...selangor,summit,...read("review/morocco-horizons"),...read("review/moscow-spring"),...read("review/moscow-current"),...read("review/moscow-timetable"),...read("review/singapore-timetable"),...read("review/kingston-print"),...read("review/malaysia-years"),...read("review/lisbon"),read("review/previous-night")];
// Pool each authority PDF once. The summit instruction is derived from zone 3.
const annualCalendars=[...read("review/malaysia-years"),...selangor.map(d=>({
 ...d,zone:"SGR0"+d.id[4],year:2000+Number(d.id.slice(-2))
}))];
assert.equal(new Set(annualCalendars.map(d=>d.url)).size,annualCalendars.length);
const malaysiaSummary=["WLY01","WLY02","SGR01","SGR02","SGR03"].map(id=>{
 const series=annualCalendars.filter(d=>d.zone===id).sort((a,b)=>a.year-b.year);
 const first=series[0].year,last=series.at(-1).year;
 const events=Array.from({length:6},()=>[0,0,0]);
 let days=0;
 for(const [i,d] of series.entries()){
   assert.equal(d.year,first+i);
   assert.equal(d.events.length,6);
   days+=d.days;
   d.events.forEach((v,k)=>{
     assert.equal(v[0],d.days);
     v.forEach((n,j)=>events[k][j]+=n);
   });
 }
 return {id,days,events,first,last};
});
const us=read("review/isna-us");
const cross=read("review/isna-crossings");
const office=read("review/mwl-office");
// Pin the 1.4.1 labels for this study so the site builds without a sibling checkout.
const catalogNames=new Map(Object.entries(JSON.parse(readFileSync(new URL("./noon-labels.json",import.meta.url)))));
const noon=read("review/noon-control").filter(r=>r.intervals.some(i=>i[2])).map(r=>{
 const intervals=r.intervals.filter(i=>i[2]);
 const days=Object.entries(r.residuals).reduce((n,[v,count])=>n+(Math.abs(v)>=55?count:0),0);
 assert.equal(days,intervals.reduce((n,[a,b])=>n+(Date.parse(b)-Date.parse(a))/86400000+1,0));
 assert.ok(catalogNames.has(r.id));
 return {id:r.id,name:catalogNames.get(r.id),zone:r.zone,days,intervals};
});
const geometry=read("review/clock-geometry");
const nearby=read("review/nearby-clocks");
const witnesses=nearby.pairs.filter(p=>p.witness);
assert.ok(witnesses.every(p=>byCode[p.country]==="AS"&&p.days===365));
assert.equal(new Set(witnesses.flatMap(p=>p.ids)).size,witnesses.length*2);
const neighbours={eligible:nearby.eligible,total:nearby.pairs.length,
 conflicts:nearby.pairs.filter(p=>p.days===365).length,witnesses};
const clockBounds=["AS","OC"].map(region=>{
 const rows=geometry.filter(r=>byCode[r.country]===region);
 const shifted=rows.filter(r=>r.ahead+r.behind>0);
 const days=rows.reduce((n,r)=>n+r.days,0);
 const conflicts=shifted.reduce((n,r)=>n+r.ahead+r.behind,0);
 const observed=groups[region].events[0][0];
 assert.ok(groups[region].events.every(e=>e[0]===observed));
 const westOnly=shifted.filter(r=>r.zone==="Asia/Hovd").reduce((n,r)=>n+r.ahead+r.behind,0);
 return {region,sites:rows.length,days,affected:shifted.length,conflicts,observed,westOnly};
});
const zones=read("review/zones");
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const row=(id,data,events)=>({id,days:data.days,events});
const tunis=read("review/tunisia-sites");
export function eventReport(labels){
 const signed=read("review/difference-notes");
 assert.deepEqual(Object.keys(signed),Object.keys(calendars));
 assert.deepEqual(Object.keys(caveats),Object.keys(calendars));
 const methods=Object.entries(calendars).map(([id,[type,,,publisher,url,en,tr]])=>{
  const d=read(id);
  const names=(labels[id]??"Diyanet").split(" · ");
  const events=id==="diyanet"?groups.auto.events:hist(d.hist);
  const locations=id==="diyanet"?["Türkiye + Germany","Türkiye + Almanya"]:[en,tr];
  const {days,events:gaps}=signed[id];
  assert.equal(days,id==="diyanet"?groups.auto.days:d.days);
  assert.deepEqual(gaps.map(r=>[r.observed,r.early+r.late]),events.map(([n,,w])=>[n,n-w]));
  const [study,...explanation]=caveats[id];
  const note={study,explanation,gaps,authority:calendars[id][1],institution:calendars[id][2]};
  return {...row(id,id==="diyanet"?groups.auto:d,events),note,type,publisher,url,locations,names:[names[0],names.at(-1)],start:d.start,end:d.end};
 });
 // A printed minute and a rounded independent event more than two
 // minutes apart have disjoint ±1-minute intervals. Treat every other
 // observation optimistically, including those without a geometric test.
 const rawTunis=methods.find(d=>d.id==="tunisia");
 assert.deepEqual(tunis.official.current,rawTunis.events);
 assert.equal(tunis.days,rawTunis.days);
 assert.equal(tunis.official.current[4][2],trials.tunisia.preview);
 const conflicts=[];
 for(const method of methods){
  if(method.type==="contrast"||method.id==="moonsighting")continue;
  const checks=read("review/"+method.id).sample.events;
  for(const [i,[n,w,modelled,verified,disjoint]] of checks.entries()){
    assert.equal(n,method.events[i][0]);
    assert.equal(w,method.events[i][2]);
    assert.ok(disjoint<=verified&&verified<=modelled&&modelled<=n&&w+disjoint<=n);
    if(100*disjoint>n)conflicts.push({id:method.id,i,n,w,verified,disjoint});
  }
 }
 const ontario=read("review/ontario");
 const districts=read("review/selangor-year");
 const selangorCodes=read("review/selangor-codes");
 const jakim27=read("review/jakim-2027").filter(r=>r.zone!=="SGR01");
 for(const {area,code,old,events,reuse} of selangorCodes){
  const district=districts.find(r=>r.id===area);
  assert.deepEqual(district.events,events.map(e=>[365,e[0],e[1]]));
  jakim27.push({zone:code,area,old,trial:events,reuse,ids:area==="klang"?["D2ZTF"]:[]});
 }
 assert.equal(new Set(jakim27.map(r=>r.zone)).size,20);
 const sarawak=read("review/sarawak-2027");
 for(const {zone,trial,pairs,approved} of read("review/jakim-extension")){
  assert.equal(approved,true);
  jakim27.push({zone,area:zone,trial,ids:pairs.map(p=>p.id)});
 }
 for(const r of sarawak){
  const area=jakim27.find(a=>a.zone===r.zone);
  assert.deepEqual(area.ids,[r.id]);
  area.stateZone=r.state;
 }
 assert.equal(new Set(jakim27.map(r=>r.zone)).size,33);
 assert.equal(new Set(jakim27.flatMap(r=>r.ids)).size,29);
 const all27=jakim27.flatMap(r=>r.trial);
 assert.ok(all27.every(c=>c[1]>=362));
 assert.deepEqual([0,1,2,3].map(i=>all27.reduce((n,r)=>n+r[i],0)),[62927,72265,72270,72270]);
 const officialZones=read("review/jakim-direct");
 assert.equal(officialZones.length,12);
 const zoneRows=Object.entries(zones).map(([id,z])=>{
   const official=officialZones.find(d=>d.zone===id);
   assert.equal(official.year,2026);
   assert.equal(official.events.length,6);
   const base=read("review/places").find(d=>d.method==="jakim"&&d.name===id);
   const events=z.profiles.historical.map((n,i)=>{
     assert.equal(base.events[i][2]+z.gained[i],n);
     assert.deepEqual(official.events[i],{same:365,exact:z.exact[i],within:n});
     return [365,z.exact[i],n];
   });
   return {...row(id,{days:365},events),city:z.city,baseline:base.events};
 });
 const fasting=Object.values(read("review/iftar"));
 const doha=read("review/doha");
 const previews=[
  row("doha",{days:90},doha.development.events),
  row("dohaControl",{days:29},doha.holdout.events),
  row("iftar",{days:1095},keys.map((_,i)=>[0,1,2].map(j=>fasting.slice(1).reduce((n,r)=>n+r.events[i][j],0)))),
  row("iftarControl",{days:366},fasting[0].events),
  row("singapore",read("singapore"),hist(read("singapore").upward)),
  row("jakim",{days:4380},keys.map((_,i)=>[4380,zoneRows.reduce((s,z)=>s+z.events[i][1],0),zoneRows.reduce((s,z)=>s+z.events[i][2],0)])),

  row("london",{days:365},hist(read("moonsighting").method2)),
  row("sydney",{days:365},hist(read("review/moonsighting-clocks").sydney.verified.profile)),
  row("polar",{days:7665},read("moonsighting-polar").annual.map(e=>[e.n,null,e.preview])),
 ];
 const american=[row(us.id,us,us.events)];
 const londonOffice=[row("mwl-office",{days:31},office.events),row("southall-office",{days:31},office.southall)];
 const ocean=[["nj25",cross.prior],["nj26",us.events],["nj27",cross.events]].flatMap(([id,events])=>[
   row(id,us,events),...[45,55].map(s=>row(id+"-"+s,us,events.map((e,i)=>i===3?cross[id]["limit"+s].events:e)))
 ]);
 const sensitivity=[row("usAsr",us,keys.map((_,i)=>i===3?us.midnightAsr:i===0?us.mirror:[0,0,0]))];
 const areas=["TR","EU","US","americas","NA","SA","AS","AF","OC","world"].map(id=>["TR","US"].includes(id)?countries[id]:groups[id]);
 const malaysiaCatalog=read("review/malaysia-catalog").map(r=>({...r,id:r.zone,days:365}));
 const kedahAsr=read("review/kedah-asr").map(r=>({...r,id:r.zone+"-"+r.year,days:r.trial[0],events:keys.map((_,i)=>i===3?r.trial:[0,0,0])}));
 const kedah=read("review/kedah").map(r=>({...r,id:r.zone+"-"+r.year,events:r.trial}));
 const kingColumns=read("review/kingston-columns");
 kingColumns.horizon=read("review/kingston-horizon");
 kingColumns.rolling=read("review/kingston-rolling");
 kingColumns.free=read("review/kingston-free");
 const dawnRows=(rows,k)=>rows.map(r=>({...r,id:r.id??r.year,events:keys.map((_,i)=>i===0?r[k]:[0,0,0])}));
 const kingWeeks=dawnRows(kingColumns.weeks,"transition"),kingAnnual=dawnRows(kingColumns.annual,"candidate");
 const kingSheets=kingColumns.sheets;
 kingColumns.points=read("review/kingston-location");
 kingColumns.delay=read("review/kingston-delay");
 const kingDelay=[{id:"Kingston-2026",days:365,events:kingColumns.delay.events.map(r=>[365,r.exact,r.within])}];
 const records=["scope,id,event,within_1,observed,exact,needed_for_99,additional_needed,status,locations,catalog,location_days,missing_days"];
 for(const [scope,rows] of Object.entries({kingDelay,kingWeeks,kingAnnual,kingSheets,malaysiaCatalog,kedah,kedahAsr,londonOffice,ocean,locationStudy,american,ontario,sensitivity,district:districts,malaysiaSummary,regional,regionalBaseline:regional.map(d=>({...d,events:d.baseline})),method:methods,preview:previews,zone:zoneRows,region:Object.values(groups),country:Object.values(countries)})){
  for(const d of rows)d.events.forEach(([n,x,w],i)=>{
   if((scope==="kingWeeks"||scope==="kingAnnual")&&i!==0)return;
   if(scope==="kedahAsr"&&i!==3)return;
   assert.ok(w<=n&&w>=0&&n<=d.days);
   const target=Math.ceil(n*99/100);
   const status=!n?"missing":["regional","kingDelay","kingWeeks","kingAnnual","kingSheets","malaysiaCatalog","kedah","kedahAsr","malaysiaSummary","sensitivity","district","locationStudy","ocean","londonOffice"].includes(scope)?"diagnostic":d.type==="contrast"?"contrast":w>=target?"met":"below";
   records.push([scope,d.id??d.code,keys[i],w,n,x,n?target:"",n?Math.max(0,target-w):"",status,d.code?d.locations:"",d.catalog,d.days,d.missing].join(","));
  });
 }
 const boundaries=["method,event,observed,within_1,verified,disjoint,upper_bound_count",
  ...conflicts.map(c=>[c.id,keys[c.i],c.n,c.w,c.verified,c.disjoint,c.n-c.disjoint].join(","))];
 writeFileSync(new URL("calendar/review/bounds.csv",site),boundaries.join("\n")+"\n");
 const kingstonPrecision=read("review/kingston-precision").filter(r=>r.key==="dual");
 const epochs=read("review/kingston-epochs")["2026"];
 const kingstonEpochs=["moving-up","reflected-up","end-up","evening-up","midnight-up"].map(k=>epochs[k]);
 const tolerance=read("review/tolerance");
 for(const code of ["OC","world"])applyDateLine(tolerance.regions[code]);
 for(const [code,changes] of Object.entries(dateLineSites))applyDateLine(tolerance.country[code],changes);
 for(const d of methods)assert.deepEqual(tolerance.methods[d.id].map(r=>r.slice(0,3)),d.events,d.id);
 for(const d of areas)assert.deepEqual((tolerance.regions[d.code]??tolerance.country[d.code]).map(r=>r.slice(0,3)),d.events,d.code);
 for(const d of Object.values(countries))assert.deepEqual(tolerance.country[d.code].map(r=>r.slice(0,3)),d.events,d.code);
 const firstNoon=read("review/first-noon");
 for(const [region,d] of Object.entries(firstNoon.summary)){
  const prev=regional.find(r=>r.id===region+"Control");
  assert.equal(prev.days,d.days);
  for(const [kind,bins] of [["baseline",d.raw],["events",d.trial]]){
   assert.deepEqual(prev[kind],bins[1].map((w,i)=>[d.days,bins[0][i],w]));
  }
 }
 const verifiedClocks=read("review/verified-clocks");
 const annualClocks=read("review/annual-clock-refresh");
 for(const study of [annualClocks,verifiedClocks]){
  study.byScope={country:[],regions:[]};
  const touched=new Set(study.sites.map(s=>s.country));
  for(const [code,summary] of Object.entries(study.summary)){
   const scope=touched.has(code)?"country":"regions";
   assert.ok(!(scope==="country"&&Object.hasOwn(tolerance.regions,code)), "Ambiguous clock summary "+code);
   const original=tolerance[scope][code];
   for(const rows of [summary.current,summary.archive,summary.verified,summary.raw].filter(Boolean))
   {
    assert.deepEqual(rows.map(r=>r[0]),original.map(r=>r[0]));
    if(code==="OC"||code==="world")applyDateLine(rows);
   }
   study.byScope[scope].push(code);
  }
 }
 assert.deepEqual(verifiedClocks.summary.OC.verified.map(r=>r[1]),dateLine.oceania.map(r=>r.after[0]));
 const places=read("review/places");
 const transitionCoverage=read("review/district-coverage");
 const {before,after}=transitionCoverage.pair;
 const district=places.filter(p=>p.method==="diyanet"&&p.code===before.code&&p.name===before.city);
 assert.equal(district.length,1);
 assert.equal(before.id,after.id);
 assert.deepEqual(district[0].events.map((c,i)=>[...c.slice(1),...district[0].windows[i]]),before.original);
 district[0].districtKey=before.id;
 for(const [code,changes] of Object.entries(dateLineSites)){
  const matches=places.filter(p=>p.method==="diyanet"&&p.code===code);
  assert.equal(matches.length,1);
  applyDateLine(matches[0].events,changes);
 }
 for(const r of verifiedClocks.sites){
  const d=places[r.index];
  assert.equal(d.method,"diyanet");
  assert.equal(d.name,r.city);
  assert.deepEqual(r.raw,d.events.map((c,i)=>[...c,...d.windows[i]]));
  d.clockId=r.id;
 }
 const data={
  makkahYear:read("review/umm45"),
  portugalYears:read("review/west45"),
  karachiPosters:read("review/shadow45"),
  adrarYear:read("review/adrar-check"),
  gulfYears:read("review/gulf-years"),
  goalMatrix:goalMatrix(tolerance.methods),targetAudit:targetProfiles(),
  moh55:read("review/moh55"),umm55:read("review/umm55"),kuwait55:read("review/kuwait55"),egypt55:read("review/egypt55"),dubai55:read("review/dubai55"),
  scope54:read("review/scope54"),london54:read("review/london54"),moscow54:read("review/moscow54"),
  jordan53:read("review/jordan53"),amman53:read("review/amman53"),moscow53:read("review/moscow53"),
  mwl51:read("review/mwl51"),mwl114:read("review/mwl114"),mwl115:((r)=>({modes:r.modes,total:r.total}))(read("review/mwl115")),belgium51:read("review/belgium51"),france51:read("review/france51"),london51:read("review/london51"),russia51:read("review/russia51"),jordan51:read("review/jordan51"),
  france48:read("review/france48"),indonesia48:read("review/indonesia48"),mwl96:read("review/mwl96"),mwl95:read("review/mwl95"),mwl48:read("review/mwl48"),
  return63:read("review/return63"),
  world62:[1,2,3].map(t=>{
   const {groups,completePairs,exceptions,extended,keys}=read("review/world62"+(t===1?"":"-"+t));
   const trial=read("review/return63");
   const misses=exceptions.flatMap(site=>{
    const polar=extended.find(x=>x.id===site.id);
    return keys.flatMap((key,i)=>{
     const days=polar?.days[i]??site.days;
     const reviewed=(polar??site).reviewed[i],moving=(polar??site).moving[i];
     if(days===365&&reviewed>=362&&moving>=362)return [];
     const selected=i===0?(trial.changed.find(s=>s.id===site.id)?.selected[t]??moving):moving;
     return [{city:site.city.split(" · ")[0],id:site.id,i,days,reviewed,moving,selected,region:site.region,code:site.code}];
    });
   });
   assert.equal(misses.filter(r=>r.days===365&&r.reviewed<362).length,completePairs.world.reviewed);
   assert.equal(misses.filter(r=>r.days===365&&r.moving<362).length,completePairs.world.moving);
   const regions=Object.fromEntries(["world","EU","AS","OC","AF","NA","SA","DE"].map(region=>{
    const g=groups[region];
    const totals=completePairs[region]??{n:g.full*6,missing:0,...Object.fromEntries(["printed","reviewed","moving"].map(k=>[k,g[k].below.reduce((a,b)=>a+b)]))};
    const selected=misses.filter(r=>r.days===365&&r.selected<362&&(region==="world"||r.region===region||region==="DE"&&r.code==="DE")).length;
    if(region==="world")assert.equal(selected,trial.pairs[t][2]);
    return [region,{...totals,selected}];
   }));
   return {regions,misses};
  }),
  munich62:((r)=>[r.months[0],r.annual,r.transfer].map(g=>({id:g.id,days:g.days,
    standard:g.scores.standard.hits,candidate:g.scores.candidate.hits})))(read("review/mwl62")),
  september72:read("review/september72").rows,aug71:read("review/aug71").rows,winter71:read("review/winter71").rows,southall71:read("review/southall71").rows,
  moscow137:read("review/moscow137").years,
  moscow136:read("review/moscow136").years,moscow135:read("review/moscow135"),moscow134:read("review/moscow134").years,moscow134Year:read("review/moscow134-year"),moscowYear:read("review/moscow127-year"),moscow127:read("review/moscow127"),moscow116:read("review/moscow116"),moscow110:read("review/moscow110"),moscow101:read("review/moscow101"),
  moscow90:read("review/moscow90"),
  moscow61:read("review/moscow61"),
  gafsa48:read("review/gafsa48"),kelantan48:read("review/kelantan48"),jordan48:read("review/jordan48"),
  profileChecks:read("review/profile-checks48"),
  qatar50:read("review/qatar50"),qatar49:read("review/qatar49"),qatar48:read("review/qatar48"),
  russia48:read("review/russia48"),morocco48:read("review/morocco48"),karachi131:read("review/karachi131"),karachi126:read("review/karachi126"),karachi146:read("review/karachi146"),karachi145:read("review/karachi145"),dawat126:read("review/karachi145-sweep"),karachi125:read("review/karachi125"),karachiPair:read("review/karachi125-pair"),karachi93:read("review/karachi93"),karachiControl:read("review/karachi48"),
  points69:read("review/points69").data,
  marl148:read("review/marl148"),
  routes147:read("review/routes147").bySite,
  routes67:((r)=>({passing:r.summary.passing,rows:r.results.flatMap(m=>m.events).filter(e=>e.mappedId.changed||e.mappedPoint.changed||e.localInput.changed)}))(read("review/routes67")),
  atlanta67:((r)=>[r.declared.mosque,r.other.mosque].map(({days,base,plusFive})=>({days,base,plusFive})))(read("review/mwl67")),
  gulf67:read("review/gulf67").samples,sunrise67:read("review/sunrise67"),
  kelantan66:read("review/kelantan66"),dip66:read("review/dip66").blocks,
  kelantan109:read("review/kelantan109"),kelantan102:read("review/kelantan102"),kelantanSwap:read("review/kelantan-swap102"),
  kelantan98:read("review/kelantan98"),kelantan97:read("review/kelantan97"),kelantan91:read("review/kelantan91"),
  moon121:read("review/moon121-sweep").rows.filter(r=>r.moonsightingProfile==="general-standard"),
  moon120:read("review/moon120").filter(r=>r.madhab==="standard"&&r.changes.length),
  moon119:read("review/moon119").filter(r=>r.madhab==="standard"&&r.changes.length),
  moon118:read("review/moon118").filter(r=>r.madhab==="standard"&&r.changes.length),
  moon108:read("review/moon108").rows.filter(r=>r.madhab==="standard"&&r.changes.length),moon107:read("review/moon107").rows.filter(r=>r.madhab==="standard"&&r.changed),moon106:read("review/moon106"),moon105:read("review/moon105"),moon104:read("review/moon104"),gafsa122:read("review/gafsa122"),gafsa103:read("review/gafsa103"),inm89:read("review/inm89"),moon112:read("review/moon112"),moon99:read("review/moon99"),moon88:read("review/moon88"),moon86:read("review/moon86"),moon85:read("review/moon85"),kelantan87:read("review/kelantan87"),kelantan84:read("review/kelantan84"),kelantan83:read("review/kelantan83"),london143:read("review/london143"),london82:read("review/london82"),atlas81:read("review/atlas81"),marl80:read("review/marl80"),doha79:read("review/doha79"),moscow77:read("review/moscow77"),moscow76:read("review/moscow76"),isna76:read("review/isna76"),
  amman92:read("review/amman92"),
  amman75:read("review/amman75"),amman113:read("review/amman113"),amman141:read("review/amman141"),amman142:read("review/amman142"),amman129:read("review/amman129"),amman124:read("review/amman124"),
  winter74:read("review/winter74").rows.map(({misses,...row})=>row),moon70:read("review/moon70"),moon73:read("review/moon73").rows,
  moon149:read("review/moon149"),
  moon140:read("review/moon140"),moon130:read("review/moon130"),moon123:read("review/moon123"),moon65:read("review/moon65"),
  moonProfiles48:read("review/moon48"),iran132:read("review/iran132").totals,iran94:read("review/iran94"),iranControl:read("review/iran48"),gulf144:read("review/gulf144"),gulf133:read("review/gulf133"),gulf117:read("review/gulf117"),gulf100:read("review/gulf100"),gulfControl:read("review/gulf48"),
  localCatalog:read("review/local47"),yearChecks:read("review/years47"),moroccoSeasons:read("review/morocco47"),
  cairoYear:read("review/season45"),
  regionalTransfer:read("review/regions45"),additionalSources:read("review/sources45"),
  moroccoStations:read("review/ma45"),moonTransfer:read("review/msc45"),singaporeShadow:read("review/sg45"),
  transitionDates:read("review/transition-dates"),africaHistory:read("review/africa45"),
  austinTransfer:read("review/isna45"),labuan2018:read("review/malaysia45"),
  longitudeWindow:read("review/longitude-window"),januaryGeometry:read("review/january-geometry"),polarCells:read("review/polar-cells"),autumnDawn:read("review/autumn-dawn"),autumnYears:read("review/autumn-years"),distanceConsensus:read("review/distance-consensus"),sgrRamadan:read("review/selangor-ramadan"),sameDayIsna:read("review/isna-same-day"),singaporeWindow:read("review/singapore-date-window"),conflictWindows:read("review/combined-conflicts"),sgrDigits:read("review/selangor-digits"),moonDateLine:read("review/moonsighting-date-line"),dateLine,selangorRiseOnly:read("review/selangor-rise-only"),clockIdentity:read("review/clock-identities"),canada:{...read("review/canada-calendar").years,...read("review/yellowknife").years},selangorMinute:read("review/selangor-minute"),federalEarly:read("review/federal-early"),malaysia18:read("review/malaysia-2018"),marl:read("review/marl-hamm").models.default,malaysia19:[...read("review/malaysia-2019"),read("review/labuan-2019")],malaysiaNoon:read("review/malaysia-noon"),klRise:read("review/kl-rise"),isnaDate:read("review/isna-date-control"),newark:read("review/newark-isna"),tangentWeight:read("review/tangent-weight"),twilightInspection:read("review/twilight-inspection"),askeran:read("review/askeran-comparison"),austin24:read("review/austin-isna24"),raub:read("review/selangor-raub"),pingxiangMap:read("review/pingxiang-map"),chinaTransit:read("review/china-transit"),transitionCoverage,sgrDuration:read("review/selangor-duration"),kulim:read("review/kulim").filter(r=>r.zone==="KDH05").sort((a,b)=>a.year-b.year),kedahCity:read("review/kedah-city"),prayVersions:read("review/praytimes-versions"),kedahMonthly:read("review/kedah-monthly").filter(r=>r.digest).sort((a,b)=>a.year-b.year),tracy:read("review/tracy"),catalogHistory:read("review/malaysia-catalog-history"),federal:read("review/malaysia-federal"),asrEpochs:read("review/asr-epochs"),catalog25:read("review/malaysia-catalog25"),isnaPrior:read("review/isna-prior"),jointTransition:read("review/combined-current"),sgrPaired:read("review/selangor-paired"),profileControls:read("review/profile-controls"),limits:read("review/isna-limits"),noons:read("review/three-noons"),sgrSensitivity:read("review/selangor-sensitivity"),transfer:read("review/transfer"),moving:read("review/moving-current"),extra25:read("review/malaysia-extra25"),controls:read("review/seasonal-controls"),annual25:read("review/malaysia-annual25"),additional:read("review/additional-calendars"),combinedForecast:read("review/combined-forecast"),austinMarch:read("review/austin-march"),altai:read("review/altai-reference"),myEdges:read("review/selangor-boundaries"),myCrossings:read("review/selangor-crossings"),africaPoints:read("review/africa-points"),africaSolar:read("review/africa-solar"),springIndependent:read("review/spring-independent"),springWeek:read("review/spring-week"),printedWeek:read("review/printed-week"),printedSolar:read("review/printed-week-solar"),verifiedClocks,ditibRelay:read("review/ditib-relay"),returnGlobal:read("review/return-global"),combinedNoon:read("review/combined-noon"),jakimReplay:read("review/jakim-region-replay"),austin:read("review/austin-isna"),twilightWeek:read("review/twilight-week"),tunisiaMixed:read("review/tunisia-mixed"),tunisiaYears:read("review/tunisia-years"),mwlAthens:read("review/mwl-athens"),londonUnified:read("review/london-unified").results,minneapolis:read("review/minneapolis"),klyuchi:read("review/klyuchi").points,fractions:read("review/dawn-fraction").trials.map(({mode,world,AS,sites})=>({mode,world,AS,local:sites["9QUML"]})),spring,perlis:read("review/perlis"),jakim27,clockJumps:read("review/clock-jumps"),annualClocks,precision:read("review/coordinate-precision"),indexedClocks:read("review/indexed-clocks"),south:read("review/southern-twilight"),dawnInspection:read("review/dawn-inspection"),returningDawn:read("review/returning-dawn-jpl"),kelantanIntervals:read("review/kelantan-intervals"),my27:read("review/malaysia-catalog-2027"),moonAsr:read("review/moonsighting-asr"),moonClocks:read("review/moonsighting-clocks"),moonWorld:read("review/moonsighting-world"),moonBoundary:read("review/moonsighting-boundary"),ammanMonth:read("review/amman-month"),ammanWindows:read("review/amman-window"),moroccoSelective:read("review/morocco-selective"),moroccoCatalog:read("review/morocco-catalog"),moroccoGuard:["guard","extra"].map(k=>read("review/morocco-"+k).windowStats[0]),dohaWindows:read("review/doha-windows"),firstNoon,kelantan:read("review/kelantan-window"),kelantanYears:read("review/kelantan-years").map(({zone,year,days,events,other,periods})=>({zone,year,days,events,other,periods})),tolerance,twilightRows,kingColumns,malaysiaCatalog,kedah,kedahAsr,kingstonPrecision,kingstonEpochs,tunis,singaporeNoon:read("review/singapore-noon"),malaysiaSummary,lastDawnTrials:read("review/last-dawn-jpl").trials.map(({mode,events,AS,OC})=>({mode,events,AS,OC})),eveningTrials,daylightRows,pingxiang:read("review/pingxiang"),dawnAngles:read("review/dawn-angles"),dawnRounding,londonOffice,ocean,locationStudy,neighbours,clockBounds,ontario,districts,conflicts,noon,american,sensitivity,regional,places,methods,previews,zoneRows,areas,countries:Object.values(countries).map(b=>({...b,region:byCode[b.code]}))};
 writeFileSync(new URL("calendar/review/events.csv",site),records.join("\n")+"\n");
 writeFileSync(new URL("research-data.js",site),"// Generated by research/event-report.mjs\nconst reportData = "+JSON.stringify(data)+";\n");
}
