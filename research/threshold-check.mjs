// Sweep both proposed cutoffs. Fit any overlapping archive using winter only.
import {readFileSync} from "node:fs";
import {minimumNightDepth,solar} from "./summer-trial.mjs";
import {experimentalMinutes} from "../dist/turkey.js";
const read=path=>JSON.parse(readFileSync(path,"utf8"));
const data=read(process.argv[2]),catalog=read(process.argv[3]);
const northern=new Set(catalog.filter(r=>r.latitude>=45).map(r=>r.countryCode));
const clock=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
const peak=minimumNightDepth(2027,0);
for(const {id,countryCode,latitude,longitude,timezone} of catalog){
  if(!northern.has(countryCode)||peak-latitude<=22.19||peak-latitude>22.20)continue;
  const start=Date.UTC(2027,0,1)/86400000;
  let changed=0,dates=0,max=0;
  for(let day=start;day<start+365;day++){
    const a=experimentalMinutes(day,latitude,longitude,false,"seasonal-16");
    const b=experimentalMinutes(day,latitude,longitude,false,"solar-16");
    const delta=a.map((m,i)=>Math.abs(m-b[i]));
    changed+=delta.filter(Boolean).length;
    if(delta.some(Boolean))dates++;
    max=Math.max(max,...delta);
  }
  console.log({id,changed,dates,max});
  const sample=data.find(r=>r.id===id);
  if(!sample)continue;
  const fmt=new Intl.DateTimeFormat("en-GB",{timeZone:timezone,hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
  const rows=sample.days.map(([date,...t])=>{
    const ms=Date.parse(date);
    const offset=clock(fmt.format(ms+43200000))-720;
    return [ms/86400000,t.map(s=>clock(s)-offset)];
  });
  function score(lat,lon,profile=peak-lat<=22.20?"seasonal-16":"solar-16"){
    const errors=rows.slice(59,-61).flatMap(([day,v])=>
      experimentalMinutes(day,lat,lon,false,profile).map((w,k)=>Math.abs(w-day*1440-v[k])));
    return {lat,lon,exact:errors.filter(x=>x===0).length,near:errors.filter(x=>x<=1).length};
  }
  console.log(score(latitude,longitude),score(latitude,longitude,"solar-16"));
  for(const slots of [[1,2,4],[0,1,2,3,4,5]]){
    let best=Infinity,point;
    // Longitude subtracts four minutes per degree from each unrounded event.
    for(let i=-700;i<=700;i++){
      const lat=(Math.round(latitude*10000)+i)/10000;
      const shifts=[];
      for(const [day,v] of rows.slice(0,59)){
        const t=solar(day,lat,0,16).times;
        for(const k of slots)shifts.push(t[k]-v[k]);
      }
      const offset=shifts.reduce((a,b)=>a+b)/shifts.length;
      const error=shifts.reduce((a,b)=>a+(b-offset)**2,0);
      if(error<best){best=error;point=[lat,offset/4]}
    }
    console.log(slots,score(...point));
  }
}
