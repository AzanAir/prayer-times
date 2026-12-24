# AzanAir documentation

The static site in this repository covers Prayer Times and Location Catalog. Run
`npm ci --ignore-scripts` and `npm run check` with Node 24. Open
[the homepage](../site/index.html) locally. Keep script and data files next
to the HTML files. No API credentials, tile provider or server are needed.

- [Libraries](../site/libraries.html) has JavaScript and TypeScript examples.
- [Map](../site/map.html) and [comparison](../site/compare.html) use a
  reviewed catalog snapshot with five-character IDs and IANA zones.
- [Monthly charts](../site/diyanet/chart.html) use derived monthly counts
  and absolute differences for the [2027 study](annual-2027.md). Each
  aligned reading differs by at most one minute, so total absolute minutes
  equal nonmatches in that view only. Raw nonmatches are stored separately.
- [Limitations and versions](../site/status.html) describe the GitHub releases.

## Updating the map

With a sibling location-catalog checkout and the [Natural Earth 5.1.2 map units](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_admin_0_map_units.geojson) saved locally,
run `node research/atlas.mjs units.geojson` from the prayer-times root. Check the output
diff and run `npm test`. The normal site build uses the checked-in snapshot
so a standalone checkout works. Do not use simplified display geometry
for point-in-polygon queries. The map uses adapted
[GeoNames](https://www.geonames.org/) data under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
and simplified [Natural Earth](https://www.naturalearthdata.com/) public-domain map units.

## Release scope

The site includes the full public location catalog. Review catalog
disclosure and package versions before deploying any Pages changes.
Neither the map nor study snapshots are included in the prayer-times npm package.

## Calendar agreement and coverage

[AzanAir vs. Diyanet — Prayer Time Comparison by Continent](../site/accuracy.html) separates three questions.

* The 305-place comparison pools the original 78 raw city rows and 227
  additional successful estimates. The original adjusted sample remains
  selectable. Each sample has a raw view and a local-clock view marked ¹.
  See [clock evidence](profile-trial.md#clock-review) for the applicable records.
* A separate 183-place analysis uses the fixed 18°/17° solar model where
  the experimental method has no supported profile. It does not contribute
  to the 305-place total. Neither sample is a random population survey.
* The full-catalog check requires strictly increasing UTC minutes across
  all days, including overnight, with local noon on the requested date.
  An empty sample has no measurable agreement rate.

After building, regenerate coverage with a matching catalog snapshot.

```sh
node research/catalog-year.mjs 2027 year.json ../location-catalog/locations.json
node research/continents.mjs year.json ../location-catalog/locations.json
```

The raw calendars remain outside the repository. To replay the additional
study, prepare a JSON array with one object per eligible location. Each
object contains its five-character catalog `id` and a `days` array of 365
rows in order. Each row starts with an ISO date followed by six local
HH:mm strings from fajr through isha. Match only unique city records,
exclude the initial study and validate the year before replay. Of 447
mapped files, 35 failed to produce complete schedules, one had invalid
times and one covered 2026. The retained 410 files must be complete.
The difference is the shorter distance around a 24-hour clock, in minutes.
This comparison does not test day offsets. Retain the coverage test too.

```sh
node research/supplement.mjs /path/to/normalized.json ../location-catalog/locations.json replay.js
cmp replay.js site/supplement.js
```

## Site maintenance

Search runs locally with Ctrl or Command + K. The theme follows the system
until the visitor selects a preference. Rebuild the search index, sitemap,
canonical links and social tags with `npm run build:site`. Capture
[the share card](share.html) at 1200 by 630 CSS pixels at scale 1 for
`site/share.png`. Verify links to source files against the target branches.

The default URL is the GitHub Pages project path. Preview a future domain
in a separate checkout with `DOCS_BASE=https://docs.azanair.com/ npm run build:site`.
This sets metadata only. Switch it for publication only after the domain,
HTTPS and Pages configuration are ready.
