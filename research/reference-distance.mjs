// Sensitivity check for the 13 archived locations. No network or provider IDs.
// Inverse distance on a sphere, then Vincenty's inverse on WGS84 for comparison.
// This implementation is restricted to distinct, non-antipodal study points.
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
const {atan,atan2,cos,sin,tan,hypot,abs,PI}=Math;
const degree=PI/180;
const kaaba=[21.4225,39.8262];

export function inverse([lat,lon],target=kaaba,ellipsoid=false){
  const [lat2,lon2]=target;
  const a=ellipsoid?6378.137:6371;
  const f=ellipsoid?1/298.257223563:0;
  const b=a*(1-f);
  const u=atan((1-f)*tan(lat*degree)),v=atan((1-f)*tan(lat2*degree));
  const L=(lon2-lon)*degree;
  let lambda=L;
  for(let i=0;i<50;i++){
    const x=cos(v)*sin(lambda),y=cos(u)*sin(v)-sin(u)*cos(v)*cos(lambda);
    const s=hypot(x,y),c=sin(u)*sin(v)+cos(u)*cos(v)*cos(lambda);
    assert(s>1e-14);
    const sigma=atan2(s,c),alpha=cos(u)*cos(v)*sin(lambda)/s;
    const h=1-alpha*alpha,m=h<1e-14?0:c-2*sin(u)*sin(v)/h;
    const C=f*h*(4+f*(4-3*h))/16;
    const next=L+(1-C)*f*alpha*(sigma+C*s*(m+C*c*(2*m*m-1)));
    if(abs(next-lambda)<1e-12){
      const k=h*(a*a-b*b)/(b*b);
      const A=1+k/16384*(4096+k*(-768+k*(320-175*k)));
      const B=k/1024*(256+k*(-128+k*(74-47*k)));
      const delta=B*s*(m+B/4*(c*(2*m*m-1)-B*m*(4*s*s-3)*(4*m*m-3)/6));
      return {angle:(atan2(x,y)/degree+360)%360,km:b*A*(sigma-delta)};
    }
    lambda=next;
  }
  throw Error("Distance iteration did not converge");
}

if(process.argv[1]?.endsWith("/reference-distance.mjs")){
  const rows=JSON.parse(readFileSync(process.argv[2],"utf8"));
  const seen=new Set();
  for(const {id,service,catalog,fit} of rows){
    assert(/^[A-HJ-NP-Z2-9]{5}$/.test(id)&&!seen.has(id));
    seen.add(id);
    assert(Number.isInteger(service.angle)&&service.angle>=0&&service.angle<=360);
    assert(Number.isInteger(service.km)&&service.km>0);
    for(const point of [catalog,fit])assert(point.length===2&&point.every(Number.isFinite));
    const result={id,service,kmApart:inverse(catalog,fit).km};
    for(const [name,point] of Object.entries({catalog,fit})){
      result[name]=inverse(point);
      result[name+"WGS84"]=inverse(point,kaaba,true);
    }
    console.log(JSON.stringify(result));
  }
}
