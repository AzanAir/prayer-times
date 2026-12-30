"""Extract and check the private MWL UK PDF. Never copy clocks to the site."""
from pathlib import Path
import re, json, calendar, datetime, pymupdf, hashlib
root=Path("test-data/private/swarm/mwl51")
file=root/"UK.pdf"
assert hashlib.sha256(file.read_bytes()).hexdigest()=="cb08a6eedf5804ea6f9be71f37540f8a3b0d890afe624762a979eff717c3d149"
doc=pymupdf.open(file)
assert len(doc)==192
data={}
for page in doc:
 text=page.get_text()
 city=re.search(r"UK ([^\n]+)",text).group(1).strip()
 group=data.setdefault(city,[])
 if page.number==163:
  assert city=="Bristol" and not re.search(r"\d\d:\d\d",text)
  continue
 dates=list(re.finditer(r"2010/\d\d/\d\d",text))
 assert len(dates)==calendar.monthrange(2010,page.number%12+1)[1]
 for i,m in enumerate(dates):
  date=m[0].replace("/","-")
  assert date==str(datetime.date(2010,page.number%12+1,i+1))
  segment=text[m.end():dates[i+1].start() if i+1<len(dates) else None]
  times=re.findall(r"([*#]*)(\d\d):([0-5]\d)",segment)
  assert len(times)==6,(city,date,times)
  group.append([date,[int(h)*60+int(mm) for _,h,mm in times],[s for s,_,_ in times]])
assert len(data)==16 and all(len(g)==(334 if k=="Bristol" else 365) for k,g in data.items())
(root/"uk.json").write_text(json.dumps(data))
