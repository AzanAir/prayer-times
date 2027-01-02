import {createHash} from "node:crypto";
export function forecast(calc,{year,latitude,longitude,timezone},profile){
 const madhab=profile.startsWith("method-")?"hanafi":"standard";
 const rows=[];
 for(let i=0;i<(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000;i++){
  const date=new Date(Date.UTC(year,0,1+i)).toISOString().slice(0,10);
  const input={date,method:"moonsighting",madhab,latitude,longitude,timezone};
  const a=calc({...input,moonsightingProfile:profile});
  const red=calc({...input,moonsightingProfile:madhab==="hanafi"?"red-hanafi":"method-2"});
  const changed=a.sunrise.estimated&&a.fajr.estimated&&!red.fajr.estimated&&!red.isha.estimated;
  const b=changed?{...a,imsak:red.imsak,fajr:red.fajr,isha:red.isha}:a;
  rows.push({date,a,b,changed});
 }
 return rows;
}
export const hash=b=>createHash("sha256").update(b).digest("hex");
