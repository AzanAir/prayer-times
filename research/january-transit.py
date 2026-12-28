"""Separate solar meridian crossing estimate. Requires PyEphem 4.2.1."""
from datetime import datetime, timedelta, timezone
from pathlib import Path
from statistics import mean
from zoneinfo import ZoneInfo
import json
import ephem

assert ephem.__version__ == '4.2.1'
private = Path("test-data/private/swarm")
review = Path("site/calendar/review")
load = lambda file: json.loads(file.read_text())
points = {p["id"]: p for p in load(Path("../location-catalog/locations.json"))}
archive = load(private/"paired6/diyanet-2027.json")
revised = {s["id"] for s in load(review/"annual-clock-refresh.json")["sites"]}
periods = {s["id"]:s["periods"] for s in load(review/"verified-clocks.json")["sites"]}
results = {}
for site in load(review/"daylight.json"):
    key = site["id"]
    p = points[key]
    obs = ephem.Observer()
    obs.lat, obs.lon = str(p["latitude"]), str(p["longitude"])
    obs.pressure = 0
    zone = ZoneInfo(p["timezone"])
    rows = archive[key]["current" if key in revised else "old"]
    if key == "64C6Y":
        rows = load(private/"az38/pair.json")["33439"]
    results[key] = {}
    for month, start in [(1, 0), (12, 334)]:
        shifts = []
        for day, row in enumerate(rows[start:start+31], 1):
            date = row[0]
            midnight = datetime(2027, month, day, tzinfo=zone)
            assert date == midnight.date().isoformat()
            obs.date = midnight.astimezone(timezone.utc).replace(tzinfo=None)
            transit = obs.next_transit(ephem.Sun()).datetime().replace(tzinfo=timezone.utc).astimezone(zone)
            assert transit.date() == midnight.date()
            margin = next((r["shift"] for r in periods.get(key, []) if r["start"] <= date <= r["end"]), 0)
            h, m = map(int, row[3].split(":"))
            shifts.append(h*60+m-margin-5-(transit-midnight)/timedelta(minutes=1))
        results[key][month] = mean(shifts)
assert len(results)==272
(private/"transit41.json").write_text(json.dumps(results))
