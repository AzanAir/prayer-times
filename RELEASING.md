# Preparing 0.2.1

1. Start from a clean checkout of main. Inspect the release range, authors,
   third-party notices and changelog. Review the intended tag `v0.2.1`.
2. Run `npm ci --ignore-scripts` and `npm run check`. Confirm that CI passed
   for the release commit and generated files match the source.
3. Run `npm pack --dry-run` and inspect the file list. Review the license
   and installed package before approving any publication.
4. Keep `private: true` during preparation. GitHub visibility, tags,
   release assets and npm distribution require separate release decisions.
   For an approved npm release remove the guard in a reviewed change,
   repeat checks and verify the npm scope, version and package digest.
5. Push only the reviewed branch and approved tag. Avoid mirror pushes
   and keep local backup refs private. Verify public artifacts after release.

CI performs read-only checks. It has no deploy or publish job.

## Documentation hosting

Run `npm run build:site` and review `site/` before running `wrangler deploy --config wrangler.docs.jsonc` from the repository root. This publishes static files to https://docs.azanair.com/ independently of the legacy GitHub Pages branch.
