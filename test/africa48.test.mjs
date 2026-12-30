import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {calculateDiyanetEstimate} from "../dist/index.js";
const load=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
test("Hargeysa and Jilib remain distinct from the eastward Diyanet hypothesis",()=>{
 const {id,places,east,scenarios,predictions}=load("africa48");
 assert.equal(id,"TMBJ3");
 assert.equal(places.catalog.district,places.loc.district);
 assert.equal(places.namesake.district,"Middle Juba / Jilib");
 assert.equal(places.namesake.counts[2][3],0);
 assert.ok(places.eastDegree.point[1]>east&&scenarios[337].longitudes[0]>east);
 assert.deepEqual(scenarios[337].counts,{"Togdheer / Burco":14,"Togdheer / Owdweyne":84});
 assert.equal(scenarios[342].counts[places.catalog.district],77);
 const earlier=load("africa45").TMBJ32027;
 for(const key of ["catalog","eastDegree"])assert.deepEqual(places[key].counts,earlier[key].counts);
 const hash=createHash("sha256");
 for(const [name,{point:[latitude,longitude]}] of Object.entries(places)){
  for(let i=0;i<365;i++){
   const date=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
   const events=calculateDiyanetEstimate({date,latitude,longitude,countryCode:"SO",timezone:"Africa/Mogadishu",
     diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition:"moving-sun-first"});
   hash.update([name,date,...["fajr","sunrise","dhuhr","asr","maghrib","isha"].map(k=>events[k].utcMinute)].join(",")+"\n");
  }
 }
 assert.equal(hash.digest("hex"),predictions);
});
