// Distances select the five comparison sites. The clocks do not select them.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
const load=name=>JSON.parse(readFileSync(join(process.argv[2],name+".json")));
const {actual,points,phgSelf,probe}=load("report");
const nearby=load("geographic").slice(0,5);
const years=JSON.parse(readFileSync(new URL("../site/calendar/review/selangor-paired.json",import.meta.url))).years;
assert.equal(years[2].year,2022);
const summarize=({name,years:series})=>{
 assert.equal(series.length,years.length);
 return {name,exact:series[2][0],within:series[2][1],
  otherYearsMissed:series.reduce((n,r,i)=>n+(i===2?0:years[i].days-r[1]),0)};
};
const distinct=new Set(points.map(p=>[p.latitude,p.longitude].join(","))).size;
const all=points.filter(p=>p.years[2][1]===365);
assert.deepEqual(all.map(p=>[p.page,p.row]),[[190,4]]);
assert.ok(nearby.every(p=>p.area==="Raub"));
const result={distinct,rows:points.length,bestExact:Math.max(...points.map(p=>p.years[2][0])),
 printed:actual.syuruk,self:phgSelf,controls:[
 summarize({name:"PHG04",years:all[0].years}),summarize({name:"+1°",years:probe}),...nearby.map(summarize)]};
writeFileSync(new URL("../site/calendar/review/selangor-raub.json",import.meta.url),JSON.stringify(result,null,2)+"\n");
