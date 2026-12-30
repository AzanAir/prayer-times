# Run from the private directory with the original France.pdf.
import hashlib
assert hashlib.sha256(open("France.pdf","rb").read()).hexdigest()=="2fe50fd3f0fc4c53ee6b9bb77d8a543c95d6ea86fea3d64d5371e50181c389c5"
import pymupdf as pdf, re, datetime, calendar,json
d=pdf.open('France.pdf')
out={}
for i,page in enumerate(d):
 city=re.search("FRANCE (.*)",page.get_text()).group(1).strip()
 month=i%12+1
 words=page.get_text("words")
 rows=[(y,w[-10:]) for x,y,a,b,w,*_ in words if re.search("2010/../..",w)]
 assert len(rows)==calendar.monthrange(2010,month)[1],(city,i,len(rows))
 for j,(y,w) in enumerate(rows):
  date=datetime.date(2010,month,j+1)
  assert date.strftime("%Y/%m/%d")==w
  clocks=[re.search("----|[*#]*[0-2][0-9]:[0-5][0-9]",v).group() for x,Y,a,b,v,*_ in words if x<405 and abs(y-Y)<1.9 and re.search("----|[*#]*[0-2][0-9]:[0-5][0-9]",v)]
  assert len(clocks)==6,(city,date,clocks)
  dst=any(v=="*" and x>475 and x<500 and abs(Y-y)<2 for x,Y,a,b,v,*_ in words)
  out.setdefault(city,[]).append([date.isoformat(),dst,clocks])
assert len(out)==20
print(list(out),len(out['Toulouse']))
json.dump(out,open('rows.json','w'))
