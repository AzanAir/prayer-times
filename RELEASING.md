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

GitHub Actions runs read-only checks. It does not publish to npm.

## Documentation hosting

Cloudflare Workers Builds configuration for `azanair-open-source-docs`:

- Connect only `AzanAir/prayer-times` and deploy production from `main`.
- Disable preview builds. Use the repository root and Node 24.
- Build with `node scripts/docs-build.mjs` after dependency installation.
- Deploy with `npx --yes wrangler@4.114.0 deploy --config wrangler.docs.jsonc`.

Run `npm run build:site` and commit the regenerated files in `site/` with
their sources. The build runs tests, rebuilds the site, checks the package
and rejects changes to tracked generated files. Check the commit at
https://docs.azanair.com/version.json against the deployed Git revision.
Keep the legacy Pages branches for redirects only. Do not copy site builds there.
