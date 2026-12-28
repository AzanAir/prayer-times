import SolarTime from "../dist/vendor/adhan/SolarTime.js";
export function dip({date,latitude,longitude,ref},evening){
 const s=new SolarTime(new Date(date),{latitude,longitude});
 const value=x=>60*s.hourAngle(-50/60-x,evening)+(evening?1.8:-1);
 const clock=ref[evening?4:1];
 let lo=0,hi=3;
 for(let i=0;i<30;i++){
   const x=(lo+hi)/2;
   if((value(x)<clock)===evening)lo=x;else hi=x;
 }
 return (lo+hi)/2;
}
