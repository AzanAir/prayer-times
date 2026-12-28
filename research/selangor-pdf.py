"""Extract annual district calendars and verify the rounded dawn independently."""
import pymupdf, calendar, hashlib, datetime, re, sys, pathlib, json, math
import ephem
assert ephem.__version__ == "4.2.1"
source,folder=map(pathlib.Path,sys.argv[1:])
manifest=json.loads(pathlib.Path(__file__).with_name('selangor-2027.json').read_text())
for item in manifest:
 pdf=source/item['filename']
 doc=pymupdf.open(pdf)
 assert len(doc)==12
 district=re.search(r"DAERAH (.+)",doc[0].get_text())[1].lower().strip().replace(' ','-')
 rows=[]
 for m,page in enumerate(doc,1):
  raw=page.get_text()
  assert district.upper().replace('-',' ') in raw and '2027' in raw,(district,m)
  lines=re.split(r'\b(ISNIN|SELASA|RABU|KHAMIS|JUMAAT|SABTU|AHAD)\b',raw)
  assert len(lines)==1+2*calendar.monthrange(2027,m)[1],(district,m,len(lines))
  for d,(wd,row) in enumerate(zip(lines[1::2],lines[2::2]),1):
   date=datetime.date(2027,m,d)
   assert wd=='ISNIN SELASA RABU KHAMIS JUMAAT SABTU AHAD'.split()[date.weekday()] and int(row.split()[0])==d,(district,date,row[:55])
   clocks=[int(h)*60+int(k) for h,k in re.findall(r'\b(\d?\d):(\d\d)\b',row)]
   assert len(clocks)==7 and clocks[1]-clocks[0]==10 and all(a<b for a,b in zip(clocks,clocks[1:])),(district,date,clocks)
   rows.append(','.join([date.isoformat(),*map(str,clocks[1:])]))
 content='\n'.join(rows)+'\n'
 (folder/(district+'.csv')).write_text(content)
 assert district==item['area']
 assert hashlib.sha256(content.encode()).hexdigest()==item['digest']
 origins=[]
 for lat,lon in item['points']:
  o=ephem.Observer()
  o.lat,o.lon=str(lat),str(lon)
  o.pressure=0
  o.horizon="-18"
  origins.append(o)
 dawns=[]
 for row in rows:
  date=row.split(",")[0]
  start=datetime.datetime.fromisoformat(date)-datetime.timedelta(hours=8)
  latest=max(o.next_rising(ephem.Sun(),start=ephem.Date(start),use_center=True).datetime() for o in origins)
  seconds=(latest-start).total_seconds()
  assert 0<seconds<12*3600
  dawns.append(f"{date},{seconds:.3f}")
 (folder/(district+'-physical.csv')).write_text('\n'.join(dawns)+'\n')
