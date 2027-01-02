// Offline only. Run after building with node research/moon60.mjs /private/tmp/azdeep
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { minute, readCalendar } from "./moonsighting-calendar.mjs";
import { calculatePrayerEvents } from "../dist/index.js";
const path = name => new URL("../site/calendar/review/"+name+".json",import.meta.url);
const read = name => JSON.parse(readFileSync(path(name)));
const keys = ["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const prior = read("moon48");
const catalog = JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url)));
const extra = [...read("moonsighting-world").filter(r=>r.method===2).map(r=>({...r,year:2027})),
  ...read("moonsighting-boundary").sites.filter(r=>!r.synthetic)].filter(r=>!prior.some(p=>p.sha256===r.sha256));
const nz = read("moonsighting-clocks").auckland;
function stats() {
  const counts = ()=>keys.map(()=>[0,0,0,0]);
  return {days:0, point:counts(), red:counts(), guard:counts(), redLoss:counts(), guardLoss:counts(),
    guardLossVsRed:counts(), guardGainVsRed:counts(), oneMinuteSwitches:0};
}
const groups = {london2026:stats(), prior:stats(), additional:stats(), all:stats()};
const records = [];
for (const {id,year,sha256} of [...prior,...extra]) {
  const point = catalog.find(r=>r.id===id);
  const old = prior.some(p=>p.sha256===sha256);
  const dir = old ? "test-data/private/swarm/"+(year===2028?"msc45":year<2028?"moon7":"moon48") : process.argv[2];
  const table = readCalendar(dir,point,year,2);
  assert.equal(sha256,table.sha256);
  const {latitude,longitude,timezone,city} = point;
  const url = "https://www.moonsighting.com/praytable.php?year="+year+"&tz="+timezone+"&lat="+latitude+"&lon="+longitude+"&method=2&both=false&time=0";
  const record = {id,year,city,latitude,longitude,timezone,url,sha256,old,...stats(),lostDates:[],guardMisses:[]};
  const london = id==="5ZFPR" && year===2026;
  const buckets = [record,groups.all,old ? groups.prior : groups.additional];
  if (london) buckets.push(groups.london2026);
  const hash = createHash("sha256");
  for (const {date,clocks} of table.days) {
    for (const b of buckets) b.days++;
    const input = {latitude,longitude,timezone,date,method:"moonsighting",madhab:"standard"};
    const a = calculatePrayerEvents(input), b = calculatePrayerEvents({...input,moonsightingProfile:"method-2"});
    const shift = sha256===nz.sha256 ? nz.decisions.find(d=>d.date===date)?.shift??0 : 0;
    for (const [i,key] of keys.entries()) {
      const first = a[key], second = b[key];
      const change = second.utcMinute-first.utcMinute;
      hash.update(first.utcMinute+"/"+second.utcMinute+"\n");
      const err = e=>minute(e.time)+1440*e.dayOffset-clocks[i]-shift;
      const x=err(first), y=err(second), z=Math.abs(change)<=1 ? x : y;
      assert.equal(y-x,change);
      if(!x && y) record.lostDates.push({date,key,change});
      if(Math.abs(y)<=1 && Math.abs(z)>1) record.guardMisses.push({date,key,change,redError:y,guardError:z});
      for (const r of buckets) {
        if(key==="isha" && Math.abs(change)===1) r.oneMinuteSwitches++;
        for(let t=0;t<=3;t++) {
          const p=Math.abs(x)<=t, m=Math.abs(y)<=t, g=Math.abs(z)<=t;
          r.point[i][t]+=+p; r.red[i][t]+=+m; r.guard[i][t]+=+g;
          r.redLoss[i][t]+=+(p&&!m); r.guardLoss[i][t]+=+(p&&!g);
          r.guardLossVsRed[i][t]+=+(m&&!g); r.guardGainVsRed[i][t]+=+(g&&!m);
        }
      }
    }
  }
  record.engine=hash.digest("hex");
  records.push(record);
}
writeFileSync(path("moon60"),JSON.stringify({keys,thresholds:[0,1,2,3],clockReview:"moonsighting-clocks.json",groups,records})+"\n");
