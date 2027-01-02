import {folder as oldFolder,hash,degree} from "./karachi126-plan.mjs";
import {modes,shadows} from "./karachi126-asr.mjs";
import {allowances} from "./karachi126-events.mjs";
import {readFileSync as read,writeFileSync as write} from "node:fs";
import assert from "node:assert/strict";
import {calculatePrayerEvents as calc} from "../dist/index.js";
import {folder as newFolder} from "./karachi145-plan.mjs";
const transfer=process.argv.includes("--transfer");
const folder=transfer?newFolder:oldFolder;
const pin=transfer?"826ef89e49eed9d7bee261beaa4516baa3eb0b6ff0a77f48db7e07c50b08db64":"db45223a24853efc197a82fc3a33fb959bd8a776180d27934f82e9ceeed528fb";
assert.equal(hash(read(folder+"plan.json")),pin);
const plan=JSON.parse(read(folder+"plan.json"));
const thresholds=[1,3,15,60,120,180];
const stats=()=>({min:Infinity,max:-Infinity,hits:thresholds.map(()=>0)});
function hit(s,x){
 s.min=Math.min(s.min,x);s.max=Math.max(s.max,x);
 thresholds.forEach((v,j)=>s.hits[j]+=+(Math.abs(x)<=1000*v));
}
const rows=[];
for(const [i,p] of plan.entries()){
 const {file,lat,lon,margin}=p;
 const load=ext=>read(folder+file+"."+ext);
 assert.equal(hash(load("pdf")),p.sha256);
 assert.equal(hash(load("pred")),p.digest);
 const table=JSON.parse(load("json")),pred=JSON.parse(load("pred")),sun=JSON.parse(load("solar")),events=JSON.parse(load("events"));
 const latitude=degree(lat),longitude=degree(lon),asr=shadows(latitude,longitude,margin,p.startYear);
 if(transfer){assert.equal(hash(load("events")),p.pins.events);assert.equal(hash(JSON.stringify(asr)),p.pins.asr);assert.equal(hash(load("asr")),p.pins.asr);}
 const row={...p,latitude,longitude,url:"https://departments.dawateislami.net/toqeet/ppt/"+file+".pdf",allowances:transfer?[p.early,p.height]:allowances[i],table:hash(load("json")),forecast:hash(load("events")),asrDigest:hash(JSON.stringify(asr)),solarDigest:hash(load("solar")),days:0,noon:stats(),base:stats(),clocks:events["01-01"].map(stats),asr:modes.map(stats),outliers:[]};
 for(const [md,t] of Object.entries(table)){
  const a=events[md],b=asr[md],ref=t[3]*1000;
  assert.equal(pred[md],a[2]);assert.equal(a[3],b[0]);
  const date="2028-"+md;
  const e=calc({method:"karachi",madhab:"hanafi",date,latitude,longitude,timezone:"Asia/Karachi"});
  hit(row.base,(e.dhuhr.utcMinute-Date.parse(date)/60000+300)*60000-ref);
  hit(row.noon,sun[md]-ref);
  for(const [j,col] of [0,1,3,4,5,6].entries())hit(row.clocks[j],a[j]-1000*t[col]);
  for(const [j,v] of b.entries())hit(row.asr[j],v-t[4]*1000);
  if(Math.abs(sun[md]-ref)>1000)row.outliers.push({md,delta:sun[md]-ref});
  row.days++;
 }
 assert.equal(row.days,366);rows.push(row);
 console.log(p.city,row.clocks.map(c=>c.hits[1]),row.noon.hits,row.outliers.slice(0,2),row.base.hits);
 console.log(row.asr.map(c=>[c.min,c.max,c.hits[2]]));
}
write(transfer?"site/calendar/review/karachi145.json":"site/calendar/review/karachi126.json",JSON.stringify({pin,thresholds,modes,rows})+"\n");
