// Offline comparison with a second implementation. This never contributes
// to the institution's score. Each response must contain the entire year.
import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {join} from "node:path";
import assert from "node:assert/strict";
import points from "./study-points.json" with {type:"json"};
import {calculateDiyanetEstimate,calculatePrayerEvents} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const order="karachi isna mwl umm-al-qura egypt - tehran gulf kuwait qatar singapore france diyanet russia - dubai jakim tunisia algeria kemenag morocco portugal jordan".split(" ");
const dir=process.argv[2];
const result={};
const shadow=[];
for(const [index,method] of order.entries()){
  if(method==="-")continue;
  const file=join(dir,method+"-aladhan.json");
  if(process.argv[3]==="partial"&&!existsSync(file))continue;
  const calendar=JSON.parse(readFileSync(file,"utf8"));
  assert.equal(calendar.code,200);
  const rows=Object.values(calendar.data).flat();
  assert.equal(rows.length,365);
  const {latitude,longitude,timezone,countryCode}=method==="gulf" ?
    {latitude:24.1323638,longitude:53.3199527,timezone:"Asia/Dubai",countryCode:"AE"}:points[method];
  const madhab=method==="karachi"?"hanafi":"standard";
  const data={id:index+1,latitude,longitude,timezone,madhab,params:rows[0].meta.method.params,
    hist:keys.map(()=>({})),complete:0};
  for(const [j,{timings,date:{gregorian},meta}] of rows.entries()){
    const date=new Date(Date.UTC(2027,0,1+j)).toISOString().slice(0,10);
    assert.equal(gregorian.date,date.split("-").reverse().join("-"));
    assert.equal(meta.method.id,index+1);
    assert.deepEqual(meta.method.params,data.params);
    assert.equal(meta.timezone,timezone);
    assert.equal(meta.school,madhab.toUpperCase());
    assert.ok(Math.abs(meta.latitude-latitude)<1e-6&&Math.abs(meta.longitude-longitude)<1e-6);
    const input={latitude,longitude,timezone,countryCode,date};
    const e=method==="diyanet"?calculateDiyanetEstimate({...input,diyanetProfile:"world",polar:"seasonal"}):
      calculatePrayerEvents({...input,method,madhab});
    if(method==="umm-al-qura"){
      const ramadanNight=date>="2027-02-08"&&date<="2027-03-08";
      const adjusted=calculatePrayerEvents({...input,method,madhab,ramadanNight});
      assert.equal(adjusted.isha.time,timings.Isha.slice(0,5));
      data.withCalendarFlag=(data.withCalendarFlag??0)+1;
    }
    let good=true;
    for(const [i,k] of keys.entries()){
      const minute=value=>{
        const m=/^([01]\d|2[0-3]):([0-5]\d)(?: |$)/.exec(value);
        assert.ok(m,value);
        return +m[1]*60+Number(m[2]);
      };
      const d=(minute(e[k].time)-minute(timings[k[0].toUpperCase()+k.slice(1)])+2160)%1440-720;
      if(k==="asr"&&Math.abs(d)>1&&method!=="diyanet"&&!e.asr.estimated){
        shadow.push({method,date,lat:latitude,lon:longitude,utc:e.asr.utcMinute-Date.parse(date)/60000,d});
      }
      const h=data.hist[i];
      h[d]=(h[d]??0)+1;
      if(Math.abs(d)>1)good=false;
    }
    if(good)data.complete++;
  }
  result[method]=data;
  console.log(method,data.complete,data.hist.map(h=>365-(h[-1]??0)-(h[0]??0)-(h[1]??0)).join("/"));
}
if(!process.argv[3]){
  assert.equal(Object.keys(result).length,21);
  writeFileSync(join(dir,"shadow.json"),JSON.stringify(shadow));
  writeFileSync(new URL("../site/calendar/review/implementation.json",import.meta.url),JSON.stringify(result,null,2)+"\n");
}
