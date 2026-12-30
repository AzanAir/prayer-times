from pathlib import Path
from datetime import date,timedelta
from hashlib import sha256
import re,json,calendar,pymupdf
root=Path("test-data/private/swarm/london54")
output={}
for file,digest in [
 ("office","7cdd19e76f28b866ad958d92cddf28bc4b0dc8bdb269b25ccb230bc04dc3792f"),
 ("somers","87bd84856b3aa9703c6a833c700e87e8d7539a0d70c75198ae889b7db2c56a48")
]:
 source=root/(file+".pdf")
 assert sha256(source.read_bytes()).hexdigest()==digest
 d=pymupdf.open(source)
 rows=output[file]=[]
 if file=="office":
  text=" ".join(d[0].get_text().split())
  for i,match in enumerate(re.finditer(r"(\d\d/\d\d/2025) ([A-Z]{3}) ((?:\d\d:[0-5]\d ){10})",text)):
   day=date(2025,2,28)+timedelta(days=i)
   assert day.strftime("%d/%m/%Y %a").upper()==match[1]+" "+match[2]
   clocks=match[3].split()
   values=[int(clocks[k][:2])*60+int(clocks[k][-2:]) for k in (0,2,3,5,7,9)]
   assert all(a<b for a,b in zip(values,values[1:]))
   rows.append([day.isoformat(),*values])
  assert len(rows)==31
  continue
 assert len(d)==12
 for month,page in enumerate(d,1):
  assert "London Unified Prayer Timetable" in " ".join(page.get_text().replace("ﬁ","fi").split()),month
  words=[(x,y,t) for x,y,a,b,t,*_ in page.get_text("words") if 466<y<1000 and x<650]
  dates=sorted((y,int(t)) for x,y,t in words if 65<x<87 and t.isdigit())
  assert len(dates)==calendar.monthrange(2025,month)[1],(month,dates)
  for n,(y,number) in enumerate(dates,1):
   assert number==n
   day=date(2025,month,n)
   def cell(x0):
    cells=[t for x,v,t in words if abs(v-y)<2 and abs(x-x0)<8]
    assert len(cells)==1,(day,x0,cells)
    return cells[0]
   if day.isoformat()=="2025-09-30": assert cell(112)=="Thu"
   else: assert cell(112)==day.strftime("%a"),(day,cell(112))
   values=[]
   for j,x in enumerate([144,228,267,353,395,479,562]):
    raw=cell(x)
    assert re.fullmatch(r"\d{1,2}:[0-5]\d",raw),(day,x,raw)
    h,m=map(int,raw.split(":"))
    values.append(60*(h+12*int(j>=3 or (j==2 and h==1)))+m)
   assert all(a<b for a,b in zip(values,values[1:])),(day,values)
   rows.append([day.isoformat(),*values])
(root/"rows.json").write_text(json.dumps(output))
