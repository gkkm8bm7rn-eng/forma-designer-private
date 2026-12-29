# GEO pilot — FORMA HOME

20 additive static HTML pages: 2 category pages (chairs and HoReCa), 6 model
pages, 11 variant pages, and an overview. All use the current catalog release.
The visible specs are unmodified; identifiers distinguish variants without
reusing labels that may have incorrect decimal-comma splitting. Each variant
has matching Product/Offer JSON-LD. No new stock claims, reviews, ratings,
or discounts are synthesized. Order entry always uses the existing
`#product=...&variant=...` link.

The project sitemap lists these 20 pages plus the catalog and both existing
journal pages. The journal index provides a visible route to the overview.
The main storefront, CSS, JS, service worker, existing journal issue, data
and prices are unchanged. No changes to the wholesale site.

From the repository root:

    python3 scripts/build-geo-pilot.py
    python3 scripts/build-geo-pilot.py --check
    python3 scripts/check-geo-pilot.py

Regenerate together with every future catalog update before publishing.
The CI check detects stale generated offers, broken IDs, missing image paths,
unexpected page files, and inconsistent sitemaps. The check is not a Pages
deployment gate for direct pushes to main; use a reviewed PR for updates.
If a selected model or variant is removed, explicitly review the corresponding
static page and its replacement or removal; the generator does not silently
delete obsolete files.

When approved and deployed, submit the project sitemap via a verified
Search Console URL-prefix property. A project-level robots.txt would not
control crawl rules for the github.io host; do not modify any other project
or root policy without a separate review. Check actual production URLs and
the existing fragment destinations. Monitor indexation and citations using
the same baseline questions. Index eligibility is not a guarantee of
ranking or citation. No special LLM files are required.

Before merge: visual review the new static pages, check CI, confirm publication
authorization. Work on this branch does not deploy Pages.
