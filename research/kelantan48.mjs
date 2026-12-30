// Run from prayer-times with the local published-clock archive.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {calculatePrayerEvents,calculateJakimHistoricalZone,calculateJakim2027Trial} from "../dist/index.js";
const read=p=>readFileSync(p,"utf8");
const review="site/calendar/review/";
const archived=JSON.parse(read(review+"kelantan-years.json"));
const district=JSON.parse(read("research/malaysia-ids.json"));
const kelantan=Object.keys(district).filter(id=>district[id].zone.startsWith("KTN"));
assert.deepEqual(kelantan,["PLL9H"]);
assert.equal(district.PLL9H.zone,"KTN01");
const sheet=read("test-data/private/swarm/kelantan48/ramadan25.txt");
const sha=s=>createHash("sha256").update(s).digest("hex");
assert.equal(sha(sheet),"1c27d16b09831ff36768860ac41c829fd13aae650ff761dcb290e9fdeec3268e");
const zones=["KTN01","KTN02"];
const points=[[6+1/60,101+59/60],[4+57/60,101+30/60]];
const minute=t=>60*Number(t.slice(0,2))+Number(t.slice(-2));
const empty=()=>[0,0,0,0];
const count=(row,delta)=>row.forEach((v,n)=>row[n]=v+Number(Math.abs(delta)<=n));
const pdf={
  url:"https://www.islam.gov.my/images/ramadhan%20ALFALAH/jadual%20imsak%202025M/jadual%20imsak%202025M/JADUAL%20IMSAK%20DAN%20BERBUKA%20PUASA%20EDARAN%20MEDIA_KELANTAN.pdf",
  extractSha256:sha(sheet),points,maghrib:[empty(),empty()],swappedMaghrib:[empty(),empty()]
};
const printed=sheet.trim().split("\n");
assert.equal(printed.length,58);
const report={zones,pdf,isha:{jeli18:empty(),jeli17:empty(),posDakoh17:empty(),rantauPanjang17:empty(),difference:empty(),reversedDifference:empty()},days:0};
const predictions=createHash("sha256");
for(let year=2022;year<=2027;year++){
 const tables=zones.map(zone=>{
  const rows=read("test-data/private/0.5.0/additional/jakim/"+zone+"/"+year+".csv").trim().split(/\r?\n/);
  assert.equal(rows.shift(),"date,fajr,sunrise,dhuhr,asr,maghrib,isha");
  const table=rows.map(line=>{const [date,...cells]=line.split(",");return [date,...cells.map(minute)]});
  assert.equal(sha(JSON.stringify(table)),archived.find(r=>r.zone===zone&&r.year===year).sha256);
  return table;
 });
 for(const [i,[date,,,,,,isha1]] of tables[0].entries()){
  const [stamp,,,,,,isha2]=tables[1][i];
  assert.equal(date,stamp);
  const local=(latitude,longitude,jakimRegion)=>calculatePrayerEvents({latitude,longitude,method:"jakim",timezone:"Asia/Kuala_Lumpur",date,jakimRegion});
  const [first,second]=zones.map((zone,j)=>{
   const e=year===2027?calculateJakim2027Trial({date,area:zone}):calculateJakimHistoricalZone({zone,date});
   assert.deepEqual(e.isha,local(...points[j],"kelantan").isha);
   return minute(e.isha.time);
  });
  const a=minute(local(5.7025,101.8432).isha.time);
  const b=minute(local(5.7025,101.8432,"kelantan").isha.time);
  predictions.update([date,first,second,a,b].join(",")+"\n");
  const h=report.isha;
  count(h.jeli18,a-isha2);
  count(h.jeli17,b-isha2);
  count(h.posDakoh17,second-isha2);
  count(h.rantauPanjang17,first-isha2);
  count(h.difference,(second-first)-(isha2-isha1));
  count(h.reversedDifference,(first-second)-(isha2-isha1));
  report.days++;
  if(date<"2025-03-02"||date>"2025-03-30")continue;
  const day=Number(date.slice(-2));
  zones.forEach((zone,j)=>{
   const [key,ramadan,march,,clock]=printed[j*29+day-2].split(" ");
   assert.deepEqual([key,ramadan==="NUZUL"?17:+ramadan,+march],[zone,day-1,day]);
   assert.match(clock,/^7\.[0-5]\d$/);
   const sunset=19*60+Number(clock.slice(-2));
   count(pdf.maghrib[j],sunset-tables[j][i][5]);
   count(pdf.swappedMaghrib[j],sunset-tables[1-j][i][5]);
  });
 }
}
report.predictions=predictions.digest("hex");
console.log(report);
writeFileSync(review+"kelantan48.json",JSON.stringify(report,null,2)+"\n");
