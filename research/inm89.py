"""Airless apparent sunset at two catalog points under the proposed dip rule."""
from pathlib import Path
import math, json, hashlib, sys
from skyfield.api import load,load_file,wgs84
from skyfield.almanac import find_settings
kernel=Path(sys.argv[1])
assert hashlib.sha256(kernel.read_bytes()).hexdigest()=="a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc"
eph=load_file(str(kernel))
ts=load.timescale(builtin=True)
output={}
for key,lat,lon,height in [('6B3BY',35.6781,10.09633,68),('JL2RS',37.27442,9.87391,3)]:
    observer=eph['earth']+wgs84.latlon(lat,lon)
    angle=-50/60-math.degrees(math.acos(6371000/(6371000+height)))
    times,ok=find_settings(observer,eph['sun'],ts.utc(2025,1,1),ts.utc(2027,1,1),horizon_degrees=angle)
    assert all(ok) and len(times)==730
    output[key]={t.date().isoformat():math.floor(t.timestamp()/60+2.5) for t in times.utc_datetime()}
Path("test-data/private/swarm/inm89/solar.json").write_text(json.dumps(output))
