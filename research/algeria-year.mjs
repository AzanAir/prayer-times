// Muharram through Dhu al-Hijjah 1448. Verify the source rows before computing.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {join} from "node:path";
import assert from "node:assert/strict";
import {calculatePrayerEvents as calc} from "../dist/index.js";
const dir=process.argv[2],keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const counts=()=>keys.map(()=>[0,0,0]);
const make=id=>({id,days:0,baseline:counts(),events:counts(),lost:0,gained:0,exactLost:0});
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const rows=[],study=[],extra=make("dzAdditional");
const controls=new Map(process.argv.slice(3,5).flatMap(f=>readFileSync(f,"utf8").trim().split(/\r?\n/)).map(l=>{
 const a=l.split(",");
 return [a[7]+a[0],a.slice(0,7).join(",")];
}));
assert.equal(controls.size,84);
for(const [city,latitude,longitude,digest] of [
 ["Adrar",27.87429,-0.29388,"f34f0996295496f5c511d00b32050b76a4935395760deb78f8b24d07a0d2d66f"],
 ["Djelfa",34.67279,3.263,"29b5892701616a58140a239a2a9b8cd21605b56bafb31ae913c6498022c142f0"]
]){
 const content=readFileSync(join(dir,city+".csv"),"utf8");
 assert.equal(createHash("sha256").update(content).digest("hex"),digest);
 const r=make("dz"+city);
 r.url="https://marw.gov.dz/media/calendrier/1448/"+city+".pdf";
 for(const line of content.trim().split("\n")){
  const [date,...clocks]=line.split(",");
  assert.equal(date,new Date(Date.UTC(2026,5,16+r.days)).toISOString().slice(0,10));
  assert.equal(clocks.length,6);
  assert.ok(clocks.every((s,i)=>/^\d\d:[0-5]\d$/.test(s)&&(!i||minute(s)>minute(clocks[i-1]))));
  const opt={date,latitude,longitude,method:"algeria",timezone:"Africa/Algiers"};
  const a=calc({...opt,regionalProfile:"algeria-sunset"}),b=calc(opt);
  assert.deepEqual(b,calc({...opt,countryCode:"DZ",regionalProfile:"algeria-3"}));
  const groups=[r];
  if(controls.has(city+date)){
    assert.equal(controls.get(city+date),line);
    controls.delete(city+date);
  }else groups.push(extra);
  for(const g of groups){
   g.days++;
   keys.forEach((k,i)=>{
    const x=minute(a[k].time)-minute(clocks[i]),y=minute(b[k].time)-minute(clocks[i]);
    assert.equal(y-x,i===4?3:0);
    for(const [cell,d] of [[g.baseline[i],x],[g.events[i],y]]){
     cell[0]++;cell[1]+=+(d===0);cell[2]+=+(Math.abs(d)<=1);
    }
    g.lost+=+(Math.abs(x)<=1&&Math.abs(y)>1);
    g.gained+=+(Math.abs(x)>1&&Math.abs(y)<=1);
    g.exactLost+=+(x===0&&y!==0);
   });
  }
  rows.push([line,city,latitude,longitude,opt.timezone].join(","));
 }
 assert.equal(r.days,355);
 study.push(r);
}
assert.equal(controls.size,0);
study.push(extra);
for(const g of study)console.log(g.id,g.days,g.gained,g.lost,g.exactLost,g.events.map(a=>a[1]));
writeFileSync(new URL("../site/calendar/review/algeria-year.json",import.meta.url),JSON.stringify(study,null,2)+"\n");
writeFileSync(join(process.argv[5],"algeria.csv"),rows.join("\n")+"\n");
