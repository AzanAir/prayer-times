"""Independent apparent transit at the westernmost historical reference point."""
import datetime as dt
import hashlib, json, sys
from pathlib import Path
import ephem
import numpy as np
from skyfield.api import load, load_file, wgs84

kernel=Path(sys.argv[1])
assert hashlib.sha256(kernel.read_bytes()).hexdigest()=="a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc"
eph=load_file(str(kernel))
ts=load.timescale(builtin=True)
zones=json.loads((Path(__file__).resolve().parents[1]/'site/calendar/review/zones.json').read_text())
lat,lon=zones['WLY01']['points'][0]
assert [lat,lon]==zones['SGR01']['points'][0]
days=[dt.date(2020,1,1)+dt.timedelta(days=i) for i in range(2557)]
t=ts.utc(*zip(*[(d.year,d.month,d.day) for d in days]))
obs=eph['earth']+wgs84.latlon(lat,lon)
s=np.full(len(days),18000.)
for _ in range(5):
    apparent=obs.at(t+s/86400).observe(eph['sun']).apparent()
    correction=apparent.hadec()[0].hours*3600
    s-=correction
assert np.max(np.abs(correction))<0.001
o=ephem.Observer()
o.lat,o.lon=str(lat),str(lon)
o.pressure=0
for day,jpl in zip(days,s):
    start=dt.datetime.combine(day,dt.time())
    second=(o.next_transit(ephem.Sun(),start=ephem.Date(start)).datetime()-start).total_seconds()
    assert abs(second-jpl)<2
    print(day,round(jpl+28800,5),round(second+28800,5),sep=',')
# Recompute the 2019 dawn transition independently of the library.
dates=[dt.date(2019,1,1)+dt.timedelta(days=i) for i in range(365)]
base=ts.utc(*zip(*[(d.year,d.month,d.day) for d in dates]))
for zone,cut in [('WLY01','2019-11-30'),('SGR01','2019-11-29')]:
    target=np.array([-20 if d.isoformat()<cut else -18 for d in dates])
    values=[]
    for lat,lon in zones[zone]['points']+[[2+38/60+5.1/3600,101+37/60+35.6/3600]]:
        observer=eph['earth']+wgs84.latlon(lat,lon)
        lo,hi=np.full(365,270.),np.full(365,420.)
        for _ in range(22):
            mid=(lo+hi)/2
            alt=observer.at(base+(mid-480)/1440).observe(eph['sun']).apparent().altaz()[0].degrees
            lo,hi=np.where(alt<target,mid,lo),np.where(alt<target,hi,mid)
        assert np.max(abs(alt-target))<0.00002
        values.append(hi)
    for d,v in zip(dates,np.max(values,axis=0)):
        print(d,zone,round(v,6),sep=',')
