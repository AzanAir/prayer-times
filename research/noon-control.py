"""Recheck printed noon against apparent meridian transit, without using AzanAir times."""
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from zoneinfo import ZoneInfo
import json
import sys
import ephem

root, points = map(Path, sys.argv[1:])
docs = Path(__file__).resolve().parents[1] / "site/calendar/review"
records = {}
for path in ("docs-next/controls", "docs-next/valid", "annual103/prior184", "annual103/annual",
             "annual103/quarantine/nuuk-partial", "polar2027/annual"):
    for entry in json.loads((root / (path + ".json")).read_text()):
        assert records.setdefault(entry["id"], entry["days"]) == entry["days"]
assert len(records) == 750
locations = {}
with points.open() as stream:
    for line in stream:
        r = json.loads(line)
        point = r["lat"], r["lon"], r["tz"], r["country"]
        assert locations.setdefault(r["id"], point) == point
assert records.keys() == locations.keys()
sun = ephem.Sun()
output = []
for place, days in records.items():
    lat, lon, tz, country = locations[place]
    observer = ephem.Observer()
    observer.lat, observer.lon = str(lat), str(lon)
    observer.pressure = 0
    zone = ZoneInfo(tz)
    residuals, intervals = Counter(), []
    for date, _, _, printed, *_ in days:
        start = datetime.fromisoformat(date).replace(tzinfo=zone).astimezone(timezone.utc)
        transit = observer.next_transit(sun, start=ephem.Date(start)).datetime()
        local = transit.replace(tzinfo=timezone.utc).astimezone(zone)
        assert local.date().isoformat() == date
        h, m = map(int, printed.split(":"))
        elapsed = (local.hour * 60 + local.minute + local.second / 60 + local.microsecond / 6e7)
        delta = h * 60 + m - round(elapsed + 5)
        residuals[delta] += 1
        sign = 1 if delta >= 55 else -1 if delta <= -55 else 0
        if not intervals or intervals[-1][2] != sign:
            intervals.append([date, date, sign])
        intervals[-1][1] = date
    output.append(dict(id=place, country=country, zone=tz, days=len(days),
                       residuals=dict(sorted(residuals.items())), intervals=intervals))
assert sum(r["days"] for r in output) == 273587
(docs / "noon-control.json").write_text(json.dumps(output,separators=(",",":"))+"\n")
for r in output:
    if any(v[2] for v in r["intervals"]):
        print(r["id"],r["country"],r["residuals"],len(r["intervals"]))
