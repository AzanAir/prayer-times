from pathlib import Path
import pdfplumber, hashlib, re, calendar, json
root = Path('test-data/private/swarm/moscow134')
source = root / '2023.pdf'
assert hashlib.sha256(source.read_bytes()).hexdigest() == '3a0647e144f4f9ea57fba76179cb4203f537f130b38edec3b97be7931a082ffb'
rows = {}
with pdfplumber.open(source) as pdf:
    assert len(pdf.pages)==13
    assert 'ДЛЯ Г. МОСКВЫ' in pdf.pages[0].extract_text()
    for m, page in enumerate(pdf.pages[1:], 1):
        title, header, *days = page.extract_text().splitlines()
        assert title == 'ЯНВАРЬ ФЕВРАЛЬ МАРТ АПРЕЛЬ МАЙ ИЮНЬ ИЮЛЬ АВГУСТ СЕНТЯБРЬ ОКТЯБРЬ НОЯБРЬ ДЕКАБРЬ'.split()[m-1]
        assert header.split() == 'Дата Фаджр Шурук Зухр Аср Магриб Иша'.split()
        assert len(days) == calendar.monthrange(2023,m)[1]
        for i,line in enumerate(days,1):
            d,*cells=line.split()
            assert int(d)==i and len(cells)==6
            assert all(re.fullmatch(r'(?:[01]\d|2[0-3]):[0-5]\d',t) for t in cells),line
            assert all(a<b for a,b in zip(cells,cells[1:])),line
            rows[f'2023-{m:02}-{i:02}']=[int(t[:2])*60+int(t[-2:]) for t in cells]
(root/'days.json').write_text(json.dumps(rows))
