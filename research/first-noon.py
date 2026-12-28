"""Reconstruct the archive display clock from one noon. No change to civil time."""
import datetime as dt
import json
from pathlib import Path
import re
import sys
from zoneinfo import ZoneInfo
import ephem

assert ephem.__version__ == "4.2.1"
archive,catalog,diagnostics=map(Path,sys.argv[1:])
root=Path(__file__).resolve().parent
assert Path("/usr/share/zoneinfo/+VERSION").read_text().strip()=="2026f"
points={p["id"]:p for p in json.loads(catalog.read_text())}
regions={code:r for r,codes in re.findall(r'  (AS|OC):"([A-Z ]+)"',(root/'continent-groups.mjs').read_text()) for code in codes.split()}
dates=[dt.date(2027,1,1)+dt.timedelta(days=i) for i in range(365)]
sydney=ZoneInfo("Australia/Sydney")
def seasonal(date):
    return int(dt.datetime.combine(date,dt.time(12),sydney).dst().total_seconds()/60)
assert [d.isoformat() for d in dates[1:] if seasonal(d)!=seasonal(d-dt.timedelta(days=1))]==["2027-04-04","2027-10-03"]
def anchor(p,clock,day):
    """Only the specified Dhuhr is accessible when assigning the clock model."""
    zone=ZoneInfo(p["timezone"])
    o=ephem.Observer()
    o.lat,o.lon,o.pressure=str(p["latitude"]),str(p["longitude"]),0
    start=dt.datetime.combine(day,dt.time(),zone).astimezone(dt.timezone.utc)
    t=o.next_transit(ephem.Sun(),start=ephem.Date(start)).datetime().replace(tzinfo=dt.timezone.utc).astimezone(zone)
    assert t.date()==day
    h,m=map(int,clock.split(":"))
    delta=h*60+m-(t.hour*60+t.minute+t.second/60+t.microsecond/60000000+5)
    return 60 if abs(delta-60)<=1.5 else -60 if abs(delta+60)<=1.5 else 0
refs={}
for path in ("docs-next/controls","docs-next/valid","annual103/prior184","annual103/annual","annual103/quarantine/nuuk-partial","polar2027/annual"):
    for row in json.loads((archive/(path+".json")).read_text()):
        key=row["id"]
        if points[key]["countryCode"] in regions:
            assert refs.setdefault(key,row["days"])==row["days"]
assert len(refs)==272
models={}
for key,rows in refs.items():
    p=points[key]
    assert len(rows)==365 and rows[0][0]=="2027-01-01"
    shift=anchor(p,rows[0][3],dates[0])
    # June and July are outside the NSW summer. Do not select a site by name or zone.
    models[key]=(shift,p["countryCode"]=="AU" and shift==60)
july=dates.index(dt.date(2027,7,1))
summer_check={key:anchor(points[key],rows[july][3],dates[july]) for key,rows in refs.items()}
def comparison():
    return dict(days=0,pairs=[0]*4,spread=[0]*4,july=[[0]*6 for _ in range(4)],
                january=[[0]*6 for _ in range(4)],permanent=[[0]*6 for _ in range(4)])
checks={r:comparison() for r in ("AS","OC")}
def empty():
    return dict(days=0,shifted=0,**{k:[[0]*6 for _ in range(4)] for k in ("raw","fixed","trial","loss")})
summary={r:empty() for r in ("AS","OC")}
sites={k:empty() for k in refs}
season=[seasonal(date) for date in dates]
with diagnostics.open() as f:
    for line in f:
        row=json.loads(line)
        key=row["id"]
        if key not in refs:continue
        point=points[key]
        region=regions[point["countryCode"]]
        assert [row[k] for k in ("lat","lon","tz")]==[point[k] for k in ("latitude","longitude","timezone")]
        if row["date"]=="2027-01-01":continue
        site=sites[key]
        i=site["days"]+1
        date=dates[i]
        assert date.isoformat()==row["date"]==refs[key][i][0]
        fixed,au=models[key]
        shift=season[i] if au else fixed
        zone=ZoneInfo(row["tz"])
        # Verify the original six printed fields against their signed differences.
        for j,(utc,diff,printed) in enumerate(zip(row["utc"],row["diff"],refs[key][i][1:],strict=True)):
            t=(dt.datetime.combine(date,dt.time(),dt.timezone.utc)+dt.timedelta(minutes=utc)).astimezone(zone)
            h,m=map(int,printed.split(":"))
            assert (t.hour*60+t.minute-h*60-m-diff)%1440==0
        # Compare both choices on identical dates, without either noon observation.
        if i!=july:
            c=checks[region]
            c["days"]+=1
            errors=row["diff"]
            for k in range(4):
                # Hour-invariant intervals. A single translation can put all
                # clocks inside ±k iff their signed differences span at most 2k.
                c["spread"][k]+=max(errors)-min(errors)<=2*k
                c["pairs"][k]+=sum(abs(a-b)<=k for j,a in enumerate(errors) for b in errors[:j])
                for j,diff in enumerate(errors):
                    c["july"][k][j]+=abs(diff+summer_check[key])<=k
                    c["january"][k][j]+=abs(diff+shift)<=k
                    c["permanent"][k][j]+=abs(diff+fixed)<=k
        for bucket in (site,summary[region]):
            bucket["days"]+=1
            bucket["shifted"]+=int(bool(shift))
            for j,diff in enumerate(row["diff"]):
                for k in range(4):
                    ok=abs(diff)<=k
                    trial=abs(diff+shift)<=k
                    bucket["raw"][k][j]+=ok
                    bucket["fixed"][k][j]+=abs(diff+fixed)<=k
                    bucket["trial"][k][j]+=trial
                    bucket["loss"][k][j]+=ok and not trial
for key,r in sites.items():
    assert r["days"]==364
    r["id"]=key
    r["region"]=regions[points[key]["countryCode"]]
    r["offset"],r["seasonal"]=models[key]
for k,r in summary.items():
    print(k,r["days"],r["shifted"],r["raw"][3],r["fixed"][3],r["trial"][3],r["loss"][3])
    print("strict",r["trial"][1],r["loss"][1])
out=dict(summary=summary,checks=checks,sites=[
    dict(id=r["id"],region=r["region"],january=r["offset"],july=summer_check[r["id"]],
         seasonal=r["seasonal"],shifted=r["shifted"],remaining=[[364-n for n in events] for events in r["trial"]])
    for r in sites.values() if r["offset"] or summer_check[r["id"]] or min(r["trial"][3])<364])
(root/"../site/calendar/review/first-noon.json").write_text(json.dumps(out,indent=2)+"\n")
