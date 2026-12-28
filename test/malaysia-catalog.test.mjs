import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {calculateJakimCatalogTrial as calc, calculateJakimHistoricalZone as historical} from "../dist/index.js";
import places from "../research/calculator-cities.json" with {type:"json"};
import ids from "../research/malaysia-ids.json" with {type:"json"};
import pins from "../research/malaysia-2026-digests.json" with {type:"json"};
const file=name=>readFileSync(new URL("../site/"+name,import.meta.url),"utf8");
const review=name=>JSON.parse(file("calendar/review/"+name+".json"));
const rows=review("malaysia-catalog");
const sum=(values,key)=>values.reduce((n,r)=>n+r[key],0);
test("Malaysia 2026 closed trial agrees with historical and browser results",()=>{
 const browser=runInNewContext(file("engine.js")+"\nAzanAir");
 const group=rows.filter(r=>r.trial).flatMap(r=>r.group);
 assert.deepEqual([group.length,sum(group,"gained"),sum(group,"lost"),sum(group,"exactLost")],[29,17451,0,1028]);
 for(const g of group){
  const location=places.find(p=>p.id===g.id);
  const zone=ids[g.id].zone;
  for(let i=1;i<=365;i++){
   const date=new Date(Date.UTC(2026,0,i)).toISOString().slice(0,10);
   const result=calc({location,date});
   assert.deepEqual(result,{zone,events:historical({date,zone})});
   assert.equal(JSON.stringify(browser.calculateJakimCatalogTrial({location,date})),JSON.stringify(result));
  }
 }
 const location=places.find(p=>p.id==="5U7J7");
 for(const date of ["2025-01-01","2027-01-01","2026-02-29","2026-13-01"])assert.throws(()=>calc({location,date}));
 for(const change of [{id:"__proto__"},{id:"365FH"},{id:"5AHSG"},{id:"XN98D"},{countryCode:"SG"},{latitude:3},{longitude:101},{timezone:"Asia/Kuching"}])
  assert.throws(()=>calc({location:{...location,...change},date:"2026-01-01"}));
});
test("Malaysia archive matches prior controls and keeps all exclusions visible",()=>{
 assert.equal(new Set(rows.map(r=>r.zone)).size,29);
 assert.deepEqual(rows.flatMap(r=>r.group.map(g=>g.id)).sort(),Object.keys(ids).sort());
 for(const prior of review("jakim-direct"))assert.equal(pins[prior.zone],prior.sha256);
 for(const r of rows){
  assert.equal(pins[r.zone],r.digest);
  for(const g of r.group)assert.deepEqual(ids[g.id],{zone:r.zone,district:g.district});
  assert.equal(r.trial,!["KDH02","KDH05"].includes(r.zone));
  assert.equal(r.misses.length,({KDH02:22,KDH05:29})[r.zone]??0);
  assert.equal(sum(r.geometry,2),2190);
  assert.equal(sum(r.events,2),2190-r.misses.length);
  assert.deepEqual(r.stateDifferences,r.zone==="SGR03"?[12,13,14].map(i=>["2026-09-"+i,"asr",1]):[]);
 }
 assert.equal(sum(rows.flatMap(r=>r.events),1),57035);
 assert.equal(sum(rows.filter(r=>r.trial).flatMap(r=>r.events),1),54200);
 const k=review("kedah");
 assert.deepEqual([k.length,sum(k,"fixed"),sum(k,"gained"),sum(k,"lost"),sum(k,"exactLost")],[4,8460,155,0,415]);
 for(const r of k){
  assert.equal(r.calibration,13);
  assert.equal(r.days+r.calibration,r.year===2024?366:365);
  assert.equal(sum(r.trial,2),6*r.days);
  assert.deepEqual(r.exceptions,[]);
 }
});
test("Kedah Asr uses two astronomical models and retains the two April regressions",()=>{
 const rows=review("kedah-asr");
 assert.equal(rows.length,7);
 for(const r of rows)assert.deepEqual(r.trial,r.engine);
 assert.deepEqual(rows.flatMap(r=>r.misses),[["2024-04-11",1,2],["2024-04-18",1,2]]);
 assert.deepEqual([sum(rows,"gained"),sum(rows,"lost"),sum(rows,"exactLost")],[170,2,111]);
 const control=rows.filter(r=>r.control);
 assert.deepEqual(control.map(r=>r.zone),["KDH03","KDH04","KDH06"]);
 assert.equal(sum(control.map(r=>r.trial),2),1095);
});
test("2027 catalog trial requires matching district, identity, point, year and time zone",async()=>{
 const {calculateJakim2027CatalogTrial:catalog27,calculateJakim2027Trial:area27}=await import("../dist/index.js");
 const browser=runInNewContext(file("engine.js")+"\nAzanAir");
 const records=review("malaysia-catalog-2027");
 assert.deepEqual(records.map(r=>[r.id,r.area]),[["5U7J7","WLY01"],["SLKGC","WLY02"],["D2ZTF","klang"]]);
 for(const {id,area,baseline,trial,lost,gained} of records){
   const location=places.find(p=>p.id===id);
   for(let i=1;i<=365;i++){
     const date=new Date(Date.UTC(2027,0,i)).toISOString().slice(0,10);
     const result=catalog27({location,date});
     assert.deepEqual(result,{area,events:area27({date,area})});
     assert.equal(JSON.stringify(browser.calculateJakim2027CatalogTrial({location,date})),JSON.stringify(result));
   }
   for(const date of ["2026-03-15","2027-02-29","2027-13-01","2028-01-01",null,["2027-01-01"]])
     assert.throws(()=>catalog27({date,location}),RangeError);
   for(const patch of [{latitude:0},{longitude:0},{timezone:"UTC"},{countryCode:"ID"},{id:"PLL9H"},{id:"constructor"}])
     assert.throws(()=>catalog27({date:"2027-03-15",location:{...location,...patch}}),RangeError);
   for(let i=0;i<6;i++){
     assert.equal(baseline[i][3],365);
     assert.equal(trial[i][3],365);
     assert.equal(trial[i][1],area==="klang"&&i===0?363:365);
     for(let k=0;k<=3;k++)assert.equal(trial[i][k],baseline[i][k]+gained[i][k]-lost[i][k]);
   }
 }
 assert.equal(sum(records.flatMap(r=>r.lost),0),542);
 assert.equal(sum(records.flatMap(r=>r.gained),1),96);
 assert.deepEqual(records.flatMap(r=>r.misses),[["2027-10-20","fajr",1,2],["2027-11-18","fajr",1,2]]);
});
test("Evening intervals isolate Kelantan twilight at both city and zone points",()=>{
 const rows=review("kelantan-intervals");
 assert.equal(new Set(rows.map(r=>r.zone)).size,8);
 for(const point of ["city","zone"]){
   const group=rows.filter(r=>r.point===point);
   assert.equal(group.length,8);
   assert.equal(new Set(group.map(r=>r.zone)).size,8);
   for(const {zone,scores} of group){
     assert.deepEqual(scores.map(r=>[r.period,r.angle]),[["morning",18],["morning",19],["morning",20],["evening",17],["evening",18]]);
     for(const s of scores){
       const morning=s.period==="morning";
       const chosen=s.angle===(morning||!zone.startsWith("KTN")?18:17);
       if(point==="zone")assert.equal(s.within[1],chosen?365:0);
       if(!morning)assert.equal(s.interval[1],chosen?365:0);
     }
   }
 }
});

test("JAKIM 2027 official annual controls keep all 12 codes and distinguish Perlis",()=>{
 const data=review("jakim-2027");
 assert.equal(new Set(data.map(r=>r.zone)).size,12);
 const total=(key,i)=>sum(data.flatMap(r=>r[key]),i);
 assert.equal(total("trial",1),26279);
 assert.equal(total("physical",1),26279);
 assert.equal(total("trial",2),26280);
 assert.equal(total("lost",1),1);
 assert.equal(total("gained",1),4891);
 for(const r of data){
  assert.match(r.digest,/^[0-9a-f]{64}$/);
  assert.ok(r.trial.every(e=>e[1]>=362));
  if(r.zone!=="PLS01"){
   assert.deepEqual(r.reminder,{"10":365});
  }
  for(let i=0;i<6;i++)for(let m=0;m<4;m++)
   assert.equal(r.trial[i][m],r.baseline[i][m]+r.gained[i][m]-r.lost[i][m]);
  if(r.state.length)assert.deepEqual(r.state.filter(s=>s.exact.every(n=>n===365)).map(s=>s.area),[r.area]);
 }
 const s=data.find(r=>r.zone==="SGR01");
 assert.equal(s.area,"hulu-selangor");
 assert.equal(s.state.length,9);
 assert.deepEqual(s.misses,[{date:"2027-03-03",key:"fajr",delta:2,py:2}]);
 const perlis=data.filter(r=>r.zone==="PLS01");
 assert.deepEqual(perlis.map(r=>r.zone),["PLS01"]);
 assert.deepEqual(perlis[0].reminder,{"0":224,"1":141});
 assert.equal(perlis[0].trial[1][1],365);
});

test("2027 area preview verifies new catalog locations and preserves boundaries",async()=>{
 const {calculateJakim2027CatalogTrial:catalog27,calculateJakim2027Trial:area27,calculateJakimZoneEvents:zoneCalc}=await import("../dist/index.js");
 const browser=runInNewContext(file("engine.js")+"\nAzanAir");
 const data=review("jakim-2027");
 const points=JSON.parse(readFileSync(new URL("../research/malaysia-jupem.json",import.meta.url)));
 const dms=([d,m,s])=>d+m/60+s/3600;
 assert.equal(new Set(data.flatMap(r=>r.ids)).size,12);
 for(const {zone,area,ids:verified} of data){
  const date="2027-01-01";
  if(zone==="SGR01")assert.throws(()=>area27({date,area:zone}),RangeError);

  for(const id of verified){
   const location=places.find(p=>p.id===id);
   assert.equal(ids[id].zone,area);
   for(const patch of [{latitude:0},{longitude:0},{countryCode:"TR"},{timezone:"UTC"}])
    assert.throws(()=>catalog27({date,location:{...location,...patch}}),RangeError);
  }
  for(let day=1;day<=365;day++){
   const date=new Date(Date.UTC(2027,0,day)).toISOString().slice(0,10);
   const p={date,area},events=area27(p);
   assert.equal(JSON.stringify(browser.calculateJakim2027Trial(p)),JSON.stringify(events));
   if(!zone.startsWith("WLY")&&zone!=="SGR01")assert.deepEqual(events,zoneCalc({
    date,points:zone==="PLS01"?[review("perlis").west,review("perlis").east]:points[zone].points.map(([lat,lon])=>({latitude:dms(lat),longitude:dms(lon)})),
    jakimRegion:zone.startsWith("KTN")?"kelantan":undefined
   }));
   for(const id of verified){
    const location=places.find(p=>p.id===id);
    assert.deepEqual(catalog27({date,location}),{area,events});
    assert.equal(JSON.stringify(browser.calculateJakim2027CatalogTrial({date,location})),JSON.stringify({area,events}));
   }
  }
 }
 assert.throws(()=>catalog27({date:"2026-03-20",location:places.find(p=>p.id==="KR8QD")}),RangeError);
});

test("Perlis east point applies only to the 2027 trial and affects sunrise alone",async()=>{
 const {calculateJakim2027Trial:area27,calculateJakimZoneEvents:calcZone}=await import("../dist/index.js");
 const {west,east,results,hulu}=review("perlis");
 assert.deepEqual(east,{latitude:6.53059,longitude:100.37136});
 assert.deepEqual(results.map(r=>[r.year,r.single[1],r.pair[1],r.lost]),[[2025,364,341,23],[2026,365,335,30],[2027,361,365,0]]);
 const current=results[2];
 assert.deepEqual([current.jpl[1],current.pyephem[1],current.gained,current.lostExact],[365,365,4,6]);
 assert.ok(current.maxSeconds<.25);
 assert.deepEqual(hulu,{date:"2027-03-03",jplSeconds:61.12,pyephemSeconds:61.24});
 for(const year of [2026,2027]){
   let changed=0;
   for(let i=1;i<=365;i++){
     const date=new Date(Date.UTC(year,0,i)).toISOString().slice(0,10);
     const original=calcZone({date,points:[west]});
     const result=year===2026?historical({date,zone:"PLS01"}):area27({date,area:"PLS01"});
     for(const key of Object.keys(original))if(key!=="sunrise")assert.deepEqual(result[key],original[key]);
     assert.ok(result.sunrise.utcMinute<=original.sunrise.utcMinute);
     changed+=+(result.sunrise.utcMinute!==original.sunrise.utcMinute);
   }
   assert.equal(changed,year===2026?0:350);
 }
});
test("2027 Selangor codes are paired with districts, never inferred from old zones",async()=>{
 const {calculateJakim2027Trial:calc}=await import("../dist/index.js");
 const browser=runInNewContext(file("engine.js")+"\nAzanAir");
 const rows=review("selangor-codes");
 assert.deepEqual(rows.map(r=>r.area),["hulu-selangor","gombak","petaling","hulu-langat","sepang","sabak-bernam","kuala-selangor","klang","kuala-langat"]);
 const date="2027-07-01";
 for(const {area,code,differences,events} of rows){
  assert.deepEqual(differences.filter(d=>d.diff.every(n=>n===0)).map(d=>d.code),[code]);
  assert.equal(differences.length,9);
  assert.deepEqual(events.map(e=>[365,e[0],e[1]]),review("selangor-year").find(d=>d.id===area).events);
  assert.ok(events.every(e=>e[1]>=362&&e[2]===365&&e[3]===365));
  assert.throws(()=>calc({date,area:code}),RangeError);
  for(const other of rows){
   const o={date,area,eSolatZone:other.code};
   if(other.code!==code){
    assert.throws(()=>calc(o),RangeError);
    assert.throws(()=>browser.calculateJakim2027Trial(o),/Selangor/);
   }else assert.equal(JSON.stringify(browser.calculateJakim2027Trial(o)),JSON.stringify(calc({date,area})));
  }
 }
 for(const eSolatZone of [null,["SGR08"],"SGR03","SGR8","sgr08","toString",8])assert.throws(()=>calc({date,area:"klang",eSolatZone}),RangeError);
 assert.throws(()=>calc({date,area:"WLY01",eSolatZone:"SGR01"}),RangeError);
 assert.throws(()=>calc({date:"2026-07-01",area:"klang",eSolatZone:"SGR08"}),RangeError);
 const misses=key=>[0,1,2,3].map(i=>rows.flatMap(r=>r[key]).reduce((n,r)=>n+365-r[i],0));
 assert.deepEqual(misses("events"),[4390,5,0,0]);
 assert.deepEqual(misses("reuse"),[12910,4489,1269,81]);
 const combined=review("jakim-2027").filter(r=>r.zone!=="SGR01").flatMap(r=>r.trial).concat(rows.flatMap(r=>r.events));
 assert.equal(combined.length,120);
 assert.deepEqual([0,1,2,3].map(i=>combined.reduce((n,r)=>n+r[i],0)),[36605,43795,43800,43800]);
});

test("Kelantan annual clocks keep the transition and source outliers in the denominator",async()=>{
 const data=review("kelantan-years");
 const browser=runInNewContext(file("engine.js")+"\nAzanAir");
 const {calculateJakimZoneEvents}=await import("../dist/index.js");
 assert.equal(data.length,16);
 for(const zone of ["KTN01","KTN02"]){
  const years=data.filter(v=>v.zone===zone);
  assert.deepEqual(years.map(v=>v.year),Array.from({length:8},(_,i)=>2020+i));
  assert.deepEqual(years[0].periods.map(v=>[v.days,v.old[1],v.current[1]]),
   [[91,91,0],zone==="KTN01"?[23,23,0]:[23,0,23],[252,0,252]]);
  for(const date of ["2020-04-24","2021-12-31","2022-02-29","2027-01-01"])
   assert.throws(()=>historical({zone,date}),RangeError);
  const points=review("zones")[zone].points.map(([latitude,longitude])=>({latitude,longitude}));
  for(const {days,year,geometry,events,misses} of years){
   assert.equal(days,year%4===0?366:365);
   assert.equal(events.length,6);
   assert.equal(misses.length,events.reduce((a,e)=>a+days-e[1],0));
   assert.ok(geometry.every(e=>e[1]===days));
   if(year<2022)continue;
   assert.ok(events.every(e=>100*e[1]>=99*days));
   assert.equal(events[5][1],days);
   if(year>=2026)continue;
   for(let j=0;j<days;j++){
    const date=new Date(Date.UTC(year,0,1+j)).toISOString().slice(0,10);
    const result=historical({date,zone});
    assert.deepEqual(result,calculateJakimZoneEvents({date,points,jakimRegion:"kelantan"}));
    assert.equal(JSON.stringify(browser.calculateJakimHistoricalZone({date,zone})),JSON.stringify(result));
   }
  }
 }
 const misses=y=>data.filter(r=>r.year===y).flatMap(r=>r.misses);
 assert.equal(misses(2021).filter(r=>Math.abs(Math.abs(r.delta)-720)<=1).length,22);
 assert.equal(misses(2022).length,12);
 assert.deepEqual(misses(2022).filter(r=>r.reminderGap<=0).map(r=>r.reminderGap),[0,0,-17,-40]);
 assert.equal(data.filter(r=>r.year>=2022).reduce((s,r)=>s+r.other[3],0),82);
});

test("Additional 2027 JAKIM zones agree with the almanac, paired catalog and browser",async()=>{
 const {calculateJakim2027CatalogTrial:catalog27,calculateJakim2027Trial:area27,calculateJakimZoneEvents:zoneCalc}=await import("../dist/index.js");
 const browser=runInNewContext(file("engine.js")+"\nAzanAir");
 const extension=review("jakim-extension");
 const refs=JSON.parse(readFileSync(new URL("../research/malaysia-jupem.json",import.meta.url)));
 const dms=([d,m,s])=>d+m/60+s/3600;
 assert.equal(new Set(extension.map(r=>r.zone)).size,13);
 assert.equal(new Set(extension.flatMap(r=>r.pairs.map(p=>p.id))).size,16);
 for(const {zone,trial,physical,approved,pairs,misses} of extension){
  assert.ok(approved);
  assert.deepEqual(misses,[]);
  for(const c of [...trial,...physical])assert.deepEqual(c.slice(1),[365,365,365]);
  const points=refs[zone].points.map(([a,b])=>({latitude:dms(a),longitude:dms(b)}));
  for(const {id,baseline,lost,gained} of pairs){
   assert.equal(ids[id].zone,zone);
   for(let i=0;i<6;i++)for(let n=0;n<4;n++)
    assert.equal(trial[i][n],baseline[i][n]+gained[i][n]-lost[i][n]);
   const location=places.find(p=>p.id===id);
   for(const patch of [{latitude:0},{longitude:0},{countryCode:"ID"},{timezone:"UTC"}])
    assert.throws(()=>catalog27({date:"2027-01-01",location:{...location,...patch}}),RangeError);
  }
  for(let day=1;day<=365;day++){
   const date=new Date(Date.UTC(2027,0,day)).toISOString().slice(0,10);
   const events=area27({date,area:zone});
   assert.deepEqual(events,zoneCalc({date,points}));
   for(const {id} of pairs){
    const location=places.find(p=>p.id===id);
    const result=catalog27({date,location});
    assert.deepEqual(result,{area:zone,events});
    assert.equal(JSON.stringify(browser.calculateJakim2027CatalogTrial({date,location})),JSON.stringify(result));
   }
  }
 }
 const pairs=extension.flatMap(r=>r.pairs);
 assert.equal(sum(pairs.flatMap(p=>p.lost),0),285);
 assert.equal(sum(pairs.flatMap(p=>p.lost),1),0);
 assert.equal(sum(pairs.flatMap(p=>p.gained),1),12316);
 for(const area of ["KDH02","KDH05","SRW05","SWK12","SRW12"])assert.throws(()=>area27({date:"2027-01-01",area}),RangeError);
});
test("Sarawak state numbers stay distinct from federal export codes",()=>{
 const data=review("sarawak-2027");
 assert.deepEqual(data.map(r=>[r.zone,r.state]),[["SWK02",5],["SWK04",8],["SWK06",10],["SWK08",12]]);
 assert.equal(data[0].differences.reduce((n,d)=>n+d[1],0),741);
 for(const r of data){
  assert.ok(r.trial.every(c=>c[1]===365));
  for(const d of r.differences)assert.equal(d[0]+(r.state===5?d[1]:0),365);
 }
});
