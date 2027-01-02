import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc} from "../dist/index.js";
import Solar from "../dist/vendor/adhan/SolarTime.js";
import report from "../site/calendar/review/karachi125.json" with {type:"json"};
import paired from "../site/calendar/review/karachi125-pair.json" with {type:"json"};
const hash=v=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
test("Karachi perpetual Dhuhr retains civil-time differences and one set of 366 printed dates",()=>{
 const {years,all,keys,months,point}=report;
 assert.equal(years.length,26);
 assert.deepEqual(years.map(r=>r.shifted),[153,200,...Array(24).fill(0)]);
 assert.equal(all.days,9497);
 assert.deepEqual(all.civil.hits,[48,8615,9144,9144]);
 assert.deepEqual(all.station[2].hits,[48,8941,9497,9497]);
 assert.deepEqual(all.city[2].hits,[236,9462,9497,9497]);
 assert.equal(all.solarError.hits[1],all.days);
 assert.equal(Object.values(months).reduce((n,r)=>n+r.days,0),366);
 for(const r of years){
  const events=[];
  for(let i=0;i<r.days;i++){
   const ms=Date.UTC(r.year,0,i+1),date=new Date(ms).toISOString().slice(0,10);
   const options={date,method:"karachi",madhab:"hanafi",...point};
   const a=calc(options),b=calc({...options,latitude:24.8608,longitude:67.0104});
   const times=e=>keys.map(k=>(e[k].utcMinute-ms/60000+300)*60);
   const fixed=times(a);
   const dst=(date>="2008-06-01"&&date<"2008-11-01")||(date>="2009-04-15"&&date<"2009-11-01");
   assert.equal(parseInt(a.dhuhr.time)*3600+Number(a.dhuhr.time.slice(-2))*60,fixed[2]+(dst?3600:0));
   events.push([date,...fixed,...times(b),dst?3600:0]);
  }
  assert.equal(hash(events),r.digest);
 }
});
test("Latest transit with each printed allowance reproduces both calendars except leap day at three seconds",()=>{
 assert.deepEqual(paired.map(r=>[r.start,r.margin]),[[2008,28],[2010,32]]);
 for(const r of paired){
  const forecast=[];
  for(let i=0;i<366;i++){
   const d=new Date(Date.UTC(2028,0,i+1)),md=d.toISOString().slice(5,10);
   const values=[];
   for(let year=r.start;year<r.start+26;year++){
    const date=new Date(Date.UTC(year,d.getUTCMonth(),d.getUTCDate()));
    if(date.getUTCMonth()===d.getUTCMonth())values.push(new Solar(date,r).transit*3600+18000);
   }
   forecast.push([md,Math.round((Math.max(...values)+r.margin)*1000)]);
  }
  assert.equal(hash(forecast),r.forecast);
  assert.deepEqual(r.total.py,[365,365,366,366]);
  assert.equal(r.total.engine[1],365);
  assert.deepEqual(r.outliers.map(o=>o.md),["02-29"]);
  assert.equal(r.months["02"].engine[1],28);
  assert.equal(r.total.latestOnly[2],0);
 }
});
