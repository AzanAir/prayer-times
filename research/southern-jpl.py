"""Cross-check each changed solar night using a pinned DE421 kernel and WGS84."""
import datetime as dt
import hashlib
import json
from pathlib import Path
import sys
import numpy as np
from skyfield.api import load,load_file,wgs84
from zoneinfo import ZoneInfo
assert hashlib.sha256(Path(sys.argv[1]).read_bytes()).hexdigest()=='a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc'
eph=load_file(sys.argv[1])
ts=load.timescale(builtin=True)
sun,earth=eph['sun'],eph['earth']
catalog=json.loads((Path(__file__).resolve().parents[2]/'location-catalog/locations.json').read_text())
for p in catalog:
    if p['latitude']>=-48:
        continue
    observer=earth+wgs84.latlon(p['latitude'],p['longitude'])
    dates=[dt.date(2025,1,1)+dt.timedelta(days=i) for i in range(4383 if "--extended" in sys.argv else 1461)]
    start=ts.utc([d.year for d in dates],[d.month for d in dates],[d.day for d in dates])
    def alt(t):
        return observer.at(start+t).observe(sun).apparent().altaz()[0].degrees
    columns=[]
    for evening,angle in enumerate([18,17]):
        minimum=np.full(len(dates),evening-p['longitude']/360)
        for minutes in (30,3,0.3):
            h=minutes/1440
            a,b,c=alt(minimum-h),alt(minimum),alt(minimum+h)
            curvature=a+c-2*b
            assert np.all(curvature>0)
            step=(a-c)/(2*curvature)
            assert np.max(np.abs(step))<1
            minimum+=step*h
        depth=-alt(minimum)
        lo,hi=minimum,minimum+(-0.45 if evening else 0.45)
        for _ in range(25):
            mid=(lo+hi)/2
            below=alt(mid)<-angle
            lo,hi=np.where(below,mid,lo),np.where(below,hi,mid)
        columns.append([round(m*1440,6) if d>=angle else '' for d,m in zip(depth,mid)])
    for date,fajr,isha in zip(dates,*columns):
        print(p['id'],date,fajr,isha,sep=',')
