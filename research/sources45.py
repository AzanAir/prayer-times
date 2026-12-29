"""Solar check of both software comparisons and the Amman local trial."""
import datetime as dt
import math
import ephem
import json
from pathlib import Path
from zoneinfo import ZoneInfo
assert ephem.__version__ == '4.2.1'
data = {}
for key, tz, start, days, lat, lon, dawn, dusk in [
    ('jordan','Asia/Amman',dt.date(2026,5,1),31,31.98333,35.98333,18,18),
    ('gulf','Asia/Bahrain',dt.date(2028,1,1),366,26.219616,50.581836,19.5,0),
    ('mwl','Europe/Athens',dt.date(2028,1,1),366,37.988579,23.728541,18,17)]:
    rows = []
    for i in range(days):
        d = start + dt.timedelta(days=i)
        zero = ephem.Date(d.isoformat())
        o = ephem.Observer()
        o.lat, o.lon, o.pressure = str(lat), str(lon), 0
        sun = ephem.Sun()
        def horizon(a, rising):
            o.horizon = str(-a)
            return (o.next_rising if rising else o.next_setting)(sun, start=zero, use_center=True)
        def local(event):
            t = event.datetime().replace(tzinfo=dt.timezone.utc).astimezone(ZoneInfo(tz))
            assert t.date() == d
            return round(t.hour*60 + t.minute + t.second/60 + t.microsecond/6e7)
        amman = key == 'jordan'
        row = [local(horizon(dawn,True)),local(horizon(50/60,True)) - (6 if amman else 0)]
        if amman:
            o.lat, o.lon = '32.025', '35.8381'
        noon = o.next_transit(sun,start=zero)
        sun.compute(noon)
        asr = math.degrees(math.atan(1/(1+math.tan(abs(o.lat-sun.dec)))))
        sunset = local(horizon(50/60,False))
        row.extend([local(noon),local(horizon(-asr,False)),sunset+(6 if amman else 0),
                    local(horizon(dusk,False)) if dusk else sunset+90])
        rows.append(row)
    data[key] = rows
Path('test-data/private/swarm/sources45/ephem.json').write_text(json.dumps(data))
