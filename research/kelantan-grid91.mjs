// Only classify whole 0.005° tiles, padded by 0.001° on every side.
// Separating axes for a segment and square: x, y and the segment normal.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
function read(file,sha){
 const bytes=readFileSync("test-data/private/swarm/"+file);
 assert.equal(createHash("sha256").update(bytes).digest("hex"),sha);
 return JSON.parse(bytes).features;
}
const official=read("kelantan61/districts.geojson","f1bd8e952d0b37a1f6e5a5293f5219a924c21a0c494e99647ca4e016cc1819bf");
const open=read("paired6/district.json","c0dae0a101ffcc0d8d4c3c760511cbad734f5821ee0a7332e19ae162fcbd1b9d");
function covers({geometry:g},x,y){
 assert.ok(["Polygon","MultiPolygon"].includes(g.type));
 return (g.type==="Polygon"?[g.coordinates]:g.coordinates).some(polygon=>polygon.every((ring,j)=>{
  assert.deepEqual(ring[0],ring.at(-1));
  let inside=false;
  for(let i=1;i<ring.length;i++){
   const [a,b]=ring[i-1],[c,d]=ring[i];
   if(Math.min(a,c)<=x+.0035 && Math.max(a,c)>=x-.0035 &&
      Math.min(b,d)<=y+.0035 && Math.max(b,d)>=y-.0035 &&
      Math.abs((x-a)*(d-b)-(y-b)*(c-a))<=.0035*(Math.abs(d-b)+Math.abs(c-a))+1e-12)return false;
   if((b>y)!==(d>y)&&x<a+(y-b)*(c-a)/(d-b))inside=!inside;
  }
  return inside===(j===0);
 }));
}
const rows=[];
for(const [id,code,n] of [["KTN-kota-bharu","0302",1],["KTN-jeli","0311",2]]){
 const a=open.find(f=>f.id===id),b=official.find(f=>f.properties.kod_daerah===code);
 let total=0;
 for(let y=1000;y<1280;y++){
  let run;
  for(let x=20200;x<20600;x++){
   const lat=(y+.5)/200,lon=(x+.5)/200;
   if(!covers(a,lon,lat)||!covers(b,lon,lat)){run=null;continue}
   total++;
   if(!run){run=[y,x,x,n];rows.push(run)}
   run[2]=x;
  }
 }
 console.log(id,total);
}
writeFileSync("research/kelantan-grid91.json",JSON.stringify(rows)+"\n");
