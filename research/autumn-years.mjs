import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
const points=JSON.parse(readFileSync("../location-catalog/locations.json")).filter(p=>p.latitude>=65);
const results=[];
for(let year=2025;year<=2036;year++){
 const dates=Array.from({length:(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000},(_,i)=>new Date(Date.UTC(year,0,i+1)).toISOString().slice(0,10));
 const result={year,locations:points.length,days:0,changed:0,sites:0,maxShift:0,maxJump:[0,0],unresolved:0};
 for(const p of points){
  const run=diyanetDawnTransition=>dates.map(date=>{
   try{return calc({...p,date,diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition})}
   catch(e){if(e.message!=="local_prayer_unresolved")throw e;return null}
  });
  const a=run("moving-sun-first"),b=run("autumn-dawn");
  let affected=false;
  for(let i=0;i<dates.length;i++){
   result.days++;
   assert.equal(!!a[i],!!b[i]);
   if(!a[i]){result.unresolved++;continue}
   for(const k of ["sunrise","dhuhr","asr","maghrib","isha"])assert.equal(a[i][k].utcMinute,b[i][k].utcMinute);
   const shift=Math.abs(b[i].fajr.utcMinute-a[i].fajr.utcMinute);
   if(shift){
    assert.ok(i&&b[i-1]&&b[i].fajr.utcMinute>b[i-1].isha.utcMinute&&b[i].fajr.utcMinute<b[i].sunrise.utcMinute,p.id+dates[i]);
    result.changed++;affected=true;
    result.maxShift=Math.max(result.maxShift,shift);
   }
   if(i&&a[i-1]&&(shift||a[i-1].fajr.utcMinute!==b[i-1].fajr.utcMinute))
    for(const [j,set] of [a,b].entries())
     result.maxJump[j]=Math.max(result.maxJump[j],Math.abs(set[i].fajr.utcMinute-set[i-1].fajr.utcMinute-1440));
  }
  result.sites+=+affected;
 }
 results.push(result);
 console.log(year,result.changed,result.maxJump,result.unresolved);
}
writeFileSync("site/calendar/review/autumn-years.json",JSON.stringify(results,null,2)+"\n");
