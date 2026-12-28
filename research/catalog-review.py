"""Refresh the catalog review from a local checkout, without network access."""
import csv
import json
import subprocess
import sys
from pathlib import Path

catalog = Path(sys.argv[1])
site = Path(__file__).resolve().parents[1] / "site"

def release(tag):
    data = subprocess.check_output(["git", "show", tag+":locations.json"], cwd=catalog)
    return {row["id"]: row for row in json.loads(data)}

def review(file):
    with (catalog/"research"/file).open() as stream:
        return {r["id"]: r for r in csv.DictReader(stream)}

old = release("v1.1.0")
first = release("v1.0.0")
assert first.keys() < old.keys() and old.keys()-first.keys() == {"KVNCX"}
assert all(old[k] == v for k,v in first.items())
audit = review("point-audit.csv")
distances = review("distance-review.csv")
assert len(distances) == 67
coords = review("coordinate-review.csv")
notes = review("name-review.csv")
translations = json.loads((catalog/"translations.json").read_text())
previous = release("v1.2.0")
with (catalog/"research/names-1.3.csv").open() as stream:
    names = {r["location_id"]: r for r in csv.DictReader(stream)}
# Keep the 1.2 evidence checks above independent of subsequent point changes.
revised = {
    "WP2YG": [67.28267, 14.37513],
    "3EBFT": [68.96778, 33.09922],
    "3Y23L": [47.60621, -122.33207],
    "NJCPV": [68.79833, 16.54165],
    "ERCVS": [66.10856, 28.17186],
    "NU4FZ": [-7.75854, 147.59593],
    "QWGZH": [1.28967, 103.85007],
    "QXCX7": [49.04839, 8.9975],
}
web = review("web-point-corrections.csv")
assert len(web) == 11
rows = []
for current in json.loads((catalog/"locations.json").read_text()):
    k = current["id"]
    r = previous[k]
    b, a = old[k], audit[k]
    assert r["countryCode"] == b["countryCode"] == a["country"]
    assert a["name"] == r["city"] and a["zone"] == r["timezone"] and a["old_zone"] == b["timezone"]
    xy = [r["latitude"], r["longitude"]]
    prev = [b["latitude"], b["longitude"]]
    assert xy == [float(a["latitude"]),float(a["longitude"])]
    assert (prev != xy) == (k in coords)
    point = coords.get(k,{})
    if point:
        assert xy == [float(point["candidate_"+field]) for field in ("latitude","longitude")]
        assert prev == [float(point["previous_"+field]) for field in ("latitude","longitude")]
    sources = []
    check = distances.get(k)
    if check:
        assert xy == [float(check["latitude"]),float(check["longitude"])]
        assert prev == [float(check["old_lat"]),float(check["old_lon"])]
        assert (xy != prev) == (check["decision"] == "corrected")
        sources.append(check["check_source"])
    if a["geonames_id"] and not check:
        sources.append("https://www.geonames.org/"+a["geonames_id"]+"/")
    for record in [point,notes.get(k,{})]:
        for field in ["point_source","supporting_source","additional_source","follow_up_source","geonames_source"]:
            url = record.get(field)
            if url and url.startswith("https://") and url not in sources:
                sources.append(url)
    name = names[k]
    assert current["city"].split(" · ")[0] == name["local"]
    assert current["countryCode"] == r["countryCode"]
    if k == "5RGVA":
        xy = [43.97549, 76.33596]
        assert current["timezone"] == "Asia/Almaty" and not int(a["changed_days_2027"])
        sources = []
    else:
        assert current["timezone"] == r["timezone"]
    if k in revised:
        xy = revised[k]
        sources = ["https://github.com/AzanAir/location-catalog/blob/main/LOCATION-REVIEW.md"]
    if k in web:
        correction = web[k]
        assert xy == [float(correction[key]) for key in ("old_lat","old_lon")]
        xy = [float(correction[key]) for key in ("latitude","longitude")]
    assert xy == [current["latitude"], current["longitude"]]
    if name["geonames"]:
        sources.append("https://www.geonames.org/"+name["geonames"]+"/")
    if name["reference"].startswith("https://"):
        sources.append(name["reference"])
    if name["wikidata"]:
        sources.append("https://www.wikidata.org/wiki/"+name["wikidata"])
    if k in web:
        sources = [web[k][key] for key in ("point_source","check_source","context")]
    sources = list(dict.fromkeys(sources))
    assert sources

    rows.append(dict(id=k,code=a["country"],label=current["city"],latin=name["latin"],prior=r["city"] if current["city"]!=r["city"] else None,old=b["city"],xy=xy,
                     prev=prev if prev!=xy else None,zone=current["timezone"],was=a["old_zone"],
                     days=int(a["changed_days_2027"]),kind=a["name_evidence"],
                     distance=float(a["km"]) if a["km"] else None,
                     translations=translations.get(k,{}),sources=sources,
                     initialKm=float(check["initial_km"]) if check else None))
assert len(rows) == len(audit) == len(old) == 8490
assert {row["id"] for row in rows} == set(old)
out = "const catalogReview = [\n" + ",\n".join(json.dumps(r,ensure_ascii=False,separators=(",",":")) for r in rows) + "\n];\n"
(site/"catalog-data.js").write_text(out)
