"""Offline geometry comparison of the 15-degree rising crossing at two Minneapolis points."""
import datetime as dt
import hashlib
from pathlib import Path
import sys
import ephem
import numpy as np
from skyfield.api import load,load_file,wgs84
assert ephem.__version__=='4.2.1'
assert hashlib.sha256(Path(sys.argv[1]).read_bytes()).hexdigest()=='a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc'
eph=load_file(sys.argv[1])
ts=load.timescale(builtin=True)
dates=[dt.date(2026,12,1)+dt.timedelta(days=i) for i in range(396)]
start=ts.utc(*zip(*[(d.year,d.month,d.day) for d in dates]))
o=ephem.Observer()
o.pressure=0
o.horizon='-15'
for key,lat,lon in [('centre',44.9873,-93.22888),('SFHX4',44.96313,-93.266563)]:
    o.lat,o.lon=str(lat),str(lon)
    observer=eph['earth']+wgs84.latlon(lat,lon)
    def altitude(minutes):
        return observer.at(start+minutes/1440).observe(eph['sun']).apparent().altaz()[0].degrees
    lo,hi=np.full(len(dates),420.),np.full(len(dates),840.)
    assert np.all(altitude(lo)<-15) and np.all(altitude(hi)>-15)
    for _ in range(30):
        mid=(lo+hi)/2
        below=altitude(mid)<-15
        lo,hi=np.where(below,mid,lo),np.where(below,hi,mid)
    for d,x in zip(dates,(lo+hi)/2):
        midnight=ephem.Date(d.isoformat().replace('-','/'))
        y=(o.next_rising(ephem.Sun(),start=midnight,use_center=True)-midnight)*1440
        assert abs(x-y)<1/60
        print(key,d,round(float(x),6),round(y,6),sep=',')
