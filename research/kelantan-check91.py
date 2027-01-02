"""Audit generated tiles by winding number and parametric line clipping."""
import json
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
            if abs(p-c)>.0035:
                return False
            continue
        u,v=sorted(((c-.0035-p)/(q-p),(c+.0035-p)/(q-p)))
        low,high=max(low,u),min(high,v)
        if low>high:
            return False
    return True
def check(shape,x,y):
    count=0
    for ring in shape:
        winding=0
        for a,b in zip(ring,ring[1:]):
            if max(a[1],b[1])<y-.0035 or min(a[1],b[1])>y+.0035:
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
counts=[0,0]
for y,left,right,n in json.loads(Path("research/kelantan-grid91.json").read_text()):
    for x in range(left,right+1):
        for shape in shapes[n]:
            check(shape,(x+.5)/200,(y+.5)/200)
        counts[n-1]+=1
assert counts==[1107,3812]
print(counts)
