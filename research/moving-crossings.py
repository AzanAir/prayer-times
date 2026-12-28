"""Check candidate rising crossings using independent airless solar centres."""
import datetime as dt
import json
from pathlib import Path
import sys
import ephem
import numpy as np
from skyfield.api import load,load_file,wgs84

rows=json.loads(Path(sys.argv[1]).read_text())
ts=load.timescale(builtin=True)
eph=load_file(sys.argv[2])
site=eph['earth']+wgs84.latlon(np.array([r['lat'] for r in rows]),np.array([r['lon'] for r in rows]))
utc=lambda x:dt.datetime.fromtimestamp(60*x,dt.timezone.utc)
def altitude(m):
    t=ts.from_datetimes([utc(x) for x in m])
    return site.at(t).observe(eph['sun']).apparent().altaz()[0].degrees
base=np.array([r['crossing'] for r in rows])
a,b=base-3,base+3
assert (altitude(a)<-18).all() and (altitude(b)>-18).all()
for _ in range(22):
    mid=(a+b)/2
    mask=altitude(mid)<-18
    a,b=np.where(mask,mid,a),np.where(mask,b,mid)
for r,c in zip(rows,(a+b)/2):
    o=ephem.Observer()
    o.lat,o.lon=str(r['lat']),str(r['lon'])
    o.pressure=0
    o.horizon='-18'
    o.date=utc(c-3).replace(tzinfo=None)
    other=o.next_rising(ephem.Sun(),use_center=True).datetime().replace(tzinfo=dt.timezone.utc).timestamp()/60
    r.update(jpl=float(c),pyephem=other)
    if r['kind']=='earlier':
        assert min(c,other)>r['threshold']
stats={}
for kind in ['earlier','tangent','held']:
    group=[r for r in rows if r['kind']==kind]
    stats[kind]=dict(count=len(group),
        maxSolverGapSeconds=round(max(abs(r['jpl']-r['pyephem']) for r in group)*60,3),
        maxEngineGapSeconds=round(max(abs(r['jpl']-r['crossing']) for r in group)*60,3))
print(stats)
Path(sys.argv[3]).write_text(json.dumps(stats)+'\n')
