import test from "node:test";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculatePrayerEvents,isRamadanNight} from "../dist/index.js";
const data=JSON.parse(readFileSync(new URL("../site/calendar/review/umm55.json",import.meta.url)));
test("Saudi printed month, projected evenings and a constant 90 minutes have distinct outcomes",()=>{
 const cities=Object.values(data.cities);
 assert.deepEqual(cities.map(c=>c.id),["9TBAN","XARNW","PALSX","HARGS"]);
 assert.deepEqual(cities.map(c=>c.beforeNoon),[0,0,250,355]);
 assert.deepEqual(cities.map(c=>c.overlap),[2,0,1,1]);
 assert.equal(data.total.days,1420);
 assert.deepEqual(data.total.printed.map(c=>c[1]),[1330,1418,1417,1394,1405,1405]);
 assert.deepEqual(data.total.loss.map(c=>c[1]),[0,1,0,0,0,0]);
 assert.deepEqual(data.total.loss.map(c=>c[0]),[208,214,9,38,20,20]);
 for(const city of cities){
  assert.equal(city.days,355);
  assert.equal(city.months.length,12);
  assert.equal(city.overlapExact,city.overlap*6);
  assert.deepEqual(city.intervals,{"90":326,"120":29});
  assert.equal(city.months[8].start,"2027-02-08");
  assert.equal(city.months[8].end,"2027-03-08");
  assert.equal(city.regular[5][3],326);
  assert.equal(city.evening[5][3],353);
  assert.ok(city.printed.every(r=>r[2]===355&&r[3]===355));
  for(let i=0;i<6;i++)for(let j=0;j<=3;j++)
   assert.equal(city.rounded[i][j],city.printed[i][j]+city.gain[i][j]-city.loss[i][j]);
 }
 for(const [sample,groups] of [[data.total,cities],...cities.map(c=>[c,c.months])]){
  for(const name of ["printed","regular","evening","ephem","rounded","loss","gain"]){
   for(let i=0;i<6;i++)for(let j=0;j<=3;j++)
    assert.equal(sample[name][i][j],groups.reduce((sum,c)=>sum+c[name][i][j],0));
  }
 }
});
test("Four city projections reproduce every 1448 clock and keep the two evening boundaries explicit",()=>{
 for(const c of Object.values(data.cities)){
  const hash=createHash("sha256");
  let n=0;
  for(let i=0;i<c.days;i++){
   const date=new Date(Date.UTC(2026,5,16+i)).toISOString().slice(0,10);
   const p={date,latitude:c.latitude,longitude:c.longitude,timezone:c.timezone,method:"umm-al-qura"};
   const printed=date>="2027-02-08"&&date<="2027-03-08";
   const flag=isRamadanNight(date,{firstEvening:"2027-02-07",eidEve:"2027-03-08"});
   const a=calculatePrayerEvents({...p,ramadanNight:printed});
   const b=calculatePrayerEvents({...p,ramadanNight:flag});
   if(printed!==flag)n++;
   for(const k of data.keys)assert.equal(b[k].utcMinute-a[k].utcMinute,k==="isha"?(date==="2027-02-07"?30:date==="2027-03-08"?-30:0):0);
   assert.equal(a.isha.utcMinute-a.maghrib.utcMinute,printed?120:90);
   hash.update([date,...data.keys.map(k=>a[k].utcMinute)].join(",")+"\n");
  }
  assert.equal(n,2);
  assert.equal(hash.digest("hex"),c.engine);
 }
});
test("The 1444 Health Ministry publication has five clocks, and 90 minutes throughout",()=>{
 const health=JSON.parse(readFileSync(new URL("../site/calendar/review/moh55.json",import.meta.url)));
 assert.deepEqual(health.cities.map(c=>c.id),["PALSX","9TBAN","XARNW","GL2FT","ZDW9L","E88RX"]);
 assert.equal(health.total.days,174);
 assert.deepEqual(health.total.regular.map(a=>a&&a[1]),[174,null,174,174,174,174]);
 assert.deepEqual(health.total.extended[5],[0,0,0,0]);
 for(const c of health.cities){
  const hash=createHash("sha256");
  assert.equal(c.days,29);
  assert.equal(c.regular[1],null);
  for(let i=0;i<29;i++){
   const date=new Date(Date.UTC(2023,2,23+i)).toISOString().slice(0,10);
   const p={date,latitude:c.latitude,longitude:c.longitude,timezone:c.timezone,method:"umm-al-qura"};
   const a=calculatePrayerEvents(p),b=calculatePrayerEvents({...p,ramadanNight:true});
   assert.equal(a.isha.utcMinute-a.maghrib.utcMinute,90);
   assert.equal(b.isha.utcMinute-a.isha.utcMinute,30);
   hash.update([date,...health.keys.map(k=>a[k].utcMinute)].join(",")+"\n");
  }
  assert.equal(hash.digest("hex"),c.engine);
 }
});
