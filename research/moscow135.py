from pathlib import Path
import pdfplumber, hashlib, re, calendar, json
root = Path('test-data/private/swarm/moscow135')
source = root / '2022.pdf'
assert hashlib.sha256(source.read_bytes()).hexdigest() == '8497864cf6caf1146824ba407f5dfea6a89610830c9d2d1100a2cd2d852c9a38'
rows = {}
with pdfplumber.open(source) as pdf:
    assert len(pdf.pages)==13
    assert 'для города Москвы' in pdf.pages[0].extract_text()
    for m, page in enumerate(pdf.pages[1:], 1):
        title, header, *days = page.extract_text().splitlines()
        assert title.upper() == 'ЯНВАРЬ ФЕВРАЛЬ МАРТ АПРЕЛЬ МАЙ ИЮНЬ ИЮЛЬ АВГУСТ СЕНТЯБРЬ ОКТЯБРЬ НОЯБРЬ ДЕКАБРЬ'.split()[m-1]
        assert header.split() == 'День Фаджр Восход Зухр Аср Магриб Иша'.split()
        assert len(days) == calendar.monthrange(2022,m)[1]
        for i,line in enumerate(days,1):
            d,weekday,*cells=line.split()
            assert weekday.lower() == "пн вт ср чт пт сб вс".split()[calendar.weekday(2022,m,i)]
            assert int(d)==i and len(cells)==6
            assert all(re.fullmatch(r'(?:[01]\d|2[0-3]):[0-5]\d',t) for t in cells),line
            assert all(a<b for a,b in zip(cells,cells[1:])),line
            rows[f'2022-{m:02}-{i:02}']=[int(t[:2])*60+int(t[-2:]) for t in cells]
(root/'days.json').write_text(json.dumps(rows))
