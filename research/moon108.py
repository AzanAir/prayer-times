"""Independent night checks for the four Svalbard General calendars."""
import datetime as dt
import json
from pathlib import Path
from zoneinfo import ZoneInfo
import ephem
assert ephem.__version__=="4.2.1"
out={}
for p in json.loads(Path("../location-catalog/locations.json").read_text()):
 if p["id"] not in ["MQ97H","RXJ9F"]:continue
 site=out[p["id"]]={}
 obs=ephem.Observer()
 obs.lat=str(p["latitude"])
 obs.lon=str(p["longitude"])
 obs.pressure=0
 sun=ephem.Sun()
 def minute(t):
  return round(t.datetime().replace(tzinfo=dt.timezone.utc).timestamp()/60)
 for i in range(731):
  d=dt.datetime(2027,1,1,tzinfo=ZoneInfo(p["timezone"]))+dt.timedelta(days=i)
  t=ephem.Date(d.astimezone(dt.timezone.utc).replace(tzinfo=None))
  noon=obs.next_transit(sun,start=t)
  low=obs.next_antitransit(sun,start=noon)
  obs.horizon="-18"
  try:
   eve=obs.next_setting(sun,start=noon,use_center=True)
   angle=minute(eve) if eve<low else None
  except (ephem.AlwaysUpError,ephem.NeverUpError):
   angle=None
  site[d.date().isoformat()]=[minute(low),angle]
Path("test-data/private/swarm/moon108/midnight.json").write_text(json.dumps(out))
