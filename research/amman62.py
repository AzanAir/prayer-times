"""Sensitivity experiment, not a reconstruction of any provider's software."""
import datetime as dt
import math
import json
from pathlib import Path
from zoneinfo import ZoneInfo
import ephem

assert ephem.__version__ == '4.2.1'
folder = Path("test-data/private/swarm/amman62")
zone = ZoneInfo("Asia/Amman")

def rise(date, height, pressure):
    ob = ephem.Observer()
    ob.lat, ob.lon = "31.98333", "35.98333"
    ob.date = date.isoformat()
    ob.elevation, ob.pressure, ob.temp = height, pressure, 10
    dip = math.acos(6371000/(6371000+height))
    ob.horizon = -dip if pressure else -dip-math.radians(50/60)
    instant = ob.next_rising(ephem.Sun(),use_center=not pressure).datetime()
    local = instant.replace(tzinfo=dt.timezone.utc).astimezone(zone)
    assert local.date() == date
    return round(local.hour*60 + local.minute + local.second/60 + local.microsecond/6e7,6)

days = [dt.date(2026,1,i) for i in [1,18,19]]
days += [dt.date(2026,2,19)+dt.timedelta(days=i) for i in range(30)]
data = {d.isoformat():[rise(d,0,0),rise(d,752,0),rise(d,752,1100)] for d in days}
(folder/"models.json").write_text(json.dumps(data))
