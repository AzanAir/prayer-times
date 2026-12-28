// Inputs described in calendar-audit.md. Neighbouring timetables are controls only.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {estimateAustinPrintedFajr} from "../dist/index.js";

const read=p=>JSON.parse(readFileSync(p,"utf8"));
const {rows,sha256,printed}=read(process.argv[2])[2];
const original=read(new URL("../site/calendar/review/austin-isna.json",import.meta.url));
assert.equal(sha256,original.sources[2].sha256);
assert.equal(printed,false);
assert.equal(rows.length,31);
const neighbours=read(process.argv[3]);
assert.equal(createHash("sha256").update(JSON.stringify(neighbours)+"\n").digest("hex"),
 "19893eb5072e9838abdd6973c42820c68d81b4aded1fa00b080e01addd907b64");
const sources={
 nam:"https://namcc.org/wp-content/uploads/2025/02/Ramadan-Calendar-2025.pdf",
 icb:"https://icbrushycreek.org/timings/Ramadan_2025.pdf"
};
const days=[],checks={};
const metric=()=>[0,0,0,0];
const add=(counts,d)=>counts.forEach((v,i)=>counts[i]=v+Number(Math.abs(d)<=i));
for(const [id,input] of Object.entries(neighbours)){
 assert.equal(input.length,id==="nam"?31:29);
 checks[id]={days:input.length,dawn:metric(),night:metric(),trial:metric(),exactLost:0};
}
for(const [i,[date,times,solar]] of rows.entries()){
 assert.equal(date,new Date(Date.UTC(2025,2,i+1)).toISOString().slice(0,10));
 const diff=solar.map((m,j)=>Math.round(m)-times[j]);
 const minutes=time=>parseInt(time)*60+Number(time.slice(-2));
 const trial=estimateAustinPrintedFajr({date});
 const nearby=[];
 for(const [id,input] of Object.entries(neighbours)){
  if(!input[i])continue;
  const [morning,night]=input[i],g=checks[id];
  add(g.dawn,Math.round(solar[0])-morning);
  add(g.night,Math.round(solar[5])-night);
  add(g.trial,minutes(trial.printedEstimate)-morning);
  g.exactLost+=+(minutes(trial.solarFajr)===morning&&trial.delayMinutes!==0);
  nearby.push([morning-times[0],night-times[5]]);
 }
 if(!diff.some(n=>Math.abs(n)>3))continue;
 // For any integer clock shift at least one error is >= half the range.
 const low=Math.min(...diff),high=Math.max(...diff);
 const floor=Math.ceil((high-low)/2);
 const shift=Math.floor((high+low)/2);
 assert.equal(Math.max(...diff.map(d=>Math.abs(d-shift))),floor);
 days.push({date,diff,floor,nearby});
}
const out={sources,checks,days};
writeFileSync(new URL("../site/calendar/review/austin-march.json",import.meta.url),JSON.stringify(out)+"\n");
console.log(JSON.stringify(out));
