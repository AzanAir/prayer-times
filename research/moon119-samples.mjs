import {readFileSync as read} from "node:fs";
import {catalogs,hash} from "./moon105-plan.mjs";
const dir="test-data/private/swarm/moon108/";
const json=f=>JSON.parse(read(f));
export const sets=json("site/calendar/review/moon107.json").rows.filter(r=>r.madhab==="standard");
const paths=json("site/calendar/review/moon106.json").rows;
for(const r of sets){
 const prior=paths.find(p=>p.sha256===r.sha256);
 r.file="test-data/private/swarm/moon"+(r.prediction?"107/"+r.id:prior.focus?"106/"+r.id+"-"+r.year+(r.option?"-white":""):["7QE3N","RXJ9F"].includes(r.id)?"104/"+r.id+"-"+r.option:(85+r.option)+"/"+r.id)+".html";
 if(!r.prediction&&!prior.focus&&!["7QE3N","RXJ9F"].includes(r.id)&&["3EBFT","ETBMX","C8R66","39R3H"].includes(r.id))r.file="test-data/private/swarm/moon105/"+r.id+"-"+r.option+".html";
}
for(const line of read(dir+"predictions.txt","utf8").trim().split("\n")){
 const [id,y,m,pin,url]=line.split(" "),file=dir+id+".html";
 const {latitude,longitude,timezone,city}=catalogs.find(p=>p.id===id);
 sets.push({id,latitude,longitude,timezone,city,year:+y,days:y==="2028"?366:365,option:+m,pin,url,file,sha256:hash(read(file))});
}
const extra="test-data/private/swarm/moon118/";
for(const point of json(extra+"plan.json")){
 const file=extra+point.id+point.year+".html";
 sets.push({...point,file,sha256:hash(read(file)),additional:true});
}
const folder="test-data/private/swarm/moon119/";
for(const point of json(folder+"plan.json")){
 const file=folder+point.id+point.year+".html";
 sets.push({...point,file,sha256:hash(read(file)),holdout:true});
}
