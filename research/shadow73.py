"""Check local one- or two-shadow Asr with apparent topocentric Sun, no refraction."""
from datetime import date, timedelta
from pathlib import Path
import hashlib
import sys
import numpy as np
from skyfield.api import load,load_file,wgs84

assert hashlib.sha256(Path(sys.argv[1]).read_bytes()).hexdigest()=='a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc'
eph=load_file(sys.argv[1])
earth,sun=eph['earth'],eph['sun']
import json
ts=load.timescale(builtin=True)
sites={r['id']:r for r in json.load(open('../location-catalog/locations.json'))}
sample=[('9CKH9',2027),('SYTL9',2026),('MQ97H',2027)]
extended='--winter74' in sys.argv[2:]
if extended:
    sample.extend([('RXJ9F',2028),('7QE3N',2025),('MQ97H',2026),('MQ97H',2028)])
if '--holdout74' in sys.argv[2:]:
    extended=True
    sample=[('RXJ9F',2025),('MQ97H',2025),('RXJ9F',2026),('RXJ9F',2027)]
factor=2
if '--general85' in sys.argv[2:]:
    sample.extend([('7TTAQ',2028),('NJCPV',2025),('WP2YG',2029)])
    factor=1 if '--standard' in sys.argv[2:] else 2
for key,year in sample:
    site=sites[key]
    observer=earth+wgs84.latlon(site['latitude'],site['longitude'])
    dates=[date(year,1,1)+timedelta(days=i) for i in range((date(year+1,1,1)-date(year,1,1)).days)]
    start=ts.utc(*zip(*[(d.year,d.month,d.day) for d in dates]))
    def position(t):
        return observer.at(t).observe(sun).apparent()
    lo,hi=np.full(len(dates),.30),np.full(len(dates),.6)
    for _ in range(24):
        mid=(lo+hi)/2
        before=position(start+mid).hadec()[0].hours<0
        lo,hi=np.where(before,mid,lo),np.where(before,hi,mid)
    noon=(lo+hi)/2
    height=position(start+noon).altaz()[0].radians
    angle=np.arctan2(np.sin(height),np.cos(height)+factor*np.sin(height))
    lo,hi=noon,noon+.49
    valid=(angle>np.radians(16/60)) & (position(start+hi).altaz()[0].radians<angle)
    for _ in range(24):
        mid=(lo+hi)/2
        before=position(start+mid).altaz()[0].radians>angle
        lo,hi=np.where(before,mid,lo),np.where(before,hi,mid)
    for d,ok,value,h,a in zip(dates,valid,(lo+hi)*720,height,angle):
        if extended:
            print(key,d,round(float(value),6) if ok else '',float(np.degrees(h)),float(np.degrees(a)),sep=',')
            continue
        print(key,d,round(float(value),6) if ok else '',sep=',')
