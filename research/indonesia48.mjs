// Four printed city tables. Local archive includes three indexed extracts and a Bawaslu PDF.
import {calculatePrayerEvents} from "../dist/index.js";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
const root="test-data/private/swarm/indonesia48/";
const read=f=>readFileSync(root+f);
const sha=x=>createHash("sha256").update(x).digest("hex");
const catalog=JSON.parse(readFileSync("../location-catalog/locations.json"));
const minutes=s=>{assert.match(s,/^(?:[01]\d|2[0-3]):[0-5]\d$/);return Number(s.slice(0,2))*60+Number(s.slice(-2));};
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const dated=new Set();
const output={keys,rows:[]};
assert.equal(sha(read("lampung.pdf")),"a8a62e51cd3b171da8aa0972e146feb5deda171d4b297d01872ca0ed0a0a0f8a");
output.lampungPdf=sha(read("lampung.pdf"));
for(const [id,name,start,url,digest] of [
 ["JMWMA","sem24","2024-03-12","https://jateng.kemenag.go.id/wp-content/uploads/2024/03/Jadwal-Imsakiyah-2024.pdf","07c0083eecd4a62ef3dc0d410bfc712f2d1b4982158f1fb935d9ce08d7e31c26"],
 ["JMWMA","sem25","2025-03-01","https://jateng.kemenag.go.id/wp-content/uploads/2025/02/Hijau-dan-Putih-Dekorasi-Islami-Jadwal-Imsakiyah-Ramadhan-Dokumen-A4-1-1.pdf","7238de37301542b6feaaf92ed5ebb716bd8072be2d4a98703b5ff98b6ad02728"],
 ["JMWMA","sem26","2026-02-19","https://jateng.kemenag.go.id/wp-content/uploads/2026/02/Jadwal-Imsakiyah-Bulan-Ramadan-1447-H.pdf","4c961ccf4ac256af3bf234e6a40289c1e2a947c30cf59844cfe285bb506491fe"],
 ["Y4YND","lampung26","2026-02-19","https://lampung.bawaslu.go.id/sites/prov_lampung/files/2026-02/JADWAL%20IMSAKIYAH%202026.pdf","b35e55cd96e255bec3413f34d8960778f53bf11eee8156edc65003de7ff97458"]
]){
 const {city,latitude,longitude,timezone}=catalog.find(r=>r.id===id);
 assert.equal(timezone,"Asia/Jakarta");
 const input=read(name+".txt");
 assert.equal(sha(input),digest);
 const lines=input.toString().trim().split(/\r?\n/);
 assert.equal(lines.length,name==='sem24'?29:30);
 const predictions=createHash("sha256");
 const indexed=name.startsWith("sem");
 const row={id,city,latitude,longitude,timezone,start,url,digest,indexed,days:lines.length,hits:keys.map(()=>[0,0,0,0]),diffs:keys.map(()=>({})),misses:[]};
 for(const [i,l] of lines.entries()){
  const date=new Date(Date.parse(start)+86400000*i).toISOString().slice(0,10);
  assert.ok(!dated.has(id+date));dated.add(id+date);
  const fields=l.split(" ");
  let clocks;
  if(indexed){
   assert.equal(fields.length,11);
   const [day,d,month,imsak,fajr,rise,,noon,asr,set,isha]=fields;
   assert.equal(+day,i+1);
   assert.equal(+d,+date.slice(-2));
   assert.equal(month,({"02":"FEBRUARI","03":"MARET","04":"APRIL"})[date.slice(5,7)]);
   assert.equal(minutes(imsak),minutes(fajr)-10);
   clocks=[fajr,rise,noon,asr,set,isha].map(minutes);
  }else{
   assert.equal(fields.length,6);
   clocks=fields.map((m,i)=>minutes(["04","06","12","15","18","19"][i]+":"+m));
  }
  assert.ok(clocks.every((c,j)=>!j||c>clocks[j-1]));
  const events=calculatePrayerEvents({latitude,longitude,timezone,date,method:"kemenag"});
  predictions.update([date,...keys.map(k=>events[k].utcMinute)].join(",")+"\n");
  for(const [j,key] of keys.entries()){
   assert.equal(events[key].dayOffset,0);
   const delta=minutes(events[key].time)-clocks[j];
   row.diffs[j][delta]=(row.diffs[j][delta]??0)+1;
   if(Math.abs(delta)>1)row.misses.push({date,key,delta});
   for(let t=0;t<=3;t++)row.hits[j][t]+=+(Math.abs(delta)<=t);
  }
 }
 output.rows.push({...row,predictions:predictions.digest("hex")});
 console.log(name,row.hits,row.misses.length,row.misses.slice(0,4));
}
assert.equal(dated.size,119);
writeFileSync("site/calendar/review/indonesia48.json",JSON.stringify(output,null,2)+"\n");
