"""Upper limit for a fixed solar depression with nearest-minute Fajr."""
import datetime as dt
import hashlib
import json
import math
import sys
from pathlib import Path
from zoneinfo import ZoneInfo
import ephem

assert ephem.__version__ == "4.2.1"
controls, annual = map(Path, sys.argv[1:])
samples = {"Kingston": {}, "Mississauga": {}, "Lisbon": {}}
points = {"Kingston": (44.28452, -76.54206), "Mississauga": (43.52027, -79.65033),
          "Lisbon": (38.72509, -9.1498)}
toronto = ZoneInfo("America/Toronto")


def lines(file, expected):
    data = file.read_bytes()
    assert hashlib.sha256(data).hexdigest() == expected
    return data.decode().splitlines()


for name, digest in {
    "kingston": "436869f382be0fe578f191f069c2a5b95e1a291e8c0457ea5777fb2b76400bad",
    "kingston-control": "435e47e6c4b118e08cdcf5f1830485ef9024610cc668438c54befe6a103ebc82",
    "kingston-extra": "e7e657cc9e3805740033421b552e2388b9cc00c4fca86ea9bccd7293e23e53e6",
    "kingston-hold": "662d7437cf8397594ec26f1f739a45395db4be82631a927b212e1993a6322960",
    "icc": "1e357c4d84f2af30b4145b1156330ccb840aee060acb35023b93cd9a1cdeb273",
}.items():
    site = samples["Mississauga" if name == "icc" else "Kingston"]
    for row in lines(controls / (name + ".csv"), digest):
        date, time = row.split(",")
        hour, minute = map(int, time.split(":"))
        assert date not in site
        site[date] = dt.datetime.fromisoformat(date).replace(
            hour=hour, minute=minute, tzinfo=toronto).astimezone(dt.timezone.utc)

for file, city, digest in [
    ("isna", "Kingston", "3a5212bdcb6ef4b61ce2dc1cac1fdac11b588f52f8c09532f1e7100678f3a9ab"),
    ("portugal", "Lisbon", "4e456d1e3ed0674ffb8c8bdd5d3faf321364073f5724f65349ece5ede797c6a8")]:
    for row in lines(annual / (file + ".jsonl"), digest):
        r = json.loads(row)
        assert (r["lat"], r["lon"]) == points[city]
        assert r["date"] not in samples[city]
        samples[city][r["date"]] = dt.datetime.fromisoformat(r["date"]).replace(
            tzinfo=dt.timezone.utc) + dt.timedelta(minutes=r["utc"][0] - r["diff"][0])

sun = ephem.Sun()
observer = ephem.Observer()
observer.pressure = 0


def depth(t):
    observer.date = ephem.Date(t)
    sun.compute(observer)
    return -math.degrees(sun.alt)


def bound(times, margin):
    # Include both half-minute ties for a conservative upper bound.
    intervals = [(depth(t + dt.timedelta(seconds=90 - margin*60)),
                  depth(t - dt.timedelta(seconds=90 + margin*60))) for t in times]
    assert all(0 < lo < hi for lo, hi in intervals)
    edges = sorted((x, sign) for lo, hi in intervals for x, sign in ((lo, -1), (hi, 1)))
    active = best = 0
    for _, sign in edges:
        active -= sign
        best = max(best, active)
    assert active == 0
    return best


result = []
for city, observations in samples.items():
    observer.lat, observer.lon = map(str, points[city])
    years = sorted({d[:4] for d in observations})
    for year in years + (["all"] if len(years) > 1 else []):
        dates = [v for k, v in observations.items() if year == "all" or k.startswith(year)]
        limits = [bound(dates, m) for m in range(-5, 6)]
        result.append(dict(city=city, year=year, days=len(dates), fixed=limits[5], best=max(limits),
                           byMargin=limits))
        print(city, year, len(dates), limits[5], max(limits))
out = Path(__file__).resolve().parents[1] / "site/calendar/review/dawn-angles.json"
out.write_text(json.dumps(result, indent=2)+"\n")
