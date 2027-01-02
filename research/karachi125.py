"""Read the 12 monthly Dawat-e-Islami pages in visual left-to-right order."""
import sys,calendar,hashlib,json,re,pdfplumber
from pathlib import Path
folder=Path("test-data/private/swarm/karachi125")
paired="--paired" in sys.argv
pdf=folder/("rawalpindi-and-islamabad.pdf" if paired else "karachi.pdf")
assert hashlib.sha256(pdf.read_bytes()).hexdigest()==("0dcd2581f4baa31295b86a79abd170e515facac1a0c2a8adc4db2b9f0a108d73" if paired else "e7cf9401d4671b118b49092bd15be0ed6a23f1773fa6ce4254e97598db900a8e")
def seconds(clock):
 assert re.fullmatch(r"(?:[1-9]|1[012]):[0-5]\d:[0-5]\d",clock),clock
 h,m,s=map(int,clock.split(":"))
 return (h%12)*3600+m*60+s
rows={}
with pdfplumber.open(pdf) as f:
 assert len(f.pages)==13
 for month,p in enumerate(f.pages[:12],1):
  lines=p.extract_text().splitlines()
  assert len(lines)==calendar.monthrange(2028,month)[1]
  for day,line in enumerate(lines,1):
   isha,iftar,asr,zuhr,dahwa,sunrise,sehri,n=line.split()
   assert int(n)==day
   t=[seconds(clock)+(43200 if i>3 or (i in (2,3) and clock.startswith("12:")) else 0) for i,clock in enumerate([sehri,sunrise,dahwa,zuhr,asr,iftar,isha])]
   assert sorted(set(t))==t,(line,t)
   assert 41400<=t[3]<46800
   rows[f"{month:02}-{day:02}"]=t
assert len(rows)==366
(folder/("second.json" if paired else "table.json")).write_text(json.dumps(rows,separators=(',',':'))+"\n")
