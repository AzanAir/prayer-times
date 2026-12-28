"""Cross-check dated UTC events independently using PyEphem. No calendar times are distributed."""
import collections
import datetime as dt
import json
import math
import pathlib
import sys
import zoneinfo

import ephem

assert ephem.__version__ == '4.2.1'
inputs = pathlib.Path(sys.argv[1])
output = pathlib.Path(__file__).resolve().parents[1]/'site/calendar/review'
# Explicit conventions rather than reading the package's parameters.
# Negative evening numbers are fixed minutes from sunset.
rules = dict(mwl=(18,17), isna=(15,15), egypt=(19.5,17.5), karachi=(18,18),
             tehran=(17.7,14), gulf=(19.5,-90), kuwait=(18,17.5), qatar=(18,-90),
             singapore=(20,18), france=(12,12), russia=(16,15), dubai=(18.2,18.2),
             jakim=(18,18), tunisia=(18,18), algeria=(18,17), kemenag=(20,18),
             morocco=(19,17), portugal=(18,-80), jordan=(18,18))
rules['umm-al-qura'] = (18.5,-90)
margins = dict(tunisia=(0,0,7,0,2,0), algeria=(0,0,0,0,3,0), dubai=(0,-3,3,0,3,0), jakim=(0,0,1,0,0,0),
               kemenag=(2,-2,2,2,2,2), morocco=(0,-2,5,0,5,0),
               portugal=(0,0,5,0,3,0), jordan=(0,0,0,0,5,0),
               diyanet=(0,-7,5,4,7,0))
observer = ephem.Observer()
observer.pressure = 0
sun = ephem.Sun()


def geometry(row, method):
    lat,lon = row['lat'],row['lon']
    observer.lat,observer.lon = str(lat),str(lon)
    start = ephem.Date(row['date'].replace('-', '/'))
    transit = observer.next_transit(sun, start=start-lon/360)
    observer.date = transit
    sun.compute(observer)
    shadow = math.degrees(math.atan(1/((2 if method=='karachi' else 1)+1/math.tan(sun.alt)))) if sun.alt>0 else 0
    def cross(angle,pm):
        observer.horizon = str(-angle)
        function = observer.next_setting if pm else observer.previous_rising
        try:
            t = function(sun,start=transit,use_center=True)
        except (ephem.AlwaysUpError,ephem.NeverUpError):
            return None
        return 1440*(t-start) if abs(t-transit)<0.51 else None
    if method=='diyanet':
        morning,evening = 18,17 if row['country']=='TR' else 16
    else:
        morning,evening = rules[method]
    sunset = cross(50/60,True)
    isha = cross(evening,True) if evening>0 else None if sunset is None else sunset-evening
    raw = [cross(morning,False),cross(50/60,False),1440*(transit-start),
           cross(-shadow,True) if shadow>16/60 else None,
           cross(4.5,True) if method=='tehran' else sunset,isha]
    def rnd(t,k):
        if method in ('kemenag','jakim'):
            return math.floor(t) if k==1 else math.ceil(t)
        return math.floor(t+0.5)
    return [None if t is None else rnd(t,k)+margin for k,(t,margin) in
            enumerate(zip(raw,margins.get(method,(0,)*6)))]


def counters():
    return dict(days=0,compared=0,exact=0,within=0,complete=0,completeWithin=0,
                modelled=0,geometryWithin=0,unavailable=0,estimated=0,disjoint=0,
                events=[[0,0,0,0,0,0] for _ in range(6)])


def process(method):
    subsets = collections.defaultdict(counters)
    sites = collections.defaultdict(set)
    zones = collections.Counter()
    for line in (inputs/(method+'.jsonl')).open():
        row = json.loads(line)
        ds = row['diff']
        tr = method=='diyanet'
        if tr and row['country'] not in ('TR','DE'):
            if all(abs(abs(d)-60)<=1 for d in ds) and len({d>0 for d in ds})==1:
                midnight = dt.datetime.fromisoformat(row['date']).replace(tzinfo=dt.timezone.utc)
                zone = zoneinfo.ZoneInfo(row['tz'])
                instant = midnight+dt.timedelta(minutes=row['utc'][2])
                local = instant.astimezone(zone)
                if local.date()==midnight.date() and abs(geometry(row,method)[2]-row['utc'][2])<=1:
                    zones[row['tz']] += 1
            continue
        model = geometry(row,method)
        groups = ['sample'] + ([row['country']] if tr else [])
        for group in groups:
            c = subsets[group]
            sites[group].add(row['id'])
            c['days']+=1
            if None not in ds:
                c['complete']+=1
                c['completeWithin']+=int(all(abs(x)<=1 for x in ds))
            for i,v in enumerate(ds):
                if v is None:
                    continue
                e = c['events'][i]
                c['compared']+=1
                c['exact']+=int(v==0)
                c['within']+=int(abs(v)<=1)
                e[0]+=1
                e[1]+=int(abs(v)<=1)
                if (not tr and row['estimated'][i]) or (tr and row['country']=='DE' and i in (0,5)):
                    c['estimated']+=1
                    continue
                if model[i] is None:
                    c['unavailable']+=1
                    continue
                error = row['utc'][i]-model[i]
                e[2]+=1
                e[3]+=int(abs(error)<=1)
                c['modelled']+=1
                c['geometryWithin']+=int(abs(error)<=1)
                if abs(error)<=1 and abs(v-error)>2:
                    c['disjoint']+=1
                    e[4]+=1
                if abs(error)<=1 and abs(v)>1:
                    e[5]+=1
    for group,c in subsets.items():
        c['locations']=len(sites[group])
        c['needed']=math.ceil(c['compared']*.99)
        c['ceiling']=c['compared']-c['disjoint']
    result = dict(method=method,**subsets)
    if tr:
        result['clockPatternDays']=dict(sorted(zones.items()))
    (output/(method+'.json')).write_text(json.dumps(result,indent=2)+'\n')
    c=subsets['sample']
    print(method, c['within'],c['compared'],c['completeWithin'],c['geometryWithin'],c['modelled'],c['disjoint'],flush=True)


def shadow_control():
    checks = collections.defaultdict(collections.Counter)
    for row in json.loads((inputs/"shadow.json").read_text()):
        method = row["method"]
        model = geometry(row, method)[3]
        c = checks[method]
        c["compared"] += 1
        if model is not None:
            c["local"] += int(abs(model-row["utc"])<=1)
            c["other"] += int(abs(model-row["utc"]+row["d"])<=1)
    (output/"shadow.json").write_text(json.dumps(checks,indent=2)+"\n")


if len(sys.argv)==2:
    shadow_control()

for name in sys.argv[2:] or ['diyanet',*rules]:
    process(name)
