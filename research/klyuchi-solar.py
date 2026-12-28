"""Recheck the last physical dawn at the study points with no calendar input."""
import hashlib
import json
from pathlib import Path
import sys
import ephem
import numpy as np
from skyfield.api import load,load_file,wgs84
assert ephem.__version__=='4.2.1'
assert hashlib.sha256(Path(sys.argv[1]).read_bytes()).hexdigest()=='a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc'
eph=load_file(sys.argv[1])
ts=load.timescale(builtin=True)
sun,earth=eph['sun'],eph['earth']
folder=Path(__file__).resolve().parents[1]/'site/calendar/review'
rows=json.loads((folder/'klyuchi.json').read_text())['points']
o=ephem.Observer()
o.pressure=0
s=ephem.Sun()
def height(t):
    o.date=t
    s.compute(o)
    return float(s.alt)*180/np.pi
def second(instant):
    a,b=instant-1/24,instant+1/24
    for _ in range(32):
        p,q=(2*a+b)/3,(a+2*b)/3
        if height(p)<height(q):
            b=q
        else:
            a=p
    t=(a+b)/2
    margin=(height(t)+18)*3600
    if margin>0:
        return margin,None
    a,b=t,t+0.4
    for _ in range(30):
        mid=(a+b)/2
        if height(mid)<-18:
            a=mid
        else:
            b=mid
    return margin,((a+b)/2-epoch)*86400
results=[]
epoch=ephem.Date('2027/05/23')
start=ts.utc(2027,5,[23,24])
for row in rows:
    lat,lon=row['coords']
    o.lat,o.lon=str(lat),str(lon)
    observer=earth+wgs84.latlon(lat,lon)
    def alt(t):
        return observer.at(start+t).observe(sun).apparent().altaz()[0].degrees
    minimum=np.full(2,-lon/360)
    for minutes in (30,3,0.3):
        h=minutes/1440
        a,b,c=alt(minimum-h),alt(minimum),alt(minimum+h)
        curvature=a+c-2*b
        assert np.all(curvature>0)
        step=(a-c)/(2*curvature)
        assert np.all(abs(step)<1)
        minimum+=step*h
    margins=(alt(minimum)+18)*3600
    check=[second(epoch+i-lon/360) for i in [0,1]]
    assert margins[0]<0<margins[1] and check[0][0]<0<check[1][0]
    lo,hi=minimum.copy(),minimum+0.4
    for _ in range(30):
        mid=(lo+hi)/2
        below=alt(mid)<-18
        lo,hi=np.where(below,mid,lo),np.where(below,hi,mid)
    seconds=float(lo[0]+hi[0])*43200
    results.append(dict(key=row['key'],jpl=[round(float(t),4) for t in margins],
        ephem=[round(v[0],4) for v in check],utcSeconds=round(seconds,3),
        deltaSeconds=round(seconds-check[0][1],3)))
(folder/'klyuchi-solar.json').write_text(json.dumps(results,indent=2)+'\n')
