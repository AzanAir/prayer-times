"""Independent, airless local transit and -50 arcminute sunset. UTC minutes since epoch."""
import hashlib, json, sys
from pathlib import Path
import numpy as np
from skyfield.api import load,load_file,wgs84
kernel=Path(sys.argv[1])
assert hashlib.sha256(kernel.read_bytes()).hexdigest()=="a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc"
eph=load_file(str(kernel))
ts=load.timescale(builtin=True)
start=ts.utc(2026,1,np.arange(1,1827))
output={}
extra="--extra99" in sys.argv
new="--extra112" in sys.argv
assert not (extra and new)
ids={"DRCYF","LUCDZ","VBB49"} if new else {"BJU89","A9PTY","5ACS4"}
points=([p for p in json.loads(Path("../location-catalog/locations.json").read_text()) if p["id"] in ids]
        if extra or new else json.loads(Path("site/calendar/review/moon60.json").read_text())["records"])
for p in points:
    if p["id"] in output: continue
    lon=p["longitude"]
    observer=eph["earth"]+wgs84.latlon(p["latitude"],lon)
    def crossing(lo,hi,before):
        for _ in range(19):
            mid=(lo+hi)/2
            mask=before(observer.at(start+mid/1440).observe(eph["sun"]).apparent())
            lo,hi=np.where(mask,mid,lo),np.where(mask,hi,mid)
        return (lo+hi)/2
    midday=720-4*lon
    noon=crossing(midday-30,midday+30,lambda s:s.hadec()[0].hours<0)
    sunset=crossing(noon,noon+700,lambda s:s.altaz()[0].degrees>-50/60)
    assert np.all(sunset-noon<699)
    first=np.datetime64("2026-01-01T00:00","m").astype(int)+np.arange(1826)*1440
    output[p["id"]]=np.array([first+np.floor(noon+5.5),first+np.floor(sunset+3.5)]).astype(int).T.tolist()
Path("test-data/private/swarm", "moon112" if new else "moon99" if extra else "moon88", "de421.json").write_text(json.dumps(output))
