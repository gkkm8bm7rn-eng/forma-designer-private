# GEO pilot — FORMA HOME (review branch only)

This additive pilot builds 2 category pages (chairs and HoReCa), 6 model pages,
11 variant pages, an overview and a sitemap. The HTML contains model names,
actual catalog specifications, imagery and designer prices without JS. Variant
pages contain matching Product/Offer JSON-LD. No new stock claims, reviews,
ratings or discounts are synthesized. Order entry always uses the existing
`#product=...&variant=...` link.

From the repository root:

    python scripts/build-geo-pilot.py
    python scripts/build-geo-pilot.py --check
    python scripts/check-geo-pilot.py

The generator reads the exact DATA_BASE declared in app.js, checks source
variants and aliases, and refuses to silently delete unknown output files.
Open geo-pilot/index.html locally to preview; navigation works locally,
photographs and original order links use the real public site.

Not connected to the active site's navigation, deployment or index. Do not
merge until the visual review and live smoke checks are approved. After
approval, verify the Pages deployment source and add the regeneration step to
the catalog release process: whenever data changes, regenerate in the same
release or remove outdated pilot offers with an explicit maintenance decision.
Establish sitemap discovery and a user-visible entry point after review.
Do not change existing routes, canonicalize old fragment links to new
pages, or change the root robots file without an independent review.
