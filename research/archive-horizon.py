"""Use only separately labelled astronomical fields, never any of the six prayer clocks."""
import datetime as dt
import json,re,sys
from pathlib import Path
from zoneinfo import ZoneInfo
import ephem
assert ephem.__version__=='4.2.1'
root=Path(__file__).resolve().parents[1]
catalog={r['id']:r for r in json.loads((root.parent/'location-catalog/locations.json').read_text())}
sites={r['key']:r for r in json.loads((root/'site/calendar/review/table-points.json').read_text())}
local=root.parent/'backend/.local'
byday={}
excluded={}
def skip(reason):
    excluded[reason]=excluded.get(reason,0)+1
for path in sorted(local.rglob('*.html')):
    text=path.read_text(errors='replace')
    if 'Astronomik Sunrise' not in text:continue
    url=re.search(r'<link rel="canonical" href="(https://namazvakitleri.diyanet.gov.tr/en-US/(\d+)/[^"]+)"',text)
    if not url or url[2] not in sites:skip('unmapped');continue
    site=sites[url[2]]
    date=re.search(r'"datePublished":\s*"(\d{4}-\d\d-\d\d)"',text)
    clocks=re.findall(r'Astronomik\s+(?:Sunrise|Sunset)\s*</div>\s*<div class="tpt-time">\s*(\d\d:\d\d)',text)
    if not date or len(clocks)!=2 or '00:00' in clocks:skip('missing');continue
    day=dt.date.fromisoformat(date[1])
    if day.year>=2027:skip('overlap');continue
    k=(site['id'],day)
    if k in byday:
        assert byday[k][0]==clocks
        skip('duplicate');continue
    byday[k]=(clocks,url[1],site['region'])
samples={}
for (id,day),(clocks,url,region) in sorted(byday.items()):
    if id in samples:skip('later');continue
    p=catalog[id]
    tz=ZoneInfo(p['timezone'])
    start=dt.datetime.combine(day,dt.time(),tz).astimezone(dt.timezone.utc).replace(tzinfo=None)
    o=ephem.Observer()
    o.lat,o.lon=str(p['latitude']),str(p['longitude'])
    o.pressure=0
    o.horizon='-0:50'
    try:
        sky=[f(ephem.Sun(),start=ephem.Date(start),use_center=True).datetime().replace(tzinfo=dt.timezone.utc).astimezone(tz) for f in (o.next_rising,o.next_setting)]
    except (ephem.AlwaysUpError,ephem.NeverUpError):
        skip('noCrossing');continue
    if not all(d.date()==day for d in sky):skip('otherDate');continue
    delta=[round(int(t[:2])*3600+int(t[-2:])*60-d.hour*3600-d.minute*60-d.second-d.microsecond/1e6,3) for d,t in zip(sky,clocks)]
    mid=sum(delta)/2
    shift=round(mid/60) if 90<=abs(mid)<=300 and abs(delta[0]-delta[1])<=60 else 0
    samples[id]=dict(url=url,region=region,date=day.isoformat(),seconds=delta,shift=shift)
print(len(samples),excluded,[(k,r['seconds'],r['shift']) for k,r in samples.items() if r['shift'] or k in ['SXHWY','7G83P']])
Path(sys.argv[1]).write_text(json.dumps(dict(samples=samples,excluded=excluded),indent=2)+'\n')
