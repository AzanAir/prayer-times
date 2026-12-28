"""Recompute the KDH05 dawn and monthly Asr model with PyEphem, using only date labels and points."""
import datetime as dt
import json
import math
from pathlib import Path
import sys
import ephem

assert ephem.__version__ == '4.2.1'
root = Path(__file__).resolve().parents[1]
primary, extra, holdout, blind = map(Path, sys.argv[1:])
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


def dawn(site, start):
    site.horizon = '-18'
    return (site.next_rising(ephem.Sun(), start=start, use_center=True) - start) * 1440


def load(year):
    if year in (2024, 2026):
        lines = (primary / f"kedah{year}.csv").read_text().splitlines()
        for line in lines:
            fields = line.split(',')
            yield fields[0], fields[1][:7], [int(fields[i]) for i in (14,17)]
    else:
        folder = {2021:blind, 2022:blind, 2023:holdout}.get(year,extra)
        data = json.loads((folder / f"KDH05-{year}.json").read_text())
        assert data["zone"] == "KDH05"
        for i, record in enumerate(data["prayerTime"]):
            date = dt.date(year, 1, 1) + dt.timedelta(days=i)
            values = []
            for key in ('fajr', 'asr'):
                hour, minute, seconds = map(int, record[key].split(':'))
                assert seconds == 0
                values.append(hour * 60 + minute)
            yield date.isoformat(), record["hijri"][:7], values


def rounded(value):
    return math.ceil(math.floor(value * 60) / 60)


zones = [[observer(p) for p in refs[z]["points"]] for z in ("KDH01", "KDH05")]
report = []
for year in range(2021, 2028):
    rows = list(load(year))
    assert len(rows) == (dt.date(year + 1, 1, 1) - dt.date(year, 1, 1)).days
    result = dict(year=year, days=len(rows))
    for key, crossing in enumerate([dawn, asr]):
        values = []
        maxima = {}
        for i, (date, month, _) in enumerate(rows):
            day = dt.datetime(year, 1, 1) + dt.timedelta(days=i)
            assert date == day.date().isoformat()
            start = ephem.Date(day - dt.timedelta(hours=8))
            base, local = [max(crossing(p, start) for p in zone) for zone in zones]
            maxima[month] = max(maxima.get(month, -math.inf), local - base)
            values.append((rounded(base),rounded(local)))
        differences = []
        for (base,local), (_,month,ref) in zip(values,rows):
            trial = base + math.floor(maxima[month]+0.5)
            uncertain = abs(maxima[month] - math.floor(maxima[month]+0.5))*60 >= 29
            estimate = max(local,trial) if key==0 else local if uncertain else trial
            differences.append(estimate-ref[key])
        result[['fajr','asr'][key]] = [sum(abs(d)<=t for d in differences) for t in range(4)]
    report.append(result)
    print(result)
(root / 'site/calendar/review/kulim-solar.json').write_text(json.dumps(report) + '\n')
