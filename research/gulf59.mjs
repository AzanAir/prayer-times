// Exclusion control only. Reuse the four private Egyptian Survey Authority tables.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents} from "../dist/index.js";

const {source,keys,rows}=JSON.parse(readFileSync("site/calendar/review/egypt55.json"));
const results=[];
for (const {id,label,start,days,latitude,longitude,timezone,sha256} of rows) {
  const part=id==="M4ZER"?"north":"south";
  const month=Number(start.slice(5,7));
  const html=readFileSync("test-data/private/swarm/egypt55/"+part+month+".html");
  assert.equal(createHash("sha256").update(html).digest("hex"),sha256);
  const [header,...table]=Array.from(html.toString().matchAll(/<tr\b[^>]*>(.*?)<\/tr>/gis),
    m=>Array.from(m[1].matchAll(/<t[hd]\b[^>]*>(.*?)<\/t[hd]>/gis),c=>c[1].replace(/<[^>]*>/g,"").trim()));
  assert.deepEqual(header,["المدينة","التاريخ الميلادي","التاريخ الهجري","فجر","شروق","ظهر","عصر","مغرب","عشاء"]);
  assert.equal(table.length,days);
  const gaps={},within1=keys.map(()=>0),within3=keys.map(()=>0);
  for (const [i,[city,date,,...clocks]] of table.entries()) {
    assert.equal(city,label);
    assert.equal(date,new Date(Date.parse(start)+86400000*i).toISOString().slice(0,10));
    assert.equal(clocks.length,6);
    const targets=clocks.map(s=>{
      const [,hour,minute,half]=/^(\d{1,2}):(\d{1,2})\s+([صم])$/.exec(s);
      assert.ok(+hour>=1 && +hour<=12 && +minute<60);
      return (+hour%12+(half==="م"?12:0))*60+Number(minute);
    });
    assert.ok(targets.every((t,j)=>!j||targets[j-1]<t));
    const gap=targets[5]-targets[4];
    gaps[gap]=(gaps[gap]??0)+1;
    const events=calculatePrayerEvents({latitude,longitude,timezone,date,method:"gulf"});
    assert.equal(events.isha.utcMinute-events.maghrib.utcMinute,90);
    for(const [j,key] of keys.entries()){
      assert.equal(events[key].estimated,false);
      const value=events[key].utcMinute-Date.parse(date)/60000+(month===1?120:180);
      const difference=Math.abs(value-targets[j]);
      if(difference<=1) within1[j]++;
      if(difference<=3) within3[j]++;
    }
  }
  results.push({id,start,days,sha256,gaps,within1,within3});
}
writeFileSync("site/calendar/review/gulf59.json",JSON.stringify({
  method:"gulf",scope:"Egypt exclusion control",eligible:false,source,keys,results
},null,2)+"\n");
console.log(JSON.stringify(results));
