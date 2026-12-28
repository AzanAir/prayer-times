"""Read the two separate official annual exports. Keep the clocks private."""
from datetime import date, timedelta
from pathlib import Path
from hashlib import sha256
from xml.etree import ElementTree as ET
from zipfile import ZipFile
import re, json

root = Path(__file__).resolve().parents[1]/'test-data/private/swarm/az38'
months = 'Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split()
week = 'Pazartesi Salı Çarşamba Perşembe Cuma Cumartesi Pazar'.split()
result = {}
for code, city, digest in [
    ('11620','Xankandı','63044a650492c1e5d2ac5ac974613b4acb6fa76f3ab2c4047e9ce62eb1c3fe5d'),
    ('33439','Askeran','21e3f75d64c685491c4ecbbcbcaf8e4d8bb238e08d38cecb70b279e0b438030b')]:
    path = root/(code+'.xlsx')
    assert sha256(path.read_bytes()).hexdigest() == digest
    with ZipFile(path) as book:
        sheet = ET.fromstring(book.read('xl/worksheets/sheet1.xml'))
    rows = [[''.join(c.itertext()) for c in r] for r in sheet.findall('.//{*}row')]
    assert len(rows)==368
    assert rows[1]==[city+' İçin Yıllık Namaz Vakti']
    assert rows[2]==['Miladi Tarih','Hicri Tarih','İmsak','Güneş','Öğle','İkindi','Akşam','Yatsı']
    result[code]=[]
    for i,(label,hijri,*times) in enumerate(rows[3:]):
        d=date(2027,1,1)+timedelta(days=i)
        assert label==f'{d.day:02} {months[d.month-1]} 2027 {week[d.weekday()]}'
        assert len(times)==6 and all(re.fullmatch(r'(?:[01]\d|2[0-3]):[0-5]\d',v) for v in times)
        assert times==sorted(set(times))
        result[code].append([d.isoformat(),*times])
(root/'pair.json').write_text(json.dumps(result,separators=(',',':'))+'\n')
