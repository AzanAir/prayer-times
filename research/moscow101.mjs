import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {forecast} from "./moscow101-plan.mjs";
import {compare,hash} from "./forecast90.mjs";
const inputs=[
  {
    "name": "aug",
    "url": "https://t.me/DUM_RF/424",
    "photo": "4499678ada0e10e0a1cb2378454e4f68993321b2d2b7fb3b208054c7b294de0f",
    "table": "a0af8ae08ec79c1d5939cb4cfa7e81cd22a799e54417ded2b5fa8b89eb00811b",
    "angle16": "b660945d06a1102816d535ebf67c2e658497fdb36ee5342ca2902d29de12f23d",
    "angle18": "be4d6cfc7bae25c7d4f5ee1c1fa1b0dbadd9e75e520c44eb1d554fbe92f1d3a1"
  },
  {
    "name": "sep",
    "url": "https://t.me/DUM_RF/479",
    "photo": "764a2b7eb9027823e3a20d462561d4c2f0280d0d115ce313a9076cafc46fc31f",
    "table": "c0d98595e3d58f062ea44ee35087f896376587e1a4d0b6738ecc06615ba5e306",
    "angle16": "a89d88d480992067df13d0889445b20fee49b44afc30818ac25f02d501ad2fc5",
    "angle18": "5bfbb1d869821e06295b1c8110a4ea484d4f97571f178ac3c859b59d0c2aebaf"
  },
  {
    "name": "oct",
    "url": "https://t.me/DUM_RF/583",
    "photo": "0a02fd5dd80b4777f8fc12b8bef1c23d54489f2d675994b7f1784dc04725b949",
    "table": "3dfad5e9678af4aaf0f96ce09b2fe353a6f9b1a61ee04f9b033911715559d410",
    "angle16": "5f8fcfa1e9e9d814e62e65199467700789fdcb4c292aadc242ebee85b7f7a9d2",
    "angle18": "0846f4dda6a725ae68310f7826f49bfda608df359ac944d29d34371560844132"
  },
  {
    "name": "nov",
    "url": "https://t.me/DUM_RF/627",
    "photo": "8c4c3d1216907825dc4549abcab56b6fe5310886dd50e4fbb36dd50ddae4eec7",
    "table": "8f9e1fcfe21793a2df0716f8044abcfb684b5135b1595e95191e326cb7a70fa2",
    "angle16": "08348fdcef351db836c0d7f7cb82e8f83186221209a398b82f20f7e56dac8335",
    "angle18": "8976d7a48f9d3a6356db4e89c45c9ff28c5f6a2627022e908ce139c42a50c21a"
  },
  {
    "name": "dec",
    "url": "https://t.me/DUM_RF/759",
    "photo": "d49e1180ea42574bc9fed338649d01ed464d32ebc13496241f0dcccd77d54de4",
    "table": "e402448384f205f1e551416c16395686b3243ec3651b04316fb2bebd9006f2cc",
    "angle16": "108ef29ce2ecb8f884b6576ac9f4957c201a09917f1f2cf089e915870f94854c",
    "angle18": "b21420435aef694653ca999a2740c5d706652ddf34a603c50b718651dce23ac1"
  }
];
const months=inputs.map(({name,url,photo,table,angle16,angle18},i)=>{
 const prefix="test-data/private/swarm/moscow101/"+name;
 assert.equal(hash(readFileSync(prefix+".jpg")),photo);
 const text=readFileSync(prefix+".txt","utf8");
 assert.equal(hash(text),table);
 assert.equal(text.trim(),readFileSync(prefix+"-second.txt","utf8").trim());
 const refs=text.trim().split("\n").map(line=>line.split(" "));
 const run=angle=>compare(2022,forecast(i+8,angle),refs);
 const result=run(16),control=run(18);
 assert.equal(result.forecastDigest,angle16);
 assert.equal(control.forecastDigest,angle18);
 assert.ok(result.scores.every(s=>s.selected[3]===result.days&&!s.worse));
 return {...result,url,photo,table,stage:i<2?"selection":"validation",control:control.scores[0],controlDigest:angle18};
});
writeFileSync("site/calendar/review/moscow101.json",JSON.stringify({months},null,2)+"\n");
