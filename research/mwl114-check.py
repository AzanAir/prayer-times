"""Cross-check PDF content order against the independent positioned extraction."""
import re, json, calendar, hashlib
from pathlib import Path
from pypdf import PdfReader
root=Path("test-data/private/swarm/mwl114")
for name,source in json.loads((root/"rows.json").read_text()).items():
    path=root/(name+".pdf")
    assert hashlib.sha256(path.read_bytes()).hexdigest()==source["sha256"]
    pdf=PdfReader(path)
    assert len(pdf.pages)==12*len(source["places"])
    n=0
    for i,page in enumerate(pdf.pages):
        city=list(source["places"])[i//12]
        segment=page.extract_text()
        assert city in segment,(name,city,i)
        tokens=re.findall(r"[*#]*\d\d:\d\d|2010/../..",segment)
        month=i%12+1
        rows=[r for r in source["places"][city] if int(r[0][5:7])==month]
        assert len(rows)==calendar.monthrange(2010,month)[1]
        assert tokens==[cell.replace("-","/") for r in rows for cell in r],(name,city,i)
        n+=6*len(rows)
    print(name,n)
