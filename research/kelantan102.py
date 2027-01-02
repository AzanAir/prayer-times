import csv, sys, hashlib, json, datetime as dt, collections, math
from pathlib import Path
import numpy as np
import ephem, skyfield
from skyfield.api import load,load_file,wgs84
dest=Path('test-data/private/swarm/kelantan102')
dest.mkdir(exist_ok=True,parents=True)
archive=dest.parents[1]/'0.5.0/additional'
manifest={r['file']:r for r in json.loads((archive/'manifest.json').read_text())}
kernel=Path(sys.argv[1])
assert hashlib.sha256(kernel.read_bytes()).hexdigest()=="a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc"
eph=load_file(str(kernel))
ts=load.timescale(builtin=True)
dates=[dt.date(2022,1,1)+dt.timedelta(days=i) for i in range(2191)]
start=ts.utc(2022,1,np.arange(1,2192),-8)
def clock(seconds):
    return {'ceilWholeSec':np.ceil(np.floor(seconds)/60),'ceil':np.ceil(seconds/60),
            'nearest':np.floor(seconds/60+.5),'floor':np.floor(seconds/60)}
def stat(r):
    return {'n':len(r),'hits':[int(np.sum(abs(r)<=t)) for t in range(4)],
            'errors':dict(sorted(collections.Counter(map(int,r)).items()))}
def compare(a,b):
    return {'exactGained':int(np.sum((a!=0)&(b==0))),'exactLost':int(np.sum((a==0)&(b!=0))),
            'worse':int(np.sum(abs(b)>abs(a)))}
out={'skyfield':skyfield.__version__,'pyephem':ephem.__version__,'hashes':{}}
for zone,lat,lon in [('KTN01',6+1/60,101+59/60),('KTN02',4.95,101.5)]:
    official=[]
    for year in range(2022,2028):
        name=f'jakim/{zone}/{year}.csv'
        path=archive/name
        sha=hashlib.sha256(path.read_bytes()).hexdigest()
        assert sha==manifest[name]['sha256']
        out['hashes'][name]=sha
        with path.open() as f:
            for row in csv.DictReader(f):
                assert row['date']==dates[len(official)].isoformat() and row['date'].startswith(str(year))
                h,m=map(int,row['isha'].split(':'))
                assert 18<=h<23 and 0<=m<60
                official.append(60*h+m)
    assert len(official)==2191
    official=np.array(official)
    obs=eph['earth']+wgs84.latlon(lat,lon)
    o=ephem.Observer()
    o.lat,o.lon,o.pressure=str(lat),str(lon),0
    out[zone]={}
    for angle in [17,18]:
        lo,hi=np.full(len(dates),19*3600),np.full(len(dates),22*3600)
        for _ in range(25):
            mid=(lo+hi)/2
            above=obs.at(start+mid/86400).observe(eph['sun']).apparent().altaz()[0].degrees > -angle
            lo,hi=np.where(above,mid,lo),np.where(above,hi,mid)
        de=(lo+hi)/2
        o.horizon=str(-angle)
        py=[]
        for d in dates:
            t=o.next_setting(ephem.Sun(),start=ephem.Date(d.isoformat()),use_center=True)
            local=t.datetime()+dt.timedelta(hours=8)
            assert local.date()==d
            py.append((local-dt.datetime.combine(d,dt.time())).total_seconds())
        py=np.array(py)
        comp={'maxSec':float(max(abs(de-py))),'meanSec':float(np.mean(abs(de-py))),
              'clockDiff':stat(clock(py)['ceilWholeSec']-clock(de)['ceilWholeSec'])}
        print(zone,angle,comp,flush=True)
        for method,s in [('DE421',de),('PyEphem',py)]:
            ref=clock(s)['ceilWholeSec']-official
            summary={}
            for rule,val in clock(s).items():
                r=val-official
                summary[rule]={**stat(r),**compare(ref,r)}
            print(method,[(k,v['hits'],v['exactGained'],v['exactLost']) for k,v in summary.items()],summary['ceilWholeSec']['errors'],flush=True)
            summary['years']={y:stat(ref[[d.year==y for d in dates]]) for y in range(2022,2028)}
            summary['publishedMinusCrossingSeconds']=np.percentile(official*60-s,[0,25,50,75,100]).tolist()
            comp[method]=summary
        out[zone][angle]=comp
        with (dest/f'{zone}-{angle}.csv').open('w') as f:
            w=csv.writer(f)
            w.writerow(['date','published_minute','de421_local_seconds','pyephem_local_seconds'])
            w.writerows(zip(dates,official,de,py))
Path('site/calendar/review/kelantan-solar102.json').write_text(json.dumps(out,indent=2)+'\n')
