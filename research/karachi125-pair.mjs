import {readFileSync as read,writeFileSync as write} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import Solar from "../dist/vendor/adhan/SolarTime.js";
const dir="test-data/private/swarm/karachi125/",hash=x=>createHash("sha256").update(x).digest("hex");
function verified(file,pin){
 const b=read(dir+file);assert.equal(hash(b),pin);return JSON.parse(b);
}
const forecasts=verified("forecast.json","0f6a86097fe1849703cfbf3d6b4ced7a58e500c019f487a7a12cdde7ca13d22a");
const output=[];
for(const [city,file,start,margin,latitude,longitude,digest,pdf] of [
 ["karachi","table",2008,28,24+53/60+41/3600,67+3/60+41/3600,"5f63f2378e00ef4a2ec2660e5b1bf5539a8a94cf93ae180af5129cc6985b8d79","e7cf9401d4671b118b49092bd15be0ed6a23f1773fa6ce4254e97598db900a8e"],
 ["rawalpindi-and-islamabad","second",2010,32,33+38/60+39/3600,73+4/60+12/3600,"4c558a771d2dfd33ade353bd7d631e8139edd84b0e89d7fda2ca9b1488bc8493","0dcd2581f4baa31295b86a79abd170e515facac1a0c2a8adc4db2b9f0a108d73"]
]){
 const url="https://departments.dawateislami.net/toqeet/ppt/"+city+".pdf";
 assert.equal(hash(read(dir+city+".pdf")),pdf);
 const clocks=verified(file+".json",digest),model=forecasts[city];
 const group=()=>({days:0,py:[0,0,0,0],engine:[0,0,0,0],delayOnly:[0,0,0,0],latestOnly:[0,0,0,0],range:[0,0]});
 const total=group(),months={},outliers=[],forecast=[];
 for(const [md,t] of Object.entries(clocks)){
  const [m,d]=md.split("-").map(Number),obs=[];
  for(let y=start;y<start+26;y++){
   const date=new Date(Date.UTC(y,m-1,d));
   if(date.getUTCMonth()===m-1)obs.push(new Solar(date,{latitude,longitude}).transit*3600+18000);
  }
  const last=Math.max(...obs),engine=last+margin,py=model[md],ref=t[3];
  forecast.push([md,Math.round(engine*1000)]);
  if(Math.abs(ref-py)>1)outliers.push({md,deltaMs:Math.round((ref-py)*1000)});
  for(const s of [total,months[md.slice(0,2)]??=group()]){
   s.days++;
   const score=(a,x)=>[1,3,15,60].forEach((tol,i)=>a[i]+=+(Math.abs(x-ref)<=tol));
   score(s.py,py);score(s.engine,engine);score(s.delayOnly,obs[0]+margin);score(s.latestOnly,last);
   s.range[0]=Math.min(s.range[0],Math.round((engine-ref)*1000));
   s.range[1]=Math.max(s.range[1],Math.round((engine-ref)*1000));
  }
 }
 console.log(city,total,outliers.slice(0,3));
 output.push({city,start,margin,latitude,longitude,digest,pdf,url,total,months,outliers,forecast:hash(JSON.stringify(forecast))});
}
write("site/calendar/review/karachi125-pair.json",JSON.stringify(output)+"\n");
