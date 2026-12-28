"""Offline Perlis sunrise and Hulu Selangor dawn. JPL DE421, PyEphem, no refraction."""
from pathlib import Path
import datetime as dt
import hashlib
import json
import sys
import ephem
import numpy as np
from skyfield.api import load, load_file, wgs84

kernel, boundary = map(Path, sys.argv[1:])
assert ephem.__version__ == '4.2.1'
assert hashlib.sha256(kernel.read_bytes()).hexdigest() == 'a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc'
assert hashlib.sha256(boundary.read_bytes()).hexdigest() == 'c0dae0a101ffcc0d8d4c3c760511cbad734f5821ee0a7332e19ae162fcbd1b9d'
features = json.loads(boundary.read_text())['features']
def east(code):
    geo, = [f['geometry'] for f in features if f['id']==code]
    assert geo['type']=='MultiPolygon'
    lon, lat = max(point for polygon in geo['coordinates'] for point in polygon[0])
    return lat,lon

eph = load_file(kernel)
ts = load.timescale(builtin=True)
sun = ephem.Sun()
def solve(point, dates, angle):
    lat,lon = point
    observer = eph['earth'] + wgs84.latlon(lat, lon)
    origin = ts.utc(*zip(*[(d.year,d.month,d.day) for d in dates])) - 8/24
    def altitude(clock):
        return observer.at(origin + clock/1440).observe(eph['sun']).apparent().altaz()[0].degrees
    lo,hi = np.full(len(dates),240.),np.full(len(dates),540.)
    assert np.all(altitude(lo)<angle) and np.all(altitude(hi)>angle)
    for _ in range(28):
        mid = (lo+hi)/2
        before = altitude(mid)<angle
        lo,hi = np.where(before,mid,lo),np.where(before,hi,mid)
    o=ephem.Observer()
    o.lat,o.lon,o.pressure,o.horizon=str(lat),str(lon),0,str(angle)
    clocks=[]
    for d,clock in zip(dates,(lo+hi)/2):
        start=ephem.Date(dt.datetime.combine(d,dt.time())-dt.timedelta(hours=8))
        direct=(o.next_rising(sun,start=start,use_center=True)-start)*1440
        assert abs(direct-clock)<.05
        clocks.append([round(float(clock),6),round(direct,6)])
    return clocks

days=[dt.date(2025,1,1)+dt.timedelta(days=i) for i in range(1095)]
west=(6+25/60+22/3600,100+7/60+15/3600)
point=east("PLS-perlis")
assert point==(6.53059,100.37136)
series=[solve(p,days,-50/60) for p in (west,point)]
hulu=solve((3.77045,101.31999),days[-365:],-18)
for i,date in enumerate(days):
    print(date,*series[0][i],*series[1][i],*(hulu[i-730] if i>=730 else []),sep=',')
