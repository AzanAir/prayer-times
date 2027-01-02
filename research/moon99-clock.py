"""Check the Sydney replay against local civil time independently of Node."""
import datetime as dt
import json
import re
from pathlib import Path
from zoneinfo import ZoneInfo
root = Path("test-data/private/swarm/moon99")
zone = ZoneInfo("Australia/Sydney")
predictions = json.loads((root / "5ACS4.json").read_text())
raw = (root / "5ACS4.html").read_text()
rows = [re.findall(r"<td[^>]*>(.*?)</td>", r, re.S)
        for r in re.findall(r"<tr[^>]*>(.*?)</tr>", raw, re.S)]
rows = [r for r in rows if r]
assert len(predictions) == len(rows) == 365
changes = {}
for row, (date, *utc) in zip(rows, predictions):
    assert len(utc) == 7 and len(row) == 8
    times = [dt.datetime.fromtimestamp(60 * t, zone) for t in utc]
    assert all(t.date().isoformat() == date for t in times)
    assert len({t.utcoffset() for t in times}) == 1
    delta = [t.hour * 60 + t.minute - int(s.split(":")[0]) * 60 - int(s.split(":")[1])
             for t, s in zip(times, row[1:])]
    if any(abs(v) > 1 for v in delta):
        tomorrow = times[0] + dt.timedelta(days=1)
        shift = int((times[0].utcoffset() - tomorrow.utcoffset()).total_seconds() / 60)
        assert all(abs(v - shift) <= 1 for v in delta)
        changes[date] = shift
assert changes == {"2026-04-04": 60, "2026-10-03": -60}
print(changes)
