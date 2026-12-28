"""Solar midnight before local noon, without using any reference prayer clocks."""
import hashlib
import json
from pathlib import Path
import sys
import numpy as np
from skyfield.api import load, load_file, wgs84

assert hashlib.sha256(Path(sys.argv[1]).read_bytes()).hexdigest() == 'a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc'
eph = load_file(sys.argv[1])
ts = load.timescale(builtin=True)
sun,earth=eph['sun'],eph['earth']
epoch=ts.utc(2027,1,1)
days=np.arange(365)
utc=epoch+days
dec=earth.at(utc).observe(sun).apparent().radec(epoch='date')[1].degrees
sites={}
with open(sys.argv[2]) as stream:
    for line in stream:
        r=json.loads(line)
        if r['lat']>=48.5:
            sites[r['id']]=(r['lat'],r['lon'])

def interval(indices):
    if not len(indices):
        return None
    assert np.all(np.diff(indices)==1)
    return [int(indices[0]),int(indices[-1])]

results={}
for site,(lat,lon) in sites.items():
    observer=earth+wgs84.latlon(lat,lon)
    def altitude(day):
        return observer.at(epoch+day).observe(sun).apparent().altaz()[0].degrees
    # Search all nights. Refine the altitude minimum by successive local
    # quadratic interpolation, initially bracketing the equation of time.
    midnight=days-lon/360
    for minutes in (30,3,0.3):
        h=minutes/1440
        left,mid,right=altitude(midnight-h),altitude(midnight),altitude(midnight+h)
        curvature=left+right-2*mid
        assert np.all(curvature>0)
        step=(left-right)/(2*curvature)
        assert np.max(np.abs(step))<1
        midnight+=step*h
    lowest=altitude(midnight)
    edges=interval(np.flatnonzero(lowest>-18))
    fixed=interval(np.flatnonzero(90-lat-dec<18))
    results[site]=dict(actual=edges,utc=fixed)
    # The only sunrise-side crossings needed are the last and first
    # available morning adjacent to the missing interval.
    if edges:
        ids=np.array([edges[0]-1,edges[1]+1])
        lo=midnight[ids].copy()
        hi=lo+0.48
        assert np.all(altitude(lo)<-18) and np.all(altitude(hi)>-18)
        for _ in range(23):
            mid=(lo+hi)/2
            below=altitude(mid)<-18
            lo,hi=np.where(below,mid,lo),np.where(below,hi,mid)
        results[site]['crossings']=[round(float(t),6) for t in ((lo+hi)/2-ids)*1440]
    if edges:
        indices=[edges[0]-1,edges[0],edges[1],edges[1]+1]
        results[site]['margins']=[round(float((lowest[i]+18)*3600),4) for i in indices]
print(json.dumps(dict(sites=results,declination=dec.tolist())))
