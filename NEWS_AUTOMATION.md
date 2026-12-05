# That Redliner — News Automation Plan

## Goal

Build an automated India-focused automotive news desk, starting with motorcycles and expanding to cars and EVs. The website must publish original, useful reporting with traceable sources—not copied publisher articles or unverified rewrites.

## Current application constraints

- The public site is a Next.js static export (`output: 'export'`) deployed on Cloudflare Pages.
- The existing guides are compiled from `lib/guides.ts`; there is no news database, ingestion worker, CMS, or publishing pipeline yet.
- A static export cannot independently run scheduled server-side collection. Scheduled ingestion and content storage therefore need a separate Cloudflare Worker + D1 service, with a controlled site rebuild or a later move to a dynamic Worker-backed frontend.
- Keep all news-system work on `design/homepage-refresh` until preview QA and explicit production approval.

## Recommended first architecture

1. **Source registry** — maintain each source's name, canonical URL, source type, permitted use, terms URL, last checked time, and enabled/disabled state.
2. **Scheduled collector** — Cloudflare Worker Cron Trigger checks only approved feeds or explicitly permitted endpoints. Store source URL, headline, publication date, fetched date, and a short factual excerpt/metadata; do not archive full copyrighted articles.
3. **D1 story ledger** — deduplicate by canonical URL and normalized headline; retain source references, timestamps, processing state, and audit trail.
4. **Editorial enrichment** — an AI step drafts a genuinely original, concise report using permitted facts and primary sources. Every factual claim must map to a source. Preserve uncertainty and attribute statements. Never invent prices, specifications, launch dates, quotes, or availability.
5. **Quality gate** — reject duplicates, rumours, thin rewrites, unsupported claims, missing source links, and stories based only on restricted feeds. Safety recalls, legal/regulatory changes, accidents, and casualty reports require human review and must not auto-publish.
6. **Publishing** — only eligible stories are published. Store the article and source citations, then trigger a Cloudflare Pages Deploy Hook to rebuild the static site and sitemap. Deploy Hook URLs and AI credentials must be stored as secrets, never committed.
7. **Monitoring** — record successful/failed collection, generated drafts, rejected stories, publishing status, and deployment result. Alert on repeated failures.

## Source policy — initial findings (checked 6 December 2026)

### Suitable starting point: primary sources

- **SIAM press releases:** official industry association updates and industry statistics. Use as primary-source facts with a direct source link and date; do not imply SIAM endorses That Redliner. https://www.siam.in/news-%26-updates/press-releases
- **Bajaj Auto newsroom:** official manufacturer announcements and product updates. https://www.bajajauto.com/news-media
- **TVS Motor press releases:** official manufacturer announcements. https://www.tvsmotor.com/media/press-release
- **Hero MotoCorp newsroom:** official manufacturer press releases. https://www.heromotocorp.com/en-in/company/newsroom/press-release-news-and-media.html
- **Maruti Suzuki media releases:** official manufacturer announcements, useful for the later car vertical. https://www.marutisuzuki.com/corporate/media

These pages are candidate primary sources, not blanket permission to republish their text, images, or full releases. Before automated collection is enabled, check each source's current terms, robots directives, available feed/API, and whether automated access is allowed. Prefer official feeds/APIs and facts independently restated with attribution.

### Do not use commercially without written permission

- **Autocar India RSS:** its published RSS terms limit use to personal, non-commercial purposes and prohibit editing/modifying RSS content. That is not compatible with an advertising-supported commercial news desk without written permission. https://www.autocarindia.com/rss and https://www.autocarindia.com/terms-conditions
- **HT Auto RSS:** its feed page states original content is for personal, non-commercial use and may not be republished in whole or altered. Do not ingest it for commercial republishing without written permission. https://auto.hindustantimes.com/rss

Do not treat the existence of an RSS feed or a third-party feed/API as a content licence. A feed may expose metadata while the publisher retains all reuse rights.

## Publishing standards

- Original writing; never copy article bodies, photos, captions, or distinctive phrasing.
- A visible “Sources” section with direct links and publication dates on every report.
- Distinguish manufacturer claims from independently verified facts.
- No speculative launch dates, leaked specifications, anonymous claims, or generated quotes.
- No automated publication of safety-critical, legal, recall, accident, or casualty stories.
- No fabricated author credentials, test rides, ownership experience, or first-hand claims.
- Correct or retract an article when a source changes or an error is found.

## Rollout sequence

### Phase 1 — source and rights foundation
- Confirm the initial approved primary-source list and access method for each source.
- Keep restricted feeds disabled unless written commercial permission is obtained.
- Create the D1 schema and Worker collector only after the source access method is approved.

### Phase 2 — collect and deduplicate
- Run scheduled collection in a test environment.
- Store metadata and source links; test duplicate detection and failure logging.
- Do not publish anything yet.

### Phase 3 — generate and validate
- Add AI drafting with claim-to-source checks and hard rejection rules.
- Keep drafts in a review queue until the quality gate is proven reliable.
- Human review remains mandatory for sensitive topics.

### Phase 4 — publish
- Connect the publishing service to the site and sitemap.
- Use a Cloudflare Pages Deploy Hook (or move to a dynamic Worker-backed frontend if rebuild-per-story becomes impractical).
- Start with a small daily cap and monitor quality, corrections, crawlability, and deployment health.

## External setup required before activation

- Cloudflare D1 database and Worker created in the user's Cloudflare account.
- Cloudflare Pages Deploy Hook created for the preview branch; its URL stored as a Worker secret.
- AI provider and API key selected; key stored as a Worker secret.
- Approved source list and access permissions confirmed.
- No production deployment or publishing until the preview workflow is tested and explicitly approved.