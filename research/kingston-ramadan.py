"""Compare the two published dawn columns with independent DE421 crossings in UTC."""
from pathlib import Path
import datetime as dt, json, hashlib, sys, csv
from zoneinfo import ZoneInfo
import numpy as np
from skyfield.api import load_file, load, wgs84

kernel=Path(sys.argv[1])
root=Path(sys.argv[2])
data=root/'king26/ramadan.csv'
assert hashlib.sha256(kernel.read_bytes()).hexdigest()=='a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc'
assert hashlib.sha256(data.read_bytes()).hexdigest()=='0d05e8e8cc2bd4153cd52cfbfc2ce84bd5bd0ed102fad563ee31a29fcbb00ca9'
eph=load_file(str(kernel))
observer=eph['earth']+wgs84.latlon(44.28452,-76.54206)
ts=load.timescale(builtin=True)
tz=ZoneInfo('America/Toronto')
monthly={r['date']:r for r in json.loads((root/'king4/samples.json').read_text())['rows'] if r['site']=='king'}
def minute(x):
 h,m=map(int,x.split(':'))
 assert 0<=m<60 and 4<=h<=6
 return 60*h+m
def cross(dates,angle):
 base=ts.utc(*zip(*[(d.year,d.month,d.day) for d in dates]))
 lo,hi=np.full(len(dates),480.),np.full(len(dates),750.)
 for _ in range(24):
  mid=(lo+hi)/2
  alt=observer.at(base+mid/1440).observe(eph['sun']).apparent().altaz()[0].degrees
  lo,hi=np.where(alt<angle,mid,lo),np.where(alt<angle,hi,mid)
 assert np.max(abs(alt-angle))<0.00001
 return hi
def score(v):
 return [int(np.sum(abs(v)<=n)) for n in range(4)]
result=[]
with data.open() as f:raw=list(csv.reader(f))
for start,count in [(dt.date(2025,3,1),29),(dt.date(2026,2,18),30)]:
 table=[r for r in raw if r[0].startswith(str(start.year))]
 dates=[start+dt.timedelta(days=i) for i in range(count)]
 assert [r[0] for r in table]==[d.isoformat() for d in dates]
 offsets=[int(-dt.datetime.combine(d,dt.time(6),tz).utcoffset().total_seconds()/60) for d in dates]
 target=np.array([[minute(i)+w,minute(j)+w] for (_,i,j),w in zip(table,offsets)])
 assert (target[:,0]<target[:,1]).all()
 other=np.array([monthly[d.isoformat()]['t'][0] for d in dates])
 index=offsets.index(240)
 assert offsets[:index]==[300]*index and offsets[index:]==[240]*(count-index)
 r=dict(year=start.year,days=count,switch=dates[index].isoformat(),before=index,after=count-index,
  monthly=score(target[:,1]-other),changeUTC=(target[index]-target[index-1]).tolist())
 for j,key in enumerate(['imsak','fajr']):
  v=cross([start-dt.timedelta(days=1)]+dates,[-18,-15][j])
  same=np.floor(v[1:]+.5)-target[:,j]
  prior=np.floor(v[:-1]+.5)-target[:,j]
  r[key]=dict(same=score(same),priorAfter=score(prior[index:]),sameAfter=score(same[index:]),
   summerPrior=score(np.where(np.array(offsets)==240,prior,same)),loss=int(np.sum((abs(same[index:])<=1)&(abs(prior[index:])>1))),
   switchSeconds=round(float((v[index+1]-v[index])*60),2))
 result.append(r)
print(result)
(Path(__file__).resolve().parents[1]/'site/calendar/review/kingston-ramadan.json').write_text(json.dumps(result,indent=2)+'\n')
