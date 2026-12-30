// Offline only. ESA monthly tables from the city and month selectors.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents} from "../dist/index.js";

const source="https://www.esa.gov.eg/monthlymwaket.aspx";
const catalog=JSON.parse(readFileSync("../location-catalog/locations.json"));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const rows=[];
function minute(s){
  const [,h,m,p]=/^(\d{1,2}):(\d{1,2})\s+([صم])$/.exec(s);
  assert.ok(+h>=1 && +h<=12 && +m<60);
  return ((+h%12)+(p==="م"?12:0))*60+(+m);
}
for(const [id,region,label] of [["M4ZER","north","الأسكندرية"],["9ZSS2","south","أســوان"]]){
  const {latitude,longitude,timezone}=catalog.find(x=>x.id===id && x.countryCode==="EG");
  assert.equal(timezone,"Africa/Cairo");
  for(const month of [1,6]){
    const file=readFileSync("test-data/private/swarm/egypt55/"+region+month+".html");
    const sha256=createHash("sha256").update(file).digest("hex");
    const [header,...table]=Array.from(file.toString().matchAll(/<tr\b[^>]*>(.*?)<\/tr>/gis),
      m=>Array.from(m[1].matchAll(/<t[hd]\b[^>]*>(.*?)<\/t[hd]>/gis),c=>c[1].replace(/<[^>]*>/g,"").trim()));
    assert.deepEqual(header,["المدينة","التاريخ الميلادي","التاريخ الهجري","فجر","شروق","ظهر","عصر","مغرب","عشاء"]);
    const start=month===1?"2027-01-01":"2027-06-01",days=month===1?31:30;
    assert.equal(table.length,days);
    const hash=createHash("sha256"),diffs=keys.map(()=>({})),hits=keys.map(()=>[0,0,0,0]),misses=[];
    for(const [i,[city,date,,...times]] of table.entries()){
      assert.equal(city,label);
      assert.equal(date,new Date(Date.parse(start)+86400000*i).toISOString().slice(0,10));
      const target=times.map(minute);
      assert.equal(target.length,6);
      assert.ok(target.every((t,j)=>!j||target[j-1]<t));
      const events=calculatePrayerEvents({latitude,longitude,timezone,date,method:"egypt"});
      hash.update([date,...keys.map(k=>events[k].utcMinute)].join(",")+"\n");
      for(const [j,key] of keys.entries()){
        const event=events[key];
        assert.equal(event.estimated,false);
        const value=event.utcMinute-Date.parse(date)/60000+(month===1?120:180);
        assert.equal(value,parseInt(event.time)*60+Number(event.time.slice(-2)));
        const d=value-target[j];
        diffs[j][d]=(diffs[j][d]??0)+1;
        for(let n=0;n<=3;n++)hits[j][n]+=+(Math.abs(d)<=n);
        if(Math.abs(d)>1)misses.push({date,key,d});
      }
    }
    rows.push({id,label,latitude,longitude,timezone,start,days,sha256,predictions:hash.digest("hex"),hits,diffs,misses});
    console.log(id,start,hits,misses.length);
  }
}
writeFileSync("site/calendar/review/egypt55.json",JSON.stringify({source,keys,rows},null,2)+"\n");
