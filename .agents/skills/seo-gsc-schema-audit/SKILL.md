---
name: seo-gsc-schema-audit
description: >-
  Governs static SEO route generation (`generate-seo-pages.mjs`), sitemap & IndexNow
  submissions, schema.org JSON-LD integrity, and live GSC + GA4 + PSI auditing.
---

# SEO, Schema, Search Console & Core Web Vitals Audit

Use this skill when modifying `scripts/generate-seo-pages.mjs`, `scripts/ping-indexnow.mjs`, `src/utils/seoConfig.js`, `src/data/seoExpansionData.js`, `public/robots.txt`, or `public/_headers`.

## SEO & Crawlability Rules
1. **Static Crawlable Routes & Sitemap Sync:**
   - Every route in `SEO_ROUTES`, `TOOL_SUBROUTES`, `NCERT_SEO_CHAPTERS`, `RRB_ZONE_SEO_ENTRIES`, `LEGAL_PAGE_KEYS`, and `studyGuidesData.js` must emit a static HTML file during `pnpm build` (`node scripts/generate-seo-pages.mjs`) with unique `<title>`, `<meta name="description">`, and `<link rel="canonical">`.
   - Maintain current catalog counts (`1,075+` mocks, `21,483+` PYQs) across HTML meta, `manifest.webmanifest`, and `404.html`.
2. **Structured Data Integrity:**
   - Validate JSON-LD blocks (`EducationalOrganization`, `WebSite`, `WebPage`, `FAQPage`, `BreadcrumbList`) with zero placeholder URLs or third-party coaching names.
3. **Cache & Header Safety (`public/_headers` + `functions/_middleware.js`):**
   - HTML routes (`/`, `/guides/*`, `/notes/*`, `/rrb/*`) and `/sw.js` use `Cache-Control: no-cache, no-store, must-revalidate`; hashed `/assets/*` use `immutable`.
   - Enforce canonical HTTPS `railwayprep.com` redirects in `functions/_middleware.js`.

## Live Audit Workflow (MCP)
1. After adding/updating SEO pages: run `pnpm build`, then `node scripts/ping-indexnow.mjs`, and submit updated `https://railwayprep.com/sitemap.xml` via `google-search-console` (`gsc_submit_sitemap`).
2. Review query CTR & indexing weekly via `gsc_railwayprep_snapshot` and `gsc_inspect_url`, cross-checked with `ga4_railwayprep_snapshot`.
3. Audit mobile Core Web Vitals (`LCP`, `TBT`, `CLS`, `SEO`) via `pagespeed-insights` (`psi_railwayprep_audit`).
