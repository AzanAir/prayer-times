import {monthRows,compare,hash} from "./forecast90.mjs";
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
const forecast=[...monthRows(2022,6),...monthRows(2022,7)];
assert.equal(hash(JSON.stringify(forecast)),"d93182c237b9bf1452b0b25e5ed287da4c19dc24e9b9e1f7b13e6fdfd78e9501");
const hashes={
  "jul22.jpg": "70fae25035f6ba83e064e6b253f904f3fb16758f6726dd49c04633b4b7457e6c",
  "jul22.txt": "388f1799e500f6cd1d48ee428c679a774b5c991c12df16fa7e9eb51f9e568025",
  "jun22.jpg": "9a85de5c2f6a43dd9d654923bb7cb0d1ccd66b91a28095c888a5a3c9c8a5afeb",
  "jun22.txt": "910c187c90ce65d06061c6759383f3d4a2957ded69d82b20665e9cebdc11029f"
};
const read=file=>readFileSync("test-data/private/swarm/moscow90/"+file);
for(const [file,sha] of Object.entries(hashes))assert.equal(hash(read(file)),sha);
const parse=file=>read(file).toString().trim().split("\n").map(row=>row.split(" "));
const refs=["jun22.txt","jul22.txt"].flatMap((file,i)=>{
 const rows=parse(file);
 assert.equal(rows.length,30+i);
 assert.deepEqual(rows,parse(i?"july-second.txt":"second.txt"));
 return rows;
});
const summer=compare(2022,forecast,refs);
const urls=["https://t.me/DUM_RF/313","https://t.me/DUM_RF/375"];
console.table(summer.scores);
writeFileSync("site/calendar/review/moscow90.json",JSON.stringify({urls,hashes,summer},null,2)+"\n");
