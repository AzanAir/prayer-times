// July 2023 holdout. Dated source images and transcriptions stay in the local archive.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {monthRows,compare,hash} from "./forecast90.mjs";
const years=[2023,2024,2025,2026];
const predictions=years.map(year=>monthRows(year,7));
const digest=hash(JSON.stringify(predictions));
assert.equal(digest,"4140ca4e199f0ef16fcdb6a00e3ec8838bb5096c2d9e87110fe4412e44f87adf");
const hashes={};
function source(path,sha){
 const bytes=readFileSync("test-data/private/swarm/"+path);
 hashes[path.split("/").at(-1)]=hash(bytes);
 assert.equal(hash(bytes),sha);
 return bytes;
}
source("moscow61/jul23.jpg","2e19a3acc96e20373fb58f325f3c132e70900a74191fcf4df5a2dc374189a7f3");
const compact=s=>s.toString().trim().split("\n").map(line=>line.split(" "));
const refs=[
 compact(source("moscow61/jul23.txt","11a0e1f12a016dfe0cfb03f17b1953e0f129bce51e3ff872dbf2dc8674121ffc")),
 compact(source("russia51/2024.txt","0c6526e737b1d151a05df2bd4824b6414ba10eb6510e9529e145a46aace8da55").toString().split("\n0701\n")[1]),
];
for(const [year,file,sha] of [[2025,"ruRegion","2e325e16b8db3c2d10e82b97af24a68d7dd08f6514dec995cb97d2a2d61b6343"],[2026,"ru2026","9a251decc48f0f29e7ecba87056a5ad9afb8fb3a11ea4f5ea8c1a47877a82465"]]){
 refs.push(source("regions45/"+file+".csv",sha).toString().trim().split("\n")
  .filter(l=>l.startsWith(year+"-07-")).map((l,i)=>{
   const [date,...cells]=l.split(",");
   assert.equal(date,predictions[year-2023][i].date);
   return cells.map(c=>c.replace(":",""));
  }));
}
const june=[2023,2024].map(year=>monthRows(year,6));
source("moscow58/jun23.jpg","d6eed62146ca3b7e956b3c6bbda1a75dac9eb2c42eb1cbc1cec7c3274f943148");
source("moscow57/june24.jpg","eaceb18ebb027b998bf5263c6990f74e6f2b731f93525f9be04fe8a2375fd42c");
const juneRefs=[
 compact(source("moscow61/jun23.txt","8525d942297b5af60030edb27665cf98f0a9496098b40754f819d3eb553e5fc9")),
 compact(source("moscow61/jun24.txt","dc5021cce3e74b78084ea8041330fe664781b54ef3aad10911c9a828bbcc8b46")),
];
const repeated=source("moscow58/morning.txt","763ad6b50f381ffdf261d700423747d57ad63970ce50fc3e7ebc6f0e668c3dfa").toString().split("\n");
for(const i of [0,1])assert.deepEqual(juneRefs[0].map(r=>r[i]),repeated[4+i].split(" "));
const repeated24=source("moscow57/fajr.txt","00f2bfbc807a455105c0bba531052c9e7079e78df0a496cfee5115a71eb60385").toString().split("\n")[1];
assert.deepEqual(juneRefs[1].map(r=>r[0]),repeated24.split(" ").slice(1));
const rows=years.map((year,j)=>compare(year,predictions[j],refs[j]));
const juneRows=june.map((p,j)=>compare(2023+j,p,juneRefs[j]));
const summers=june.map((p,j)=>compare(2023+j,[...p,...predictions[j]],[...juneRefs[j],...refs[j]]));
const data={url:"https://t.me/DUM_RF/1514",digest,hashes,rows,juneRows,summers};
writeFileSync("site/calendar/review/moscow61.json",JSON.stringify(data,null,2)+"\n");
for(const r of [...juneRows,...summers])console.log(r.year,r.scores.map(s=>s.base.join("/")+" → "+s.selected.join("/")+" -"+s.lost.join("/")+" +"+s.gained+" worse "+s.worse));
