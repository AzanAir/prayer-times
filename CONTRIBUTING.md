# Development

Use Node.js 24 and the checked-in dependency lock. Run `npm ci` and `npm test`.
Run `npm pack --dry-run` to inspect the distribution.

Keep profile rules in src/methods.ts and the civil-time adapter in
src/timezone.ts. Document changes to the solar snapshot in
src/vendor/adhan/README.md and retain its license. For a numerical change,
include a reproducible date, coordinates, zone, method, shadow rule and the
expected change in minutes. Use synthetic inputs or redistributable fixtures.
Keep tests offline and leave provider credentials and archives out of the tree.

Run `npm run check` before submitting. It rebuilds the site with the pinned
esbuild version and tests an installed archive. Commit regenerated site and
guide files with their sources. Edit research/rules.mjs for the bilingual
rule guide. Distinguish published decisions from inferred behavior.
