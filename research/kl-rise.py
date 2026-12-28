"""Offline solar reference for WLY01 and SGR01. Inputs are never fit to the clocks."""
import datetime as dt
import hashlib
import json
from pathlib import Path
import sys
import ephem
import numpy as np
from skyfield.api import load, load_file, wgs84

kernel=Path(sys.argv[1])
assert hashlib.sha256(kernel.read_bytes()).hexdigest()=="a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc"
eph=load_file(str(kernel))
ts=load.timescale(builtin=True)
review=Path(__file__).resolve().parents[1]/'site/calendar/review'
zones=json.loads((review/'zones.json').read_text())
west,federal=zones['WLY01']['points']
other,east=zones['SGR01']['points']
assert west==other
south=[2+38/60+5.1/3600,101+37/60+35.6/3600]
first=dt.date(int(sys.argv[2]) if len(sys.argv)>2 else 2020,1,1)
assert first.year in (2018,2020)
dates=[first+dt.timedelta(days=i) for i in range((dt.date(2027,1,1)-first).days)]
assert dates[-1]==dt.date(2026,12,31)
start=ts.utc(*zip(*[(d.year,d.month,d.day) for d in dates]))
for label,(lat,lon) in zip(['west','federal','east','south'],[west,federal,east,south]):
    obs=eph['earth']+wgs84.latlon(lat,lon)
    def altitude(m):
        return obs.at(start+(m-480)/1440).observe(eph['sun']).apparent().altaz()[0].degrees
    lo,hi=np.full(len(dates),360.),np.full(len(dates),490.)
    assert np.all(altitude(lo)<-50/60) and np.all(altitude(hi)>-50/60)
    for _ in range(23):
        mid=(lo+hi)/2
        before=altitude(mid)<-50/60
        lo,hi=np.where(before,mid,lo),np.where(before,hi,mid)
    o=ephem.Observer()
    o.lat,o.lon,o.pressure,o.horizon=str(lat),str(lon),0,'-0:50:00'
    for d,jpl in zip(dates,(lo+hi)/2):
        midnight=ephem.Date(d.timetuple()[:3])-8/24
        py=(o.next_rising(ephem.Sun(),start=midnight,use_center=True)-midnight)*1440
        assert abs(py-jpl)*60<1
        print(d,label,round(float(jpl),7),round(py,7),sep=',')
