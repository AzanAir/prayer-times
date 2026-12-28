import pymupdf as p,calendar,re,datetime,csv,hashlib
import pathlib,sys
source,output=map(pathlib.Path,sys.argv[1:])
output.mkdir(exist_ok=True,parents=True)
sources={
  "sgr25": [
    "https://www.muftiselangor.gov.my/wp-content/uploads/2024/11/zon1-tahun2025.pdf",
    "dfce47cba661e76104fe1b9f102ca3434cd2d5b4f9ad4f5c66bdee473d2705c5"
  ],
  "wly25": [
    "https://www.muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/JADUAL-WAKTU-SOLAT-WPKLPTJ-2025.pdf",
    "e42c17e623868c26264aded8fb9f42edd2462d45295137a8ccb171d984e5e76a"
  ],
  "wly27": [
    "https://www.muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/JADUAL_WAKTU_SOLAT_WP_KL-PUTRAJAYA_2027.pdf",
    "60b428f71554f4f38080090e27f6c205cc8e3166cc3422342d8069a606bdc276"
  ],
  "sgr26": [
    "https://www.muftiselangor.gov.my/wp-content/uploads/2025/10/JADUAL-WAKTU-SOLAT-ZON-1-1.pdf",
    "c4549327490afcf9079ed7d999275bd5fc723411b1acd63667121402f26c4358"
  ],
  "wly26": [
    "https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/JADUAL_WAKTU_SOLAT_2026_WP_KL_PUTRAJAYA.pdf",
    "a304d80da665a4e14097ebcb9925d896c9c17084461cc7867671a74dc41b4d2f"
  ]
}
for stem,(url,digest) in sources.items():
 f=stem+'.pdf'
 if hashlib.sha256((source/f).read_bytes()).hexdigest()!=digest:
  raise ValueError(f"Unexpected document for {url}")
 d=p.open(source/f)
 zone=f[:3].upper()+'01'
 year=2000+int(f[3:5])
 rows=[]
 for j,page in enumerate(list(d)[-12:]):
  t=re.findall(r"\b\d?\d:\d\d\b",page.get_text())
  assert len(t)==7*calendar.monthrange(year,j+1)[1]
  for i in range(len(t)//7):
   date=str(datetime.date(year,j+1,i+1))
   times=[]
   for k,v in enumerate(t[i*7:i*7+7]):
    h,m=map(int,v.split(':'))
    if k>=3 and h<12:h+=12
    times.append(h*60+m)
   assert times[1]-times[0]==10 and all(a<b for a,b in zip(times,times[1:])),(date,times)
   rows.append([zone,date,*[f'{m//60:02}:{m%60:02}' for m in times[1:]]])
 with (output/(stem+'.csv')).open('w',newline='') as out:
  csv.writer(out).writerows(rows)
