import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateJakimHistoricalZone} from "../dist/index.js";
const load=p=>JSON.parse(readFileSync(process.argv[2]+"/"+p));
const save=(name,r)=>writeFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url),JSON.stringify(r,null,2)+"\n");
const report=load("jakim25/report.json"),check=load("jakim25/verified.json");
const file=readFileSync(process.argv[2]+"/jakim25/WLY02-2019.json");
assert.equal(createHash("sha256").update(file).digest("hex"),report.sha);
const ref=JSON.parse(file),hash=createHash("sha256");
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const counts=keys.map(()=>[0,0,0,0]);
const minute=t=>parseInt(t)*60+Number(t.slice(3,5));
assert.equal(ref.prayerTime.length,365);
for(const [i,row] of ref.prayerTime.entries()){
 const date=new Date(Date.UTC(2019,0,i+1)).toISOString().slice(0,10);
 const r=calculateJakimHistoricalZone({zone:"WLY02",date});
 hash.update([date,...keys.map(k=>r[k].time)].join(",")+"\n");
 keys.forEach((k,j)=>{
  const d=minute(r[k].time)-minute(row[k==="sunrise"?"syuruk":k]);
  for(let n=0;n<4;n++)counts[j][n]+=+(Math.abs(d)<=n);
 });
}
assert.equal(hash.digest("hex"),report.digest);
assert.deepEqual(counts,report.trial);
save("labuan-2019",{...report,check});
const versions=load("isna25/report.json").map(({month,url,sha256,days,misses,states})=>({
 month,url,sha256,days,misses,created:states[0].created.slice(2,10),versions:states.length,
 changedColumns:states.flatMap(s=>s.changes.map(c=>c.column))
}));
save("kingston-editions",versions);
save("altai-seat",load("asia25/result.json"));
