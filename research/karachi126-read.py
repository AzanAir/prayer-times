from pathlib import Path
import sys,calendar,json,re,pdfplumber,hashlib
folder=Path('test-data/private/swarm')/('karachi145' if '--transfer' in sys.argv else 'karachi126')
for p in json.loads((folder/'plan.json').read_text()):
 name=p['file']
 if len(sys.argv)>1 and "--transfer" not in sys.argv and name not in sys.argv[1:]:continue
 assert all((folder/(name+ext)).is_file() for ext in ['.events','.pred','.solar'])
 src=folder/(name+'.pdf')
 assert hashlib.sha256(src.read_bytes()).hexdigest()==p['sha256']
 rows={}
 with pdfplumber.open(src) as f:
  assert len(f.pages)==13
  for month,page in enumerate(f.pages[:12],1):
   lines=page.extract_text().splitlines()
   assert len(lines)==calendar.monthrange(2028,month)[1],(name,month,len(lines),lines[0])
   for d,line in enumerate(lines,1):
    *clocks,day=line.split()
    assert int(day)==d and len(clocks)==7,line
    values=[]
    for j,c in enumerate(clocks[::-1]):
     # The printed cell itself has a trailing 's'. Keep the numeric seconds.
     if (name,month,d,j)==('gujranwala',5,31,5):
      assert c=='7:05:49s'
      c=c[:-1]
     assert re.fullmatch(r'(?:[1-9]|1[012]):[0-5]\d:[0-5]\d',c),line
     h,m,s=map(int,c.split(':'))
     values.append((h+12*(j>=4))*3600+m*60+s)
    assert sorted(set(values))==values and 41400<values[3]<46800,line
    rows[f'{month:02}-{d:02}']=values
 print(name,len(rows),flush=True)
 (folder/(name+'.json')).write_text(json.dumps(rows,separators=(',',':'))+'\n')
