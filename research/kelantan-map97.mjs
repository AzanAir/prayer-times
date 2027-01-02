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
function covers({geometry:g},x,y,margin){
 assert.ok(["Polygon","MultiPolygon"].includes(g.type));
 return (g.type==="Polygon"?[g.coordinates]:g.coordinates).some(polygon=>polygon.every((ring,j)=>{
  assert.deepEqual(ring[0],ring.at(-1));
  let inside=false;
  for(let i=1;i<ring.length;i++){
   const [a,b]=ring[i-1],[c,d]=ring[i];
   if(Math.min(a,c)<=x+margin && Math.max(a,c)>=x-margin &&
      Math.min(b,d)<=y+margin && Math.max(b,d)>=y-margin &&
      Math.abs((x-a)*(d-b)-(y-b)*(c-a))<=margin*(Math.abs(d-b)+Math.abs(c-a))+1e-12)return false;
   if((b>y)!==(d>y)&&x<a+(y-b)*(c-a)/(d-b))inside=!inside;
  }
  return inside===(j===0);
 }));
}

const places=JSON.parse(readFileSync("test-data/private/swarm/kelantan97/places.json"));
const result=[];
for(const [id,code,d] of [["KTN-kota-bharu","0302","Kota Bharu"],["KTN-jeli","0311","Jeli"]]){
 const a=open.find(f=>f.id===id),b=official.find(f=>f.properties.kod_daerah===code);
 for(const {v:[n,m,s,e,i,j],d:district,id:record} of places){
  const x=e+i/60+j/3600,y=n+m/60+s/3600;
  const exact=[covers(a,x,y,0),covers(b,x,y,0)];
  assert.ok(exact.every(v=>v===(district===d)));
  if(district===d){
   // Test powers of two without changing the existing 0.001° clearance.
   const levels=[200,400,800,1600].map(scale=>{
     const x0=(Math.floor(x*scale)+.5)/scale,y0=(Math.floor(y*scale)+.5)/scale;
     return [a,b].every(shape=>covers(shape,x0,y0,.001+.5/scale));
   });
   result.push({record,exact,levels,padded:[covers(a,x,y,.001),covers(b,x,y,.001)]});
  }
 }
}
for(let j=0;j<4;j++){
 assert.ok(result.every(r=>!j||!r.levels[j-1]||r.levels[j]));
 console.log(200*2**j,result.filter(r=>r.levels[j]).length,result.filter(r=>!r.levels[j]).map(r=>r.record));
}
console.log(result.length,result.filter(r=>!r.padded.every(Boolean)).map(r=>r.record));
writeFileSync("test-data/private/swarm/kelantan97/map.json",JSON.stringify(result));
