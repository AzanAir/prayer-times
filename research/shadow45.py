"""Karachi evening 18° crossing at the catalog point. No printed input."""
import datetime as dt
import ephem
import json
from pathlib import Path
from zoneinfo import ZoneInfo
assert ephem.__version__ == '4.2.1'
o = ephem.Observer()
o.lat, o.lon, o.pressure, o.horizon = '24.8608', '67.0104', 0, '-18'
rows = {}
for d in (dt.date(2025,3,2), dt.date(2026,2,19)):
    for i in range(30):
        day = d + dt.timedelta(days=i)
        t = o.next_setting(ephem.Sun(), start=ephem.Date(day.isoformat()), use_center=True)
        local = t.datetime().replace(tzinfo=dt.timezone.utc).astimezone(ZoneInfo('Asia/Karachi'))
        assert local.date() == day
        rows[day.isoformat()] = round(local.hour*60 + local.minute + local.second/60 + local.microsecond/6e7)
Path("test-data/private/swarm/shadow45/ephem.json").write_text(json.dumps(rows))
