"""Independent, pressure-free DE421 control for the 2022 sunrise transcription trial."""
import hashlib,sys,datetime as dt
from pathlib import Path
import numpy as np
from skyfield.api import load,load_file,wgs84
kernel=Path(sys.argv[1])
assert hashlib.sha256(kernel.read_bytes()).hexdigest()=="a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc"
eph=load_file(str(kernel))
ts=load.timescale(builtin=True)
dates=[dt.date(2022,1,1)+dt.timedelta(days=i) for i in range(365)]
base=ts.utc(*zip(*[(d.year,d.month,d.day) for d in dates]))-8/24
def sunrise(lat,lon):
    obs=eph['earth']+wgs84.latlon(lat,lon)
    def f(x):return obs.at(base+x/1440).observe(eph['sun']).apparent().altaz()[0].degrees+50/60
    v=np.full(365,430.)
    for _ in range(4):
        a=f(v)
        v-=a/(f(v+1)-a)
    assert np.max(abs(f(v)))<1e-6
    return v
east=sunrise(3+56/60+24/3600,101+54/60+41/3600)
west=sunrise(3+44/60+30/3600,101+23/60+3/3600)
south=sunrise(2+38/60+5.1/3600,101+37/60+35.6/3600)
with Path('test-data/private/swarm/jakim32/check.csv').open('w') as stream:
    for date,solo,early in zip(dates,east,np.minimum.reduce([east,west,south])):
        print(date,int(solo),int(early),sep=',',file=stream)
