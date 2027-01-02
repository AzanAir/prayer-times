"""Read the point-only OCHA Somalia 2022 settlement file without extracting the ZIP."""
import hashlib
import json
from pathlib import Path
from struct import unpack_from
import zipfile

src = Path("test-data/private/swarm/hargeisa63/settlements.zip")
assert hashlib.sha256(src.read_bytes()).hexdigest() == "4f4db9ed4ac2e2a3116bcaac49764d3ca5f967020a97a33a2c1db1f19045fec3"
with zipfile.ZipFile(src) as z:
    assert b'GCS_WGS_1984' in z.read('som_settlements_2022.prj')
    d = z.read('som_settlements_2022.dbf')
    p = z.read('som_settlements_2022.shp')
n, offset, width = unpack_from('<IHH', d, 4)
assert n == 11283 and len(p) == 100 + n * 28
cols = {}
start = 1
for i in range(32, offset-1, 32):
    key = d[i:i+11].strip(b'\x00').decode()
    cols[key] = slice(start, start + d[i+16])
    start += d[i+16]
assert start == width
out = []
for i in range(n):
    row = d[offset + i * width: offset + (i+1)*width]
    assert row[:1] == b" "
    assert unpack_from(">II",p,100+i*28) == (i+1,10)
    kind, lon, lat = unpack_from("<Idd",p,108+i*28)
    assert kind == 1
    def cell(col):
        return row[cols[col]].strip().decode('utf-8','replace')
    out.append(dict(name=cell("SETTLEMENT"),alias=cell("ALT_NAME"),district=cell("DIST_NAME"),lat=lat,lon=lon,source=cell("SOURCE")))
print(json.dumps(out))
