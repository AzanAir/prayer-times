"""Airless apparent solar center at both Gafsa points; retain local date."""
from pathlib import Path
import math, json, hashlib, sys, datetime as dt
from skyfield.api import load,load_file,wgs84
from skyfield.almanac import find_settings,find_risings
kernel=Path(sys.argv[1])
assert hashlib.sha256(kernel.read_bytes()).hexdigest()=="a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc"
eph=load_file(str(kernel))
ts=load.timescale(builtin=True)
output={}
dip=math.degrees(math.acos(6371000/(6371000+314)))
for key,lat,lon in [('catalog',34.425,8.78417),('inm',34.421,8.787)]:
    observer=eph['earth']+wgs84.latlon(lat,lon)
    output[key]={}
    for year in range(2022,2027):
        for fn,angle,offset in [(find_risings,18,-10),(find_settings,50/60,2)]:
            times,ok=fn(observer,eph['sun'],ts.utc(year,2,1),ts.utc(year,6,1),horizon_degrees=-angle-dip)
            assert all(ok)
            for t in times.utc_datetime():
                local=t+dt.timedelta(hours=1)
                minute=math.floor((local-local.replace(hour=0,minute=0,second=0,microsecond=0)).total_seconds()/60+0.5)
                output[key].setdefault(local.date().isoformat(),[]).append(minute+offset)
Path("test-data/private/swarm/inm103/de421.json").write_text(json.dumps(output))
