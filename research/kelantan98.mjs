import {readFileSync as read, writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc,suggestJakimIshaZone as suggest} from "../dist/index.js";
import baseline from "../site/calendar/review/kelantan97.json" with {type:"json"};
const root="test-data/private/swarm/";
const hash=b=>createHash("sha256").update(b).digest("hex");
const old=JSON.parse(read(root+"kelantan97/places.json"));
const inputs=["extra","kb","kb2"].map(n=>read(root+"kelantan98/"+n+".json"));
assert.deepEqual(inputs.map(hash),[
  "c453e5c713b397995b5c6013c0037d2414c9c9e16f2a1946f1a59c761f4e6d41",
  "6bf0978eea0dc23304a54dc0b813ee0b578c325267dd4a4e8519edf4f1a8d131",
  "1b42e5b65a2ec39c0a7e1ce724fa2dda9e826702c94960bf89d05928dc0d7537"
]);
assert.equal(hash(read(root+"kelantan97/places.json")),baseline.digest);
const held=inputs.flatMap(b=>JSON.parse(b));
const places=[...old,...held];
assert.equal(new Set(places.map(p=>p.id)).size,places.length);
assert.equal(new Set(places.map(p=>p.v.join())).size,places.length);
const result={digests:inputs.map(hash),pages:[...new Set(held.map(p=>p.page))].sort((a,b)=>a-b),groups:[]};
const coarse=JSON.parse(read("research/kelantan-grid91.json"));
const times=t=>parseInt(t)*60+Number(t.slice(-2));
const zones={"Jeli":"KTN02","Kota Bharu":"KTN01"};
for(const [sample,list] of [["initial",old],["new",held]]){
 const row={sample,total:list.length,outside:0,wrong:0,areas:[]};
 for(const [district,zone] of Object.entries(zones)){
  const r={district,zone,total:0,before:0,after:0,added:[],worse:0,station:[0,0,0,0],point:[0,0,0,0]};
  const raw=read("test-data/private/0.5.0/jakim/"+zone+".csv");
  assert.equal(hash(raw),baseline.groups.find(x=>x.zone===zone).sha256);
  const days=raw.toString().trim().split(/\r?\n/).slice(1);
  assert.equal(days.length,365);
  for(const {id,d,v:[a,b,c,x,y,z]} of list){
   const o={latitude:a+b/60+c/3600,longitude:x+y/60+z/3600,date:"2026-01-01",timezone:"Asia/Kuala_Lumpur",countryCode:"MY",method:"jakim"};
   const lat=Math.floor(o.latitude*200),lon=Math.floor(o.longitude*200);
   const prior=coarse.find(([line,l,h])=>line===lat&&l<=lon&&lon<=h);
   const code=suggest(o);
   if(prior)assert.equal(code,"KTN0"+prior[3]);
   if(zone==="KTN02"){
    if(!zones[d])row.outside++;
    if(code&&code!==zones[d]){row.wrong++;console.log("conflict",id,d,code)}
   }
   if(d!==district)continue;
   r.total++;
   if(prior)r.before++;
   if(code)r.after++;
   if(prior||!code)continue;
   r.added.push(id);
   for(const [i,l] of days.entries()){
    const [date,,,,,,isha,shift]=l.split(",");
    assert.equal(Date.parse(date),Date.UTC(2026,0,i+1));
    assert.equal(shift,"0");
    const input={...o,date};
    assert.equal(suggest(input),zone);
    const plain=calc(input),selected=calc({...input,jakimIshaZone:code});
    assert.deepEqual({...plain,isha:selected.isha},selected);
    const [u,v]=[plain,selected].map(e=>Math.abs(times(e.isha.time)-times(isha)));
    r.worse+=+(v>u);
    for(let j=0;j<=3;j++){r.point[j]+=+(u<=j);r.station[j]+=+(v<=j)}
   }
  }
  row.areas.push(r);
 }
 assert.equal(row.wrong,0);
 for(const r of row.areas){
  assert.equal(r.worse,0);
  assert.equal(r.station[1],365*r.added.length);
 }
 console.log(JSON.stringify(row));result.groups.push(row);
}
writeFileSync("site/calendar/review/kelantan98.json",JSON.stringify(result,null,2)+"\n");
