import {readFileSync as read,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {pathToFileURL} from "node:url";
import {forecast,hash} from "./moon104-plan.mjs";
import {minute} from "./moonsighting-calendar.mjs";
import {explainPrayerEvents as explain} from "../dist/index.js";
const dir="test-data/private/swarm/moon104/";
const {calculatePrayerEvents:before}=await import(pathToFileURL(process.argv[2]??dir+"before/dist/index.js"));
const sky=JSON.parse(read(dir+"independent.json"));
const catalog=JSON.parse(read("../location-catalog/locations.json"));
const pins=read(dir+"forecasts.txt","utf8").trim().split("\n").map(l=>l.split(" "));
const blank=()=>[0,0,0,0];
const rows=[];
for(const [option,n] of [[0,85],[1,86]]){
 const prior=JSON.parse(read("site/calendar/review/moon"+n+".json"));
 for(const id of [...prior.filter(p=>p.madhab==="standard").map(p=>p.id),"7QE3N","RXJ9F"]){
  const archive=prior.find(p=>p.id===id);
  const {latitude,longitude,timezone,city}=catalog.find(r=>r.id===id);
  const year=archive?.year??2028;
  const html=read(archive?"test-data/private/swarm/moon"+n+"/"+id+".html":dir+id+"-"+option+".html","utf8");
  const url="https://www.moonsighting.com/praytable.php?year="+year+"&tz="+timezone+"&lat="+latitude+"&lon="+longitude+"&method="+option+"&both=true&time=0";
  if(archive){assert.equal(hash(html),archive.sha256);assert.equal(url,archive.url)}
  assert.ok(html.includes("latitude is "+latitude+", the longitude is "+longitude+", and the timezone is "+timezone));
  assert.deepEqual([...html.matchAll(/<th>(.*?)<\/th>/g)].map(m=>m[1].trim()),[String(year),"Fajr","Sunrise","Dhuhr","Asr(S)","Asr(H)","Maghrib",option?"Isha(H)":"Isha"]);
  const cells=[...html.matchAll(/<td\b[^>]*>(.*?)<\/td>/gs)].map(t=>t[1].trim());
  const profiles=option?["white-standard","method-1"]:["general-standard","method-0"];
  const predicted=forecast(before,{latitude,longitude,timezone,year},profiles[0]);
  const pin=hash(JSON.stringify(predicted));
  if(!archive)assert.equal(pin,pins.find(p=>p[0]===id&&+p[2]===option)[4]);
  assert.equal(cells.length,8*predicted.length);
  const makeEvents=()=>["fajr","isha"].map(key=>({key,available:0,base:blank(),now:blank(),lost:blank(),solar:blank(),changedHits:blank(),worse:0}));
  const events=makeEvents(),hanafi=makeEvents();
  const r={id,year,city,latitude,longitude,timezone,option,profiles,days:predicted.length,url,sha256:hash(html),pin,changed:0,guarded:[],events,hanafi,digests:[]};
  const digests=profiles.map(()=>createHash("sha256")),original=profiles.map(()=>createHash("sha256"));
  for(const [i,{date,a,b,changed}] of predicted.entries()){
   const line=cells.slice(i*8,i*8+8);
   assert.equal(line[0].replace(/\s+/g," "),new Date(date).toUTCString().replace(/^(\w+), (\d+) (\w+) .*/,"$3 $2 $1"));
   let selected;
   for(const [j,moonsightingProfile] of profiles.entries()){
    const input={date,method:"moonsighting",latitude,longitude,timezone,moonsightingProfile,madhab:j?"hanafi":"standard"};
    const old=j?before(input):a;
    const {events:e,details}=explain(input);
    original[j].update(JSON.stringify(old));digests[j].update(JSON.stringify(e));
    assert.deepEqual({...e,imsak:old.imsak,fajr:old.fajr,isha:old.isha},old);
    if(!j)selected=e;
    for(const k of ["imsak","fajr","isha"]){

     if(e.fajr.utcMinute!==old.fajr.utcMinute){
      assert.deepEqual(e[k],selected[k]);
      if(!j)assert.deepEqual(e[k],b[k]);
      assert.equal(details[k].solarDepressionDegrees,18);
      assert.equal(details[k].polarSubstitution,false);
      assert.equal(e[k].estimated,false);
     }else assert.deepEqual(e[k],old[k]);
    }
   const moved=e.fajr.utcMinute!==old.fajr.utcMinute;
   assert.equal(moved,selected.fajr.utcMinute!==a.fajr.utcMinute);
   if(moved){assert.ok(changed&&sky[id][date],date);if(!j)r.changed++}
   if(!j&&changed&&!moved)r.guarded.push(date);
   const group=j?hanafi:events;
   for(const [j,s] of group.entries()){
    const v=line[j?7:1];
    if(v==="-----"){assert.ok(!moved);continue}
    s.available++;
    const ref=minute(v)+(j&&minute(v)<minute(line[3])?1440:0);
    const diff=e=>Math.abs(minute(e.time)+e.dayOffset*1440-ref);
    const x=diff(old[s.key]),y=diff(e[s.key]);
    if(y>x){s.worse++;console.log("worse",id,date,s.key,x,y)}
    for(let k=0;k<4;k++){
     s.base[k]+=+(x<=k);s.now[k]+=+(y<=k);s.lost[k]+=+(x<=k&&y>k);
     if(moved){s.changedHits[k]+=+(y<=k);s.solar[k]+=+(Math.abs(selected[s.key].utcMinute-sky[id][date][j])<=k)}
    }
   }
  }
  }
  r.digests=digests.map(h=>h.digest("hex"));
  const old=original.map(h=>h.digest("hex"));
  if(archive)assert.deepEqual(old,profiles.map(p=>prior.find(x=>x.id===id&&x.moonsightingProfile===p).digest));
  console.log(id,option,r.changed,r.guarded,r.events.map(e=>[e.changedHits[1],e.solar[1],e.worse]));
  rows.push(r);
 }
}
writeFileSync("site/calendar/review/moon104.json",JSON.stringify({rows},null,2)+"\n");
