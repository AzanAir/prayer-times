"""Use page 13 parameters only. Run after node research/karachi126-plan.mjs."""
from pathlib import Path
import sys,ephem,json,datetime as dt,hashlib
assert ephem.__version__=='4.2.1'
folder=Path('test-data/private/swarm')/('karachi145' if '--transfer' in sys.argv else 'karachi126')
for p in json.loads((folder/'plan.json').read_text()):
 assert hashlib.sha256((folder/(p['file']+'.pred')).read_bytes()).hexdigest()==p['digest']
 ob=ephem.Observer()
 ob.lat,ob.lon=p['lat'],p['lon']
 ob.pressure=0
 sun=ephem.Sun()
 start=p.get('startYear',2010)
 d=dt.date(start,1,1)
 series={}
 while d.year<start+26:
  ob.date=d.isoformat()
  t=ob.next_transit(sun).datetime()
  assert t.date()==d
  sec=(t-dt.datetime.combine(d,dt.time())).total_seconds()+18000
  series.setdefault(d.isoformat()[5:],[]).append(sec)
  d+=dt.timedelta(days=1)
 forecast={k:round((max(v)+p['margin'])*1000) for k,v in series.items()}
 with (folder/(p['file']+'.solar')).open('x') as out:json.dump(forecast,out)
