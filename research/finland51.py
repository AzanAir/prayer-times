import pypdf,logging,re,collections,json,os
os.chdir("test-data/private/swarm/finland51")
logging.disable()
p=pypdf.PdfReader('Finland.pdf')
d={}
for page in p.pages:
 t=page.extract_text()
 city=re.search(r'FINLAND (\w+)',t).group(1)
 for line in t.splitlines():
  m=re.search(r'(2010/\d\d/\d\d)(.*)',line)
  if not m:continue
  date=m[1].replace('/','-')
  clocks=re.findall(r'(?:\*?#)?\d\d:\d\d|######|----',m[2])
  assert len(clocks)==6,line
  d.setdefault(city,[]).append([date,m[2].strip().startswith('* '),*clocks])
assert len(d)==19 and all(len(v)==365 for v in d.values())
print(collections.Counter((r[2][:-5],r[7][:-5]) for v in d.values() for r in v))

json.dump(d,open("rows.json","w"))
