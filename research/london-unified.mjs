import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculateLondonTimetableTrial,calculatePrayerEvents} from "../dist/index.js";
import {londonTwilight} from "../dist/london.js";
const tables=JSON.parse(readFileSync(process.argv[2]));
const keys=["fajr","sunrise","dhuhr","asr","hanafi","maghrib","isha"];
const mins=e=>parseInt(e.time)*60+Number(e.time.slice(3))+1440*e.dayOffset;
const standard=date=>calculatePrayerEvents({method:"mwl",date,timezone:"Europe/London",latitude:51.5073,longitude:-0.12755});
const hash=data=>createHash("sha256").update(JSON.stringify(data)).digest("hex");
assert.deepEqual(tables.elm2027,tables.lupt2027);
const december=tables.elm2026.slice(-31).map(([date,f,s,d,a,,m,i])=>[date,f,s,d,a,m,i]);
assert.equal(hash(december),JSON.parse(readFileSync(new URL("../site/calendar/review/mwl-office.json",import.meta.url))).digest);

// Shortest sequence of linear segments. Both the interval and the 2026 clock
// must agree within one minute at every interior date. Ties use earliest start.
const model=tables.elm2026.map(([date,f,s,,, ,m,i])=>{
 const v=standard(date);
 return [s-f,i-m,mins(v.sunrise)-3-f,i-mins(v.maghrib)-3];
});
const path=[[0]];
for(let end=1;end<365;end++){
 for(let start=0;start<end;start++){
  if(path[end]&&path[start].length>=path[end].length-1)continue;
  let ok=true;
  for(let k=start+1;k<end&&ok;k++)for(let j of [0,1]){
   const v=Math.round(model[start][j]+(model[end][j]-model[start][j])*((k-start)/(end-start)));
   if(Math.abs(v-model[k][j])>1||Math.abs(v-model[k][j+2])>1)ok=false;
  }
  if(ok)path[end]=path[start].concat(end);
 }
}
const knots=path[364];
const results=[];
for(const [id,rows] of Object.entries(tables)){
 if(id==="elm2027")continue;
 const counts=()=>keys.map(()=>[0,0,0,0]);
 const baseline=counts(),trial=counts(),loss=counts(),outside=[];
 for(const [date,...target] of rows){
  const d=new Date(date);
  const x=date.endsWith("02-29")?58.5:(Date.UTC(2026,d.getUTCMonth(),d.getUTCDate())-Date.UTC(2026,0,1))/86400000;
  const pos=knots.findIndex(n=>n>=x);
  const a=knots[Math.max(0,pos-1)],b=knots[pos];
  const expected=j=>Math.round(model[a][j]+(model[b][j]-model[a][j])*(b===a?0:(x-a)/(b-a)));
  assert.deepEqual(londonTwilight(+d),{dawn:expected(0),dusk:expected(1)});
  const raw=standard(date),fit=calculateLondonTimetableTrial({date});
  const hanafi=calculateLondonTimetableTrial({date,madhab:"hanafi"});
  const other=calculatePrayerEvents({method:"mwl",date,timezone:"Europe/London",latitude:51.5073,longitude:-0.12755,madhab:"hanafi"});
  keys.forEach((key,i)=>{
   const u=mins(key==="hanafi"?other.asr:raw[key])-target[i];
   const v=mins(key==="hanafi"?hanafi.asr:fit[key])-target[i];
   if(Math.abs(v)>1)outside.push([date,key,v]);
   for(let n=0;n<4;n++){
    baseline[i][n]+=+(Math.abs(u)<=n);
    trial[i][n]+=+(Math.abs(v)<=n);
    loss[i][n]+=+(Math.abs(u)<=n&&Math.abs(v)>n);
   }
  });
 }
 console.log(id,trial.map(v=>v[1]).join("/"),loss.map(v=>v[0]).join("/"),outside.slice(0,3));
 results.push({id,days:rows.length,sha256:hash(rows),baseline,trial,loss,outside});
}
writeFileSync(new URL("../site/calendar/review/london-unified.json",import.meta.url),
 JSON.stringify({keys,knots,december:hash(december),duplicate2027:hash(tables.elm2027),results},null,2)+"\n");
