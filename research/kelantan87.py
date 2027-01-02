"""Recompute the 2021 station rule independently with apparent topocentric Sun."""
import hashlib, json, sys
from pathlib import Path
import numpy as np
from skyfield.api import load,load_file,wgs84
kernel=Path(sys.argv[1])
assert hashlib.sha256(kernel.read_bytes()).hexdigest()=="a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc"
eph=load_file(str(kernel))
ts=load.timescale(builtin=True)
start=ts.utc(2021,1,np.arange(1,366),-8)
output={}
for zone,lat,lon in [('KTN01',6+1/60,101+59/60),('KTN02',4.95,101.5)]:
    observer=eph['earth']+wgs84.latlon(lat,lon)
    def sun(x):
        return observer.at(start+x/1440).observe(eph['sun']).apparent()
    def crossing(lo,hi,before):
        for _ in range(22):
            mid=(lo+hi)/2
            mask=before(sun(mid))
            lo,hi=np.where(mask,mid,lo),np.where(mask,hi,mid)
        return (lo+hi)/2
    noon=crossing(720,840,lambda s:s.hadec()[0].hours<0)
    height=sun(noon).altaz()[0].radians
    angle=np.degrees(np.arctan2(np.sin(height),np.cos(height)+np.sin(height)))
    clocks={}
    for key,h in [('fajr',-18),('sunrise',-50/60),('dhuhr',None),('asr',angle),('maghrib',-50/60),('isha',-17)]:
        if key=='dhuhr':
            t=noon+1
        elif key in ('fajr','sunrise'):
            t=crossing(240,540,lambda s:s.altaz()[0].degrees<h)
        else:
            t=crossing(840,1320,lambda s:s.altaz()[0].degrees>h)
        seconds=np.floor(t*60)
        clocks[key]=(np.floor(seconds/60) if key=='sunrise' else np.ceil(seconds/60)).astype(int).tolist()
    output[zone]=clocks
Path("test-data/private/swarm/kelantan87/de421.json").write_text(json.dumps(output))
