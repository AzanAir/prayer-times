"""Extract the complete 2010 MWL Belgium issue locally. No clocks are exported."""
from pathlib import Path
import datetime, calendar, json, re, pymupdf
root = Path("test-data/private/swarm/belgium51")
pdf = pymupdf.open(root / "Belgium.pdf")
assert len(pdf)==240
data={}
for page in pdf:
    text=page.get_text()
    city=re.search(r"BELGIUM ([^\n]+)",text)[1].strip()
    rows=data.setdefault(city,[])
    if page.number in (20,88): continue
    dates=list(re.finditer(r"2010/\d\d/\d\d",text))
    month=page.number%12+1
    assert len(dates)==calendar.monthrange(2010,month)[1]
    for i,m in enumerate(dates):
        day=m[0].replace("/","-")
        assert day==str(datetime.date(2010,month,i+1))
        block=text[m.end():dates[i+1].start() if i+1<len(dates) else None]
        times=re.findall(r"[*#]*\d\d:[0-5]\d|######|----",block)
        assert len(times)==6,(city,day,times)
        dst=block.startswith(" *")
        assert dst==("2010-03-28"<=day<"2010-10-31"),(day,block[:15])
        rows.append([day,dst,times])
assert len(data)==20 and all(len(r)=={"Seraing":335,"Mechelen":334}.get(k,365) for k,r in data.items())
(root/"rows.json").write_text(json.dumps(data))
aliases={"Oostende":"Ostend","Bruges":"Brugge","Brussels":"Bruxelles","Liege":"Liège","La Louviere":"La Louvière"}
points=[]
catalog=json.loads(Path("../location-catalog/locations.json").read_text())
for city in data:
    if city in ("Seraing","Saint-Nicolas"):
        continue
    found=[p for p in catalog if p["countryCode"]=="BE" and p["city"].split(" · ")[0]==aliases.get(city,city)]
    assert len(found)==1,city
    points.append(dict(found[0],source=city))
assert len(points)==18
(root/"points.json").write_text(json.dumps(points))
query="https://api.open-meteo.com/v1/elevation?"+"&".join(k+"="+",".join(str(p[k]) for p in points) for k in ("latitude","longitude"))
(root/"query.txt").write_text(query)
print(query)
