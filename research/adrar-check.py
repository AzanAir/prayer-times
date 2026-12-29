"""Model every available date independently, without using the indexed prayer times."""
import json, math
from datetime import datetime
from pathlib import Path
import ephem

folder = Path("test-data/private/swarm/dz45")
o = ephem.Observer()
o.lat, o.lon, o.pressure = "27.87429", "-0.29388", 0
sun = ephem.Sun()
def predictions(date):
    start = ephem.Date(datetime.fromisoformat(date))
    o.date = noon = o.next_transit(sun, start=start)
    sun.compute(o)
    angle = math.atan(1 / (1 + 1 / math.tan(sun.alt)))
    def event(depression, morning=False):
        o.horizon = depression
        solve = o.previous_rising if morning else o.next_setting
        return solve(sun, start=noon, use_center=True)
    instants = [event("-18",True), event("-0:50",True), noon, event(angle), event("-0:50"), event("-17")]
    return [round(1440*(v-start) + 60 + (3 if i==4 else 0), 6) for i,v in enumerate(instants)]

days = json.loads((folder/"adrar.json").read_text())
(folder/"solar.json").write_text(json.dumps({row[0]:predictions(row[0]) for row in days}))
