"""Cross-check all transit, twilight, horizon and shadow roots with DE421."""
import sys,json,hashlib,datetime as dt
from pathlib import Path
import numpy as np
from skyfield.api import load,load_file,wgs84
root=Path(sys.argv[2])
kernel=Path(sys.argv[1])
assert hashlib.sha256(kernel.read_bytes()).hexdigest()=="a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc"
eph=load_file(str(kernel))
ts=load.timescale(builtin=True)
sites={v['id']:v for v in json.loads(Path('../location-catalog/locations.json').read_text())}
from zoneinfo import ZoneInfo
sites["NZ"]=dict(latitude=-43.95,longitude=-176.566667,timezone="Pacific/Chatham")
out={}
for key,year in [('NZ',2026),('PHQ3M',2026),('3FG7R',2027),('7VBM8',2027)]:
    p=sites[key]
    obs=eph['earth']+wgs84.latlon(p['latitude'],p['longitude'])
    days=[dt.date(year,1,1)+dt.timedelta(days=i) for i in range(365)]
    base=ts.utc(*zip(*[(x.year,x.month,x.day) for x in days]))
    def observe(x):return obs.at(base+x/1440).observe(eph['sun']).apparent()
    def solve(v,f):
        for _ in range(10):
            a=f(v)
            if abs(a).max()<1e-7:return v
            v=v-a/(f(v+0.1)-a)*0.1
        raise ArithmeticError(key)
    transit=solve(np.zeros(365),lambda x:observe(x).hadec()[0].degrees)
    shadow=np.degrees(np.arctan(1/(1+1/np.tan(observe(transit).altaz()[0].radians))))
    def cross(angle,sign):
        dec=observe(transit).hadec()[1].radians
        lat=np.radians(p['latitude'])
        ha=np.arccos((np.sin(np.radians(angle))-np.sin(lat)*np.sin(dec))/(np.cos(lat)*np.cos(dec)))
        return solve(transit+sign*4*np.degrees(ha),lambda x:observe(x).altaz()[0].degrees-angle)
    rise,set_=cross(-50/60,-1),cross(-50/60,1)
    def limit(start,a,b,c,d):
        phase=(np.arange(365)-(dt.date(year,6,21)-days[0]).days)%365
        m=start+abs(p['latitude'])/55*np.interp(phase,[0,91,137,183,229,275,366],[a,b,c,d,c,b,a])
        return np.floor(60*m+.5)/60
    dawn=np.maximum(cross(-18,-1),rise-limit(75,28.65,19.44,32.74,48.1))
    night=np.minimum(cross(-18,1),set_+limit(62,17.4,-7.16,5.12,19.44))
    times=np.column_stack([dawn,rise,transit+5,cross(shadow,1),set_+3,night])
    assert np.all(np.diff(times,axis=1)>0)
    out[key]={}
    for day,row in zip(days,times):
        local=[(dt.datetime.combine(day,dt.time(),dt.timezone.utc)+dt.timedelta(minutes=x)).astimezone(ZoneInfo(p['timezone'])) for x in row]
        assert all(t.date()==day for t in local)
        if year==2026:
            expected=720+(45 if key=='NZ' else 0)+(60 if day<dt.date(year,4,5) or day>=dt.date(year,9,27) else 0)
            assert all(t.utcoffset()==dt.timedelta(minutes=expected) for t in local)
        out[key][day.isoformat()]=[t.hour*60+t.minute+(t.second>=30) for t in local]
(root/'sky.json').write_text(json.dumps(out))
