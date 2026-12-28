"""Check the two boundaries independently using PyEphem 4.2.1."""
import ephem
import json
from pathlib import Path
import sys

assert ephem.__version__=='4.2.1'
sites=json.loads(Path(sys.argv[1]).read_text())['sites']
points={}
with open(sys.argv[2]) as stream:
    for line in stream:
        r=json.loads(line)
        if r['id'] in sites:
            points[r['id']]=(r['lat'],r['lon'])
assert len(points)==len(sites)
sun=ephem.Sun()
o=ephem.Observer()
o.pressure=0
epoch=ephem.Date('2027/1/1')
out={}
for key,(lat,lon) in points.items():
    o.lat,o.lon=str(lat),str(lon)
    row=sites[key]
    if not row['actual']:
        continue
    a,b=row['actual']
    def alt(t):
        o.date=t
        sun.compute(o)
        return float(sun.alt)*180/ephem.pi
    def minimum(i):
        # The meridian crossing and minimum altitude are not exactly simultaneous.
        t=epoch+i-lon/360
        lo,hi=t-1/24,t+1/24
        for _ in range(25):
            p,q=(2*lo+hi)/3,(lo+2*hi)/3
            if alt(p)<alt(q):
                hi=q
            else:
                lo=p
        return (lo+hi)/2
    edges=[a-1,a,b,b+1]
    times=[minimum(i) for i in edges]
    margins=[round((alt(t)+18)*3600,4) for t in times]
    crossings=[]
    for i,lo in [(a-1,times[0]),(b+1,times[-1])]:
        if alt(lo)>-18:
            crossings.append(None)
            continue
        hi=lo+0.48
        assert alt(hi)>-18
        for _ in range(25):
            mid=(lo+hi)/2
            if alt(mid)<-18:
                lo=mid
            else:
                hi=mid
        crossings.append(round(((lo+hi)/2-epoch-i)*1440,6))
    out[key]=dict(margins=margins,crossings=crossings)
print(json.dumps(out))
