# SEO and discoverability (Google search)

Status: **technical SEO and four static guide pages implemented on 2026-12-24
(SW `inzira-v94`). Search Console URL-prefix property verified via HTML file
`google8f25fb0773afe311.html`; submit/check the sitemap, request indexing and
continue content/off-page work.**
Ranking cannot be guaranteed; this document records what is implemented, what
still needs to be done, and how to measure it.

## What was missing (audit)

- No `robots.txt` and no `sitemap.xml` (both returned 404).
- Home page had title/description/OG/Twitter tags, but no robots meta and no
  JSON-LD structured data; the app shell is a JavaScript single-page app with
  little static body text.
- The static `/download` landing page had good copy and a
  `MobileApplication` JSON-LD block, but no FAQ content/schema, no locale
  alternates, and its title/description were long.
- No Search Console verification or submitted sitemap yet.

## Implemented

### Crawl/index files
- `robots.txt`: allows public pages, disallows `/api/`, points to
  `https://menyamategeko.vercel.app/sitemap.xml`.
- `sitemap.xml`: canonical URLs for `/`, `/download`, `/privacy/` and the four
guide pages below, with `lastmod` 2026-12-24.

### Home page (`index.html`)
- Title: `Inzira | Ikizamini cya provisoire n'amategeko y'umuhanda`.
- Shorter Kinyarwanda meta description focused on the target query.
- `robots: index, follow, max-image-preview:large, max-snippet:-1`.
- `application-name`, `apple-mobile-web-app-title`, `og:locale:alternate`
  (`en_US`, `fr_FR`), Twitter image alt.
- JSON-LD `@graph`: `WebSite`, `SoftwareApplication` (EducationalApplication,
  Web browser/Android 8.0+, RW/EN/FR, offline description), `Organization`.
  No fabricated ratings/reviews.
- `<noscript>` fallback with H1, description and links to `/download` and
  `/privacy/`.

### Download landing page (`/download`)
- Static, crawlable HTML with 7 FAQ items (accordion, visible and translated
  RW/EN/FR plus FAQ navigation link):
  - What Inzira is; question/mock counts; how mocks work; offline use;
    independent/not official; Android/web; pricing/free tier.
- JSON-LD: `MobileApplication` (publisher, feature list, download URL,
  version 1.4.5 as currently offered) and `FAQPage` matching the 7 visible
  Q&As exactly.
- Shorter title/description, robots meta, locale alternates, image alts.
- `download/landing.js`: translated meta title/description and FAQ strings
  update `document.title`, meta description and FAQ text when switching
  language.
- `download/landing.css`: accessible `<details>/<summary>` FAQ styling.

### Guide pages (static, Kinyarwanda-first, generated from Inzira data)
`node tools/build_seo_guides.js` generates four crawlable pages with shared
`/guides/guide.css`, canonical URLs, robots meta, OG/Twitter, `Article` +
`BreadcrumbList` JSON-LD, a visible disclaimer and links to the app, download,
privacy and each other:
- `/amategeko-y-umuhanda/` — all 24 lessons (7,648 words) with article
  citations, law/do/example blocks and a table of contents.
- `/ibyapa-by-umuhanda/` — 49 exam signs grouped into 6 families with names,
  meanings, article references and 49 local sign images copied to
  `assets/seo/signs/` (because `assets/q/` is excluded from the Vercel deploy
  by `.vercelignore`; verified live all 49 return 200).
- `/ikizamini-cya-provisoire/` — verified Irembo/official-test facts (RNP,
  RWF 5,000 on Irembo, 16+, RW/EN/FR, computer/paper, 8-hour billing window,
  website only), preparation steps, Inzira features and 6-question FAQ with
  matching `FAQPage` schema. Facts dated 2026-12-24 and link to Irembo.
- `/ibibazo-by-ikizamini/` — 20 free practice questions with images, options,
  highlighted correct answers (1,390 words).

`/download` now has a translated guide-card section (RW/EN/FR) and footer
links to all four guides; the home `<noscript>` also links to them.

### Sign artwork and meanings (2026-12-24)
- The 11 auto-traced "clean" sign SVGs (including `Amatungo` and `Abana`)
  looked deformed. `/ibyapa-by-umuhanda/` and the app now use the original
  PNGs (`assets/seo/signs/*.png` for the guide; `assets/q/*.png` inside the
  premium bundle for the app).
- Added `data/signs.fixes.js` (69 overrides): clearer Kinyarwanda meanings for
  all 49 exam signs (e.g. Abana = children/school warning, Amatungo =
  livestock warning, Ntuhite = no horn) and clean redrawn inline SVGs for all
  20 teaching signs. It loads after `data/free.js`; `app.js` re-applies the
  fixes after the premium bundle loads, so free and paid views match.
- `data/signs.js` source SVGs updated; SW cache bumped to `inzira-v96`.
- Follow-up from owner review: 16 teaching signs now use official images
  extracted from `Rwanda_Driving_Road_Code/app_extracted/Signs_Ibyapa_from_app.pdf`
  (or original exam PNGs) under `assets/signs/teaching/`; only standard
  diagrams (60 speed, traffic light, broken/solid line) remain clean SVG.
  The pedestrian card now matches official sign A.10 (Abanyamaguru warning).
- Android 1.4.5 (versionCode 19) rebuilt with the same fixes, the HD
  teaching/question image library and the active-plan loading guard
  (`Inzira-Android-App/dist/Inzira-1.4.5-*`) and published on `/download/`;
  SW cache is `inzira-v98` and the premium bundle was rebuilt as
  `bundle-0.28.0-hd`.
- Mixed question-image follow-up (2026-12-25): 83 of 102 generated question
  images accepted as faithful to their references and wired in; 19 rejected
  keep the previous faithful upscales/redraws; bundle rebuilt as
  `bundle-0.29.0-hd`, SW cache `inzira-v99`; Android 1.4.6 (versionCode 20,
  44.6 MB) rebuilt (`Inzira-Android-App/dist/Inzira-1.4.6-*`) and published
  on `/download/`.
- Enhancement round 1 (2026-12-25): 1 of 19 returned outputs accepted
  (`2-003` -> `assets/q/268.png`, 1024x1024 256-colour PNG); 18 rejected
  and kept on their faithful upscales/redraws. Bundle `bundle-0.30.0-hd`,
  SW cache `inzira-v100`; Android 1.4.7 (versionCode 21, 44.8 MB) rebuilt
  (`Inzira-Android-App/dist/Inzira-1.4.7-*`) and published on `/download/`.
- Enhancement round 2 (2026-12-25/26): 10 of 18 returned outputs accepted
  (`3-000`, `3-001`, `3-003`, `3-004`, `3-005`, `3-007`, `3-008`, `3-010`,
  `3-011`, `3-013` -> `assets/q/008,244,269,273,275,280,281,303,403,426.png`,
  1024x1024 256-colour PNGs); 8 rejected (`3-002`, `3-006`, `3-009`,
  `3-012`, `3-014`-`3-017`) and kept on their faithful upscales/redraws.
  Bundle `bundle-0.31.0-hd`, SW cache `inzira-v101`; Android 1.4.8
  (versionCode 22, 45.5 MB) rebuilt (`Inzira-Android-App/dist/Inzira-1.4.8-*`)
  and published on `/download/`.
- Enhancement round 3 (2026-12-26): 7 of 8 returned outputs accepted
  (`4-001`-`4-007` -> `assets/q/279,286,423,430,431,432,433.png`,
  1024x1024 256-colour PNGs); `4-000` rejected (junction scene re-rendered
  full-bleed square again) and kept on its faithful upscale `261.png`.
  Bundle `bundle-0.32.0-hd`, SW cache `inzira-v102`; Android 1.4.9
  (versionCode 23, 45.7 MB) rebuilt (`Inzira-Android-App/dist/Inzira-1.4.9-*`)
  and published on `/download/`.
- Live verification + auth fix (2026-12-26): round-3 images confirmed in
  Mock exams and review cards on the production site; automatic Supabase
  token refresh added (`auth.js`, `sync.js`, `tools/test_auth_refresh.js`).
  Bundle stays `bundle-0.32.0-hd`, SW cache `inzira-v103`; Android 1.4.10
  (versionCode 24, 45.7 MB) rebuilt (`Inzira-Android-App/dist/Inzira-1.4.10-*`)
  and published on `/download/`.
- Larger question images (2026-12-26): responsive CSS caps in `styles.css`
  and `theme-v3.css` (`min(62vh, 520px)` questions, `min(38vh, 300px)`
  review cards). Bundle stays `bundle-0.32.0-hd`, SW cache `inzira-v104`;
  Android 1.4.11 (versionCode 25, 45.7 MB) rebuilt
  (`Inzira-Android-App/dist/Inzira-1.4.11-*`) and published on `/download/`.
- Signs HD pass 1 (2026-12-26): 5 accepted exam sign images (229, 253,
  369, 374, 420) integrated; bundle `bundle-0.33.0-hd`, SW cache
  `inzira-v105`; Android 1.4.12 (versionCode 26, 46.5 MB) rebuilt
  (`Inzira-Android-App/dist/Inzira-1.4.12-*`) and published on `/download/`.
- `node tools/test_signs.js`: 258 checks (SVG validity, original PNGs, meaning
  quality, guide images, runtime wiring).
- Note: `assets/q/` is excluded from Vercel; guide images must live under
  `assets/seo/signs/`.

### Privacy page
- Robots meta expanded to `index, follow, max-image-preview:large`; canonical
  already present.

### Verification / tests
- `node tools/test_seo.js`: 143 static checks covering robots, sitemap, titles,
  descriptions, canonicals, OG/Twitter, JSON-LD parse/types, no fake ratings,
  visible FAQ matching FAQ schema, guide pages (content, schema, disclaimers,
  internal links), three-language i18n keys, manifest and shared assets.
- Headless Edge checks: FAQ toggles, language switch updates FAQ/guides/title,
  all 4 guides render with one H1 and JSON-LD, 49 sign images and 8 question
  images load, 20 answers highlighted, all local internal links return 200,
  zero page errors, home app shell still loads.
- Search Console: URL-prefix property for `https://menyamategeko.vercel.app/`
  verified with the HTML file `google8f25fb0773afe311.html` (committed and
  live). Reports were still processing on first check (normal).

## Google Search Console status / next actions

1. [x] URL-prefix property verified: `https://menyamategeko.vercel.app/`
   using the HTML file method (`google8f25fb0773afe311.html` at site root).
   Keep that file live.
2. [ ] Sitemaps → submit `https://menyamategeko.vercel.app/sitemap.xml` (if not
   already submitted) and confirm it reads Success.
3. [ ] URL Inspection → Request indexing for:
   - `https://menyamategeko.vercel.app/`
   - `https://menyamategeko.vercel.app/download`
   - `https://menyamategeko.vercel.app/ikizamini-cya-provisoire/`
   - `https://menyamategeko.vercel.app/amategeko-y-umuhanda/`
   - `https://menyamategeko.vercel.app/ibyapa-by-umuhanda/`
   - `https://menyamategeko.vercel.app/ibibazo-by-ikizamini/`
4. [ ] Check **Pages** and **Core Web Vitals** after 1–3 days (processing
   takes time for new properties).
5. [ ] Bing Webmaster Tools sitemap submission (optional).

## Keyword themes (truthful, no competitor copying)

Primary Kinyarwanda queries:
- `ikizamini cya provisoire`, `ikizamini cya permis provisoire`
- `ibibazo by'ikizamini cya provisoire`, `ibibazo by'amategeko y'umuhanda`
- `amategeko y'umuhanda Rwanda`, `ibyapa by'umuhanda n'ibisobanuro`
- `kwitegura ikizamini cya provisoire`, `ikizamini cyo gutwara mu Rwanda`

English/French long-tail:
- `Rwanda driving theory test practice`, `provisional driving licence Rwanda test`
- `examen théorique permis provisoire Rwanda`, `code de la route Rwanda`

Rules:
- Never claim Inzira is the official exam, approved by RNP/Government, or
  issues a licence.
- Do not invent pass rates, user counts, reviews or official fees; use verified
  facts only.

## Content roadmap (done + next)

Done: four static Kinyarwanda content pages (`/amategeko-y-umuhanda/`,
`/ibyapa-by-umuhanda/`, `/ikizamini-cya-provisoire/`, `/ibibazo-by-ikizamini/`)
built from Inzira's own data and linked site-wide.

Next content wins:
1. Add English and French versions of the four guide pages under separate
   URLs (with hreflang) if search demand justifies translation effort.
2. Add more free question sets or topic drills (`ibibazo by'ibyapa`,
   `ibibazo by'umuvuduko`, etc.) with original, reviewed content.
3. Keep Irembo facts updated when the official process changes; date every
   update and never claim Inzira is official.
4. Review held-back question records and sign-detail copy before adding them
   to public content (content sign-offs still pending).

## Off-page / distribution (practical, low cost)

- Put the live link `https://menyamategeko.vercel.app` in every YouTube video
  description, channel links and Shorts; mention `/download` for Android.
- Share useful free practice/lesson links in the Inzira WhatsApp community,
  driving-school groups and social pages — avoid spam.
- Ask driving schools / instructors who use Inzira to link to the site.
- When published, link from the Google Play listing website field
  (`https://menyamategeko.vercel.app`) and keep the Play listing name aligned.
- Add a favicon/OG image (already live: `/assets/og.png`, icons); use the same
  branding on YouTube/social.

## Measurement

- Search Console queries, impressions, clicks, average position, indexed pages.
- Track sign-ups / APK downloads via existing first-party analytics events;
  add UTM parameters to campaign links (e.g. YouTube) only if desired.
- Expect weeks to months for new-site rankings; check indexing first, then
  content and backlinks. Technical SEO does not replace content/links.

## Files

- `robots.txt`, `sitemap.xml`, `google8f25fb0773afe311.html`
- `index.html` (meta, JSON-LD, noscript)
- `download/index.html`, `download/landing.js`, `download/landing.css`
- `guides/guide.css`, `assets/seo/signs/` (49 original exam-sign PNGs)
- `data/signs.fixes.js`, `tools/test_signs.js`
- `amategeko-y-umuhanda/index.html`, `ibyapa-by-umuhanda/index.html`,
  `ikizamini-cya-provisoire/index.html`, `ibibazo-by-ikizamini/index.html`
- `privacy/index.html`
- `tools/build_seo_guides.js`, `tools/test_seo.js`
- AI fidelity audit (2026-12-26): 15 altered AI question images restored to
  pre-AI originals (bundle `bundle-0.34.0-hd`, SW `inzira-v106`); Android
  1.4.13 (versionCode 27, 42.5 MB) rebuilt (`Inzira-Android-App/dist/Inzira-1.4.13-*`)
  and published on `/download/`.
- Image fidelity pass 2 (2026-12-26): 11 more faithful HD images promoted (question
  images 246, 258, 274, 288, 312, 318, 408, 423, 424, 428 and sign 421), bundle
  `bundle-0.35.0-hd`, SW `inzira-v107`; Android 1.4.14 (versionCode 28, 45.1 MB)
  rebuilt and published on `/download/`.
- Image fidelity pass 3 (2026-12-26): 3 more faithful HD images promoted (214, 276,
  429), bundle `bundle-0.36.0-hd`, SW `inzira-v108`; Android 1.4.15 (versionCode 29,
  45.7 MB) rebuilt and published on `/download/`; 271 and 395 remain faithful
  original scans (retry outputs still differed from reference).
- Image fidelity pass 4 (2026-12-26): 3 more faithful HD signs promoted (254, 255,
  414), bundle `bundle-0.37.0-hd`, SW `inzira-v109`; Android 1.4.16 (versionCode 30,
  46.1 MB) rebuilt and published on `/download/`; 371 remains a faithful original
  scan (retry still 21% too wide).

## Indexing check (2026-12-27)

- Google `site:menyamategeko.vercel.app` (browser, Rwanda, hl=en) returns the
  homepage only: title `Inzira | Ikizamini cya provisoire n'amategeko y'umuhanda`,
  display URL `https://menyamategeko.vercel.app`, Vercel site name, Kinyarwanda
  description snippet. No sitelinks yet.
- `site:menyamategeko.vercel.app/download`,
  `site:menyamategeko.vercel.app/ibyapa-by-umuhanda` and a
  `site:` + `ikizamini` filter return no documents. The four guide pages and
  `/privacy/` are not yet showing in `site:` results (indexing is partial / just
  starting; `site:` counts also vary by Google data centre).
- Live crawl files and tags re-verified: `robots.txt` 200, `sitemap.xml` 200
  (`application/xml`, 7 URLs), verification file
  `google8f25fb0773afe311.html` 200, all 7 sitemap URLs 200 with
  `index, follow` and self-canonical URLs, no `X-Robots-Tag: noindex`.
  `Content-Type: text/html; charset=utf-8`; Vercel cache HIT.
- Search Console could not be inspected from the automation browser (Google
  session redirects to the signed-out `/search-console/about` page). In the
  owner's GSC session: confirm Sitemaps shows Success, use URL Inspection ->
  Request indexing for the six non-home URLs, then review Pages/Performance
  after a few days.
- Ordinary query `ikizamini cya provisoire` still shows only third-party
  YouTube results; Inzira does not rank on page 1 for it yet (normal for a new
  site, not a guarantee of future ranking).
