"""Independent local clock check for every archived site in AU, GE and MN.

No AzanAir engine output or time zone inferred from printed hours is used.
Run with PyEphem 4.2.1 and zoneinfo 2026f on the original six archives.
"""
import datetime as dt
import json
from solar_clock import crossings, minute
import sys
from pathlib import Path
from zoneinfo import ZoneInfo
import ephem

assert ephem.__version__ == "4.2.1"
archive, catalog = map(Path, sys.argv[1:])
points = {p["id"]: p for p in json.loads(catalog.read_text())}
entries = {}
for path in ("docs-next/controls", "docs-next/valid", "annual103/prior184", "annual103/annual",
             "annual103/quarantine/nuuk-partial", "polar2027/annual"):
    for row in json.loads((archive / (path + ".json")).read_text()):
        assert entries.setdefault(row["id"], row["days"]) == row["days"]
assert len(entries) == 750
results = []
for place, rows in entries.items():
    p = points[place]
    country = p["countryCode"]
    if country not in ("GE", "AU", "MN"):
        continue
    zone = ZoneInfo(p["timezone"])
    o = ephem.Observer()
    o.lat, o.lon = str(p["latitude"]), str(p["longitude"])
    o.pressure = 0
    assert len(rows) == 365
    result = dict(id=place, country=country, zone=p["timezone"], days=0, ahead=0, behind=0, intervals=[],
                  within=[0]*6, other=[0]*6, minimum=[999]*6, maximum=[-999]*6)
    for i, (date, *ref) in enumerate(rows):
        assert date == (dt.date(2027, 1, 1) + dt.timedelta(days=i)).isoformat() and len(ref) == 6
        # No seasonal transition hypothesis in the Mongolia winter control.
        if country == "MN" and 3 <= int(date[5:7]) <= 10:
            continue
        model = crossings(o, zone, date, 16 if country == "MN" else 17)
        diffs = [minute(t)-m for t, m in zip(ref, model)]
        result["days"] += 1
        direction = 1 if all(55 <= d <= 65 for d in diffs) else -1 if all(-65 <= d <= -55 for d in diffs) else 0
        if direction:
            intervals=result["intervals"]
            if not intervals or intervals[-1][2]!=direction or (dt.date.fromisoformat(date)-dt.date.fromisoformat(intervals[-1][1])).days!=1:
                intervals.append([date,date,direction])
            intervals[-1][1]=date
            result["ahead" if direction > 0 else "behind"] += 1
        for j, diff in enumerate(diffs):
            result["within"][j] += int(abs(diff) <= 1)
            if direction:
                result["minimum"][j] = min(result["minimum"][j], diff)
                result["maximum"][j] = max(result["maximum"][j], diff)
            else:
                result["other"][j] += int(abs(diff)>2)
    if not result["ahead"] + result["behind"]:
        del result["minimum"], result["maximum"]
    results.append(result)
assert len(results)==49
out = Path(__file__).resolve().parents[1] / "site/calendar/review/clock-geometry.json"
out.write_text(json.dumps(results,separators=(",",":"))+"\n")
