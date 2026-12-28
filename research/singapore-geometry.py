"""Topocentric one-shadow check for Singapore, Skyfield 1.55 / DE421."""
from datetime import date, timedelta
from pathlib import Path
import hashlib
import sys
import numpy as np
from skyfield.api import load,load_file,wgs84

assert hashlib.sha256(Path(sys.argv[1]).read_bytes()).hexdigest()=='a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc'
eph=load_file(sys.argv[1])
earth,sun=eph['earth'],eph['sun']
observer=earth+wgs84.latlon(1.28967,103.85007)
ts=load.timescale(builtin=True)
dates=[date(2024,1,1)+timedelta(days=i) for i in range(1461)]
start=ts.utc(*zip(*[(d.year,d.month,d.day) for d in dates]))
def apparent(t):
    return observer.at(t).observe(sun).apparent()

# Solve the topocentric meridian crossing and the moving one-shadow afternoon.
lo,hi=np.full(len(dates),.1),np.full(len(dates),.3)
for _ in range(24):
    mid=(lo+hi)/2
    before=apparent(start+mid).hadec()[0].hours<0
    lo,hi=np.where(before,mid,lo),np.where(before,hi,mid)
noon=(lo+hi)/2
shadow=np.arctan(1/(1+1/np.tan(apparent(start+noon).altaz()[0].radians)))
lo,hi=noon,noon+.25
for _ in range(24):
    mid=(lo+hi)/2
    before=apparent(start+mid).altaz()[0].radians>shadow
    lo,hi=np.where(before,mid,lo),np.where(before,hi,mid)
asr=(lo+hi)*720
assert np.all((noon>.1)&(noon<.3))
for d,m in zip(dates,asr):
    print(d,round(float(m+480),6),sep=',')

# A separate optional series. Each position gets its own apparent transit.
if len(sys.argv)>2:
    points=[(1.34028,103.636806),(1.3521,103.8198),(1.28967,103.85007),(1.35750,103.98833)]
    results=[]
    for lat,lon in points:
        observer=earth+wgs84.latlon(lat,lon)
        lo,hi=np.full(len(dates),.1),np.full(len(dates),.3)
        for _ in range(28):
            mid=(lo+hi)/2
            before=apparent(start+mid).hadec()[0].hours<0
            lo,hi=np.where(before,mid,lo),np.where(before,hi,mid)
        results.append((lo+hi)*720+480)
    with Path(sys.argv[2]).open('x') as out:
        for i,d in enumerate(dates):
            print(d,*(round(float(seq[i]),7) for seq in results),sep=',',file=out)
