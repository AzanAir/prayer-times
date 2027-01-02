"""Independent, airless station twilight crossings at fixed published angles."""
from datetime import date, timedelta
from pathlib import Path
import hashlib, json, sys
from skyfield.api import load_file, load, wgs84
from skyfield.almanac import find_risings, find_settings
kernel=Path(sys.argv[1])
assert hashlib.sha256(kernel.read_bytes()).hexdigest()=="a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc"
eph=load_file(str(kernel))
ts=load.timescale(builtin=True)
output={}
for zone,lat,lon in [('KTN01',6+1/60,101+59/60),('KTN02',4.95,101.5)]:
    observer=eph['earth']+wgs84.latlon(lat,lon)
    output[zone]={}
    for key,fn,angle in [('fajr',find_risings,-19),('fajr18',find_risings,-18),('isha',find_settings,-17)]:
        times,ok=fn(observer,eph['sun'],ts.utc(2017,12,31,16),ts.utc(2020,12,31,16),horizon_degrees=angle)
        assert len(times)==1096 and all(ok)
        for i,time in enumerate(times.utc_datetime()):
            t=time+timedelta(hours=8)
            assert t.date()==date(2018,1,1)+timedelta(days=i)
            output[zone].setdefault(str(t.date()),{})[key]=t.hour*60+t.minute+(t.second>0)
Path("test-data/private/swarm/kelantan83/de421.json").write_text(json.dumps(output))
