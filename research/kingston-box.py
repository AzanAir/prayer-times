"""Numerical certificate: common location in the generous Kingston search box, independent day boundaries."""
from pathlib import Path
import numpy as np,json,hashlib,sys
from skyfield.api import load,load_file,wgs84
from collections import defaultdict
kernel=Path(sys.argv[1])
assert hashlib.sha256(kernel.read_bytes()).hexdigest()=='a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc'
eph=load_file(kernel);ts=load.timescale(builtin=True)
rows=[r for r in json.loads(Path(sys.argv[2]).read_text())['rows'] if r['site']=='king' and r['date'].startswith('2026')]
assert len(rows)==365
days=np.repeat(np.arange(1,366),3)
clock=np.array([[r['t'][i] for i in [0,5,2]] for r in rows]).flatten()
assert np.all(clock.reshape(-1,3)[:,1]>1440-180)
names=['fajr','isha','transit']
which=np.tile(np.arange(3),365)
months=np.repeat([int(r['date'][5:7]) for r in rows],3)
observer=eph['earth']+wgs84.latlon(44.28452,-76.54206)
def direct(sec):
 time=ts.utc(2026,1,days,0,clock,sec)
 p=observer.at(time).observe(eph['sun']).apparent()
 return np.where(which==2,p.hadec()[0].hours*15,(p.altaz()[0].degrees+15)*np.where(which==0,1,-1))
lo,hi=-600.,600.
assert np.all(direct(lo)<0) and np.all(direct(hi)>0)
for _ in range(23):
 mid=(lo+hi)/2
 left=direct(mid)<0
 lo=np.where(left,mid,lo);hi=np.where(left,hi,mid)
err=-(lo+hi)/2
daily=[]
for r,e in zip(rows,err.reshape(-1,3)):
 a,b,t=e
 # midpoint relative to real transit
 printed=(r['t'][0]+r['t'][5]-2*r['t'][2])*30
 daily.append(dict(date=r['date'],seconds=e.tolist(),modelMid=printed-(a+b)/2+t,printedMid=printed))

# Longitude at a chosen instant from geocentric apparent equinox-of-date Sun.
# Add radial parallax of 6378 km, then allow two arcseconds of angular slack.
def params(sec):
 t=ts.utc(2026,1,days,0,clock,sec)
 p=eph['earth'].at(t).observe(eph['sun']).apparent()
 ra,dec,d=p.radec(epoch='date')
 base=(ra.hours*15-t.gast*15+76+180)%360-256
 assert np.max(np.abs(dec.degrees))<24
 h=np.radians(-15)
 h=h+np.arcsin(6378*np.cos(h)/d.km)
 return base,dec.radians,h
# Longitude for sunrise branch is RA-GAST-H, for sunset RA-GAST+H.
def edges(par,idx,phi,side):
 base,dec,h=[a[idx] for a in par];k=which[idx]
 h=h+np.where(k==0,1,-1)*side*2*np.pi/(180*3600)
 u=(np.sin(h)-np.sin(phi[:,None])*np.sin(dec))/(np.cos(phi[:,None])*np.cos(dec))
 H=np.degrees(np.arccos(u))
 return base+np.where(k==2,side*2/3600,np.where(k==0,-H,H))
def feasibility(low,high,idx):
 # every latitude in [43,45.5] is <= spacing/2 from some node
 p=np.linspace(43,45.5,2501)
 extra=4*.001/2
 lo=edges(low,idx,np.radians(p),-1)
 hi=edges(high,idx,np.radians(p),+1)
 assert np.all(hi>=lo)
 a=np.maximum(-78,lo.max(axis=1)-extra)
 b=np.minimum(-75,hi.min(axis=1)+extra)
 best=np.argmax(b-a)
 valid=p[a<=b]
 return dict(excluded=not bool(len(valid)),maxWidth=float((b-a)[best]),latRange=[float(valid.min()-.0005),float(valid.max()+.0005)] if len(valid) else None)
# Verify signs, branch choice and angular guards at exact topocentric crossings.
edge=params(-err)
ix=np.arange(len(clock))
for point in [44.28452]:
 l=edges(edge,ix,np.radians([point]),-1)
 u=edges(edge,ix,np.radians([point]),1)
 assert np.all(l < -76.54206) and np.all(u > -76.54206)
 print("peak longitude residual in arcseconds",float(np.max(np.abs((l+u)/2+76.54206)))*3600)
out={}
for early,late in [(60,0)]+[(s,s) for s in range(30,151,5)]:
 # A later crossing requires a more westerly longitude.
 low,high=params(late),params(-early)
 group=out[f'{early}-{late}']={}
 for m in range(1,13):
  group[m]={}
  for label,cols in [('pair',[0,1]),('withTransit',[0,1,2]),('fajr',[0]),('isha',[1]),('transit',[2])]:
   ix=np.where((months==m)&np.isin(which,cols))[0]
   test=feasibility(low,high,ix)
   assert not (test['excluded'] and np.all((err[ix]>=-late)&(err[ix]<=early)))
   group[m][label]=test
 if early==30 or 60<=early<=135:
  for label,cols in [('pair',[0,1]),('withTransit',[0,1,2])]:
   ix=np.where(np.isin(which,cols))[0]
   test=feasibility(low,high,ix)
   group.setdefault('year',{})[label]=test
  print(early,late,group['year']['pair']['excluded'],group['year']['withTransit']['excluded'])

# Optimistic coverage under nearest-minute rounding and one printed minute of tolerance.
# Each slot is allowed up to 90 physical seconds from print. Count maximum overlap of
# widened longitude intervals. Lower endpoints precede upper endpoints on ties.
def coverage(cols,early,late):
 idx=np.where(np.isin(which,cols))[0]
 left,right=params(late),params(-early)
 best=(-1,None,None)
 for p in np.array_split(np.linspace(43,45.5,2501),26):
  lo=edges(left,idx,np.radians(p),-1)-.002
  hi=edges(right,idx,np.radians(p),1)+.002
  if len(cols)==2:
   lo=lo.reshape(len(p),365,2).max(axis=2)
   hi=hi.reshape(len(p),365,2).min(axis=2)
  lo=np.maximum(lo,-78);hi=np.minimum(hi,-75)
  possible=lo<=hi
  boundaries=np.concatenate((lo,hi),axis=1)
  steps=np.concatenate((possible.astype(int),-possible.astype(int)),axis=1)
  order=np.argsort(boundaries,axis=1,kind="stable")
  sums=np.cumsum(np.take_along_axis(steps,order,axis=1),axis=1)
  ij=np.unravel_index(np.argmax(sums),sums.shape)
  if sums[ij]>best[0]:best=(int(sums[ij]),float(p[ij[0]]),float(boundaries[ij[0],order[ij]]))
 return best[0]
cover={}
for early,late in [(30,30),(60,60),(90,90),(120,120),(120,60),(60,120)]:
 s=f"{early}-{late}"
 cover[s]={k:coverage(c,early,late) for k,c in [('fajr',[0]),('isha',[1]),('bothDays',[0,1])]}
 print("upper bound",s,cover[s])
report = dict(coverage=cover, excludedMonths={})
for period in ["30-30","60-0","60-60","90-90"]:
 report["excludedMonths"][period]=[m for m in range(1,13) if out[period][m]["pair"]["excluded"]]
report["peakPrintedSeconds"]=max(abs(d["printedMid"]) for d in daily)
report["beyond30"]=sum(abs(d["modelMid"])>30 for d in daily)
assert len({r["date"] for r in rows})==365
target = Path(__file__).resolve().parents[1] / "site/calendar/review/kingston-box.json"
target.write_text(json.dumps(report,indent=2,default=lambda n:n.item())+"\n")
