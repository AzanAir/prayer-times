"""Compare neighbouring printed calendars directly, with no solar model."""
import datetime
import itertools
import json
import math
import sys
from pathlib import Path

archive, catalog, engine = map(Path, sys.argv[1:])
points = {p["id"]: p for p in json.loads(catalog.read_text())}
entries = {}
for path in ("docs-next/controls", "docs-next/valid", "annual103/prior184", "annual103/annual",
             "annual103/quarantine/nuuk-partial", "polar2027/annual"):
    for row in json.loads((archive / (path + ".json")).read_text()):
        assert entries.setdefault(row["id"], row["days"]) == row["days"]
assert len(entries) == 750


def minute(text):
    hour, m = map(int, text.split(":"))
    assert 0 <= hour < 24 and 0 <= m < 60
    return 60*hour+m


def distance(a, b):
    lat, lon = map(math.radians, [a["latitude"], a["longitude"]])
    lat2, lon2 = map(math.radians, [b["latitude"], b["longitude"]])
    h = math.sin((lat-lat2)/2)**2 + math.cos(lat)*math.cos(lat2)*math.sin((lon-lon2)/2)**2
    return 12742 * math.asin(math.sqrt(min(1, h)))


dates = [(datetime.date(2027, 1, 1)+datetime.timedelta(days=i)).isoformat() for i in range(365)]
eligible = {k for k, rows in entries.items() if [r[0] for r in rows] == dates}
pairs = []
for i, j in itertools.combinations(sorted(eligible), 2):
    a, b = points[i], points[j]
    if a["timezone"] != b["timezone"] or a["countryCode"] != b["countryCode"]:
        continue
    km = distance(a, b)
    if km > 50:
        continue
    differences = []
    for left, right in zip(entries[i], entries[j]):
        assert len(left) == len(right) == 7
        differences.append([((minute(x)-minute(y)+720)%1440)-720 for x,y in zip(left[1:],right[1:])])
    days = sum(all(50 <= d <= 70 for d in row) or all(-70 <= d <= -50 for d in row)
               for row in differences)
    pairs.append(dict(ids=[i,j],country=a["countryCode"],zone=a["timezone"],km=round(km,3),
                      ranges=[[min(c),max(c)] for c in zip(*differences)],days=days))

# Greedy disjoint witnesses only. No optimal matching is required for a lower bound.
used = set()
pairs.sort(key=lambda p: p["km"])
for p in pairs:
    p["witness"] = p["days"] == 365 and not used.intersection(p["ids"])
    if p["witness"]:
        used.update(p["ids"])
# Only after selecting witnesses, compare predictions on each identical date.
predictions = {i: {} for i in used}
with engine.open() as stream:
    for line in stream:
        r = json.loads(line)
        if r["id"] in used:
            assert r["tz"] == points[r["id"]]["timezone"]
            by_date = predictions[r["id"]]
            assert r["date"] not in by_date and len(r["utc"]) == 6
            by_date[r["date"]] = r["utc"]
for p in pairs:
    if p["witness"]:
        left, right = (predictions[i] for i in p["ids"])
        assert sorted(left) == dates == sorted(right)
        p["engineMax"] = [max(abs((left[d][k]-right[d][k]+720)%1440-720)
                              for d in dates) for k in range(6)]
out = Path(__file__).resolve().parents[1] / "site/calendar/review/nearby-clocks.json"
out.write_text(json.dumps(dict(eligible=len(eligible),pairs=pairs),separators=(",",":"))+"\n")
