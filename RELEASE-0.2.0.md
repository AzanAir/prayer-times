# 0.2.0

- Calculate by catalog ID or coordinates with createCatalogCalculator.
- Use calculateDiyanetEstimate with a country code for the experimental
  offline estimate. The northern summer rule now uses 22.18° minimum
  night depth. Recheck stored estimates when upgrading.
- Review overnight order with calculateCheckedOvernightEvents.
- Explore the bilingual guide and [78-city validation](research/annual-2027.md).
  The estimate cannot replace an official calendar. Polar dates may remain
  unresolved. Time-zone data affects results, particularly in Manitoba.

Install `@azanair/location-catalog` separately to calculate by location ID.
For other coordinates, supply a country code or your own lookup when using
the experimental estimate. Both packages work offline.
