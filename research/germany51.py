# Run in the private directory containing the original Germany.pdf.
import hashlib
assert hashlib.sha256(open("Germany.pdf","rb").read()).hexdigest()=="c0c5da1a50339f3c9bda64a04f874e4dfc69e20376668c841d879676481a05e5"
import pymupdf as pdf, re, datetime, calendar,json
d=pdf.open('Germany.pdf')
out={}
for i,page in enumerate(d):
 city=re.search("GERMANY (.*)",page.get_text()).group(1).strip()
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
assert len(out)==21
print(list(out),len(out['Berlin']))
json.dump(out,open('rows.json','w'))
