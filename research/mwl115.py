"""Airless solar centre at -18 degrees. No timetable values used."""
import json,ephem
from pathlib import Path
assert ephem.__version__=="4.2.1"
out={}
sun=ephem.Sun()
first=ephem.Date("2010/1/1 00:00")
for group in ["mwl51","belgium51","france51","mwl114"]:
 for code,r in json.loads(Path("site/calendar/review/"+group+".json").read_text())["regions"].items():
  for p in r["cities"]:
   obs=ephem.Observer()
   obs.lat=str(p["latitude"])
   obs.lon=str(p["longitude"])
   obs.pressure=0
   obs.elevation=0
   obs.horizon="-18"
   assert p["id"] not in out
   pairs=out[p["id"]]=[]
   for i in range(365):
    t=first+i
    noon=obs.next_transit(sun,start=t)
    pair=[]
    for fn in (obs.previous_rising,obs.next_setting):
     try:
      crossing=fn(sun,start=noon,use_center=True)
      assert abs(crossing-noon)<0.501
      pair.append((crossing-t)*1440)
     except (ephem.AlwaysUpError,ephem.NeverUpError):
      pair.append(None)
    pairs.append(pair)
  print(code,len(out),flush=True)
assert len(out)==123
Path("test-data/private/swarm/mwl115/angles.json").write_text(json.dumps(out))
