import {readFileSync as read,writeFileSync as write} from "node:fs";
import assert from "node:assert/strict";
import {hash,keys,forecast,folder} from "./moon140-plan.mjs";
import {minute} from "./moonsighting-calendar.mjs";
const root="site/calendar/review/";
const general=JSON.parse(read(root+"moon123.json")).rows;
const review=JSON.parse(read(root+"moonsighting-clocks.json")).auckland;
function parse(html,site,title){
 const {year,latitude,longitude,timezone}=site;
 assert.ok(html.includes("latitude is "+latitude+", the longitude is "+longitude+", and the timezone is "+timezone));
 assert.deepEqual([...html.matchAll(/<th>(.*?)<\/th>/g)].map(m=>m[1].trim()),[String(year),"Fajr","Sunrise","Dhuhr","Asr(S)","Asr(H)","Maghrib",title]);
 return [...html.matchAll(/<tr\b[^>]*>(.*?)<\/tr>/gs)].map(m=>[...m[1].matchAll(/<td\b[^>]*>(.*?)<\/td>/gs)].map(t=>t[1].trim())).filter(r=>r.length);
}
const blank=()=>keys.map(()=>[0,0,0,0]);
const rows=JSON.parse(read(folder+"plan.json")).map(site=>{
 const {id,year,timezone}=site;
 const ref=general.find(r=>r.id===id&&r.year===year);
 assert.equal(ref.url.replace("method=0","method=1"),site.url);
 const old=read("test-data/private/swarm/"+(ref.precomputed?"moon123":"moon65")+"/"+id+"-"+year+".html","utf8");
 assert.equal(hash(old),ref.sha256);
 const white=read(folder+id+".html","utf8");
 const table=parse(white,site,"Isha(H)"),prior=parse(old,site,"Isha");
 const plan=forecast(site);
 assert.equal(hash(JSON.stringify(plan)),site.digest);
 assert.equal(table.length,plan.length);
 assert.equal(prior.length,table.length);
 const r={...site,sha256:hash(white),days:plan.length,raw:[blank(),blank()],checked:[blank(),blank()],rollovers:0,corrected:0,gap:0};
 for(const [i,[date,...options]] of plan.entries()){
  const [stamp,...clocks]=table[i];
  assert.equal(stamp.replace(/\s+/g," "),new Date(date).toUTCString().replace(/^(\w+), (\d+) (\w+) .*/,"$3 $2 $1"));
  assert.equal(clocks.length,7);
  assert.deepEqual(table[i].slice(0,7),prior[i].slice(0,7));
  const c=clocks.map(minute);
  if(c[6]<c[5]){assert.ok(c[6]<180&&c[5]>=1080);c[6]+=1440;r.rollovers++;}
  const g=minute(prior[i][7]);
  if(Math.abs(c[6]-(g<c[5]?g+1440:g))>3)r.gap++;
  const shift=ref.redHash===review.sha256?review.decisions.find(x=>x.date===date)?.shift??0:0;
  if(shift){
   const offset=ms=>Date.parse(new Date(ms).toLocaleString("sv-SE",{timeZone:timezone}).replace(" ","T")+"Z")-ms;
   const epoch=Date.parse(date);
   assert.equal((offset(epoch)-offset(epoch+86400000))/60000,shift);
   r.corrected++;
  }
  for(const [h,p] of options.entries()){
   const expected=[...c.slice(0,3),c[3+h],c[5],c[6]];
   expected.forEach((v,k)=>{
    for(let n=0;n<=3;n++){
     r.raw[h][k][n]+=Number(Math.abs(p[k]-v)<=n);
     r.checked[h][k][n]+=Number(Math.abs(p[k]-v-shift)<=n);
    }
   });
  }
 }
 console.log(id,r.gap,r.corrected,r.rollovers,r.checked.map(h=>h.map(s=>s[1])));
 return r;
});
write(root+"moon140.json",JSON.stringify({keys,rows})+"\n");
