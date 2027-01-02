import {readFileSync as read} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
const file=read("test-data/private/swarm/mwl114/rows.json");
export const hash=b=>createHash("sha256").update(b).digest("hex");
assert.equal(hash(file),"bbfceeb0b742587389c95639d41d3c4d20523176af80af866b3f10f89ee32656");
export const records=JSON.parse(file);
const catalog=JSON.parse(read("../location-catalog/locations.json"));
const aliases={Copenhagen:"København",Arhus:"Aarhus","The Hague":"Den Haag",Hertogenbosch:"'s-Hertogenbosch"};
export const points=[],unmatched=[];
for(const [country,{places}] of Object.entries(records)){
 const code={Denmark:"DK",Ireland:"IE",Netherlands:"NL"}[country];
 for(const [i,name] of Object.keys(places).entries()){
  const matches=catalog.filter(p=>p.countryCode===code&&p.city.split(" ·")[0]===(aliases[name]??name));
  const meta={name,country,code,page:i*12+1};
  if(matches.length===1)points.push({...meta,...matches[0]});
  else unmatched.push(meta);
 }
}
