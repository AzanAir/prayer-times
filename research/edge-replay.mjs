// Follow up the two sets of 2027 exceptions across adjacent years.
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateCheckedOvernightEvents,calculateDiyanetEstimate} from "../dist/index.js";

const read=file=>JSON.parse(readFileSync(file,"utf8"));
const {year,report}=read(process.argv[2]);
assert.equal(year,"2027");
const catalog=new Map(read(process.argv[3]).map(row=>[row.id,row]));
for(const method of report[0]){
  assert(["mwl","experimental"].includes(method.method));
  const rows=method.exceptions.filter(row=>!row.counts.unsupported);
  for(const testYear of [2026,2027,2028]){
    const result={method:method.method,year:testYear,places:rows.length,remindersAtFajr:0,failures:0,affected:0,first:null};
    for(const {id} of rows){
      const row=catalog.get(id);
      assert(row,id);
      const before=result.failures;
      for(let ms=Date.UTC(testYear,0,1);ms<Date.UTC(testYear+1,0,1);ms+=86400000){
        const date=new Date(ms).toISOString().slice(0,10);
        try{
          if(method.method==="experimental")calculateDiyanetEstimate({...row,date});
          else if(calculateCheckedOvernightEvents({...row,date,method:"mwl"},false).imsakAtFajr)
            result.remindersAtFajr++;
        }catch(error){
          if(!["local_prayer_unresolved","local_prayer_night_collision"].includes(error.message))throw error;
          result.failures++;
          result.first??={id,date,error:error.message};
        }
      }
      if(result.failures>before)result.affected++;
    }
    console.log(JSON.stringify(result));
  }
}
