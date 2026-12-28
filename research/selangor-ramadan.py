"""Generate independent UTC+8 local minute estimates for the 2017 overlap."""
from datetime import datetime, timedelta
from math import ceil, floor
import ephem
import json

points = [('3:44:30','101:23:03'), ('2:56:24','101:54:41'), ('2:38:05.1','101:37:35.6')]
def estimate(date, lat, lon, angle):
    obs = ephem.Observer()
    obs.lat, obs.lon, obs.pressure, obs.horizon = lat, lon, 0, angle
    obs.date = date - timedelta(hours=8)
    event = obs.next_setting if angle == '-0:50' else obs.next_rising
    moment = event(ephem.Sun(), use_center=True).datetime() + timedelta(hours=8)
    assert moment.date() == date.date()
    return ceil(floor((moment-date).total_seconds())/60)

days = [datetime(2017,5,27)+timedelta(days=i) for i in range(29)]
print(json.dumps({d.date().isoformat():[[estimate(d,*p,a) for p in points]
      for a in ('-20','-18','-0:50')] for d in days}))
