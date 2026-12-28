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

[Calendar comparisons](../site/accuracy.html) covers 21 standard profiles and the experimental Diyanet profile. See the [replay guide](calendar-audit.md) for private inputs and signed differences. The [Diyanet section](../site/accuracy.html#world) retains the continental breakdown and earlier studies.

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

## Bilingual method studies

Each standard profile and the experimental Diyanet page share the
[article renderer](studies.mjs). Edit the matching JSON file under
`site/studies`. The two language fields on each source describe what that
source supports and where its evidence ends. Distinguish published times,
religious decisions, scientific observations and program defaults. Keep the
original title, responsible author, publication year when known and a direct
URL. Record a DOI when verified. A software preset does not establish an
institution's current practice.

Run `npm run build:site` before `npm test`. The build embeds both versions
of the paper and generates a daily CSV for each profile. Each profile pairs a regional example from
`research/study-points.json` with Oslo. Shared astronomy references belong
in the methods index. Cite each authority and its scope in the article. Epoch minutes are UTC and intervals use the
rounded events. The range describes variation within a year, without an
observational accuracy claim. The experimental estimator marks all events
as estimates. The shared sample uses standard Asr and a fixed false Ramadan
flag for ordinary profiles to isolate the base rule. Inspect citations,
translation, CSV and implementation tag on each version change. Treat the
bibliography as a narrative review and keep the peer-review status explicit.

## Southeast Asian timetable replay

After building, run `node research/sea-timetables.mjs DIRECTORY` with the
original [locations.csv](https://github.com/batoulapps/Adhan/blob/3636315555304e133e0c7d110974f2a4156284a3/References/Malaysia/locations.csv),
[published.csv](https://github.com/batoulapps/Adhan/blob/3636315555304e133e0c7d110974f2a4156284a3/References/Malaysia/published.csv)
and [Jakarta-Indonesia.json](https://github.com/batoulapps/adhan-testdata/blob/9d68d1ae5b7f57a2648fb631801146b8a60c40c7/Times/Jakarta-Indonesia.json)
in DIRECTORY. The script verifies each input and prints AzanAir minus the
transcribed timetable in minutes. This 2026 comparison uses city points
and is separate from the 2027 latitude experiment. No provider API is needed.

For [Kemenag’s official calendar](https://simbi.kemenag.go.id/jadwal-sholat) choose DKI Jakarta, Kota Jakarta and 2026. The archived JSON identifies monthly POST requests to `https://bimasislam.kemenag.go.id/ajax/getShalatbln` as its source. That endpoint takes form parameters. The public calendar is the reader link. The [DKI Jakarta calendar](https://dki.kemenag.go.id/storage/files/Jadwal%20Imsakiyah%202026%20%281%29.pdf#page=1) and [start date](https://dki.kemenag.go.id/berita/pemerintah-tetapkan-1-ramadan-1447-h-jatuh-pada-19-februari-2026-0pIkk) establish an overlapping 30-day check for 19 February–20 March. The script compares a digest of those 180 official times against the archive, skipping Imsak and Duha. All matched. Indexed SIMAS city pages confirm 48 more times on eight December dates. See [the dated links](../site/calendar/review/additional-calendars.json). Keep the annual sample marked as transcribed because 327 days remain unchecked.

Pass `--outliers` after DIRECTORY to print Jakarta dates beyond one minute.
Run `node research/jakim-direct.mjs OFFICIAL_DIRECTORY INPUT_DIRECTORY` with the twelve 2026 e-Solat annual responses saved as ZONE-direct.json. The year endpoint rolls over. The audit rejects a different year and records a SHA-256 digest of normalized dates and six clocks per zone, excluding response timestamps. Do not fetch a later year as a replacement.

Run `node research/zone-check.mjs INPUT_DIRECTORY` to check the historical zone API against all twelve 2026 schedules before rebuilding the site.

The first set of Malaysian results uses default JAKIM at city points. The
second uses each single candidate reference point, comparing default and
Kelantan Isha in KTN01 and KTN02. No catalog point is changed. See the
[Turkish audit](method-source-audit.tr.md) for before and after results.

For the separate 2026–2028 calculation check, run
`node research/sea-catalog.mjs BASELINE_DIRECTORY LOCATIONS_JSON` after building.
Use the extracted 0.4.0 package as the baseline. This compares unrounded
events with the same angles and checks margins independently of the timetable data.
