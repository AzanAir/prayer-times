"""Private 2026 local-calendar extraction. MAWAQIT links can roll over each year."""
import calendar, datetime as dt, hashlib, json, re, sys
from pathlib import Path
import pymupdf, ephem
from zoneinfo import ZoneInfo
assert ephem.__version__=='4.2.1'
catalog={p["id"]:p for p in json.loads((Path(__file__).resolve().parents[2]/"location-catalog/locations.json").read_text())}
folder=Path(sys.argv[1])
output=[]
for name,place,key,link in [
 ('hoechst','Hoechst','QSL95','de/calendar/e682ae70-6cf7-47dc-95d3-a85f9cae13ce'),
 ('herten','Herten','UNQDL','fr/calendar/ae3cdcbc-47aa-40f9-b4d5-d9a1023f4498'),
 ('dit3','TORCY','5XNFW','en/calendar/c1787162-b740-4d9b-878b-f644293f16dd')]:
    raw=(folder/(name+'.pdf')).read_bytes()
    rows=[]
    with pymupdf.open(stream=raw,filetype='pdf') as pdf:
        assert len(pdf)==12
        for m,page in enumerate(pdf,1):
            text=page.get_text()
            assert place in text and '2026' in text and 'Maghrib' in text
            cells=re.split(r'(?m)^(\d{4}-\d\d-\d\d|\d\d-\d\d-\d{4})\s*$',text)
            if m==2 and len(cells)==59:
                # February footer repeats February 28 under a second March 1 label.
                assert cells[-2] in ['01-03-2026','2026-03-01']
                assert re.findall(r'\b\d\d:\d\d\b',cells[-1])==re.findall(r'\b\d\d:\d\d\b',cells[-3])
                cells=cells[:-2]
            assert len(cells)==1+2*calendar.monthrange(2026,m)[1],(name,m,len(cells))
            for j in range(1,len(cells),2):
                day=dt.date(2026,m,(j+1)//2)
                assert cells[j] in [day.isoformat(),day.strftime('%d-%m-%Y')]
                times=re.findall(r'\b\d\d:\d\d\b',cells[j+1])
                assert len(times)==6 or (len(times)==7 and day.weekday()==4),(name,day,times)
                rows.append([day.isoformat(),*times[-6:]])
    output.append(dict(id=key,url='https://mawaqit.net/'+link+'.pdf',sha256=hashlib.sha256(raw).hexdigest(),rows=rows))
raw=(folder/'weil2026.html').read_bytes()
html=raw.decode()
assert 'Quelle: Diyanet' in html and 'Weil am Rhein' in html and 'ims-hero__year">2026' in html
rows=[]
for month,body in re.findall(r'id="ims-m-(\d+)"(.*?)</section>',html,re.S):
    for line in re.findall(r'<tr[^>]*>(.*?)</tr>',body,re.S):
        cells=re.findall(r'<td[^>]*>(.*?)</td>',line,re.S)
        if not cells:continue
        assert len(cells)==7
        day=dt.date(2026,int(month),int(cells[0].strip()[:2]))
        assert ['Mo','Di','Mi','Do','Fr','Sa','So'][day.weekday()] in cells[0]
        rows.append([day.isoformat(),*[t.strip() for t in cells[1:]]])
assert len(rows)==len(set(r[0] for r in rows))>0
output.append(dict(id='372QN',url='https://www.tigweil.de/yearly-prayer-times?year=2026',sha256=hashlib.sha256(raw).hexdigest(),rows=rows))
for record in output:
    point=catalog[record['id']]
    zone=ZoneInfo(point['timezone'])
    obs=ephem.Observer()
    obs.lat,obs.lon,obs.pressure=str(point['latitude']),str(point['longitude']),0
    record['transits']=[]
    for row in record['rows']:
        date=dt.date.fromisoformat(row[0])
        start=dt.datetime.combine(date,dt.time(),zone).astimezone(dt.timezone.utc)
        transit=obs.next_transit(ephem.Sun(),start=ephem.Date(start)).datetime().replace(tzinfo=dt.timezone.utc).astimezone(zone)
        assert transit.date()==date
        record['transits'].append(transit.hour*60+transit.minute+transit.second/60+transit.microsecond/60000000)
json.dump(output,sys.stdout)
