/* Static SEO / discoverability checks.
 * Run from the repo root: node tools/test_seo.js
 */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
let passed = 0, failed = 0;
function read(rel) { return fs.readFileSync(path.join(ROOT, rel), "utf8"); }
function check(name, cond) {
  if (cond) { passed++; return; }
  failed++; console.error("FAIL:", name);
}
function has(hay, needle, name) { check(name || `contains ${needle}`, hay.includes(needle)); }
function lacks(hay, needle, name) { check(name || `does not contain ${needle}`, !hay.includes(needle)); }
function jsonLdBlocks(html) {
  const blocks = [];
  const re = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  let m;
  while ((m = re.exec(html))) blocks.push(JSON.parse(m[1]));
  return blocks;
}
function wordCount(html) { return String(html).replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean).length; }
function meta(html, attr, name) {
  const re = new RegExp(`<meta\\s+${attr}="${name}"\\s+content="([^"]*)"`, "i");
  const m = html.match(re);
  return m ? m[1] : "";
}

/* ---------------------------------------------------------------- robots */
const robots = read("robots.txt");
has(robots, "User-agent: *", "robots has User-agent");
has(robots, "Allow: /", "robots allows public pages");
has(robots, "Disallow: /api/", "robots blocks API paths");
has(robots, "Sitemap: https://menyamategeko.vercel.app/sitemap.xml", "robots points to sitemap");

/* --------------------------------------------------------------- sitemap */
const sitemap = read("sitemap.xml");
check("sitemap is XML urlset", sitemap.startsWith("<?xml") && sitemap.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const guideSlugs = ["ikizamini-cya-provisoire", "amategeko-y-umuhanda", "ibyapa-by-umuhanda", "ibibazo-by-ikizamini"];
check("sitemap has root, download, privacy and guide URLs",
  locs.includes("https://menyamategeko.vercel.app/") &&
  locs.includes("https://menyamategeko.vercel.app/download") &&
  locs.includes("https://menyamategeko.vercel.app/privacy/") &&
  guideSlugs.every((slug) => locs.includes(`https://menyamategeko.vercel.app/${slug}/`)));
check("sitemap has no duplicate or trailing-slash duplicate /download/", new Set(locs).size === locs.length && !locs.includes("https://menyamategeko.vercel.app/download/"));
check("sitemap all locs are https", locs.every((u) => u.startsWith("https://")));
check("sitemap has lastmod on every URL", (sitemap.match(/<lastmod>/g) || []).length === locs.length);

/* ------------------------------------------------------------- home page */
const home = read("index.html");
const homeTitle = (home.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
check("home title present and keyword-rich", homeTitle.length >= 30 && homeTitle.length <= 70 && /ikizamini|provisoire|amategeko/i.test(homeTitle));
const homeDesc = meta(home, "name", "description");
check("home meta description present and reasonable length", homeDesc.length >= 90 && homeDesc.length <= 180);
has(home, 'name="robots" content="index, follow, max-image-preview:large, max-snippet:-1"', "home is indexable with large image preview");
has(home, '<link rel="canonical" href="https://menyamategeko.vercel.app/">', "home canonical");
has(home, '<html lang="rw">', "home html lang rw");
check("home Open Graph title/description/url/image present", !!meta(home, "property", "og:title") && !!meta(home, "property", "og:description") && meta(home, "property", "og:url") === "https://menyamategeko.vercel.app/" && meta(home, "property", "og:image").endsWith("/assets/og.png"));
check("home Twitter card complete", !!meta(home, "name", "twitter:title") && !!meta(home, "name", "twitter:description") && !!meta(home, "name", "twitter:image"));
check("home has locale alternates", home.includes('property="og:locale:alternate" content="en_US"') && home.includes('property="og:locale:alternate" content="fr_FR"'));
const homeLd = jsonLdBlocks(home);
check("home has valid JSON-LD graphs", homeLd.length >= 1);
const graph = homeLd.flatMap((b) => b["@graph"] || [b]);
const types = graph.map((x) => x["@type"]);
check("home JSON-LD includes WebSite, SoftwareApplication and Organization", types.includes("WebSite") && types.includes("SoftwareApplication") && types.includes("Organization"));
lacks(home, "aggregateRating", "no fabricated aggregate rating in structured data");
has(home, "<noscript>", "home has noscript fallback");
has(home, 'href="/download"', "noscript links to /download");
has(home, 'href="/privacy/"', "noscript links to /privacy/");

/* ----------------------------------------------------------- download page */
const dl = read("download/index.html");
const dlTitle = (dl.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
check("download title present and keyword-rich", dlTitle.length >= 30 && dlTitle.length <= 75 && /ikizamini|provisoire|ikizamini/i.test(dlTitle));
const dlDesc = meta(dl, "name", "description");
check("download description present and reasonable length", dlDesc.length >= 90 && dlDesc.length <= 180);
has(dl, '<link rel="canonical" href="https://menyamategeko.vercel.app/download">', "download canonical");
has(dl, 'name="robots" content="index, follow, max-image-preview:large, max-snippet:-1"', "download is indexable");
const dlLd = jsonLdBlocks(dl);
const dlFlat = dlLd.flatMap((b) => b["@graph"] || [b]);
const dlTypes = dlFlat.map((x) => x["@type"]);
check("download JSON-LD includes MobileApplication and FAQPage", dlTypes.includes("MobileApplication") && dlTypes.includes("FAQPage"));
const mobile = dlFlat.find((x) => x["@type"] === "MobileApplication");
check("MobileApplication has name, url, category, language and operatingSystem",
  mobile && mobile.name === "Inzira" && mobile.url === "https://menyamategeko.vercel.app/download" && mobile.applicationCategory && Array.isArray(mobile.inLanguage) && mobile.operatingSystem);
lacks(dl, "aggregateRating", "no fabricated aggregate rating on download page");
const faqLd = dlFlat.find((x) => x["@type"] === "FAQPage");
check("FAQPage has 7 questions with answers", faqLd && Array.isArray(faqLd.mainEntity) && faqLd.mainEntity.length === 7 && faqLd.mainEntity.every((q) => q["@type"] === "Question" && q.name && q.acceptedAnswer && q.acceptedAnswer.text));
const visibleFaq = [...dl.matchAll(/<summary[^>]*data-i18n="faq(\d)Q"[^>]*>([^<]+)<\/summary>\s*<div class="faq-a"[^>]*data-i18n="faq\1A"[^>]*>([^<]+)<\/div>/g)];
check("visible FAQ section has 7 Q&A matching JSON-LD", visibleFaq.length === 7 && faqLd && visibleFaq.every((m, i) => faqLd.mainEntity[i].name === m[2] && faqLd.mainEntity[i].acceptedAnswer.text === m[3]));
has(dl, 'id="faq"', "download has #faq anchor");
has(dl, 'href="#faq"', "download nav links to #faq");
has(dl, 'href="/"', "download links to web app");
has(dl, 'href="/privacy/"', "download links to privacy notice");

/* ------------------------------------------------------ landing i18n meta */
const landingJs = read("download/landing.js");
for (const key of ["metaTitle", "metaDesc", "navFaq", ...Array.from({ length: 7 }, (_, i) => `faq${i + 1}Q`), ...Array.from({ length: 7 }, (_, i) => `faq${i + 1}A`), "faqEyebrow", "faqTitle", "faqSub", "guidesEyebrow", "guidesTitle", "guidesSub", "guideExamTitle", "guideExamDesc", "guideRulesTitle", "guideRulesDesc", "guideSignsTitle", "guideSignsDesc", "guideQuestionsTitle", "guideQuestionsDesc", "footExam", "footRules", "footSigns", "footQuestions"]) {
  const re = new RegExp(`\\b${key}:\\s*"[^"]+"`, "g");
  const count = (landingJs.match(re) || []).length;
  check(`landing.js i18n ${key} in RW/EN/FR (found ${count})`, count === 3);
}
const rwTitle = (landingJs.match(/metaTitle:\s*"([^"]+)"/) || [])[1] || "";
check("static download title matches RW landing.js metaTitle", dlTitle === rwTitle);
check("static download description matches RW landing.js metaDesc", dlDesc === ((landingJs.match(/metaDesc:\s*"([^"]+)"/) || [])[1] || ""));

/* ----------------------------------------------------------- guide pages */
function decodeEntities(v) {
  return String(v).replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}
const guideSpecs = [
  { slug: "ikizamini-cya-provisoire", minWords: 800, schemaExtra: "FAQPage", must: ["RWF 5,000", "Irembo", "ibizamini 19", "12/20", "Ntabwo ni ikizamini cyemewe"] },
  { slug: "amategeko-y-umuhanda", minWords: 3000, schemaExtra: null, must: ["Amasomo 24", "Iteka 85/01", "isomo-1", "isomo-24"] },
  { slug: "ibyapa-by-umuhanda", minWords: 600, schemaExtra: null, must: ["ibyapa 49", "Ibyapa biburira", "Ibyapa bibuza", "Amatara y'ibimenyetso"] },
  { slug: "ibibazo-by-ikizamini", minWords: 700, schemaExtra: null, must: ["Ikibazo 20/20", "Igisubizo cy'ukuri", "ibibazo 20", "394"] },
];
for (const g of guideSpecs) {
  const html = read(`${g.slug}/index.html`);
  const canonical = `https://menyamategeko.vercel.app/${g.slug}/`;
  const plain = decodeEntities(html);
  const title = decodeEntities((html.match(/<title>([^<]*)<\/title>/) || [])[1] || "");
  const desc = decodeEntities(meta(html, "name", "description"));
  check(`${g.slug}: title present`, title.length >= 30 && title.length <= 75);
  check(`${g.slug}: meta description present`, desc.length >= 90 && desc.length <= 180);
  check(`${g.slug}: html lang rw`, html.includes('<html lang="rw">'));
  check(`${g.slug}: canonical`, html.includes(`<link rel="canonical" href="${canonical}">`));
  check(`${g.slug}: indexable robots meta`, html.includes('name="robots" content="index, follow, max-image-preview:large, max-snippet:-1"'));
  check(`${g.slug}: exactly one H1`, (html.match(/<h1>/g) || []).length === 1);
  check(`${g.slug}: Open Graph + Twitter tags`, !!meta(html, "property", "og:title") && !!meta(html, "property", "og:description") && meta(html, "property", "og:url") === canonical && !!meta(html, "name", "twitter:title"));
  const lds = jsonLdBlocks(html);
  const flat = lds.flatMap((b) => b["@graph"] || [b]);
  const gTypes = flat.map((x) => x["@type"]);
  check(`${g.slug}: JSON-LD has Article and BreadcrumbList`, gTypes.includes("Article") && gTypes.includes("BreadcrumbList"));
  if (g.schemaExtra) check(`${g.slug}: JSON-LD has ${g.schemaExtra}`, gTypes.includes(g.schemaExtra));
  lacks(html, "aggregateRating", `${g.slug}: no fabricated aggregate rating`);
  check(`${g.slug}: has enough indexable text`, wordCount(html) >= g.minWords);
  check(`${g.slug}: key facts/content present`, g.must.every((m) => plain.includes(m) || html.includes(m)));
  check(`${g.slug}: disclaimer present`, html.includes("Ntabwo ni ikizamini cyemewe"));
  check(`${g.slug}: links to home, download, privacy`, html.includes('href="/"') && html.includes('href="/download"') && html.includes('href="/privacy/"'));
  check(`${g.slug}: links to other guides`, guideSlugs.filter((x) => x !== g.slug).every((x) => html.includes(`href="/${x}/"`)));
  if (g.slug === "ikizamini-cya-provisoire") {
    const faq = flat.find((x) => x["@type"] === "FAQPage");
    const visible = [...html.matchAll(/<details class="faq-item"[^>]*><summary>([^<]+)<\/summary><div class="a">([^<]+)<\/div><\/details>/g)];
    check("exam guide visible FAQ matches FAQPage schema",
      faq && Array.isArray(faq.mainEntity) && visible.length === faq.mainEntity.length && visible.length >= 5 &&
      visible.every((m, i) => faq.mainEntity[i].name === decodeEntities(m[1]) && faq.mainEntity[i].acceptedAnswer.text === decodeEntities(m[2])));
  }
}
/* guide images must be in a deployed folder (assets/q is excluded by .vercelignore) */
{
  const signsHtml = read("ibyapa-by-umuhanda/index.html");
  const signImgs = [...signsHtml.matchAll(/<img src="([^"]+)" alt="[^"]*" loading="lazy" width="48" height="48">/g)].map((m) => m[1]);
  check("signs guide has 49 image tags", signImgs.length === 49);
  check("signs guide images do not use excluded /assets/q/ paths", !signsHtml.includes("/assets/q/"));
  check("all 49 sign image files exist under public /assets/seo/signs/", signImgs.every((src) => src.startsWith("/assets/seo/signs/") && fs.existsSync(path.join(ROOT, src.slice(1)))));
  const qHtml = read("ibibazo-by-ikizamini/index.html");
  const qImgs = [...qHtml.matchAll(/<img src="([^"]+)" alt="Ifoto y[^"]*" loading="lazy">/g)].map((m) => m[1]);
  check("questions guide has 8 image tags under deployed /assets/free/", qImgs.length === 8 && qImgs.every((src) => src.startsWith("/assets/free/") && fs.existsSync(path.join(ROOT, src.slice(1)))));
}
has(dl, 'id="guides"', "download has guides section");
for (const slug of guideSlugs) has(dl, `href="/${slug}/"`, `download links to /${slug}/`);
check("root noscript links to all guides", guideSlugs.every((slug) => home.includes(`href="/${slug}/"`)));

/* --------------------------------------------------------------- privacy */
const privacy = read("privacy/index.html");
has(privacy, '<link rel="canonical" href="https://menyamategeko.vercel.app/privacy/">', "privacy canonical");
has(privacy, 'name="robots" content="index, follow, max-image-preview:large"', "privacy indexable");
has(privacy, 'name="description"', "privacy description present");

/* ------------------------------------------------------ shared assets exist */
check("OG image exists", fs.existsSync(path.join(ROOT, "assets/og.png")));
check("icon-512 exists", fs.existsSync(path.join(ROOT, "assets/icon-512.png")));
check("web manifest exists and has name/description", (() => { const m = JSON.parse(read("manifest.webmanifest")); return m.name && m.description && m.start_url && m.icons && m.icons.length >= 3; })());

if (failed) {
  console.error(`\nSEO checks: ${passed} passed, ${failed} failed`);
  process.exit(1);
}
console.log(`SEO checks: ${passed} passed, ${failed} failed`);
