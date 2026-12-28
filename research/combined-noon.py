"""One January observation per site in the refreshed Diyanet comparison."""
import datetime as dt
import json
from pathlib import Path
import sys
from zoneinfo import ZoneInfo
import ephem

assert ephem.__version__ == "4.2.1"
assert Path("/usr/share/zoneinfo/+VERSION").read_text().strip()=="2026f"
points={p["id"]:p for p in json.loads((Path(__file__).resolve().parents[2]/"location-catalog/locations.json").read_text())}
rows=json.loads(Path(sys.argv[1]).read_text())
sydney=ZoneInfo("Australia/Sydney")
days=[dt.date(2027,1,1)+dt.timedelta(days=i) for i in range(365)]
summer=[int(dt.datetime.combine(d,dt.time(12),sydney).dst().total_seconds()/60) for d in days]
shifts={}
for key,record in rows.items():
    p=points[key]
    zone=ZoneInfo(p["timezone"])
    o=ephem.Observer()
    o.lat,o.lon,o.pressure=str(p["latitude"]),str(p["longitude"]),0
    start=dt.datetime.combine(days[0],dt.time(),zone).astimezone(dt.timezone.utc)
    t=o.next_transit(ephem.Sun(),start=ephem.Date(start)).datetime().replace(tzinfo=dt.timezone.utc).astimezone(zone)
    first=(record.get("current") or record["old"])[0]
    if first[0]!=days[0].isoformat():continue
    assert t.date()==days[0]
    h,m=map(int,first[3].split(":"))
    gap=h*60+m-(t.hour*60+t.minute+t.second/60+t.microsecond/60000000+5)
    shifts[key]=60 if abs(gap-60)<=1.5 else -60 if abs(gap+60)<=1.5 else 0
json.dump(dict(summer=summer,shifts=shifts),sys.stdout)
