"""Recompute the sunrise-side 18 degree crossing, without rounding it."""
import datetime as dt
import json
from pathlib import Path
import sys
import ephem

assert ephem.__version__ == "4.2.1"
observer = ephem.Observer()
observer.lat, observer.lon = "38.72509", "-9.1498"
observer.pressure = 0
observer.horizon = "-18"
clocks = Path(sys.argv[1]).read_text().splitlines()
assert len(clocks) == 730
results = {}
for i, line in enumerate(clocks):
    date, minute = line.split(",")
    start = dt.datetime(2026, 1, 1) + dt.timedelta(days=i)
    assert start.date().isoformat() == date
    dawn = observer.next_rising(ephem.Sun(), start=ephem.Date(start), use_center=True).datetime()
    assert dawn.date() == start.date()
    error = abs((dawn - dt.datetime(1970, 1, 1)).total_seconds() - int(minute) * 60)
    data = results.setdefault(start.year, dict(within=0, maximumSeconds=0))
    data["within"] += int(error <= 60)
    data["maximumSeconds"] = max(data["maximumSeconds"], error)
for record in results.values():
    record["maximumSeconds"] = round(record["maximumSeconds"], 3)
out = Path(__file__).resolve().parents[1] / "site/calendar/review/lisbon-geometry.json"
out.write_text(json.dumps(results)+"\n")
