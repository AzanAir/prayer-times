// Offline sensitivity tests on the same observations. Never imported by the runtime.
import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import {calculatePrayerEvents} from "../dist/index.js";
import assert from "node:assert/strict";
const result={};
for(const [method,profiles] of Object.entries({
 singapore:{upward:{singaporeProfile:"upward"}},
 russia:{angle:{highLatitude:"angle"},half:{highLatitude:"half"},seventh:{highLatitude:"seventh"}},
 qatar:{delay:[0,0,1,1,3,3]},tunisia:{solar:{regionalProfile:"tunisia-solar"}},
 algeria:{sunset:{regionalProfile:"algeria-sunset"}},portugal:{delay:[1,-1,0,0,0,0]},
 morocco:{sunrise:[0,-2,0,0,0,0]},jordan:{delay:[0,0,0,0,2,0]}
})){
 const rows=readFileSync(join(process.argv[2],method+".jsonl"),"utf8").trim().split("\n").map(x=>JSON.parse(x));
 result[method]={};
 for(const [name,settings] of Object.entries(profiles)){
  const buckets=result[method][name]={settings};
  for(const {date,lat,lon,tz,diff,utc} of rows){
   const times=Array.isArray(settings)?null:calculatePrayerEvents({method,date,latitude:lat,longitude:lon,timezone:tz,...settings});
   const changes=times?["fajr","sunrise","dhuhr","asr","maghrib","isha"].map((k,i)=>times[k].utcMinute-Date.parse(date)/60000-utc[i]):settings;
   const key=method==="qatar"||method==="singapore"?date.slice(0,4):"all";
   const b=buckets[key]??={n:0,within:0,lost:0,gained:0,days:0};
   let full=true;
   diff.forEach((v,i)=>{
    if(v===null){full=false;return}
    const ok=Math.abs(v+changes[i])<=1;
    b.n++;b.within+=+ok;b.lost+=+(Math.abs(v)<=1&&!ok);b.gained+=+(Math.abs(v)>1&&ok);full&&=ok;
   });
   b.days+=+full;
  }
  console.log(method,name,JSON.stringify(buckets));
 }
}
assert.equal(result.singapore.upward[2026].within,2190);
writeFileSync(new URL("../site/calendar/review/trials.json",import.meta.url),JSON.stringify(result,null,2)+"\n");
