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

[AzanAir vs. Diyanet — Prayer Time Comparison by Continent](../site/accuracy.html) shows the current comparison and earlier studies.

* The current study uses 749 catalog points and the separate Leningrad
  Kirovsk reference. See [world coverage](world-coverage.md). In the
  2027 raw comparison, 163 partial-calendar days are excluded.
* The historical 305-place comparison pools the original 78 raw city rows and 227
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

The canonical site is https://docs.azanair.com/. Cloudflare builds and publishes
from `main` after verification. See [deployment instructions](../RELEASING.md#documentation-hosting).
Set `DOCS_BASE` only to preview alternate metadata in a separate checkout.

### Before publishing either library

- Compare both changelogs with the bilingual summaries in status.js. Check
  home, navigation, package versions, download URLs and tagged API source
  lines. Exercise the calculator and its copied example with new options.
- Review map, catalog, guide, method pages and examples against the release.
  Rebuild generated assets, metadata and search. Check every route in both
  languages at mobile and laptop widths.
- For a new calendar study, replay each policy with the tagged library and
  catalog. Count six readings per available day using absolute circular
  clock differences. Update only grouped totals in world.js and their tests.
  Verify both accuracy and Diyanet pages, retain earlier study labels and
  document missing days and location ambiguities. Keep raw calendars private.
- Run npm run check, review the generated diff, then verify the deployed
  version.json commit and the changed pages after an authorized docs push.
