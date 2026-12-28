"""Cross-check all transit, twilight, horizon and shadow roots with DE421."""
import sys,json,hashlib,datetime as dt
from pathlib import Path
import numpy as np
from skyfield.api import load,load_file,wgs84
root=Path(sys.argv[2])
kernel=Path(sys.argv[1])
assert hashlib.sha256(kernel.read_bytes()).hexdigest()=="a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc"
eph=load_file(str(kernel))
ts=load.timescale(builtin=True)
sites={v['id']:v for v in json.loads(Path('../location-catalog/locations.json').read_text())}
sky=json.loads((root.parent/'asia29/years-sky.json').read_text())
out={}
for key,years in sky.items():
 p=sites[key]
 obs=eph['earth']+wgs84.latlon(p['latitude'],p['longitude'])
 rows=[r for y in years.values() for r in y['rows']]
 d=[dt.date.fromisoformat(r[0]) for r in rows]
 base=ts.utc(*zip(*[(x.year,x.month,x.day) for x in d]))
 initial=np.array([r[2] for r in rows])
 margin=np.array([0,-7,5,4,7,0])
 def observe(x):return obs.at(base+x/1440).observe(eph['sun']).apparent()
 def solve(v,f):
  for _ in range(3):
   a=f(v);v=v-a/(f(v+0.5)-a)*0.5
  assert abs(f(v)).max()<1e-6
  return v
 transit=solve(initial[:,2]-5,lambda x:observe(x).hadec()[0].degrees)
 shadow=np.degrees(np.arctan(1/(1+1/np.tan(observe(transit).altaz()[0].radians))))
 times=[]
 for j,angle in enumerate([-18,-50/60,None,shadow,-50/60,-17]):
  v=transit if j==2 else solve(initial[:,j]-margin[j],lambda x:observe(x).altaz()[0].degrees-angle)
  times.append(v+margin[j])
 now=np.column_stack(times)
 assert np.all(np.diff(now,axis=1)>0)
 delta=abs(now-initial)*60
 out[key]={'n':len(rows),'maxSeconds':np.round(delta.max(axis=0),4).tolist(),'sameMinute':(np.floor(initial+.5)==np.floor(now+.5)).sum(axis=0).tolist()}
 print(key,out[key],flush=True)
 for r,t in zip(rows,now.tolist()):r[2]=t
(root/'de421.json').write_text(json.dumps(sky))
(root/'differences.json').write_text(json.dumps(out,indent=2))
