"""Reconcile both 2027 downloads. Preserve an unreadable minute as null."""
from datetime import date, timedelta
from pathlib import Path
from hashlib import sha256
from xml.etree import ElementTree as ET
from zipfile import ZipFile
import re, json
import pymupdf

root = Path(__file__).resolve().parents[1]/'test-data/private/swarm/polar40'
archive = json.loads((root.parent/'paired6/diyanet-2027.json').read_text())
result = {}
for key, city, xlsx, pdf in [
    ('7PA24','Nuuk','258dffef3a1759fca6ec04c7c57a42065333388fc7947033ecc99e9593b1d68d','0944f953f895909afdee011b9876b50cbe0042c21b8ffb7ac554cd1813c080a8'),
    ('ETBMX','Inuvik','40bc057eefa2fa8ce4f394d67bacf12b7bcc545a064cdcc3adf84e6a749c7d7b','edff6e4787a7208f611bc9f6bde23a52a05b879f03006440414229ab47e9476f')]:
    sheet_path = root/(city+'.xlsx')
    pdf_path = root/(city+'.pdf')
    assert sha256(sheet_path.read_bytes()).hexdigest()==xlsx
    assert sha256(pdf_path.read_bytes()).hexdigest()==pdf
    with ZipFile(sheet_path) as book:
        sheet = ET.fromstring(book.read('xl/worksheets/sheet1.xml'))
    rows = [[''.join(c.itertext()) for c in r] for r in sheet.findall('.//{*}row')]
    assert len(rows)==368
    assert rows[1]==['Yearly Prayer Times for '+city]
    assert rows[2]==['Gregorian Calendar Date','Hijri Date','Fajr','Sun','Dhuhr','Asr','Maghrib','Isha']
    with pymupdf.open(pdf_path) as doc:
        text=' '.join(' '.join(p.get_text().split()) for p in doc)
    assert rows[1][0] in text and ' '.join(rows[2]) in text
    assert len(re.findall(r'\b\d\d\.\d\d\.2027\b',text))==365
    result[key]=[]
    for i,(label,hijri,*times) in enumerate(rows[3:]):
        d=date(2027,1,1)+timedelta(days=i)
        assert label==d.strftime('%d.%m.%Y')
        assert len(times)==6 and text.count(' '.join([label,hijri,*times]))==1,label
        if times[4]=='1.00:':
            times[4]=None
        assert all((j==4 and t is None) or re.fullmatch(r'(?:[01]\d|2[0-3]):[0-5]\d',t) for j,t in enumerate(times))
        result[key].append([d.isoformat(),*times])
    assert [r for r in result[key] if None not in r]==archive[key]['old']
(root/'verified.json').write_text(json.dumps(result,separators=(',',':'))+'\n')
