import {readFileSync as read,writeFileSync as write} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
import {day,predict,offset,modes} from "./mwl115-model.mjs";
const dir="site/calendar/review/";
const privateDir="test-data/private/swarm/";
const hash=b=>createHash("sha256").update(b).digest("hex");
const sky=read(privateDir+"mwl115/angles.json");
const angles=JSON.parse(sky);
const sources={GB:"mwl51/uk",DE:"germany51/rows",FI:"finland51/rows",BE:"belgium51/rows",FR:"france51/rows",DK:"mwl114/rows",IE:"mwl114/rows",NL:"mwl114/rows"};
const regions=Object.assign({},...["mwl51","belgium51","france51","mwl114"].map(f=>JSON.parse(read(dir+f+".json")).regions));
const minute=s=>/\d\d:\d\d$/.test(s)?Number(s.slice(-5,-3))*60+Number(s.slice(-2)):null;
const error=(v,ref)=>(Math.round(v)-ref+3600)%1440-720;
const empty=()=>[0,0,0,0];
const stats=()=>({n:0,hits:empty(),gains:empty(),losses:empty(),standardLoss:empty()});
const make=()=>Object.fromEntries(modes.map(k=>[k,[stats(),stats()]]));
const pins={
  "GB": "de944e9d11ddea0ffb90714fe16bf1dc5baf74a86b64fdbb656a83bb659936f1",
  "DE": "45f89500c7993939e60e12bb05fa0ca3edb98bd4b084a66d42581a8928913b77",
  "FI": "89c4cb19020e83a6f7bc18606475fa08b3b4eecb135b452c099a12bbbe5a5a97",
  "BE": "02d9e83d390c42f1fa3484711807bc0f502f811df4a0ae1f7ce0a330cc17fb9e",
  "FR": "b875653dfc772ce43ee287acc6633ab27b64a15c3c21b7a9ef9d88b350a86efd",
  "DK": "bbfceeb0b742587389c95639d41d3c4d20523176af80af866b3f10f89ee32656",
  "IE": "bbfceeb0b742587389c95639d41d3c4d20523176af80af866b3f10f89ee32656",
  "NL": "bbfceeb0b742587389c95639d41d3c4d20523176af80af866b3f10f89ee32656"
};
const report={ephem:hash(sky),files:{},total:make(),groups:{},focus:[],previousLosses:[]};
for(const [code,region] of Object.entries(regions)){
 const points=region.cities.map(p=>[p,predict(p,code,angles[p.id])]);
 const data=read(privateDir+sources[code]+".json");
 report.files[code]=hash(data);
 assert.equal(report.files[code],pins[code]);
 const source=JSON.parse(data);
 const totals=report.groups[code]=make();
 for(const [p,f] of points){
  const rows=p.country?source[p.country].places[p.name]:source[p.name];
  const marked=[[],[]];
  for(const [date,...values] of rows){
   const i=(Date.parse(date)-Date.UTC(2010,0,1))/86400000;
   assert.equal(day(i),date);
   const base=calculatePrayerEvents({...p,date,method:"mwl"});
   for(const [j,k] of [0,5].entries()){
    const raw=p.country?values[k]:code==="FI"?values[k+1]:values[1][k];
    const ref=code==="GB"?values[0][k]:minute(raw);
    if(ref===null)continue;
    if(raw.includes("#"))marked[j].push(i);
    const key=j?"isha":"fajr";
    const standard=error(minute(base[key].time),ref);
    const errors=modes.map(mode=>error(f[mode].values[i][j]+offset(code,i),ref));
    if(Math.abs(standard)<=3&&Math.abs(errors[0])>3)report.previousLosses.push({code,id:p.id,date,key,standard,errors});
    for(const [index,mode] of modes.entries())for(const stat of [report.total[mode][j],totals[mode][j]]){
     stat.n++;
     for(let t=0;t<=3;t++){
      const before=Math.abs(errors[0])<=t,after=Math.abs(errors[index])<=t;
      stat.hits[t]+=+after;stat.gains[t]+=+(!before&&after);stat.losses[t]+=+(before&&!after);
      stat.standardLoss[t]+=+(Math.abs(standard)<=t&&!after);
     }
    }
   }
  }
  if(["Aalborg","Dublin","Zaanstad"].includes(p.name)){
   const j=+(p.name==="Aalborg");
   const boundary=b=>day(j?b[0]:b[1]+1);
   const printed=boundary([marked[j][0],marked[j].at(-1)]);
   report.focus.push({id:p.id,name:p.name,printed,dates:modes.map(m=>boundary(f[m].bounds[j]))});
  }
 }
 for(const [j,k] of [0,5].entries()){
  assert.deepEqual(totals.original[j].hits,region.total[k].trial,code);
  assert.deepEqual(totals.original[j].standardLoss,region.total[k].lost,code);
 }
}
report.modes=modes;
console.log(report.focus);
for(const mode of modes)console.log(mode,report.total[mode].map(s=>[s.n,s.hits[1],s.hits[3],s.gains[3],s.losses[3],s.standardLoss[3]]));
console.log(report.previousLosses.slice(-4));
write(dir+"mwl115.json",JSON.stringify(report)+"\n");
