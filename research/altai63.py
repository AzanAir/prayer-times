"""Compile the pinned IANA asia file in a temporary directory, independent of OS zone data."""
import datetime as dt
import hashlib
import json
from pathlib import Path
import subprocess
import tarfile
import tempfile
from zoneinfo import ZoneInfo

folder = Path("test-data/private/swarm/altai63")
archive = folder/"latest.tar.gz"
digest = hashlib.sha256(archive.read_bytes()).hexdigest()
assert digest == "01b4a91cec5167ed48c11e8ab78f2048cead78ce94b0cafcad0ae8c5a3044d3d"
with tarfile.open(archive, "r:gz") as tz:
    release = tz.extractfile("version").read().decode().strip()
    assert release == "2026f"
    for tab in ("zone.tab","zone1970.tab"):
        mn = [r.split("\t") for r in tz.extractfile(tab).read().decode().splitlines() if r.startswith("MN\t")]
        assert {r[2]:r[3].replace("Olgii","Ölgii") for r in mn} == {"Asia/Ulaanbaatar":"most of Mongolia","Asia/Hovd":"Bayan-Ölgii, Hovd, Uvs"}
    asia = tz.extractfile("asia").read()
with tempfile.TemporaryDirectory() as loc:
    src = Path(loc)/"asia.txt"
    src.write_bytes(asia)
    subprocess.run(["zic","-d",loc,str(src)],check=True)
    offsets = {}
    for _,_,zone,_ in mn:
        with (Path(loc)/zone).open("rb") as f:
            z = ZoneInfo.from_file(f,key=zone)
        offsets[zone] = {}
        for year in (2017,2025,2026,2027):
            t = dt.datetime(year,1,1,tzinfo=dt.timezone.utc)
            counts = {}
            while t.year == year:
                off = int(t.astimezone(z).utcoffset().total_seconds()//60)
                counts[off] = counts.get(off,0)+1
                t += dt.timedelta(hours=1)
            offsets[zone][year] = counts
(folder/"compiled.json").write_text(json.dumps(dict(digest=digest,release=release,offsets=offsets)))
