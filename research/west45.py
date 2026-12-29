"""Private CIL 2026–27 extracts with an independent check of 18° solar dawn."""
from pathlib import Path
from datetime import datetime,timezone
from zoneinfo import ZoneInfo
from calendar import monthrange
import pymupdf, ephem, re, json, hashlib
root=Path("test-data/private/swarm/west45")
points={x["id"]:x for x in json.load(open("../location-catalog/locations.json"))}
sheets=[
 ("porto","HTB7Q","ce864a09c8f8b9f7525ca04b90ae5124356ea7791145ae10cbcc9ed418246788"),
 ("faro","S92GG","0088f8fb5f3cb5bbbe22967d605ec8ea4fb31424ff2c9666d74762b9b80efb0f"),
 ("funchal","C7WAM","84e83623356837acb3e5e521f31434bc08328f899486dd94003d18998ab6e694"),
 ("pdelgada","R6JP5","e65c124e08f3aab89b7487a805d5aaba0d85fa6903ad676bf5dae038971b8111")]
sheets.extend([
 ("porto26","HTB7Q","13db53d9d7af2617e607946b58e6707c5c836375820cfe8e0eb4508f5ae45110"),
 ("faro26","S92GG","34991eaa5c7f03dc1506e9b16e9668bc935b26a7a919290d14410cc1e79aa670"),
 ("funchal26","C7WAM","09328a4f879c858fa0f95af5c444b1043fc3dc5a8ec0a61c97228f9ee7097bce"),
 ("pdelgada26","R6JP5","bff28c49e4b54d9b378efdfa20c238c516247f23133f9bf25741e4810c559a24")])
months='jan fev mar abr mai jun jul ago set out nov dez'.split()
rows=[]
for slug,key,digest in sheets:
    year=2026 if slug.endswith("26") else 2027
    p=points[key]
    obs=ephem.Observer()
    obs.lat=str(p["latitude"])
    obs.lon=str(p["longitude"])
    obs.horizon="-18"
    obs.pressure=0
    sun=ephem.Sun()
    zone=ZoneInfo(p["timezone"])
    file=root/(slug+".pdf")
    assert hashlib.sha256(file.read_bytes()).hexdigest()==digest
    with pymupdf.open(file) as doc:
        assert len(doc)==12
        for m,page in enumerate(doc,1):
            text=page.get_text(sort=True)
            assert text.strip().startswith(months[m-1]+"/"+str(year)[-2:])
            assert p["city"].split(" ·")[0].upper() in text.splitlines()[0]
            assert "(01:20)" in text and "Zawal" in text and "Zuhr" in text
            lines=[s for s in text.splitlines() if re.match(r'^\s*\d+\s+\S+\s*\|',s)]
            assert len(lines)==monthrange(year,m)[1],(key,m,len(lines))
            for day,line in enumerate(lines,1):
                start=datetime(year,m,day)
                assert int(line.split()[0])==day and start.strftime('%a').upper() in line
                values=re.findall(r'\b(\d\d):(\d\d)\b',line)
                assert len(values)==8 or (len(values)==9 and 'às' in line)
                times=[60*int(h)+int(v) for h,v in values[:8]]
                assert times[3]-times[2]==5 and times[7]-times[5]==77,(key,start,times)
                local=obs.next_rising(sun,start=ephem.Date(start),use_center=True).datetime().replace(tzinfo=timezone.utc).astimezone(zone)
                assert start.date()==local.date()
                dawn=(local.replace(tzinfo=None)-start).total_seconds()/60
                rows.append([key,start.date().isoformat(),[times[i] for i in [0,1,3,4,5,7]],round(dawn,6)])
assert len(rows)==2920
data=json.dumps(rows,separators=(',',':'))+"\n"
(root/'west.json').write_text(data)
print(hashlib.sha256(data.encode()).hexdigest())
