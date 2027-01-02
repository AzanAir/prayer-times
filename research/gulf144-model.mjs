// Fixed geographic sensitivity grid. Distances are spherical, not administrative boundaries.
export function grid({latitude,longitude}){
 const rad=Math.PI/180,lat=latitude*rad;
 const points=[{latitude,longitude}];
 for(const km of [10,25,50])for(let i=0;i<8;i++){
  const a=km/6371,b=i*Math.PI/4;
  const y=Math.asin(Math.sin(lat)*Math.cos(a)+Math.cos(lat)*Math.sin(a)*Math.cos(b));
  const x=Math.atan2(Math.sin(b)*Math.sin(a)*Math.cos(lat),Math.cos(a)-Math.sin(lat)*Math.sin(y));
  points.push({latitude:y/rad,longitude:longitude+x/rad});
 }
 return points;
}
// For each subset S, every date costs at least |S| minus the largest
// number of residuals simultaneously coverable by an interval of width 2t.
// Some event in S must bear at least ceil(total cost / |S|) losses.
export function ceiling(deltas,t){
 let best={hits:deltas.length,subset:[],losses:0};
 for(let mask=1;mask<64;mask++){
  const subset=[0,1,2,3,4,5].filter(k=>mask&(1<<k));
  let losses=0;
  for(const d of deltas){
   const a=subset.map(k=>d[k]).sort((x,y)=>x-y);
   let count=0,left=0;
   for(let j=0;j<a.length;j++){
    while(a[j]-a[left]>2*t)left++;
    count=Math.max(count,j-left+1);
   }
   losses+=a.length-count;
  }
  const hits=deltas.length-Math.ceil(losses/subset.length);
  if(hits<best.hits)best={hits,subset,losses};
 }
 return best;
}
