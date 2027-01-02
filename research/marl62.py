"""Find the solar depression at lower culmination without using published clocks."""
from datetime import date,timedelta
from pathlib import Path
import hashlib,json,sys
import numpy as np
from skyfield.api import load_file, load, wgs84

kernel=Path(sys.argv[1])
digest=hashlib.sha256(kernel.read_bytes()).hexdigest()
assert digest=="a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc"
eph=load_file(str(kernel))
ts=load.timescale(builtin=True)
sites={"marl":(51.68363,7.13107),"hamm":(51.72341,7.17098)}
rows=[]
for year in range(2022,2033):
    start=date(year,5,1)
    times=ts.utc(year,5,1)
    row={"year":year}
    for name,(lat,lon) in sites.items():
        obs=eph['earth']+wgs84.latlon(lat,lon)
        def altitude(d):
            return obs.at(times+d).observe(eph['sun']).apparent().altaz()[0].degrees
        # The civil morning follows solar midnight, sometimes on the previous UTC date.
        grid=np.arange(100)-lon/360
        lo,hi=grid-0.03,grid+0.03
        for _ in range(28):
            a,b=(2*lo+hi)/3,(lo+2*hi)/3
            left=altitude(a)<altitude(b)
            lo,hi=np.where(left,lo,a),np.where(left,b,hi)
        depth=-altitude((lo+hi)/2)
        assert np.all(depth > -altitude(grid-.03))
        missing=np.flatnonzero(depth<18)
        assert missing[0]>0 and missing[-1]<99 and np.all(np.diff(missing)==1)
        def civil(i):
            return str(start+timedelta(days=int(i)))
        row[name]=dict(first=civil(missing[0]),last=civil(missing[-1]),
                       may22=round(float(depth[21]),6))
    rows.append(row)
print(json.dumps(dict(kernel=digest,sites=sites,years=rows),indent=2))
