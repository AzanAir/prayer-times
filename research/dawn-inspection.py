"""Generate private unrounded reference minutes for all days in the four-year replay."""
import datetime as dt
import hashlib
import json
from pathlib import Path
import sys
import numpy as np
from skyfield.api import load, load_file, wgs84

assert hashlib.sha256(Path(sys.argv[1]).read_bytes()).hexdigest()=='a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc'
eph=load_file(sys.argv[1])
ts=load.timescale(builtin=True)
sun,earth=eph['sun'],eph['earth']
epoch=dt.date(1970,1,1)
start=dt.date(2025,1,1)
dates=[start+dt.timedelta(days=i) for i in range(1461)]
times=ts.utc([d.year for d in dates],[d.month for d in dates],[d.day for d in dates])
root=Path(__file__).resolve().parents[1]
ids={r['id'] for r in json.loads((root/'site/calendar/review/returning-dawn.json').read_text())}
assert len(ids)==13
for p in json.loads((root.parent/'location-catalog/locations.json').read_text()):
    if p['id'] not in ids:
        continue
    observer=earth+wgs84.latlon(p['latitude'],p['longitude'])
    def alt(t):
        return observer.at(times+t).observe(sun).apparent().altaz()[0].degrees
    minimum=np.full(len(dates),-p['longitude']/360)
    for minutes in (30,3,0.3):
        h=minutes/1440
        a,b,c=alt(minimum-h),alt(minimum),alt(minimum+h)
        curvature=a+c-2*b
        assert np.all(curvature>0)
        step=(a-c)/(2*curvature)
        assert np.max(np.abs(step))<1
        minimum+=step*h
    depth=-alt(minimum)
    lo,hi=minimum,minimum+0.48
    assert np.all(alt(hi)>-18)
    for _ in range(25):
        mid=(lo+hi)/2
        below=alt(mid)<-18
        lo,hi=np.where(below,mid,lo),np.where(below,hi,mid)
    dawn=(lo+hi)/2*1440
    for i,date in enumerate(dates):
        utc=dawn[i]+(date-epoch).days*1440 if depth[i]>=18 else None
        print(p['id'],date,depth[i],utc,sep=',')
