// Local mosque schedules, not a UOIF-issued national table. Use only prayer starts.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const slug="mosquee-saint-genies-de-malgoires-saint-genies-de-malgoires-30190-france";
const source={
 saint:{notice:"https://mawaqit.net/fr/m/"+slug,directory:"https://www.mosquee-proche.com/mosquee/"+slug+"/25597/",
  announced:"2026-05-15",latitude:43.945,longitude:4.219},
 cachan:{notice:"https://mawaqit.net/fr/m/mosquee-falah-cachan",directory:"https://www.mosquee-proche.com/mosquee/mosquee-falah-cachan/1/",
  announced:"2023-03-01",latitude:48.78357926042,longitude:2.326027082209}
};
const hashes={june:"9989a30438f0577623e2134c0a96f9577930fa5d64baeb6b4443f7c06123a6f0",saint:"423d914966a5aa4f24488b75a884dcad22652eabcbf4bd0dc3aadbedb274553c",cachan:"8f218b26d3ce6dde4a8bed434f16b2e6473d130bfab3fdbde142c664a080795b",
 dirsaint:"4e2a938e4f4012bbc1bf4f3a1b80b1d2df77f61e2e586cdb59ef78b998daf3be",dircachan:"806f1af76a9e2f6c51b030aa1493024102613a5efd88ebd9ac2be765b1575ae4"};
const read=id=>{
 const bytes=readFileSync("test-data/private/swarm/france48/"+id+".html");
 assert.equal(createHash("sha256").update(bytes).digest("hex"),hashes[id]);
 return bytes.toString();
};
const minutes=v=>{
 assert.match(v,/^([01]\d|2[0-3]):[0-5]\d$/);
 return parseInt(v)*60+Number(v.slice(-2));
};
const rows=[];
const counts=()=>keys.map(()=>[0,0,0,0]);
function study(city,start,records,kind){
 const {latitude,longitude}=source[city];
 const r={city,start,kind,invalidOrder:0,days:records.length,base:counts(),trial:counts(),loss:counts(),gain:counts(),otherSite:counts(),otherLoss:counts()};
 const hash=createHash("sha256");
 for(const [i,record] of records.entries()){
  const date=new Date(Date.parse(start)+86400000*i).toISOString().slice(0,10);
  const target=record.map(minutes);
  assert.equal(target.length,6);
  assert.ok(target.every((v,k)=>!k||v>target[k-1]));
  const e=calculatePrayerEvents({latitude,longitude,date,method:"france",timezone:"Europe/Paris"});
  const base=keys.map(k=>minutes(e[k].time));
  const [f,s,d,a,m]=base;
  // Descriptive trials on observed schedules, never input to the default calculation.
  const saint=[f-8,s,d+5,a,m+3,m+83],cachan=[f-6,s,Math.max(780,d+5),Math.max(900,a),m+3,1155];
  const [trial,other]=city==="saint"?[saint,cachan]:[cachan,saint];
  if(trial.some((v,i)=>i>0&&v<=trial[i-1]))r.invalidOrder++;
  hash.update([date,...keys.map(k=>e[k].utcMinute)].join(",")+"\n");
  if(city==="saint")assert.equal(target[5]-target[4],80);
  else if(kind==="summer-transfer")assert.equal(target[5]-target[4],90);
  else assert.equal(target[5],1155);
  for(let k=0;k<6;k++)for(let n=0;n<4;n++){
   const before=Math.abs(base[k]-target[k])<=n,after=Math.abs(trial[k]-target[k])<=n;
   if(kind!=="mosque-template"){
    const crossed=Math.abs(other[k]-target[k])<=n;
    r.otherSite[k][n]+=+crossed;r.otherLoss[k][n]+=+(before&&!crossed);
   }
   r.base[k][n]+=+before;r.trial[k][n]+=+after;
   r.loss[k][n]+=+(before&&!after);r.gain[k][n]+=+(!before&&after);
  }
 }
 if(kind==="mosque-template"){delete r.otherSite;delete r.otherLoss;}
 r.engine=hash.digest("hex");
 rows.push(r);
}
const fmt=new Intl.DateTimeFormat("fr-FR",{weekday:"long",day:"numeric",month:"long",timeZone:"UTC"});
for(const [city,p] of Object.entries(source)){
 const notice=read(city),page=read("dir"+city);
 const declaration=city==="saint"?"angle de 12°":"12° (anciennement UOIF)";
 for(const s of [notice,page])assert.ok(s.includes(declaration));
 assert.ok(page.includes('datetime="'+p.announced+'"'));
 assert.equal(+/var latitude = (.*);/.exec(notice)[1],p.latitude);
 assert.equal(+/var longitude = (.*);/.exec(notice)[1],p.longitude);
 assert.ok(page.includes("Décembre 2026")&&page.includes("Janvier 2027"));
 const records=[...page.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].filter(m=>m[1].includes('data-label="Jour"')).map((m,i)=>{
  const cells=[...m[1].matchAll(/<td [^>]+>(.*?)<\/td>/g)].map(g=>g[1]);
  assert.equal(cells.shift().toLowerCase(),fmt.format(Date.UTC(2026,11,i+1)));
  return cells;
 });
 assert.equal(records.length,62);
 if(city==="saint"){
  // Mawaqit publishes a month/day template. DST transitions pin the replay to 2026.
  const {calendar,timezone}=JSON.parse(/var confData = (.*);/.exec(notice)[1]);
  assert.equal(timezone,"Europe/Paris");
  assert.equal(calendar.length,12);
  for(const [month,day,direction] of [[3,29,1],[10,25,-1]]){
   const m=calendar[month-1];
   assert.equal(minutes(m[day][2])-minutes(m[day-1][2]),60*direction);
  }
  for(const [i,record] of records.entries())assert.deepEqual(record,calendar[i<31?11:0][i%31+1]);
  const post=Array.from({length:199},(_,i)=>{
   const day=new Date(Date.UTC(2026,4,i+16));
   return calendar[day.getUTCMonth()][day.getUTCDate()];
  });
  study(city,"2026-05-16",post,"mosque-template");
 }
 study(city,"2026-12-01",records.slice(0,31),city==="saint"?"mosque-and-directory":"directory");
 study(city,"2027-01-01",records.slice(31),city==="saint"?"mosque-and-directory":"directory");
}
// Winter parameters applied unchanged to an earlier directory snapshot.
const june=readFileSync("test-data/private/swarm/france48/june.json");
assert.equal(createHash("sha256").update(june).digest("hex"),hashes.june);
const summer=JSON.parse(june);
assert.equal(summer.length,30);
study("cachan","2026-06-01",summer.map(([day,...events],i)=>{
 assert.equal(day,i+1);return events;
}),"summer-transfer");
writeFileSync("site/calendar/review/france48.json",JSON.stringify({keys,source,hashes,rows},null,2)+"\n");
for(const r of rows)console.log(r.city,r.start,r.days,r.base.map(c=>c[3]),r.trial.map(c=>c[3]),r.loss.map(c=>c[0]),r.loss.map(c=>c[1]));
