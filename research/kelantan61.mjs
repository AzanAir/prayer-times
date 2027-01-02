// Local PLANMalaysia extracts and archived e-Solat exports. No map data shipped.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync as read,writeFileSync} from "node:fs";
import {createCatalogCalculator,calculatePrayerEvents} from "../dist/index.js";
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");
const dir="test-data/private/swarm/kelantan61/";
function features(name,digest){
 const raw=read(dir+name+".geojson");
 assert.equal(hash(raw),digest);
 const {features}=JSON.parse(raw);
 assert.ok(features.every(f=>f.properties.kod_negeri==="03"));
 return features;
}
const state=features("state","259cad160e01aac7e64f6a4ee40d367cc57ddfd1ca5893c75239c2067c92c60a");
const districts=features("districts","f1bd8e952d0b37a1f6e5a5293f5219a924c21a0c494e99647ca4e016cc1819bf");
assert.equal(state[0].properties.nama,"KELANTAN");
assert.equal(districts.length,11);
function inside(ring,x,y){
 let contained=false;
 for(let i=1;i<ring.length;i++){
  const [a,b]=ring[i-1],[c,d]=ring[i];
  if((b>y)!==(d>y)&&x<a+(y-b)*(c-a)/(d-b))contained=!contained;
 }
 return contained;
}
function matches(features,{longitude:x,latitude:y}){
 return features.filter(({geometry:g})=>(g.type==="Polygon"?[g.coordinates]:g.coordinates)
 .some(polygon=>polygon.every((ring,i)=>inside(ring,x,y)===(i===0))));
}
const catalog=JSON.parse(read("../location-catalog/locations.json"));
assert.equal(catalog.length,8490);
const locals=catalog.filter(p=>p.countryCode==="MY");
const cityPoints=JSON.parse(read("research/calculator-cities.json")).filter(p=>p.countryCode==="MY");
const pins=points=>points.map(({id,latitude,longitude,timezone})=>[id,latitude,longitude,timezone]).sort();
assert.deepEqual(pins(locals),pins(cityPoints));
const ids=[],control={};
for(const p of catalog){
 const states=matches(state,p),areas=matches(districts,p);
 assert.equal(areas.length,states.length,p.id);
 if(areas.length)ids.push({id:p.id,district:areas[0].properties.daerah});
}
for(const [name,latitude,longitude] of [["jeli",5.7025,101.8432],["posDakoh",4.95,101.5],["village",4+57/60+21.9/3600,101+30/60+19.4/3600]]){
 control[name]=matches(districts,{latitude,longitude}).map(f=>f.properties.daerah);
}
console.log(ids,control);
assert.deepEqual(ids,[{id:"PLL9H",district:"KOTA BHARU"}]);
const calc=createCatalogCalculator(catalog);
const prior=JSON.parse(read("site/calendar/review/kelantan-years.json"));
const records=[];
const minutes=t=>parseInt(t)*60+Number(t.slice(-2));
for(let year=2022;year<=2027;year++){
 const tables=["KTN01","KTN02"].map(zone=>{
  const rows=read("test-data/private/0.5.0/additional/jakim/"+zone+"/"+year+".csv","utf8").trim().split(/\r?\n/);
  assert.equal(rows.shift(),"date,fajr,sunrise,dhuhr,asr,maghrib,isha");
  const parsed=rows.map(s=>{const [date,...cells]=s.split(",");return [date,...cells.map(minutes)]});
  assert.equal(hash(JSON.stringify(parsed)),prior.find(r=>r.zone===zone&&r.year===year).sha256);
  return parsed;
 });
 const entry={year,days:tables[0].length,checks:0,changed:0,selected:[0,0],swapped:[0,0]};
 for(const [i,[date,,,,,,target]] of tables[0].entries()){
  assert.equal(tables[1][i][0],date);
  assert.equal(Date.parse(date),Date.UTC(year,0,i+1));
  const options={date,method:"jakim"};
  const jeli=calculatePrayerEvents({...options,countryCode:"MY",timezone:"Asia/Kuala_Lumpur",latitude:5.7025,longitude:101.8432,jakimIshaZone:"KTN02"});
  for(const p of locals){
   const a=calc(p.id,options),b=calc(p.id,{...options,catalogProfile:"standard"});
   entry.checks++;
   if(p.id!=="PLL9H"){assert.deepEqual(a,b);continue;}
   assert.deepEqual({...a,isha:b.isha},b);
   entry.changed+=+(a.isha.utcMinute!==b.isha.utcMinute);
   for(const n of [0,1]){
    entry.selected[n]+=+(Math.abs(minutes(a.isha.time)-target)<=n);
    entry.swapped[n]+=+(Math.abs(minutes(jeli.isha.time)-target)<=n);
   }
  }
 }
 records.push(entry);
}
writeFileSync("site/calendar/review/kelantan61.json",JSON.stringify({catalog:catalog.length,malaysia:locals.length,pins:hash(JSON.stringify(pins(locals))),ids,control,records},null,2)+"\n");
