from pathlib import Path
import re,json,hashlib
import pymupdf,sys
pdf=Path(sys.argv[1])
assert hashlib.sha256(pdf.read_bytes()).hexdigest()=="23878268ff1a59033fe1870313d7aef7ceadd9789a05433d79f43e6259203556"
doc=pymupdf.open(pdf)
p=Path(__file__).parent
refs={}
for page, zones in [(174,['PLS01']),(175,['KDH01']),(176,['KDH02','KDH03','KDH04','KDH05']),(177,['KDH06']),(178,['PNG01']),(179,['PRK02']),(180,['PRK05','PRK06']),(181,['SGR01','SGR02','SGR03']),(182,['WLY01']),(183,['WLY02']),(185,['NGS03']),(186,['MLK01']),(187,['JHR02','JHR03','JHR04']),(188,['KTN01','KTN02']),(189,['TRG01']),(190,['PHG02']),(192,['SBH01']),(193,['SBH04','SBH07']),(194,['SWK02','SWK04']),(195,['SWK06','SWK08'])]:
 text=doc[page-1].get_text().replace('’',chr(39))
 for zone in zones:
  z=int(zone[-1])
  # The Jeli heading repeats zone 1. Its row is reference 2 and the JAKIM selector lists Jeli in KTN02.
  if zone=='KTN02': text=text.replace('ZON 1: JAJAHAN JELI','ZON 2: JAJAHAN JELI')
  # Missing minute mark on reference 32. The next heading starts the mountain zone.
  if page==177: text=text.split("ZON KHAS")[0].replace('6 ̊ 27 00',"6 ̊ 27' 00")
  chunk=text if page in [174,178,186] else re.split(r'ZON \d\s*:',re.split(rf'ZON +{z} *:',text,1)[1])[0]
  pairs=re.findall(r'([UT])\s*(\d+)\s*̊\s*(\d+)\s*\'\s*(\d+)[”"]',chunk)
  assert len(pairs) and len(pairs)%2==0,(page,zone,pairs)
  assert all(q[0]=='UT'[i%2] for i,q in enumerate(pairs))
  refs[zone]={'page':page,'points':[[list(map(int,pairs[i+j][1:])) for j in range(2)] for i in range(0,len(pairs),2)]}
controls={k:refs.pop(k) for k in ("KDH03","KDH04","KDH06")}
assert all(len(item['points'])==4 for item in controls.values())
(p/'kedah-controls.json').write_text(json.dumps(controls,indent=2)+"\n")
assert len(refs)==29
assert refs['KDH05']['points'][5]==refs['KDH05']['points'][6]  # JUPEM repeats point 27
(p/'malaysia-jupem.json').write_text("{\n"+",\n".join(f'  "{k}": '+json.dumps(v) for k,v in sorted(refs.items()))+"\n}\n")
