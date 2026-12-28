"""Cross-check Dhuhr at every mainland Chinese site, including both Pingxiangs."""
import datetime as dt
import hashlib
import json
import re
import sys
from pathlib import Path
import ephem
import numpy as np
from skyfield.api import load, load_file, wgs84

root = Path(__file__).resolve().parents[1]
private, pages, kernel = map(Path, sys.argv[1:])
assert ephem.__version__ == '4.2.1'
def checked(path, digest):
    data = path.read_bytes()
    assert hashlib.sha256(data).hexdigest() == digest
    return data

checked(kernel, 'a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc')
eph = load_file(str(kernel))
ts = load.timescale(builtin=True)
archive = json.loads(checked(private, '8de6a5bf3ba0acf3199c13232d509a446174efa9c065f1737a5d5caba5a86390'))
catalog = json.loads((root.parent/'location-catalog/locations.json').read_text())
points = {p['id']:p for p in catalog if p['countryCode']=='CN' and p['id'] in archive}
assert len(points)==28
days = [dt.date(2026,12,24)+dt.timedelta(days=i) for i in range(373)]
start = ts.utc(*zip(*(d.timetuple()[:3] for d in days)))
sun = ephem.Sun()

def clock(value):
    h,m = map(int,value.split(':'))
    return h*60+m

def series(lat,lon):
    # Solve apparent local hour angle = 0. Start at local mean noon.
    obs = eph['earth']+wgs84.latlon(lat,lon)
    utc = np.full(len(days),720.-4*lon)
    for _ in range(4):
        angle = obs.at(start+utc/1440).observe(eph['sun']).apparent().hadec()[0].hours
        utc -= 60*angle
    assert np.max(np.abs(angle*3600))<0.01
    o = ephem.Observer()
    o.lat,o.lon,o.pressure = str(lat),str(lon),0
    py = []
    for day in days:
        base = ephem.Date(day.timetuple()[:3])
        py.append(1440*(o.next_transit(sun,start=base)-base))
    difference = np.max(np.abs(utc-py))*60
    assert difference<1
    return utc+480+5,np.array(py)+480+5,round(float(difference),4)

def stats(delta):
    a = np.abs(delta)
    return dict(days=len(a),seconds=[round(float(v),2) for v in (min(delta),np.median(delta),max(delta))],
                within=[int(sum(a<=limit)) for limit in [30,40,90]])

def compare(actual, model, section):
    jpl,py,peak = model
    return dict(jpl=stats((actual-jpl[section])*60),py=stats((actual-py[section])*60),peakSeconds=peak)

result = dict(year=2027,utcHours=8,margin=5,limitsSeconds=[30,40,90],sites={},december={})
page_data = {'SXHWY':(12533,'2d932c498c7031333792a8017f1c9b2dbd3fbf9cf3a1cefbcfa618cdfcdea470'),
             '7G83P':(12532,'be7cb4fc771ed17cc77192ad6630769fe616142e0a71b34ce0df752bd04582f5')}
for key,p in points.items():
    assert p['timezone']=='Asia/Shanghai'
    rows = archive[key]['old']
    assert [r[0] for r in rows]==[d.isoformat() for d in days[8:]]
    printed = np.array([clock(r[3]) for r in rows])
    model = series(p['latitude'],p['longitude'])
    result['sites'][key] = compare(printed,model,slice(8,None))
    if key in page_data:
        number,digest = page_data[key]
        html = checked(pages/f'{number}-page.html',digest).decode()
        assert '"datePublished": "2026-12-24"' in html
        daily = {}
        for row in re.findall(r'<tr>(.*?)</tr>',html,re.S):
            parts = re.findall(r'<td>(.*?)</td>',row)
            if len(parts)!=8 or not re.fullmatch(r'\d\d\.\d\d\.\d{4}',parts[0]):
                continue
            d = dt.datetime.strptime(parts[0],'%d.%m.%Y').date()
            assert daily.setdefault(d,parts[2:])==parts[2:]
        assert all(daily[d]==row[1:] for d,row in zip(days[8:],rows))
        extra = np.array([clock(daily[d][2]) for d in days[:8]])
        result['december'][key] = compare(extra,model,slice(8))
        if key=='SXHWY':
            # Westernmost longitude maximizes transit time. Test extremes of latitude.
            grid=json.loads((root/'site/calendar/review/pingxiang-map.json').read_text())
            x=grid['limit']['longitude']
            assert x==grid['districts'][0]['xMin']-0.01
            result['anyuan']=dict(longitude=x,year=compare(printed,series(p['latitude'],x),slice(8,None)))
            result['west'] = []
            for lat in [27+20/60,p['latitude'],28+1/60]:
                boundary = series(lat,113+35/60)
                result['west'].append(dict(latitude=lat,year=compare(printed,boundary,slice(8,None)),
                                           december=compare(extra,boundary,slice(8))))
for k,s in result['sites'].items():
    print(k,s['jpl']['seconds'],s['jpl']['within'])
print(result['december'],result['west'][1])
(root/'site/calendar/review/china-transit.json').write_text(json.dumps(result,indent=2)+'\n')
