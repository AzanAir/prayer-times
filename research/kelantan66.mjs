// Fixed 17° station rule tested against archived e-Solat Isha. Keep all reference anomalies.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync as read,writeFileSync} from "node:fs";
import {calculatePrayerEvents} from "../dist/index.js";
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");
const dir="test-data/private/swarm/kelantan66/";
const solar=JSON.parse(read(dir+"solar.json"));
const old=JSON.parse(read("site/calendar/review/kelantan-years.json"));
const keys=["Jan","Feb","Mac","Apr","Mei","Jun","Jul","Ogos","Sep","Okt","Nov","Dis"];
const archive={
 KTN01:["124d083da74779446d4252586d9a9950adabd1adf08c1b72d1f96ee73b3ae057","400a89549905dd49dc6d08d474d28190dde54116cc3742aa9f2c60bb37aa17d4"],
 KTN02:["ca05cfb8457aa326782ae193a8eb0235360aa4c91afdd52332e349c75dbcd4f4","335b87c4a84d3f4fa7ffe044e43c6cb3c8c743c6d56d95c493d58070a828ee30"]
};
function minutes(t){
 assert.match(t,/^([01]\d|2[0-3]):[0-5]\d(:00)?$/);
 return parseInt(t)*60+Number(t.slice(3,5));
}
const empty=()=>[0,0,0,0];
const replay=[];
for(const [zone,station,city] of [["KTN01",[6+1/60,101+59/60],[6.04861,102.273206]],["KTN02",[4.95,101.5],[5.7025,101.8432]]]){
 for(let year=2018;year<=2021;year++){
  let data,sha256;
  if(year<=2019){
   const f=read(dir+zone+(year===2018?"-2018":"")+".json");
   sha256=hash(f);
   assert.equal(sha256,archive[zone][year-2018]);
   const origin=JSON.parse(f);
   assert.deepEqual([origin.status,origin.zone,origin.periodType],["OK!",zone,"duration"]);
   data=origin.prayerTime.map((r,i)=>{
    const d=new Date(Date.UTC(year,0,i+1)),date=d.toISOString().slice(0,10);
    assert.equal(r.date,date.slice(-2)+"-"+keys[d.getUTCMonth()]+"-"+year);
    return [date,minutes(r.isha)];
   });
  }else{
   const f=read("test-data/private/0.5.0/additional/jakim/"+zone+"/"+year+".csv","utf8");
   sha256=hash(f);
   const lines=f.trim().split(/\r?\n/);assert.equal(lines.shift(),"date,fajr,sunrise,dhuhr,asr,maghrib,isha");
   const rows=lines.map(l=>{const [date,...cells]=l.split(",");return [date,...cells.map(minutes)]});
   assert.equal(hash(JSON.stringify(rows)),old.find(r=>r.zone===zone&&r.year===year).sha256);
   data=rows.map(a=>[a[0],a[6]]);
  }
  assert.equal(data.length,year===2020?366:365);
  const rec={zone,year,station,city,sha256,days:data.length,selected:empty(),solar:empty(),agreement:empty(),controls:{},misses:[]};
  const digest=createHash("sha256");
  for(const [i,[date,t]] of data.entries()){
   assert.equal(Date.parse(date),Date.UTC(year,0,i+1));
   const clock=([latitude,longitude],regional=true)=>minutes(calculatePrayerEvents({latitude,longitude,date,method:"jakim",timezone:"Asia/Kuala_Lumpur",jakimRegion:regional?"kelantan":undefined}).isha.time);
   const v=clock(station),w=Math.ceil(Math.floor(solar[zone][date]*60)/60);
   const checks={city18:clock(city,false),city17:clock(city),station18:clock(station,false)};
   if(zone==="KTN01"){
    const demo=[6.1254,102.2381];
    checks.demo18=clock(demo,false);
    checks.demo17=clock(demo);
   }
   digest.update(date+" "+[v,...Object.values(checks)].join(",")+"\n");
   const delta=Math.abs(v-t);
   if(delta>1)rec.misses.push({date,delta:v-t,independentDelta:w-t});
   for(let n=0;n<4;n++){
    rec.selected[n]+=+(delta<=n);rec.solar[n]+=+(Math.abs(w-t)<=n);rec.agreement[n]+=+(Math.abs(v-w)<=n);
   }
   for(const [name,value] of Object.entries(checks)){
    const c=rec.controls[name]??={hits:empty(),loss:empty(),gain:empty(),worse:0,better:0};
    const d=Math.abs(value-t);
    c.worse+=+(delta>d);c.better+=+(delta<d);
    for(let n=0;n<4;n++){
     c.hits[n]+=+(d<=n);
     c.loss[n]+=+(d<=n&&delta>n);
     c.gain[n]+=+(d>n&&delta<=n);
    }
   }
  }
  rec.predictions=digest.digest("hex");
  replay.push(rec);
 }
}
writeFileSync("site/calendar/review/kelantan66.json",JSON.stringify(replay)+"\n");
