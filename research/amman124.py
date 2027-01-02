from pathlib import Path
from calendar import monthrange
from datetime import date
import hashlib, re, json, pdfplumber
folder=Path('test-data/private/swarm/amman124')
src=folder/'amman.pdf'
assert hashlib.sha256(src.read_bytes()).hexdigest()=='347803be5de7bc29ffeb2fbc85f7f03c6774a9cb2803c7e414e831222c567665'
rows=[]
with pdfplumber.open(src) as f:
 assert len(f.pages)==14
 for i,page in enumerate(f.pages):
  y,m=2026+(i+10)//12,1+(i+10)%12
  assert f'({m}/{y})' in page.extract_text()[:70]
  days=monthrange(y,m)[1]
  lines=[line for line in page.extract_text().splitlines() if re.match(r'^\d\d:\d\d ',line)]
  assert len(lines)==days
  for d,line in enumerate(lines,1):
   clocks=line.split()[:6][::-1]
   assert all(re.fullmatch(r'[012]\d:[0-5]\d',x) for x in clocks)
   assert sorted(set(clocks))==clocks
   assert re.findall(r'\d+',line[36:])==[str(d)],line
   rows.append([date(y,m,d).isoformat(),*clocks])
assert len(rows)==426
(folder/'calendar.json').write_text(json.dumps(rows,separators=(',',':'))+'\n')
