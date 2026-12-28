"""Offline cross-year control. Input is a private set of indexed Diyanet excerpts.
python research/indexed-clocks.py excerpt_dir ../backend/.local > paired.json
Each JSON contains id, num, links and rows [ISO date, six HH:MM clocks, link index].
Keep one row per city/date. Fail on conflicting copies. No network requests.
"""
import json
import re
import sys
import datetime as dt
from pathlib import Path
from zoneinfo import ZoneInfo
import ephem

assert ephem.__version__ == "4.2.1"
folder, archive = map(Path, sys.argv[1:])
root = Path(__file__).resolve().parents[2]
points = {p["id"]:p for p in json.loads((root/"location-catalog/locations.json").read_text())}
expected = {"ET9YU":11324,"4XA4X":11350,"CK6SU":11412,"E3Q5T":11417,"X4PUU":11316,"KS2K8":13546,"VR6ZV":13553,"WNTUP":15480,"JBCXM":15481,"BXTUY":15489,"4N4AW":15490,"6C43T":15495,"2WCNN":15507,"R42R9":15487,"AP9XQ":15521,"5NBYB":15491,"Z9DYF":15488}
refs = {}
for path in ("docs-next/controls", "docs-next/valid", "annual103/prior184", "annual103/annual",
             "annual103/quarantine/nuuk-partial", "polar2027/annual"):
    for row in json.loads((archive / (path + ".json")).read_text()):
        if row["id"] in expected:
            assert refs.setdefault(row["id"],row["days"])==row["days"]
assert set(refs)==set(expected)
sun=ephem.Sun()
sydney=ZoneInfo("Australia/Sydney")
def describe(day,clocks):
    date=dt.date.fromisoformat(day)
    start=dt.datetime.combine(date,dt.time(),zone).astimezone(dt.timezone.utc)
    transit=observer.next_transit(sun,start=ephem.Date(start))
    local=transit.datetime().replace(tzinfo=dt.timezone.utc).astimezone(zone)
    assert local.date()==date
    baseline=round((local.replace(tzinfo=None)-dt.datetime.combine(date,dt.time())).total_seconds()/60)+5
    values=[]
    for t in clocks:
        assert re.fullmatch(r'(?:[01]\d|2[0-3]):[0-5]\d',t)
        values.append(int(t[:2])*60+int(t[3:]))
    assert len(values)==6
    season=bool(dt.datetime.combine(date,dt.time(12),sydney).dst()) if point["countryCode"]=="AU" else None
    return dict(date=day,values=values,delta=values[2]-baseline,summer=season)

results=[]
for key,num in expected.items():
    p=folder/(key+".json")
    if not p.exists():
        results.append(dict(id=key,num=num,rows=[],links=[]))
        continue
    info=json.loads(p.read_text())
    assert info["id"]==key and info["num"]==num
    point=points[key]
    zone=ZoneInfo(point["timezone"])
    observer=ephem.Observer()
    observer.pressure=0
    observer.lat,observer.lon=str(point["latitude"]),str(point["longitude"])
    unique={}
    links=set()
    for day,*clocks,index in info["rows"]:
        url=info["links"][index]
        assert re.fullmatch(r'https://namazvakitleri\.diyanet\.gov\.tr/[a-zA-Z-]+/'+str(num)+r'/[^\s]+',url)
        links.add(url)
        assert day[:4] in ("2026","2027")
        assert unique.setdefault(day,clocks)==clocks,(key,day)
    stored={day:clocks for day,*clocks in refs[key]}
    rows=[]
    for day,clocks in sorted(unique.items()):
        row=describe(day,clocks)
        if day.startswith("2027"):
            row["original"]=describe(day,stored[day])
            row["archiveEqual"]=stored[day]==clocks
        else:
            other="2027"+day[4:]
            row["paired"]=describe(other,stored[other])
        rows.append(row)
    results.append(dict(id=key,num=num,rows=rows,links=sorted(links),copies=len(info["rows"])-len(rows)))
print(json.dumps(results))
