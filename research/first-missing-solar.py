"""Check each first missing dawn and its successor independently of the seasonal model."""
import datetime as dt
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
rows=json.loads(Path(sys.argv[2]).read_text())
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
    return (height((a+b)/2)+18)*3600
results=[]
for key in sorted({p['id'] for p in rows}):
    group=[p for p in rows if p['id']==key]
    lat,lon=group[0]['lat'],group[0]['lon']
    o.lat,o.lon=str(lat),str(lon)
    observer=earth+wgs84.latlon(lat,lon)
    dates=[dt.date.fromisoformat(p['date'])+dt.timedelta(days=i) for p in group for i in [0,1]]
    start=ts.utc([d.year for d in dates],[d.month for d in dates],[d.day for d in dates])
    def alt(t):
        return observer.at(start+t).observe(sun).apparent().altaz()[0].degrees
    minimum=np.full(len(dates),-lon/360)
    for minutes in (30,3,0.3):
        h=minutes/1440
        a,b,c=alt(minimum-h),alt(minimum),alt(minimum+h)
        curvature=a+c-2*b
        assert np.all(curvature>0)
        step=(a-c)/(2*curvature)
        assert np.all(abs(step)<1)
        minimum+=step*h
    margins=(alt(minimum)+18)*3600
    check=[second(ephem.Date(d.isoformat().replace('-','/'))-lon/360) for d in dates]
    assert np.all(np.sign(margins)==np.sign(check))
    if any(p['crossing'] is not None for p in group):
        lo,hi=minimum.copy(),minimum+0.45
        assert np.all(alt(hi)>-18)
        for _ in range(24):
            mid=(lo+hi)/2
            below=alt(mid)<-18
            lo,hi=np.where(below,mid,lo),np.where(below,hi,mid)
    for j,p in enumerate(group):
        i=2*j
        delta=None
        if p['crossing'] is not None:
            seconds=(dates[i]-dt.date(1970,1,1)).days*86400+(lo[i]+hi[i])*43200
            delta=round(float(p['crossing']*60-seconds),3)
        results.append(dict(id=key,date=p['date'],status=p['status'],jpl=[round(float(t),4) for t in margins[i:i+2]],
            ephem=[round(float(t),4) for t in check[i:i+2]],seconds=delta))
(folder/'first-missing-solar.json').write_text(json.dumps(results,separators=(',',':'))+'\n')
