// An older month outside the trial's supported years. Replay its logic offline.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";

const input=readFileSync(process.argv[2],"utf8");
assert.equal(createHash("sha256").update(input).digest("hex"),
 "7220bd46f57577746c7e166d32c2a629ebf48be66ebd493bb55166a8e506bb9e");
const point={latitude:44.28452,longitude:-76.54206};
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const rows=input.trim().split("\n");
assert.equal(rows.length,28);
const events=keys.map(()=>[0,0,0]);
const replay=[0,0,0],reflection=[0,0,0];
let changed=0,symmetric=0;
function score(row,d){
 row[0]++;row[1]+=Number(!d);row[2]+=Number(Math.abs(d)<=1);
}
for(const [i,line] of rows.entries()){
 const [date,weekday,...times]=line.split(",");
 assert.equal(date,new Date(Date.UTC(2022,1,i+1)).toISOString().slice(0,10));
 assert.equal(weekday,new Date(date).toUTCString().slice(0,3));
 assert.equal(times.length,6);
 const reference=times.map((s,k)=>{
   assert.match(s,/^\d{1,2}:[0-5]\d$/);
   return 60*parseInt(s)+Number(s.slice(-2))+(k>=3?720:0);
 });
 assert(reference.every((v,k)=>!k||v>reference[k-1]));
 const schedule=calculatePrayerEvents({...point,date,timezone:"America/Toronto",method:"isna"});
 const base=keys.map(key=>schedule[key].utcMinute-Date.parse(date)/60000-300);
 base.forEach((v,k)=>score(events[k],v-reference[k]));
 const solar=new SolarTime(new Date(date),point);
 const raw=60*(2*solar.transit-solar.hourAngle(-15,true))-300;
 const hint=Math.round(raw),dawn=60*solar.hourAngle(-15,false)-300;
 const adjusted=Math.round(raw)>base[0]||hint<=base[0]-2
  ?Math.max(Math.ceil(dawn-1),Math.min(Math.floor(dawn+1),hint)):base[0];
 changed+=Number(adjusted!==base[0]);
 symmetric+=Number(Math.abs(reference[0]+reference[5]-2*reference[2])<=1);
 score(replay,adjusted-reference[0]);
 score(reflection,Math.ceil(raw)-reference[0]);
}
const data={month:"2022-02",keys,events,replay,reflection,changed,symmetric};
console.log(data);
writeFileSync(new URL("../site/calendar/review/kingston-winter.json",import.meta.url),JSON.stringify(data,null,2)+"\n");
