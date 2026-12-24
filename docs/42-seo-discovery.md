# SEO and discoverability (Google search)

Status: **technical SEO implemented on 2026-12-24 (SW `inzira-v93`); Google
Search Console verification and off-page/content work are owner next steps.**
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
- `sitemap.xml`: canonical URLs for `/`, `/download`, `/privacy/` with
  `lastmod` 2026-12-24.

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
  version 1.3.9 as currently offered) and `FAQPage` matching the 7 visible
  Q&As exactly.
- Shorter title/description, robots meta, locale alternates, image alts.
- `download/landing.js`: translated meta title/description and FAQ strings
  update `document.title`, meta description and FAQ text when switching
  language.
- `download/landing.css`: accessible `<details>/<summary>` FAQ styling.

### Privacy page
- Robots meta expanded to `index, follow, max-image-preview:large`; canonical
  already present.

### Tests
- `node tools/test_seo.js`: 64 static checks covering robots, sitemap, titles,
  descriptions, canonicals, OG/Twitter, JSON-LD parse/types, no fake ratings,
  visible FAQ matching FAQ schema, three-language i18n keys, manifest and
  shared assets.
- Headless Edge check: FAQ renders/toggles, language switch updates FAQ and
  title, home app shell still loads with JSON-LD in DOM, zero page errors.

## Owner actions — Google Search Console (do first)

1. Go to `https://search.google.com/search-console`.
2. Add a **URL-prefix** property: `https://menyamategeko.vercel.app/`.
3. Verify ownership with the **HTML tag** method. Send the exact
   `<meta name="google-site-verification" content="...">` tag to be added to
   `index.html`, `download/index.html` and `privacy/index.html` (or use the
   HTML file method by adding the supplied file to the site root).
4. After verification, submit sitemap:
   `https://menyamategeko.vercel.app/sitemap.xml`.
5. Use **URL Inspection → Request indexing** for:
   - `https://menyamategeko.vercel.app/`
   - `https://menyamategeko.vercel.app/download`
   - `https://menyamategeko.vercel.app/privacy/`
6. Check the **Pages** report and **Core Web Vitals** in the following weeks.
7. Also submit the sitemap in Bing Webmaster Tools (optional).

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

## Content roadmap (next SEO wins)

The app itself is a JS shell; content-rich static pages are what earn rankings
for informational searches. Recommended next static pages (linked from
`/download` and sitemap):
1. `/amategeko-y-umuhanda/` — overview of Rwanda road rules with links to
   lessons/topics (from the Gazette-cited lesson content, reviewed first).
2. `/ibyapa-by-umuhanda/` — road-sign meanings guide (from the reviewed sign
   library; text + alt descriptions, no copied competitor assets).
3. `/ikizamini-cya-provisoire/` — what the official provisional test is, how
   to prepare, what Inzira covers (with the clear independence disclaimer and
   only verified Irembo facts).
4. Expand FAQ/guides for English and French search queries; consider separate
   URLs or keep language switch updated (current single URL switches language
   client-side, so hreflang pages do not exist yet).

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

- `robots.txt`, `sitemap.xml`
- `index.html` (meta, JSON-LD, noscript)
- `download/index.html`, `download/landing.js`, `download/landing.css`
- `privacy/index.html`
- `tools/test_seo.js`
