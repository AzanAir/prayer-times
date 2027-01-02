"""Airless astronomical controls, not additional university timetable columns."""
from datetime import date, timedelta
from pathlib import Path
import math,json,ephem
assert ephem.__version__=="4.2.1"
out={}
for city,lat,lon in [('Tehran',35.70,51.42),('Mashhad',36.29,59.62),('Isfahan',32.65,51.67)]:
    o=ephem.Observer()
    o.lat=str(lat)
    o.lon=str(lon)
    o.pressure=0
    sun=ephem.Sun()
    rows=out[city]={}
    for i in range(730):
        d=date(2025,3,21)+timedelta(days=i)
        o.date=o.next_transit(sun,start=ephem.Date(d.strftime("%Y/%m/%d")))
        sun.compute(o)
        angle=math.degrees(math.atan(1/(1+1/math.tan(sun.alt))))
        def crossing(alt,fn):
            o.horizon=str(alt)
            return fn(sun,use_center=True)
        instants=[crossing(-17.7,o.previous_rising),crossing(-50/60,o.previous_rising),o.date,
                  crossing(angle,o.next_setting),crossing(-4.5,o.next_setting),crossing(-14,o.next_setting)]
        local=[t.datetime()+timedelta(minutes=210) for t in instants]
        assert all(t.date()==d for t in local)
        rows[str(d)]=[t.hour*60+t.minute+(t.second>=30) for t in local]
Path("test-data/private/swarm/iran94/ephem.json").write_text(json.dumps(out))
