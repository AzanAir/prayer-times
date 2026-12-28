"""Same-zone solar duration test, no WLY01 clocks used."""
import hashlib, csv, json,ephem,math,datetime as dt
from pathlib import Path
assert ephem.__version__=='4.2.1'
import sys
root=Path(__file__).resolve().parents[1]/'site/calendar/review'
inputs=Path(sys.argv[1])
paired=json.loads((root/'selangor-paired.json').read_text())['years']
w,e=json.loads((root/'zones.json').read_text())['SGR01']['points']
points=[w,e,(2+38/60+5.1/3600,101+37/60+35.6/3600),(e[0]+1,e[1])]
def obs(lat,lon):
 o=ephem.Observer()
 o.lat=str(lat)
 o.lon=str(lon)
 o.pressure=0
 o.horizon='-0:50:00'
 return o
sites=[obs(*p) for p in points]
def time(s):
 h,m=map(int,s.split(':'))
 return h*60+m

summary=[]
for y in range(2020,2027):
 f=inputs/f'swarm/jakim/SGR01-{y}.csv' if y!=2026 else inputs/'0.5.0/additional/jakim/SGR01/2026.csv'
 assert hashlib.sha256(f.read_bytes()).hexdigest()==paired[y-2020]['digests'][0]
 rows=list(csv.DictReader(f.open()))
 assert len(rows)==paired[y-2020]['days']
 output=[]
 for i,row in enumerate(rows):
  date=dt.datetime(y,1,1)+dt.timedelta(days=i)
  assert date.date().isoformat()==row['date']
  t=ephem.Date(date-dt.timedelta(hours=8))
  rise=[(o.next_rising(ephem.Sun(),start=t,use_center=True)-t)*1440 for o in sites]
  evening=max((o.next_setting(ephem.Sun(),start=t,use_center=True)-t)*1440 for o in sites[:3])
  assert rise[1]==min(rise[:3])
  u,v=time(row['sunrise']),time(row['maghrib'])
  test={}
  for k,R in [('default',rise[1]),('westernMinus2',rise[0]-2),('oneDegreeProbe',rise[3])]:
   D=(v-u)-(evening-R)
   test[k]=dict(seconds=round(60*D,3),inconsistent=not (0<=D<2),robust=D< -10/60 or D>=2+10/60,exact=(math.ceil(evening)-math.floor(R)==v-u),gap=math.floor(R)-u)
  output.append(dict(date=row['date'],local=test))
 result={'year':y,'days':len(rows)}
 for k in output[0]['local']:
  data=[r['local'][k] for r in output]
  result[k]={flag:sum(d[flag] for d in data) for flag in ['inconsistent','robust','exact']}
  result[k]['outsideOne']=sum(abs(d['gap'])>1 for d in data)
  result[k]['rangeSeconds']=[min(d['seconds'] for d in data),max(d['seconds'] for d in data)]
  result[k]['byMonth']=[sum(r['local'][k]['inconsistent'] for r in output if r['date'][5:7]==f'{m:02}') for m in range(1,13)]

 print(y,[(v['inconsistent'],v['robust'],v['exact']) for v in list(result.values())[2:]])
 summary.append(result)
(root/'selangor-duration.json').write_text(json.dumps(summary,indent=2)+'\n')
