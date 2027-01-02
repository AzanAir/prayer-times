"""Audit generated tiles by winding number and parametric line clipping."""
import json,re
from pathlib import Path
root=Path("test-data/private/swarm")
def features(path):
    return json.loads((root/path).read_text())["features"]
def rings(feature):
    g=feature["geometry"]
    polys=g["coordinates"] if g["type"]=="MultiPolygon" else [g["coordinates"]]
    return [ring for polygon in polys for ring in polygon]
def clipped(a,b,x,y):
    low,high=0,1
    for p,q,c in zip(a,b,(x,y)):
        if p==q:
            if abs(p-c)>.00225:
                return False
            continue
        u,v=sorted(((c-.00225-p)/(q-p),(c+.00225-p)/(q-p)))
        low,high=max(low,u),min(high,v)
        if low>high:
            return False
    return True
def check(shape,x,y):
    count=0
    for ring in shape:
        winding=0
        for a,b in zip(ring,ring[1:]):
            if max(a[1],b[1])<y-.00225 or min(a[1],b[1])>y+.00225:
                continue
            assert not clipped(a,b,x,y)
            cross=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0])
            if a[1]<=y<b[1] and cross>0:
                winding+=1
            if b[1]<=y<a[1] and cross<0:
                winding-=1
        count+=int(winding!=0)
    assert count==1
shapes={}
for n,code,name in [(1,"0302","KTN-kota-bharu"),(2,"0311","KTN-jeli")]:
    shapes[n]=[rings(next(f for f in features("kelantan61/districts.geojson") if f["properties"]["kod_daerah"]==code)),
               rings(next(f for f in features("paired6/district.json") if f["id"]==name))]
def cells(path):
    result={}
    for row in re.findall(r"^  (\[[0-9,]+\]),$",Path(path).read_text(),re.M):
        y,left,right,n=json.loads(row)
        for x in range(left,right+1):
            assert (x,y) not in result
            result[x,y]=n
    return result
old={(x,y):n for y,left,right,n in json.loads(Path("research/kelantan-grid91.json").read_text()) for x in range(left,right+1)}
new=cells("src/kelantan-grid.ts")
assert len(old)==4919
for (x,y),n in old.items():
    for dx in (0,1):
        for dy in (0,1):
            assert new[x*2+dx,y*2+dy]==n
counts=[0,0]
for (x,y),n in new.items():
    for shape in shapes[n]:
        check(shape,(x+.5)/400,(y+.5)/400)
    counts[n-1]+=1
assert counts==[4674,15656]
print(counts,len(new)-4*len(old))
