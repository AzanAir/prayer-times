import {writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {predict} from "./moscow110-plan.mjs";
const dir="test-data/private/swarm/moscow127/";
for(const year of [2023,2024]){
 const rows=[];
 for(let ms=Date.UTC(year,1,1);ms<Date.UTC(year,4,1);ms+=86400000)rows.push(predict(new Date(ms).toISOString().slice(0,10),118));
 const raw=JSON.stringify(rows);
 writeFileSync(dir+year+".json",raw,{flag:"wx"});
 console.log(year,createHash("sha256").update(raw).digest("hex"));
}
