import {calculateTunisiaTimetableTrial} from "../dist/index.js";
import {createHash} from "node:crypto";
import {writeFileSync} from "node:fs";
const folder="test-data/private/swarm/gafsa122/";
const plan=[];
for(const date of ["2026-07-04","2025-01-08","2027-10-25","2026-04-04"]){
 const forecast=JSON.stringify(calculateTunisiaTimetableTrial({site:"gafsa",date}));
 const links=["horaire_gouvernorat","lever_coucher_gouvernorat"].map(k=>"https://www.meteo.tn/"+k+"/"+date+"/365/638");
 plan.push({date,links,prediction:createHash("sha256").update(forecast).digest("hex")});
}
writeFileSync(folder+"plan.json",JSON.stringify(plan),{flag:"wx"});
