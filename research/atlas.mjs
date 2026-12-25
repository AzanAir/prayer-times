// Run explicitly with a sibling catalog checkout and Natural Earth GeoJSON. Generated assets are limited to the map page.
import { readFileSync, writeFileSync } from "node:fs";
import { createCountryLookup, locations } from "../../location-catalog/index.mjs";
import translations from "../../location-catalog/translations.json" with {type:"json"};
import latin from "../../location-catalog/latin.json" with {type:"json"};
import aliases from "../../location-catalog/search-aliases.json" with {type:"json"};
const names = Object.fromEntries([...new Set([...Object.keys(translations),...Object.keys(aliases),...Object.keys(latin)])]
  .map(id=>[id,[...Object.values(translations[id] ?? {}),aliases[id],latin[id]].filter(Boolean).join(" ")]));
const map = JSON.parse(readFileSync(process.argv[2],"utf8"));
const lookup = createCountryLookup(locations);
const points = locations.map(({id, city, countryCode, latitude, longitude, timezone})=>{
  if(lookup(latitude,longitude)!==countryCode) throw Error(id);
  return [id,city,countryCode,latitude,longitude,timezone];
});
// Simplified coastline for display only. Never use these paths for spatial queries.
function simplify(ring) {
  const values = [];
  let last;
  for (const [x,y] of ring) {
    if(last && Math.hypot(last[0]-x,last[1]-y)<0.32) continue;
    values.push(Math.round((x+180)*10)+","+Math.round((90-y)*10));
    last = [x,y];
  }
  return values.length>2 ? "M"+values.join(" ")+"Z" : "";
}
const shapes=map.features.filter(f=>/^[A-Z]{2}$/.test(f.properties.ISO_A2_EH)).map(({geometry})=>{
  const polygons=geometry.type==="Polygon"?[geometry.coordinates]:geometry.coordinates;
  return polygons.flatMap(poly=>poly.map(simplify)).join("");
});
if(shapes.length!==282)throw Error("Unexpected map snapshot");
const raw = JSON.stringify({points,shapes,names});
writeFileSync(new URL("../site/atlas.js",import.meta.url),
  "// GeoNames CC BY 4.0 • Natural Earth public domain • see map credits\nconst atlas = "+raw+";\n");
