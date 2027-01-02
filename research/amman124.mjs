import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents as calc,calculateAmmanTimetableTrial as trial} from "../dist/index.js";
import prior from "../site/calendar/review/amman75.json" with {type:"json"};
const {station}=prior;
const dir="test-data/private/swarm/amman124/",pins={};
function read(file){
 const bytes=readFileSync(dir+file+".json");
 pins[file]=createHash("sha256").update(bytes).digest("hex");
 return JSON.parse(bytes);
}
const rows=read("calendar"),index=read("index"),solar=read("solar");
assert.equal(pins.calendar,"2a8dd4ac0170182f3504b5eb091bdafcd7baf83ad70e58585bdd8551ed49ab9e");
assert.equal(pins.index,"c248e04be159e9d00fd91379733a8817087cecc8dde84937d49712bf90883eac");
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>[0,0,0,0];
const group=()=>({days:0,base:keys.map(empty),pair:keys.map(empty),solar:[empty(),empty()],difference:empty(),misses:[]});
const years={"2026":group(),"2027":group()},months={},unlabeled=group();
const minute=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
const hit=(a,v)=>a.forEach((_,j)=>a[j]+=+(Math.abs(v)<=j));
function score(g,date,clocks,secondary){
 const a=calc({...station,date}),b=trial({date});
 const c=calc({...station,date,latitude:31.98333,longitude:35.98333});
 assert.equal(minute(c.sunrise.time)-minute(b.sunrise.time),6);
 g.days++;
 for(const [j,key] of keys.entries()){
  const ref=minute(clocks[j]),err=minute(b[key].time)-ref;
  hit(g.base[j],minute(a[key].time)-ref);
  hit(g.pair[j],err);
  if(Math.abs(err)>3)g.misses.push({date,key,err});
 }
 for(const [j,x] of [a,c].entries())hit(g.solar[j],minute(x.sunrise.time)-solar[date][j]);
 if(secondary)hit(g.difference,minute(secondary[1])-minute(clocks[1]));
}
for(const [i,[date,...clocks]] of rows.entries()){
 assert.equal(date,new Date(Date.UTC(2026,10,1+i)).toISOString().slice(0,10));
 score(years[date.slice(0,4)],date,clocks);
 score(months[date.slice(0,7)]??=group(),date,clocks);
}
for(const [date,...clocks] of index)score(unlabeled,date,clocks,rows.find(r=>r[0]===date).slice(1));
const report={url:"https://mawaqeetna.com/assets/pdf/mawaqeet-alsalah-amman.pdf",sha256:"347803be5de7bc29ffeb2fbc85f7f03c6774a9cb2803c7e414e831222c567665",ministry:"https://awqaf.gov.jo/ar/Pages/PrayerTime",pins,keys,years,months,unlabeled};
writeFileSync("site/calendar/review/amman124.json",JSON.stringify(report)+"\n");
console.log(years,unlabeled);
