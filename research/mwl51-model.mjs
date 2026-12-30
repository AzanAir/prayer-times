import SolarTime from "../dist/vendor/adhan/SolarTime.js";

// Research only. The PDF groups clock readings by the civil date printed
// at the top of a column, not necessarily by the night following Maghrib.
// Never turn these rows into notification instants.
function apparentAsr(sun,latitude){
 const rad=Math.PI/180;
 const noon=90-Math.abs(latitude-sun.solar.declination);
 const target=Math.atan(1/(1+1/Math.tan(rad*noon)))/rad;
 let altitude=target;
 for(let i=0;i<5;i++)
  altitude=target-1.02/Math.tan(rad*(altitude+10.3/(altitude+5.11)))/60;
 return sun.hourAngle(altitude,true);
}
export function yearModel(point,year,height){
 if(!Number.isFinite(height)||height<0||year!==2010||point.latitude<45||point.latitude>65)
  throw new RangeError("Historical 2010 northern study only");
 const list=[];
 for(let ms=Date.UTC(year,0,1);ms<Date.UTC(year+1,0,1);ms+=86400000){
  const sun=new SolarTime(new Date(ms),point,height,height);
  list.push([sun.hourAngle(-18,false),sun.sunrise,sun.transit,apparentAsr(sun,point.latitude),sun.sunset,sun.hourAngle(-18,true)].map(v=>60*v));
 }
 const n=list.length;
 const clock=new Intl.DateTimeFormat("en-GB",{timeZone:point.timezone,hour:"2-digit",hourCycle:"h23"});
 const zone=i=>Number(clock.format(new Date(Date.UTC(year,0,1+i,12))))*60-720;
 const dawn=list.map(r=>r[0]),evening=list.map(r=>r[5]);
 const eveningIndex=list.map((_,i)=>i);
 for(let i=1;i<n;i++){
  // Prefer a crossing from the preceding sunset if it falls after midnight.
  // Never synthesize a midnight reading for a blank on the printed page.
  if(evening[i-1]+zone(i)>=1440){
   eveningIndex[i]=i-1;
   list[i][5]=evening[i-1];
  }
 }
 const stable=(i,k)=>{
  const values=k===5?evening:dawn;
  if(k===5)i=eveningIndex[i];
  const v=values[i];
  if(!Number.isFinite(v))return false;
  const before=values[(i+n-1)%n],after=values[(i+1)%n];
  // Flag the side of a >10 minute gap closer to lower culmination.
  const sign=k===0?-1:1;
  return !(sign*(Math.round(v)-Math.round(before))>10||sign*(Math.round(v)-Math.round(after))>10);
 };
 const direct=list.map(r=>r.slice());
 const valid=list.filter((_,i)=>stable(i,5));
 const ratio=valid.reduce((sum,row)=>sum+(row[5]-row[4])/(1440+row[1]-row[4]),0)/valid.length;
 if(!(ratio>0&&ratio<0.5))throw Error("No usable annual ratio");
 for(const k of [0,5]){
  const a=list.findIndex((_,i)=>!stable(i,k)),z=list.findLastIndex((_,i)=>!stable(i,k));
  if(a<0)continue;
  if(!a||z>=n-1)throw Error("Northern summer only");
  for(let i=a;i<=z;i++){
   const row=list[i];
   const sign=k===0?1:-1;
   const near=i-a<=z-i?a-1:z+1;
   const ramp=direct[near][k]+sign*5*Math.abs(i-near);
   const target=row[k===0?1:4]-sign*ratio*(1440+row[1]-row[4]);
   row[k]=sign*(target-ramp)>5?ramp:target;
  }
 }
 if(!list.every(r=>r.every(Number.isFinite)))throw Error("Unresolved events");
 return {list,direct,ratio};
}
