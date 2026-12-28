"""Recompute the KDH02 monthly Asr model with PyEphem, using only date labels and points."""
import datetime as dt
import json
import math
from pathlib import Path
import sys
import ephem

assert ephem.__version__ == '4.2.1'
root = Path(__file__).resolve().parents[1]
primary, extra, holdout = map(Path, sys.argv[1:])
refs = json.loads((root / "research/malaysia-jupem.json").read_text())


def observer(pair):
    site = ephem.Observer()
    site.pressure = 0
    site.lat, site.lon = (str(d + m / 60 + s / 3600) for d, m, s in pair)
    return site


def asr(site, start):
    sun = ephem.Sun()
    noon = site.next_transit(sun, start=start)
    site.date = noon
    sun.compute(site)
    site.horizon = str(math.degrees(math.atan(1 / (1 + 1 / math.tan(sun.alt)))))
    crossing = site.next_setting(sun, start=noon, use_center=True)
    return (crossing - start) * 1440


def load(year):
    if year in (2024, 2026):
        lines = (primary / f"kedah{year}.csv").read_text().splitlines()
        for line in lines:
            fields = line.split(',')
            yield fields[0], fields[1][:7], int(fields[11])
    else:
        folder = holdout if year == 2023 else extra
        data = json.loads((folder / f"KDH02-{year}.json").read_text())
        assert data["zone"] == "KDH02"
        for i, record in enumerate(data["prayerTime"]):
            date = dt.date(year, 1, 1) + dt.timedelta(days=i)
            hour, minute, seconds = map(int, record["asr"].split(':'))
            assert seconds == 0
            yield date.isoformat(), record["hijri"][:7], hour * 60 + minute


zones = [[observer(p) for p in refs[z]["points"]] for z in ("KDH01", "KDH02")]
report = []
for year in range(2023, 2028):
    rows = list(load(year))
    assert len(rows) == (dt.date(year + 1, 1, 1) - dt.date(year, 1, 1)).days
    values = []
    maxima = {}
    for i, (date, month, _) in enumerate(rows):
        day = dt.datetime(year, 1, 1) + dt.timedelta(days=i)
        assert date == day.date().isoformat()
        start = ephem.Date(day - dt.timedelta(hours=8))
        base, local = [max(asr(p, start) for p in zone) for zone in zones]
        maxima[month] = max(maxima.get(month, -math.inf), local - base)
        values.append(math.ceil(math.floor(base * 60) / 60))
    differences = [base + math.floor(maxima[m] + 0.5) - ref
                   for base, (_, m, ref) in zip(values, rows)]
    scores = [sum(abs(d) <= t for d in differences) for t in range(4)]
    report.append(dict(year=year, days=len(rows), hits=scores))
    print(year, scores)
(root / 'site/calendar/review/kedah-shadow.json').write_text(json.dumps(report) + '\n')
