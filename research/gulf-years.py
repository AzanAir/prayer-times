"""Model every available date independently, without using the indexed prayer times."""
import json, math
from datetime import datetime
from pathlib import Path
import ephem

folder = Path("test-data/private/swarm/kw45")
points = json.loads(Path("research/study-points.json").read_text())
o = ephem.Observer()
o.pressure = 0
sun = ephem.Sun()
def predictions(date, method):
    o.lat, o.lon = (str(points[method][k]) for k in ("latitude","longitude"))
    dubai = method == "dubai"
    start = ephem.Date(datetime.fromisoformat(date))
    o.date = noon = o.next_transit(sun, start=start)
    sun.compute(o)
    angle = math.atan(1 / (1 + 1 / math.tan(sun.alt)))
    def event(depression, morning=False):
        o.horizon = depression
        solve = o.previous_rising if morning else o.next_setting
        return solve(sun, start=noon, use_center=True)
    instants = [event("-18:12" if dubai else "-18", True), event("-0:50", True),
                noon, event(angle), event("-0:50"), event("-18:12" if dubai else "-17:30")]
    offsets = [240,237,243,240,243,240] if dubai else [180]*6
    return [round(1440*(v-start)+offset,6) for v,offset in zip(instants,offsets)]

rows = json.loads((folder/"index.json").read_text())
solar = {m:{r[0]:predictions(r[0],m) for r in days} for m,days in rows.items()}
(folder/"solar.json").write_text(json.dumps(solar))
