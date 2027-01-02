"""Private archive only. Preserve PDF column positions, missing clocks and marks."""
import calendar, datetime, hashlib, json, re
from pathlib import Path
import pdfplumber
root=Path("test-data/private/swarm/mwl114")
pins={"Denmark":"38799bd58a39dc860f3a4d781df2e44637c6c4dd058c2c42ea6d6127aa8ed488",
      "Ireland":"1cd5702dfc46693df18a71125bb88f5793863379c7dfa2161fc03fd6e7ab5e25",
      "Netherlands":"930155dca2d7f091d25448fc7481f49fc8909b03525c92ca826db65c11520459"}
out={}
for country,digest in pins.items():
    file=root/(country+".pdf")
    assert hashlib.sha256(file.read_bytes()).hexdigest()==digest
    data={}
    with pdfplumber.open(file) as pdf:
        for i,p in enumerate(pdf.pages):
            lines=p.extract_text().splitlines()
            title=lines[4].strip()
            assert title.startswith(country.upper()+" "), (i,title)
            city=title.split(" ",1)[1]
            rows=data.setdefault(city,[])
            assert len(data)==i//12+1
            words=p.extract_words()
            dates=[w for w in words if re.fullmatch("2010/../..",w["text"])]
            month=i%12+1
            assert len(dates)==calendar.monthrange(2010,month)[1],(city,i,len(dates))
            for j,d in enumerate(dates,1):
                date=datetime.date(2010,month,j).isoformat()
                assert d["text"].replace("/","-")==date
                values=[None]*6
                for w in words:
                    if abs(w["top"]-d["top"])>3 or not re.search(r"\d\d:\d\d",w["text"]):continue
                    match=re.fullmatch(r"([*#]*)([01]\d|2[0-3]):([0-5]\d)",w["text"])
                    assert match,(city,date,w["text"])
                    dx=[abs(w["x0"]-x) for x in [360,303,256,209,162,105]]
                    k=dx.index(min(dx))
                    assert dx[k]<18 and values[k] is None,(city,date,w)
                    values[k]=w["text"]
                assert sum(v is not None for v in values)>=5,(city,date,values)
                rows.append([date,*values])
            p.close()
    print(country,len(data),sum(row.count(None) for rows in data.values() for row in rows),flush=True)
    out[country]=dict(sha256=digest,places=data)
(root/"rows.json").write_text(json.dumps(out))
