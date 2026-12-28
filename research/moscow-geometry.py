"""Independent JPL check of the two modern Moscow calendar hypotheses."""
from datetime import date, timedelta
from pathlib import Path
import hashlib
import sys
import numpy as np
from skyfield.api import load,load_file,wgs84

assert hashlib.sha256(Path(sys.argv[1]).read_bytes()).hexdigest()=='a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc'
eph=load_file(sys.argv[1])
earth,sun=eph['earth'],eph['sun']
observer=earth+wgs84.latlon(55.741469,37.615561)
ts=load.timescale(builtin=True)
dates=[date(2025,1,1)+timedelta(days=i) for i in range(730)]
start=ts.utc(*zip(*[(d.year,d.month,d.day) for d in dates]))
older=np.array([d.year==2025 for d in dates])
def apparent(t):
    return observer.at(t).observe(sun).apparent()

# Solve the topocentric meridian crossing and the moving one-shadow afternoon.
lo,hi=np.full(len(dates),.3),np.full(len(dates),.5)
for _ in range(24):
    mid=(lo+hi)/2
    before=apparent(start+mid).hadec()[0].hours<0
    lo,hi=np.where(before,mid,lo),np.where(before,hi,mid)
noon=(lo+hi)/2
shadow=np.arctan(1/(1+1/np.tan(apparent(start+noon).altaz()[0].radians)))
lo,hi=noon,noon+.25
for _ in range(24):
    mid=(lo+hi)/2
    before=apparent(start+mid).altaz()[0].radians>shadow
    lo,hi=np.where(before,mid,lo),np.where(before,hi,mid)
asr=(lo+hi)*720
declination=[earth.at(start+i).observe(sun).apparent().radec(epoch='date')[1].radians for i in (0,1)]
am=np.where(older,declination[0],np.mean(declination,axis=0))
pm=np.where(older,np.mean(declination,axis=0),declination[1])
phi=np.radians(55.741469)
def arc(delta,h):
    cosine=(np.sin(np.radians(h))-np.sin(phi)*np.sin(delta))/(np.cos(phi)*np.cos(delta))
    return np.degrees(np.arccos(np.clip(cosine,-1,1)))*4

def weight(d):
    if d.year==2025:
        days=min((d-date(2025,5,2)).days,(date(2025,7,30)-d).days)
        return 0.25+min(30,max(0,days))/600
    days=min((d-date(2026,4,26)).days,(date(2026,8,5)-d).days)
    return (60+min(12,max(0,days//3)))/240

rise,setting=arc(am,-50/60),arc(pm,-50/60)
dawn=np.minimum(arc(am,-18),rise+(1440-2*rise)*.3)
night=np.minimum(arc(pm,-15),setting+(1440-2*setting)*np.array(list(map(weight,dates))))
t=noon*1440
for d,values in zip(dates,zip(t-dawn,t-rise-5,t+5,asr,t+setting+5,t+night)):
    print(d,*[round(float(x+180),6) for x in values],sep=',')
