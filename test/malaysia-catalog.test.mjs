import {createHash} from "node:crypto";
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
 for(const date of ["2013-12-31","2024-02-30","2027-01-01","2025-02-29","2026-02-29","2026-13-01",null,["2025-01-01"]])assert.throws(()=>calc({location,date}));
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
  for(const date of ["2017-12-31","2021-02-29","2022-02-29","2027-01-01"])
   assert.throws(()=>historical({zone,date}),RangeError);
  const points=review("zones")[zone].points.map(([latitude,longitude])=>({latitude,longitude}));
  for(const date of ["2021-01-01","2021-12-31"])
   assert.deepEqual(historical({zone,date}),calculateJakimZoneEvents({date,points,jakimRegion:"kelantan"}));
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

test("JAKIM 2025 catalog and browser reproduce each reviewed zone on every date",()=>{
 const browser=runInNewContext(file("engine.js")+"\nAzanAir");
 const {locations,paired}=review("malaysia-catalog25");
 assert.equal(new Set(locations.map(r=>r.id)).size,29);
 assert.equal(new Set(locations.map(r=>r.zone)).size,24);
 assert.deepEqual(paired.map(r=>[r.zone,r.differences]),[["WLY01",[]],["SGR01",[]],["SGR03",[]]]);
 assert.deepEqual(["gain","lost","exactLost"].map(k=>sum(locations,k)),[17424,0,888]);
 assert.deepEqual(locations.flatMap(r=>r.misses),[["2025-03-01","fajr",720,720],["2025-03-21","sunrise",2,3],["2025-09-16","asr",2,2]]);
 const zones=[...review("malaysia-annual25"),...review("malaysia-extra25")];
 for(const r of locations){
  const location=places.find(p=>p.id===r.id);
  assert.equal(r.zone,ids[r.id].zone);
  assert.deepEqual(r.trial,zones.find(z=>z.zone===r.zone).area);
  for(let i=1;i<=365;i++){
   const date=new Date(Date.UTC(2025,0,i)).toISOString().slice(0,10);
   const v=calc({location,date});
   assert.deepEqual(v,{zone:r.zone,events:historical({date,zone:r.zone})});
   assert.equal(JSON.stringify(browser.calculateJakimCatalogTrial({location,date})),JSON.stringify(v));
  }
  for(const change of [{latitude:0},{longitude:0},{timezone:"UTC"},{countryCode:"SG"}])
   assert.throws(()=>calc({location:{...location,...change},date:"2025-07-01"}),RangeError);
 }
});

test("Kuala Lumpur and Labuan replay 2020–24 against the published federal calendars",()=>{
 const browser=runInNewContext(file("engine.js")+"\nAzanAir");
 const rows=review("malaysia-federal");
 assert.equal(rows.length,10);
 assert.deepEqual([sum(rows,"days"),sum(rows,"gain"),sum(rows,"lost"),sum(rows,"exactLost")],[3654,3781,0,823]);
 assert.deepEqual(rows.flatMap(r=>r.misses),[["2020-12-28","asr",-60,-60]]);
 for(const [i,r] of rows.entries()){
  assert.equal(r.year,2020+i%5);
  assert.equal(r.id,i<5?"5U7J7":"SLKGC");
  assert.equal(r.zone,ids[r.id].zone);
  const location=places.find(p=>p.id===r.id);
  const report=review("malaysia-years").find(a=>a.zone===r.zone&&a.year===r.year);
  assert.deepEqual(r.trial.map(c=>[r.days,c[0],c[1]]),report.events);
  if(i<5){
   assert.deepEqual(r.disagreements,i===1?[0,2,0,0,2,0]:[0,0,0,0,0,0]);
   assert.equal(sum(r.national,1),6*r.days-(i===1?2:0));
  }else assert.equal(r.national,null);
  for(let j=1;j<=r.days;j++){
   const date=new Date(Date.UTC(r.year,0,j)).toISOString().slice(0,10);
   const v=calc({location,date});
   assert.deepEqual(v,{zone:r.zone,events:historical({date,zone:r.zone})});
   assert.equal(JSON.stringify(browser.calculateJakimCatalogTrial({location,date})),JSON.stringify(v));
  }
  for(const change of [{latitude:0},{longitude:0},{timezone:"UTC"},{countryCode:"SG"}])
   assert.throws(()=>calc({location:{...location,...change},date:r.year+"-01-01"}),RangeError);
 }
});

test("Klang and Kota Bharu catalog history keeps six recorded exceptions and all previous one-minute matches",()=>{
 const browser=runInNewContext(file("engine.js")+"\nAzanAir");
 const rows=review("malaysia-catalog-history");
 assert.deepEqual(rows.map(r=>[r.id,r.year,r.gain,r.lost,r.exactLost]),[
  ["D2ZTF",2023,110,0,19],["D2ZTF",2024,98,0,54],
  ["PLL9H",2022,694,0,1],["PLL9H",2023,733,0,0],["PLL9H",2024,712,0,0]
 ]);
 for(const r of rows){
  const location=places.find(p=>p.id===r.id);
  const start=r.id==="D2ZTF"?2023:2022;
  const prior=r.id==="D2ZTF"?review("selangor-history").find(v=>v.id==="zone3-"+r.year%100).events.map(c=>c.slice(1)):
   review("kelantan-years").find(v=>v.zone===r.zone&&v.year===r.year).events.map(c=>c.slice(0,2));
  assert.deepEqual(r.trial.map(c=>c.slice(0,2)),prior);
  assert.equal(r.misses.length,r.year===2022?6:0);
  assert.equal(r.days,r.year===2024?366:365);
  for(const [i,c] of r.trial.entries()){
   assert.ok(c[1]*100>=99*r.days);
   assert.ok(c[1]>=r.city[i][1]);
  }
  for(let i=1;i<=r.days;i++){
   const date=new Date(Date.UTC(r.year,0,i)).toISOString().slice(0,10);
   const v=calc({location,date});
   assert.deepEqual(v,{zone:r.zone,events:historical({date,zone:r.zone})});
   assert.equal(JSON.stringify(browser.calculateJakimCatalogTrial({location,date})),JSON.stringify(v));
  }
  assert.throws(()=>calc({location,date:(start-1)+"-12-31"}),RangeError);
  for(const change of [{latitude:0},{longitude:0},{timezone:"UTC"},{countryCode:"SG"}])
   assert.throws(()=>calc({location:{...location,...change},date:r.year+"-01-01"}),RangeError);
 }
});

test("KDH02 historical Asr preserves the daily five and checks every supported date in both bundles",()=>{
 const browser=runInNewContext(file("engine.js")+"\nAzanAir");
 const rows=review("kedah-monthly").filter(r=>r.zone==="KDH02").sort((a,b)=>a.year-b.year);
 assert.deepEqual(rows.map(r=>r.year),[2023,2024,2025,2026,2027]);
 assert.deepEqual(rows.map(r=>r.stats.asrOnly[3].loss),[0,0,0,0,37]);
 assert.deepEqual(rows.map(r=>r.stats.asrOnly[3].gain),[22,45,18,22,29]);
 assert.deepEqual(rows.map(r=>r.stats.asrOnly[3].exactLost),[39,3,5,3,28]);
 assert.deepEqual(rows.flatMap(r=>r.exceptions??[]),[["2025-08-27","isha",-2],["2025-11-30","isha",2],["2025-12-05","isha",2]]);
 const zone="KDH02";
 const location=places.find(p=>p.id==="5AHSG");
 const records=review("kedah-city");
 assert.deepEqual(records.map(r=>[r.year,r.gain,r.lost,r.exactLost]),[
  [2023,349,0,223],[2024,312,0,199],[2025,396,2,208],[2026,328,0,200]
 ]);
 assert.deepEqual(records.flatMap(r=>r.misses),[["2025-08-27","isha",-2,-2],["2025-11-30","isha",1,2],["2025-12-05","isha",1,2]]);
 const independent=review("kedah-isha");
 assert.deepEqual(independent.zone.misses.map(([date,d])=>[date,d]),records.flatMap(r=>r.misses.map(([date,,,d])=>[date,d])));
 assert.deepEqual(independent.zone.hits,[211,362,365,365]);
 for(const date of ["2022-12-31","2027-01-01","2024-02-30"])
  assert.throws(()=>calc({location,date}),RangeError);
 for(const change of [{latitude:5.64644},{longitude:100.497882},{timezone:"UTC"},{countryCode:"TH"},{id:"365FH"}])
  assert.throws(()=>calc({location:{...location,...change},date:"2026-03-15"}),RangeError);

 for(const r of rows.slice(0,4)){
  assert.equal(r.days,r.year===2024?366:365);
  for(const [i,c] of r.stats.asrOnly.entries()){
   assert.ok(c.hit[1]*100>=99*r.days);
   if(i!==3)assert.deepEqual(c,r.stats.daily[i]);
  }
  assert.deepEqual(records.find(d=>d.year===r.year).trial,r.stats.asrOnly.map(x=>x.hit));
  const h=createHash("sha256");
  for(let i=1;i<=r.days;i++){
   const date=new Date(Date.UTC(r.year,0,i)).toISOString().slice(0,10);
   const v=historical({zone,date});
   assert.equal(v.asr.estimated,true);
   assert.deepEqual(calc({location,date}),{zone,events:v});
   assert.equal(JSON.stringify(browser.calculateJakimCatalogTrial({location,date})),JSON.stringify({zone,events:v}));
   assert.equal(JSON.stringify(browser.calculateJakimHistoricalZone({zone,date})),JSON.stringify(v));
   h.update([date,...["fajr","sunrise","dhuhr","asr","maghrib","isha"].map(k=>v[k].time)].join(",")+"\n");
  }
  assert.equal(h.digest("hex"),r.digest);
 }
 for(const date of ["2022-12-31","2027-01-01","2023-02-29",null,["2025-02-01"]])
  assert.throws(()=>historical({date,zone}),RangeError);
});

test("KDH05 Kulim keeps daily boundaries and matches the 2023–26 annual digests in both bundles",async()=>{
 const {calculateJakimZoneEvents:daily,calculateJakim2027CatalogTrial:catalog27}=await import("../dist/index.js");
 const browser=runInNewContext(file("engine.js")+"\nAzanAir");
 const zone="KDH05",location=places.find(p=>p.id==="365FH");
 assert.deepEqual(ids[location.id],{district:"KDH-kulim",zone});
 const records=review("kulim").filter(r=>r.zone===zone).sort((a,b)=>a.year-b.year);
 const solar=review("kulim-solar");
 assert.deepEqual(records.map(r=>r.year),[2021,2022,2023,2024,2025,2026,2027]);
 assert.deepEqual(solar.map(r=>[r.year,r.days]),records.map(r=>[r.year,r.days]));
 const years=records.filter(r=>r.year>=2023&&r.year<=2026);
 assert.deepEqual(years.map(r=>[r.year,r.gain,r.lost,r.exactLost,r.cityGain,r.cityLost,r.cityExactLost]),[
  [2023,23,0,21,319,0,96],[2024,66,0,23,358,0,59],
  [2025,25,0,20,284,0,85],[2026,23,0,40,261,0,125]
 ]);
 assert.deepEqual(records.filter(r=>!years.includes(r)).map(r=>[r.year,r.lost]),[[2021,5],[2022,4],[2027,17]]);
 const refs=JSON.parse(readFileSync(new URL("../research/malaysia-jupem.json",import.meta.url)));
 const dms=([d,m,s])=>d+m/60+s/3600;
 const points=refs[zone].points.map(([a,b])=>({latitude:dms(a),longitude:dms(b)}));
 const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
 let raised=0,retained=0;
 for(const r of years){
  assert.equal(r.days,r.year===2024?366:365);
  const control=solar.find(s=>s.year===r.year);
  for(const [i,key] of keys.entries()){
   assert.ok(r.trial[i][1]*100>=99*r.days);
   if(key==="fajr"||key==="asr"){
    assert.deepEqual(control[key].slice(1),[r.days,r.days,r.days]);
    assert.deepEqual(r.trial[i].slice(1),control[key].slice(1));
   }else assert.deepEqual(r.trial[i],r.daily[i]);
  }
  assert.equal(r.misses.length,r.trial.reduce((n,c)=>n+r.days-c[1],0));
  const hash=createHash("sha256");
  for(let i=1;i<=r.days;i++){
   const date=new Date(Date.UTC(r.year,0,i)).toISOString().slice(0,10);
   const v=historical({zone,date}),base=daily({points,date});
   assert.deepEqual(calc({location,date}),{zone,events:v});
   assert.equal(JSON.stringify(browser.calculateJakimHistoricalZone({zone,date})),JSON.stringify(v));
   assert.equal(JSON.stringify(browser.calculateJakimCatalogTrial({location,date})),JSON.stringify({zone,events:v}));
   for(const k of ["sunrise","dhuhr","maghrib","isha"])assert.deepEqual(v[k],base[k]);
   assert.ok(v.fajr.utcMinute>=base.fajr.utcMinute);
   assert.equal(v.fajr.estimated,v.fajr.utcMinute>base.fajr.utcMinute);
   assert.equal(v.imsak.estimated,v.fajr.estimated);
   assert.equal(v.fajr.utcMinute-v.imsak.utcMinute,10);
   if(v.fajr.estimated)raised++;
   if(!v.asr.estimated){assert.deepEqual(v.asr,base.asr);retained++;}
   hash.update([date,...keys.map(k=>v[k].time)].join(",")+"\n");
  }
  assert.equal(hash.digest("hex"),r.digest);
 }
 assert.deepEqual([raised,retained],[484,60]);
 for(const date of ["2021-12-31","2022-12-31","2027-01-01","2028-01-01","2023-02-29","2024-02-30",null,["2025-02-01"]]){
  assert.throws(()=>historical({date,zone}),RangeError);
  assert.throws(()=>calc({location,date}),RangeError);
  assert.throws(()=>browser.calculateJakimHistoricalZone({date,zone}),{name:"RangeError"});
  assert.throws(()=>browser.calculateJakimCatalogTrial({location,date}),{name:"RangeError"});
 }
 assert.throws(()=>catalog27({date:"2027-01-01",location}),RangeError);
 for(const patch of [{latitude:5.388636},{longitude:100.561811},{timezone:"UTC"},{countryCode:"TH"},{id:"5AHSG"}])
  assert.throws(()=>calc({location:{...location,...patch},date:"2026-03-15"}),RangeError);
});

test("KDH02 and KDH05 monthly caches remain independent in either request order",()=>{
 const a=runInNewContext(file("engine.js")+"\nAzanAir");
 const b=runInNewContext(file("engine.js")+"\nAzanAir");
 for(const date of ["2023-01-01","2024-02-29","2024-04-10","2024-04-18","2025-08-27","2026-12-31"]){
  const read=(bundle,zone)=>JSON.stringify(bundle.calculateJakimHistoricalZone({zone,date}));
  const left=read(a,"KDH02"),right=read(b,"KDH05");
  assert.equal(read(a,"KDH05"),right);
  assert.equal(read(b,"KDH02"),left);
  assert.equal(read(a,"KDH02"),left);
  assert.equal(read(b,"KDH05"),right);
  assert.equal(JSON.stringify(historical({zone:"KDH02",date})),left);
  assert.equal(JSON.stringify(historical({zone:"KDH05",date})),right);
 }
});

test("Kuala Lumpur and Selangor switch from 20° to 18° on separate 2019 dates",async()=>{
 const {calculateJakimZoneEvents:daily}=await import("../dist/index.js");
 const browser=runInNewContext(file("engine.js")+"\nAzanAir");
 const rows=review("malaysia-2019");
 assert.deepEqual(rows.map(r=>r.zone).sort(),["SGR01","WLY01"]);
 const location=places.find(p=>p.id==="5U7J7");
 assert.equal(ids[location.id].zone,"WLY01");
 const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
 const zones=review("zones");
 for(const {zone,digest,start,base:prior,trial,jpl,lost,exactLost} of rows){
  const federal=zone==="WLY01";
  const cutoff=federal?"2019-11-30":"2019-11-29";
  assert.equal(start,cutoff);
  assert.deepEqual([prior[0][1],lost,exactLost],federal?[32,0,0]:[34,1,1]);
  assert.deepEqual(jpl,federal?[322,365]:[340,364]);
  assert.deepEqual(trial[0].slice(0,2),jpl);
  assert.deepEqual(trial.slice(1),prior.slice(1));
  assert.deepEqual(trial.map(c=>c[1]),[federal?365:364,365,365,365,365,365]);
  const points=[...zones[zone].points,[2.63475,101+37/60+35.6/3600]]
   .map(([latitude,longitude])=>({latitude,longitude}));
  const hash=createHash("sha256");
  for(let day=1;day<=365;day++){
   const date=new Date(Date.UTC(2019,0,day)).toISOString().slice(0,10);
   const v=historical({zone,date}),base=daily({points,date});
   // Selangor approved the change on Nov 28, effective Nov 29.
   // The archived federal table for SGR01 already prints 05:51 on Nov 28.
   if(!federal&&date==="2019-11-28")assert.deepEqual([v.fajr.time,base.fajr.time],["05:43","05:51"]);
   assert.equal(v.fajr.estimated,date<cutoff);
   assert.equal(v.imsak.estimated,date<cutoff);
   assert.equal(v.fajr.utcMinute-v.imsak.utcMinute,10);
   if(date<cutoff){
    const shift=base.fajr.utcMinute-v.fajr.utcMinute;
    assert.ok(shift===8||shift===9,zone+" "+date);
    for(const k of keys.slice(1))assert.deepEqual(v[k],base[k]);
   }else assert.deepEqual(v,base);
   assert.equal(JSON.stringify(browser.calculateJakimHistoricalZone({zone,date})),JSON.stringify(v));
   if(zone==="WLY01"){
    assert.deepEqual(calc({location,date}),{zone,events:v});
    assert.equal(JSON.stringify(browser.calculateJakimCatalogTrial({location,date})),JSON.stringify({zone,events:v}));
   }
   hash.update([date,...keys.map(k=>v[k].time)].join(",")+"\n");
  }
  assert.equal(hash.digest("hex"),digest);
  for(const date of [federal?"2013-12-31":"2017-12-31","2019-02-29","2019-11-31","2027-01-01"]){
   assert.throws(()=>historical({zone,date}),RangeError);
   assert.throws(()=>browser.calculateJakimHistoricalZone({zone,date}),{name:"RangeError"});
  }
 }
 for(const zone of ["SGR02","SGR03"])
  assert.throws(()=>historical({zone,date:"2019-11-30"}),RangeError);
 for(const patch of [{latitude:0},{longitude:0},{timezone:"UTC"},{countryCode:"SG"},{id:"SLKGC"}])
  assert.throws(()=>calc({location:{...location,...patch},date:"2019-11-29"}),RangeError);
});

test("Labuan 2019 uses the federal cutoff and preserves both archive discrepancies",()=>{
 const zone="WLY02",location=places.find(p=>p.id==="SLKGC"),r=review("labuan-2019");
 const browser=runInNewContext(file("engine.js")+"\nAzanAir");
 const h=createHash("sha256"),keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
 for(let i=0;i<365;i++){
  const date=new Date(Date.UTC(2019,0,i+1)).toISOString().slice(0,10);
  const v=historical({zone,date});
  assert.equal(v.fajr.estimated,date<"2019-11-30");
  assert.equal(v.fajr.utcMinute-v.imsak.utcMinute,10);
  assert.deepEqual(calc({location,date}),{zone,events:v});
  assert.equal(JSON.stringify(browser.calculateJakimCatalogTrial({location,date})),JSON.stringify({zone,events:v}));
  if(date==="2019-01-06")assert.equal(v.sunrise.time,"06:29");
  if(date==="2019-06-27")assert.equal(v.maghrib.time,"18:36");
  h.update([date,...keys.map(k=>v[k].time)].join(",")+"\n");
 }
 assert.equal(h.digest("hex"),r.digest);
 assert.deepEqual(r.trial.map(c=>c[1]),[365,364,365,365,364,365]);
 assert.deepEqual(r.misses,[["2019-01-06","sunrise",-28],["2019-06-27","maghrib",120]]);
 for(const [k,n] of [["fajr",365],["syuruk",364],["maghrib",364]]){
  assert.equal(r.check[k].JPL[1],n);assert.equal(r.check[k].PyEphem[1],n);
  assert.ok(r.check[k].maxSeconds<0.261);
 }
 for(const date of ["2017-12-31","2019-02-29","2019-11-31","2027-01-01"])assert.throws(()=>calc({location,date}));
});

test("2018 federal pair and Selangor three points reproduce both annual replays",()=>{
 const browser=runInNewContext(file("engine.js")+"\nAzanAir");
 const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
 const location=places.find(p=>p.id==="5U7J7");
 const rows=review("malaysia-2018");
 assert.deepEqual(rows.map(r=>[r.zone,r.count,r.selected,r.misses.length]),[
  ["WLY01",2,true,0],["WLY01",3,false,12],["SGR01",2,false,18],["SGR01",3,true,0]
 ]);
 for(const r of rows.filter(r=>r.selected)){
  const {zone}=r,hash=createHash("sha256");
  assert.deepEqual(r.trial.map(c=>c[1]),keys.map(()=>365));
  for(let i=1;i<=365;i++){
   const date=new Date(Date.UTC(2018,0,i)).toISOString().slice(0,10);
   const v=historical({zone,date});
   assert.equal(v.fajr.estimated,true);
   assert.equal(JSON.stringify(browser.calculateJakimHistoricalZone({zone,date})),JSON.stringify(v));
   if(zone==="WLY01")assert.deepEqual(calc({location,date}),{zone,events:v});
   hash.update([date,...keys.map(k=>v[k].time)].join(",")+"\n");
  }
  assert.equal(hash.digest("hex"),r.digest);
  for(const date of [zone==="WLY01"?"2013-12-31":"2017-12-31","2018-02-29"])assert.throws(()=>historical({zone,date}),RangeError);
 }
 for(const p of places){
  const june=()=>calc({location:p,date:"2018-06-01"});
  if(p.id==="5U7J7"||p.id==="SLKGC")assert.equal(june().zone,p.id==="5U7J7"?"WLY01":"WLY02");
  else assert.throws(june,RangeError);
  if(p.id!=="5U7J7")assert.throws(()=>calc({location:p,date:"2018-08-01"}),RangeError);
 }
});

test("Selangor sunrise-only replay keeps nine years separate and the 2022 physical limit visible",()=>{
 const series=review("selangor-rise-only");
 assert.deepEqual(series.map(r=>r.year),Array.from({length:9},(_,i)=>2018+i));
 assert.equal(series.reduce((a,r)=>a+r.lost,0),345);
 const r=series.find(r=>r.year===2022);
 assert.deepEqual(r.base.map(c=>c[1]),[365,259,365,365,365,365]);
 assert.deepEqual([r.trial[1],r.jpl[1],r.ephem[1],r.exactLost,r.later,r.impossible,r.bounded[1]],[365,365,365,3,141,46,319]);
 assert.equal(r.n-r.impossible,r.bounded[1]);
 assert.throws(()=>historical({zone:"SGR01",date:"2022-01-07"}),RangeError);
});

test("Federal 2014–17 dates use only the historical WLY01 and matching catalog entry",()=>{
 const browser=runInNewContext(file("engine.js")+"\nAzanAir");
 const early=review("federal-early"),location=places.find(p=>p.id==="5U7J7");
 const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
 assert.deepEqual(early.map(r=>[r.year,r.days,r.count]),[[2014,365,1],[2015,365,1],[2016,366,2],[2017,365,2]]);
 assert.deepEqual(early.flatMap(r=>r.reminders),[["2014-11-27",9]]);
 assert.deepEqual(early.flatMap(r=>r.misses).map(r=>[r.date,r.key,r.diff,r.other]),[
  ["2015-10-11","sunrise",60,60],["2015-10-13","sunrise",60,60],["2015-12-21","maghrib",60,60]]);
 for(const {year,days,events,ephem,jpl,maxSeconds,digest} of early){
  const hash=createHash("sha256");
  for(let i=1;i<=days;i++){
   const date=new Date(Date.UTC(year,0,i)).toISOString().slice(0,10);
   const v=historical({zone:"WLY01",date});
   assert.deepEqual(calc({location,date}),{zone:"WLY01",events:v});
   assert.equal(JSON.stringify(browser.calculateJakimHistoricalZone({zone:"WLY01",date})),JSON.stringify(v));
   assert.equal(JSON.stringify(browser.calculateJakimCatalogTrial({location,date})),JSON.stringify({zone:"WLY01",events:v}));
   assert.ok(v.fajr.estimated);
   assert.ok(keys.every((key,j)=>v[key].dayOffset===0&&(!j||v[key].utcMinute>v[keys[j-1]].utcMinute)));
   hash.update([date,...keys.map(k=>v[k].time)].join(",")+"\n");
  }
  assert.equal(hash.digest("hex"),digest);
  for(const counts of [events,ephem])assert.deepEqual(counts.map(t=>t[1]),keys.map((_,j)=>days-(year!==2015?0:j===1?2:j===4?1:0)));
  assert.equal(jpl[1],days);
  assert.ok(maxSeconds<1);
 }
 for(const zone of ["SGR01","WLY02","SGR02","SGR03"])assert.throws(()=>historical({zone,date:"2017-12-31"}),RangeError);
 for(const date of ["2013-12-31","2014-02-29","2016-02-30","2017-13-01"])assert.throws(()=>historical({zone:"WLY01",date}),RangeError);
 for(const p of places)if(p.id!==location.id)assert.throws(()=>calc({location:p,date:"2016-02-29"}),RangeError);
 assert.throws(()=>calc({location:{...location,latitude:3},date:"2015-01-01"}),RangeError);
});
