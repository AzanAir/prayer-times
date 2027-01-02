"""Independent centre crossings at -50 arcminutes, in Pakistan standard time."""
from pathlib import Path
import ephem,json,datetime as dt
assert ephem.__version__=='4.2.1'
folder=Path('test-data/private/swarm')
for n in (126,145):
 for p in json.loads((folder/f'karachi{n}/plan.json').read_text()):
  o=ephem.Observer()
  o.lat,o.lon=p['lat'],p['lon']
  o.pressure=0
  o.horizon='-0:50'
  sun=ephem.Sun()
  start=p.get('startYear',2010)
  d=dt.date(start,1,1)
  days={}
  while d.year<start+26:
   noon=dt.datetime.combine(d,dt.time(7))
   o.date=noon
   rise=o.previous_rising(sun,use_center=True).datetime()
   setting=o.next_setting(sun,use_center=True).datetime()
   assert rise<noon<setting
   r,s=[round(((t-noon).total_seconds()+43200)*1000) for t in (rise,setting)]
   key=d.isoformat()[5:]
   old=days.get(key,[r,s])
   days[key]=[min(old[0],r),max(old[1],s)]
   d+=dt.timedelta(days=1)
  assert len(days)==366
  (folder/'karachi146'/(p['file']+'.json')).write_text(json.dumps(days))
