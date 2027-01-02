import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL("../site/"+path,import.meta.url),"utf8");
const data=JSON.parse(read("research-data.js").split("const reportData = ")[1].trim().replace(/;$/,""));
test("All 132 pairs retain their source scope, thresholds and counts",()=>{
 const csv=read("calendar/review/goal-matrix.csv").trim().split("\n").slice(1);
 const rows=data.goalMatrix;
 assert.equal(rows.length,132);
 assert.equal(new Set(rows.map(r=>r.id+"."+r.event)).size,132);
 assert.equal(csv.length,132);
 const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
 for(const [i,r] of rows.entries()){
  const counts=[r.n,r.exact,r.one,r.two,r.three];
  assert.deepEqual(counts,data.tolerance.methods[r.id][keys.indexOf(r.event)]);
  const target=r.n&&r.type!=="contrast"?Math.ceil(99*r.n/100):null;
  assert.equal(r.gap,target?Math.max(0,target-r.three):null);
  assert.equal(csv[i],[r.id,r.event,r.type,...counts,target,r.gap,r.status].join(","));
 }
 assert.deepEqual(["within","below","missing","incompatible"].map(k=>rows.filter(r=>r.status===k).length),[107,16,3,6]);
 assert.ok(rows.filter(r=>r.id==="gulf").every(r=>r.status==="incompatible"));
 assert.deepEqual(rows.filter(r=>r.status==="missing").map(r=>r.id+"."+r.event),["karachi.dhuhr","tehran.asr","tehran.isha"]);
});
test("Separate research results never overwrite primary sample clocks",()=>{
 const sources={karachiControl:"karachi48",iranControl:"iran48",gulfControl:"gulf48",moonProfiles48:"moon48"};
 for(const study of ["france48","indonesia48","mwl48","gafsa48","kelantan48","jordan48","qatar48","qatar49","qatar50","russia48","morocco48"])
  sources[study]=study;
 for(const [k,name] of Object.entries(sources))
  assert.deepEqual(data[k],JSON.parse(read("calendar/review/"+name+".json")));
});
test("Research links have unique study and table targets",()=>{
 const source=read("research.js");
 const ids=[...source.matchAll(/ id="([a-zA-Z0-9_-]+)"/g)].map(m=>m[1]);
 assert.deepEqual(ids.filter((id,i)=>ids.indexOf(id)!==i),[]);
 for(const id of ["moscowSpring","moscowTransfer","karachiNoon","iranControl","indonesiaCities","gafsaCatalog","habousJanuary","jeliZone","minhajLondon","dohaCatalog","franceMosques","moonRounding","ammanCombined","gulfControl"]){
  assert.ok(ids.includes(id)&&ids.includes(id+"Table"),id);
 }
});
test("Profile checks retain each original denominator and distinguish catalog IDs from opt-ins",()=>{
 const checked=JSON.parse(read("calendar/review/profile-checks48.json"));
 assert.deepEqual(checked,data.profileChecks);
 const wins={catalog:[],explicit:[],trial:[]};
 for(const r of data.goalMatrix){
  const check=checked[r.id]?.find(c=>c.key===r.event);
  if(check){
   assert.deepEqual([check.n,...check.base],[r.n,r.exact,r.one,r.two,r.three]);
   assert.deepEqual(check.profile,check.base.map((n,i)=>n+check.gained[i]-check.lost[i]));
   assert.deepEqual(check.lost,r.id==="moonsighting"&&r.event==="isha"?[4,0,0,0]:r.id==="mwl"&&r.event==="asr"?[20,0,0,0]:[0,0,0,0]);
   assert.ok(100*check.profile[3]>=99*r.n);
  }
  if(r.status!=="below")continue;
  assert.ok(check);
  const mode=["mwl","jordan"].includes(r.id)?"trial":["qatar","tunisia","morocco"].includes(r.id)?"catalog":"explicit";
  wins[mode].push(r.id+"."+r.event);
 }
 assert.deepEqual(wins.catalog,["qatar.maghrib","qatar.isha","tunisia.fajr","tunisia.maghrib","tunisia.isha","morocco.sunrise"]);
 assert.deepEqual(wins.explicit,["russia.fajr","moonsighting.dhuhr","moonsighting.maghrib","moonsighting.isha","jakim.isha"]);
 assert.deepEqual(wins.trial,["mwl.fajr","mwl.sunrise","mwl.dhuhr","mwl.isha","jordan.sunrise"]);
});

test("Historical and local controls keep separate sources, denominators and displacements",()=>{
 for(const id of ["mwl51","belgium51","france51","london51","russia51","jordan51","amman53","jordan53","moscow53"])
  assert.deepEqual(data[id],JSON.parse(read("calendar/review/"+id+".json")));
 const regions=Object.values({...data.mwl51.regions,...data.belgium51.regions,...data.france51.regions});
 assert.equal(regions.reduce((n,r)=>n+r.cities.length,0),88);
 assert.equal(regions.reduce((n,r)=>n+r.days,0),32058);
 assert.deepEqual(data.mwl51.keys.map((_,i)=>regions.reduce((n,r)=>n+r.total[i].lost[3],0)),[19,0,0,0,0,43]);
 assert.ok(regions.every(r=>100*r.total[5].trial[3]<99*r.total[5].n));
 for(const [method,id] of [["mwl","mwlHistory"],["mwl","londonOffice"],["jordan","ammanIftaa"],["russia","moscow2024"],["russia","moscowMay"],["jordan","ammanEditions"]]){
  assert.ok(read("methods/"+method+".html").includes("#"+id+'"'));
  assert.equal(read("research.js").split('id="'+id+'"').length,2);
 }
});

test("Every primary sample splits into distinct sites and calendar quarters without losing a clock",()=>{
 const csv=read("calendar/review/scope54.csv").trim().split("\n").slice(1);
 assert.equal(csv.length,132);
 assert.deepEqual(data.scope54,JSON.parse(read("calendar/review/scope54.json")));
 const total=rows=>rows.reduce((s,a)=>s.map((v,k)=>v+a[k]),[0,0,0,0,0]);
 let few=0;
 const hidden=[];
 for(const [i,pair] of data.goalMatrix.entries()){
  const r=data.scope54[pair.id].find(s=>s.key===pair.event);
  assert.deepEqual(r.total,[pair.n,pair.exact,pair.one,pair.two,pair.three]);
  assert.ok(r.dates<=pair.n);
  assert.equal(!r.dates,pair.status==="missing");
  assert.deepEqual(total(Object.values(r.sites)),r.total);
  assert.deepEqual(total(Object.values(r.quarters)),r.total);
  for(const [id,q] of Object.entries(r.bySite))assert.deepEqual(total(Object.values(q)),r.sites[id]);
  for(const [q,a] of Object.entries(r.quarters))assert.deepEqual(total(Object.values(r.bySite).map(v=>v[q]).filter(Boolean)),a);
  const below=v=>v[4]*100<v[0]*99;
  const sites=Object.values(r.sites),parts=Object.values(r.bySite);
  const score=!["missing","incompatible"].includes(pair.status);
  const covered=parts.filter(s=>new Set(Object.keys(s).map(q=>q.slice(-1))).size===4).length;
  assert.equal(csv[i],[pair.id,pair.event,pair.type,pair.n,pair.three,r.dates,r.first,r.last,sites.length,Object.keys(r.quarters).length,covered,
    score?sites.filter(below).length:null,score?parts.flatMap(Object.values).filter(below).length:null].join(","));
  if(pair.status==="within"){
   if(r.dates<100)few++;
   for(const [id,values] of Object.entries(r.bySite)){
    if(Object.values(values).some(below))hidden.push([pair.id,pair.event,id,r.sites[id][4]]);
   }
  }
 }
 assert.equal(few,58);
 assert.deepEqual(hidden,[["diyanet","fajr","U3YA6",240],["diyanet","isha","U3YA6",260]]);
 for(const [id,method,key] of [["london2025","mwl","london54"],["moscow2022","russia","moscow54"]]){
  assert.deepEqual(data[key],JSON.parse(read("calendar/review/"+key+".json")));
  assert.ok(read("methods/"+method+".html").includes("#"+id+'"'));
 }
});

test("Saudi, Egyptian, Kuwaiti and Dubai calendars stay separate from the primary samples",()=>{
 for(const [method,anchor,name] of [["umm-al-qura","saudi1448","umm55"],["umm-al-qura","saudi1444","moh55"],
  ["egypt","egyptOutside","egypt55"],["kuwait","kuwaitWinter","kuwait55"],["dubai","dubaiIndex","dubai55"]]){
  assert.deepEqual(data[name],JSON.parse(read("calendar/review/"+name+".json")));
  assert.ok(read("methods/"+method+".html").includes("#"+anchor+'"'));
  assert.ok(read("research.js").includes('id="'+anchor+'Table"'));
 }
 assert.equal(data.umm55.total.days,1420);
 assert.equal(data.moh55.total.regular[1],null);
 assert.equal(data.dubai55.misses.filter(r=>Math.abs(r.delta)>3).length,5);
 assert.equal(data.kuwait55.dated.length,2);
 assert.equal(data.egypt55.rows.reduce((a,r)=>a+r.days,0),122);
});
