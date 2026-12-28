"""Reproduce the civil offset at noon for each 2027 calendar day, offline."""
import datetime as dt
import json
from pathlib import Path
import sys
from zoneinfo import ZoneInfo, reset_tzpath

base = Path(sys.argv[1])
assert (base / '+VERSION').read_text().strip() == '2026f'
reset_tzpath([str(base)])
zones = {p['timezone'] for p in json.loads(Path(sys.argv[2]).read_text())}
zones.add('Europe/Moscow')
result = {}
for name in sorted(zones):
    tz = ZoneInfo(name)
    result[name] = []
    for j in range(365):
        local = dt.datetime(2027, 1, 1, 12, tzinfo=tz) + dt.timedelta(days=j)
        assert dt.datetime.fromtimestamp(local.timestamp(), tz) == local
        result[name].append(int(local.utcoffset().total_seconds() // 60))
json.dump(result, sys.stdout)
