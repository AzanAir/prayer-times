// Offline validation against one privately saved 2026 HTML table from pray.php.
import assert from "node:assert/strict";
import { readFileSync,writeFileSync } from "node:fs";
import { calculatePrayerEvents } from "../dist/index.js";
const html=readFileSync(process.argv[2],"utf8");
assert.ok(html.includes("latitude is -33.8688, the longitude is 151.2093, and the timezone is Australia/Sydney"));
for(const name of ["2026","Asr(S)","Isha(S)"])assert.ok(html.includes(name));
const rows=[...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(m=>
  [...m[1].matchAll(/<td\b[^>]*>(.*?)<\/td>/gis)].map(n=>n[1].replace(/<[^>]+>/g,"").trim())).filter(row=>row.length);
assert.equal(rows.length,365);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const result={latitude:-33.8688,longitude:151.2093,timezone:"Australia/Sydney"};
const minute=s=>{assert.match(s,/^\d\d:\d\d$/);return Number(s.slice(0,2))*60+Number(s.slice(3))};
for(const profile of ["default","method-2"]){
  const hist=keys.map(()=>({}));
  for(const [i,row] of rows.entries()){
    const date=new Date(Date.UTC(2026,0,i+1));
    assert.equal(row.length,7);
    assert.equal(row[0].replace(/\s+/g," "),date.toUTCString().replace(/^(\w+), (\d+) (\w+) .*/,"$3 $2 $1"));
    const e=calculatePrayerEvents({latitude:result.latitude,longitude:result.longitude,timezone:result.timezone,
      method:"moonsighting",date:date.toISOString().slice(0,10),moonsightingProfile:profile==="default"?undefined:profile});
    keys.forEach((key,k)=>{
      const diff=minute(e[key].time)+1440*e[key].dayOffset-minute(row[k+1]);
      if (profile==="method-2" && Math.abs(diff)>1) console.log(date.toISOString().slice(0,10),key,e[key].time,row[k+1],diff);
      hist[k][diff]=(hist[k][diff]??0)+1;
    });
  }
  result[profile]=hist;
}
writeFileSync(new URL("../site/calendar/moonsighting-sydney.json",import.meta.url),JSON.stringify(result,null,2)+"\n");
