# Prayer time research

[Package](../README.md) · [Türkçe](README.tr.md) · [Interactive comparison](https://azanair.github.io/prayer-times/accuracy.html?lang=en) · [Calculation guide](https://azanair.github.io/prayer-times/guide.html?lang=en)

These reports measure agreement with published calendars. They cannot establish astronomical accuracy or determine local religious practice. Use the published calendar when official times are required.

## Which results should I use?

| Question | Report |
| --- | --- |
| What do the 78, 305 and 445 location samples cover? | [Samples and data sources](site.md#calendar-agreement-and-coverage) |
| What changed after adjusting the winter clock in Winnipeg? | [78 cities in 2027](annual-2027.md) |
| How do time zones and angles affect the comparison? | [Regional trial and clock review](profile-trial.md) |
| Why do some locations still differ? | [Last dawn and reference points](last-dawn.md) |
| How do we test the package? | [Global validation](global-validation.md) and [AlAdhan migration sample](../docs/validation.md) |

## Methods and experiments

- [Independent regional checks](regional-validation.md) and [summer cutoff tests](summer-cutoffs.md)
- [Calculations without a local calendar](calendar-free.md) and [European summer reconstruction](seasonal.md)
- [Earlier seasonal study of 37 cities](seasonal-validation.md)
- [High latitudes](high-latitudes.md) and [overnight policy](../docs/methods.md#overnight-trial)

## Earlier 13-city Diyanet study · 2027

[Read the report](earlier-study.md) · [Interactive results](https://azanair.github.io/prayer-times/diyanet/comparison.html) · [Study locations](cities.json) · [Analysis](compare.mjs)

- [How much can calibration explain?](earlier-study.md#how-much-can-calibration-explain)
- [Reproduce the report offline](earlier-study.md#reproduce-the-report-offline)

## High latitudes

[Read the 2026 diagnostics](high-latitudes.md) for Tromsø, Longyearbyen and Helsinki.

## Browser calculator

[Website build and data sources](site.md)

Regenerate the method pages with `node research/pages.mjs` after building.
Run `node research/examples.mjs` to refresh the guide and profile examples.
The site uses only local assets. Its homepage is `site/index.html`.

Use Node.js 24 and esbuild 0.28.1 on PATH, or set ESBUILD to its executable.
Run `npm run build:site` to refresh the profile pages, examples and browser
bundle from the same package source. The calculator only reads a catalog
when a visitor selects a local file. See [the input schema](../docs/catalog.md).
