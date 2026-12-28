import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { calculatePrayerEvents } from "../dist/index.js";

const events=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const years=JSON.parse(readFileSync(process.argv[2],"utf8"));
assert.deepEqual(years.map(y=>y.year),[2024,2025,2026]);
function times(date,latitude,longitude){
  const day=calculatePrayerEvents({date,latitude,longitude,timezone:"Europe/Athens",method:"mwl"});
  return events.map(key=>{
    assert.equal(day[key].dayOffset,0);
    const [h,m]=day[key].time.split(":").map(Number);
    return h*60+m;
  });
}
const results=years.map(({rows,...meta})=>{
  const hist={};
  function compare(key,a,b){
    hist[key]??=events.map(()=>({}));
    events.forEach((_,i)=>{
      const d=a[i]-b[i];
      assert(Number.isInteger(d));
      const bin=hist[key][i];
      bin[d]=(bin[d]??0)+1;
    });
  }
  for(const [date,refs,solar] of rows){
    const printed=times(date,37.9833,23.7333);
    compare("printed",printed,refs);
    compare("catalog",times(date,37.988579,23.728541),refs);
    compare("solar",solar,refs);
    compare("engineSolar",printed,solar);
  }
  const counts=Object.fromEntries(Object.entries(hist).map(([k,bins])=>[k,bins.map(bin=>
    [0,1,2,3].map(limit=>Object.entries(bin).reduce((n,[d,v])=>n+(Math.abs(d)<=limit?v:0),0))
  )]));
  return {...meta,days:rows.length,...counts,hist};
});
writeFileSync(new URL("../site/calendar/review/mwl-athens.json",import.meta.url),JSON.stringify(results,null,2)+"\n");
