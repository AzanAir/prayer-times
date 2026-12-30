import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
const root="test-data/private/swarm/morocco48/";
const hashes={};
function checked(path,sha){
 const bytes=readFileSync(path);
 assert.equal(createHash("sha256").update(bytes).digest("hex"),sha);
 hashes[path.split("/").at(-1)]=sha;
 return bytes;
}
const file=checked(root+"jan27.js","ff55464f1d84be29732e756d19c7acef1eea5beb4f2ecf12d1d1073b96fe2a81");
const sheet=JSON.parse(file.toString().match(/\.push\((.*)\);\s*$/)[1]);
assert.deepEqual([sheet.annee,sheet.mois,sheet.fuseau],[2027,1,"GMT"]);
assert.deepEqual(sheet.cols,["Fajr","Chorouq","Dhuhr","Asr","Maghrib","Ishae"]);
assert.equal(sheet.villes.length,190);
assert.ok(sheet.villes.every(x=>x.h.length===9));
const sites=JSON.parse(readFileSync("site/calendar/review/atlas46.json")).moroccoSrtm.sites;
const points=JSON.parse(readFileSync("research/calculator-cities.json"));
const dateAt=(d,i)=>new Date(Date.parse(d)+86400000*i).toISOString().slice(0,10);
const minute=t=>{assert.match(t,/^[0-2]\d:[0-5]\d$/);return Number(t.slice(0,2))*60+Number(t.slice(-2));};
const stats=()=>({days:0,base:[0,0,0,0],trial:[0,0,0,0],lost:[0,0,0,0]});
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const report={url:"https://www.habous.gov.ma/data/horaires-2027-01.js",hashes,keys,start:"2027-01-01",end:"2027-01-09",official:keys.map(stats),cities:{},secondary:stats()};
const predictions=createHash("sha256");
function score(row,a,b,ref){
 row.days++;
 for(let i=0;i<4;i++){
  const old=Math.abs(a-ref)<=i,now=Math.abs(b-ref)<=i;
  row.base[i]+=+old;row.trial[i]+=+now;row.lost[i]+=+(old&&!now);
 }
}
function clocks(id,date,local=false){
 const point=points.find(p=>p.id===id);
 const east=Math.acos(6371000/(6371000+sites[id].height))*180/Math.PI;
 const o={...point,date,method:"morocco"};
 const events=calculatePrayerEvents(o);
 const horizon=calculatePrayerEvents({...o,moroccoHorizon:{east,west:0}});
 const clock=e=>local?minute(e.time):e.utcMinute-Date.parse(date)/60000;
 const base=keys.map(k=>clock(events[k]));
 const trial=Math.min(base[1],clock(horizon.sunrise));
 predictions.update([id,date,...base,trial].join(",")+"\n");
 return {base,trial};
}
for(const id of Object.keys(sites).sort()){
 const name=points.find(p=>p.id===id).city.split(" ·")[0];
 const rows=sheet.villes.filter(v=>v.n===name);
 assert.equal(rows.length,1);
 report.cities[id]=stats();
 rows[0].h.forEach((v,i)=>{
  const {base,trial}=clocks(id,dateAt(report.start,i));
  assert.equal(v.length,6);
  v.forEach((t,j)=>score(report.official[j],base[j],j===1?trial:base[j],minute(t)));
  score(report.cities[id],base[1],trial,minute(v[1]));
 });
}
// Manually transcribed sunrise minutes, Rajab 1448. Older blog URLs serve rotating PDFs.
checked(root+"rajab.pdf","1e041becc0f7f14054fe6cc7259c8da65e270a02abaa54fca04aaf34e3e71061");
const dec=checked("test-data/private/0.5.0/morocco/JPJKX.csv","ae8c937ccd119b489a5d5a8fe548d17157cd5405bf0e5e2724877bd55be98b18").toString().trim().split("\n").slice(-21).map(l=>minute(l.split(",")[2]));
const jan=sheet.villes.find(v=>v.n==="خريبكة").h.map(r=>minute(r[1]));
const printed=checked(root+"rajab.txt","cbdbf0e43e2e638fe3df5d480df741bdd459615360b02d9bd7732c99eb55bf47").toString().trim().split(" ").map(x=>420+Number(x));
assert.deepEqual([...dec,...jan],printed);
report.mirrorOverlap=printed.length;
// Separately dated Shawwal 1447. Arabic table prints minute then hour, with civil-time shift.
const lines=checked(root+"khouribga.txt","83c6a05fbb3b855eb82315aad6a82885a0b650a9bc337d224839586709653966").toString().trim().split("\n");
assert.equal(lines.length,29);
lines.forEach((l,i)=>{
 const date=dateAt("2026-03-20",i);
 const v=l.split(" ").map(Number);
 assert.equal(v.at(-1),i+1);
 if(i===12)assert.equal(v.length,13);
 else assert.equal(v[12],Number(date.slice(-2)));
 assert.ok([6,7].includes(v[9])&&v[8]<60);
 const {base,trial}=clocks("JPJKX",date,true);
 score(report.secondary,base[1],trial,v[9]*60+v[8]);
});
report.predictions=predictions.digest("hex");
console.log(report.official,report.secondary);
writeFileSync("site/calendar/review/morocco48.json",JSON.stringify(report,null,2)+"\n");
