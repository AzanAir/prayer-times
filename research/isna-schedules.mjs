import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";

export function oceanYear(dir,year){
 const clocks=[];
 for(let month=1;month<=12;month++){
  const html=readFileSync(dir+(year===2026?"/icoc":"/oc"+(year%100)+"-")+month+".html","utf8");
  assert.match(html,/Adhan times[^<]*ISNA/);
  const rows=[...html.matchAll(/data-date="([^"]+)" data-times="([^"]+)"[^>]*>(.*?)<\/tr>/gs)];
  assert.equal(rows.length,new Date(Date.UTC(year,month,0)).getUTCDate());
  for(const [,date,ref,body] of rows){
    assert.equal(date,new Date(Date.UTC(year,0,1+clocks.length)).toISOString().slice(0,10));
    const times=ref.split("|");
    assert.equal(times.length,5);
    const printed=[...body.matchAll(/<td[^>]*>([^<]*)<\/td>/g)].slice(1).map(m=>m[1]);
    assert.deepEqual(printed,times);
    clocks.push([date,...times.map(t=>{
      const [,hour,mm,p]=t.match(/^(\d+):([0-5]\d) (AM|PM)$/);
      assert.ok(+hour>=1&&+hour<=12);
      return (+hour%12+(p==="PM"?12:0))*60+Number(mm);
    })]);
  }
 }
 const digest=createHash("sha256").update(JSON.stringify(clocks)).digest("hex");
 return {clocks,digest};
}

export function londonMonth(path){
const page=readFileSync(path,"utf8");
assert.match(page,/December 2026 — Prayer schedule/);
assert.match(page,/Calculated using ISNA method/);
const table=page.split('class="prayer-month-table"')[1].split('</table>')[0];
const clocks=[...table.matchAll(/<tr[^>]*>\s*<td>Dec (\d+).*?<\/td>([\s\S]*?)<\/tr>/g)]
 .map(([,d,c])=>[d,...[...c.matchAll(/<td>(\d+):(\d+) (AM|PM)<\/td>/g)]
 .map(([,h,m,k])=>(+h%12+(k==="PM"?12:0))*60+(+m))]);
assert.equal(createHash("sha256").update(JSON.stringify(clocks)).digest("hex"),
 "b5c2e6e3117df79c155db049fb5b4556d9b5545667d0f8024c4aa62bda14c539");
return clocks;
}
