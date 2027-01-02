"""Independent UTC controls for Tehran software settings, never official clocks."""
from datetime import date, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo
import math, json, ephem

assert ephem.__version__ == '4.2.1'
folder = Path("test-data/private/swarm/iran132")
folder.mkdir(exist_ok=True, parents=True)
for p in json.loads(Path("../location-catalog/locations.json").read_text()):
    if p["countryCode"] != "IR":
        continue
    zone = ZoneInfo(p["timezone"])
    o = ephem.Observer()
    o.lat, o.lon = str(p["latitude"]), str(p["longitude"])
    o.pressure = 0
    sun = ephem.Sun()
    rows = {}
    for year in (2020, 2024):
        for i in range(366):
            day = date(year, 1, 1) + timedelta(days=i)
            o.date = o.next_transit(sun, start=ephem.Date(day.strftime("%Y/%m/%d")))
            sun.compute(o)
            shadow = 1 / math.tan(sun.alt)
            heights = [math.degrees(math.atan(1/(n+shadow))) for n in (1, 2)] + [-14]
            clocks = []
            for alt in heights:
                o.horizon = str(alt)
                utc = o.next_setting(sun, use_center=True).datetime().replace(tzinfo=timezone.utc)
                local = utc.astimezone(zone)
                assert local.date() == day
                clocks.append([round(utc.timestamp()/60), int(local.utcoffset().total_seconds()/60)])
            rows[str(day)] = clocks
    (folder/(p["id"]+".json")).write_text(json.dumps(rows))
