#!/usr/bin/env node
/* Build the static SEO guide pages from Inzira's own data files.
 * Run from the repo root: node tools/build_seo_guides.js
 * Output: amategeko-y-umuhanda/, ibyapa-by-umuhanda/,
 *         ikizamini-cya-provisoire/, ibibazo-by-ikizamini/
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const ROOT = path.resolve(__dirname, "..");
const BASE = "https://menyamategeko.vercel.app";
const UPDATED = "2026-12-24";

function loadWindow(file) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, file), "utf8"), ctx);
  return ctx.window;
}
function esc(v) {
  return String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function clean(v) { return String(v == null ? "" : v).replace(/\s+/g, " ").trim(); }
function wordCount(html) { return clean(html.replace(/<[^>]+>/g, " ")).split(" ").filter(Boolean).length; }

const lessons = loadWindow("data/lessons.js").INZIRA_LESSONS;
const signsCtx = { window: {} };
vm.createContext(signsCtx);
vm.runInContext(fs.readFileSync(path.join(ROOT, "data/signs.bank.js"), "utf8"), signsCtx);
vm.runInContext(fs.readFileSync(path.join(ROOT, "data/signs.fixes.js"), "utf8"), signsCtx);
const signs = signsCtx.window.SIGNS;
const freeBank = loadWindow("data/free.js").INZIRA_BANK;

const guides = [
  { slug: "ikizamini-cya-provisoire", label: "Ikizamini cya provisoire", short: "Uko ikizamini cya provisoire gikorwa, amafaranga y'iyandikisha kuri Irembo, n'uko witegura." },
  { slug: "amategeko-y-umuhanda", label: "Amategeko y'umuhanda", short: "Amasomo 24 ku nzira, umuyobozi, ibyapa, amatara, umuvuduko, inkomane n'impaka." },
  { slug: "ibyapa-by-umuhanda", label: "Ibyapa by'umuhanda", short: "Amoko y'ibyapa n'ibisobanuro by'ibyapa 49 byo mu kizamini, bifatanye n'amafoto." },
  { slug: "ibibazo-by-ikizamini", label: "Ibibazo n'ibisubizo", short: "Ibibazo 20 by'imyitofo n'ibisubizo byabyo, utangire kwimenyereza nta kwiyingira." },
];

function guideGrid(exclude) {
  const items = guides.filter((g) => g.slug !== exclude).map((g) =>
    `<a class="guide-card" href="/${g.slug}/"><b>${esc(g.label)}</b><span>${esc(g.short)}</span></a>`).join("\n");
  return `<div class="guide-grid">${items}</div>`;
}

function page({ slug, title, desc, h1, eyebrow, lede, body, extraSchema = [] }) {
  const canonical = `${BASE}/${slug}/`;
  const bc = {
    "@type": "BreadcrumbList",
    "@id": canonical + "#breadcrumb",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Ahabanza", item: BASE + "/" },
      { "@type": "ListItem", position: 2, name: "Kwiga", item: BASE + "/download" },
      { "@type": "ListItem", position: 3, name: eyebrow, item: canonical },
    ],
  };
  const article = {
    "@type": "Article",
    "@id": canonical + "#article",
    headline: h1,
    description: desc,
    inLanguage: "rw",
    datePublished: UPDATED,
    dateModified: UPDATED,
    author: { "@type": "Organization", name: "Inzira", url: BASE + "/" },
    publisher: { "@type": "Organization", name: "Inzira", url: BASE + "/", logo: { "@type": "ImageObject", url: BASE + "/assets/icon-512.png" } },
    mainEntityOfPage: canonical,
    isPartOf: { "@id": BASE + "/#website" },
  };
  const ld = { "@context": "https://schema.org", "@graph": [article, bc, ...extraSchema] };
  const nav = [
    ["/", "Ahabanza"], ["/ikizamini-cya-provisoire/", "Ikizamini"], ["/amategeko-y-umuhanda/", "Amategeko"],
    ["/ibyapa-by-umuhanda/", "Ibyapa"], ["/ibibazo-by-ikizamini/", "Ibibazo"], ["/download", "Pakura"],
  ].map(([href, label]) => `<a href="${href}"${href === "/" + slug + "/" ? ' aria-current="page"' : ""}>${label}</a>`).join("");
  return `<!doctype html>
<html lang="rw">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="${canonical}">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/icon-192.png">
<meta name="theme-color" content="#071a30">
<meta name="application-name" content="Inzira">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Inzira">
<meta property="og:locale" content="rw_RW">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${BASE}/assets/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Inzira - Witegure ikizamini cya provisoire.">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${BASE}/assets/og.png">
<link rel="stylesheet" href="/guides/guide.css">
<script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
</script>
</head>
<body>
<header class="site-head">
  <div class="wrap head-in">
    <a class="brand" href="/" aria-label="Inzira - Ahabanza">
      <svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#f7c600"/><path d="M16 25V8" stroke="#0b4f8a" stroke-width="4" stroke-linecap="round"/><path d="M9 15l7-8 7 8" stroke="#0b4f8a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>
      <span>Inzira</span>
    </a>
    <nav class="head-nav" aria-label="Ibisobanuro">${nav}</nav>
    <a class="head-cta" href="/download">Pakura APK</a>
  </div>
</header>
<main id="main">
  <article class="wrap">
    <nav class="crumbs" aria-label="Urugendo"><a href="/">Ahabanza</a> / <a href="/download">Kwiga</a> / <span>${esc(eyebrow)}</span></nav>
    <p class="eyebrow">${esc(eyebrow)}</p>
    <h1>${esc(h1)}</h1>
    <p class="lede">${esc(lede)}</p>
    <p class="byline">Inzira · Byavuguruwe ${UPDATED}</p>
    <div class="callout warn"><b>Inzira ni igikoresho cyigenga cyo kwiga.</b> Ntabwo ni ikizamini cyemewe, ntabwo yemewe na Polisi y'Igihugu (RNP) cyangwa Leta y'u Rwanda, ntabwo itanga uruhushya rwo gutwara kandi ntiyigisha gutwara ku muhanda. Ikizamini cyemewe cyo kubona provisoire gifungurwa kuri Irembo.</div>
${body}
    <div class="cta-box">
      <h2>Tangira kwitegura ikizamini cya provisoire</h2>
      <p>Inzira ifite ibibazo 394 by'imyitozo, ibizamini 19 by'imyitofo, amasomo 24 n'ibyapa 69 — bikora nta murongo. Ikizamini cy'imyitofo 01 ni ubuntu.</p>
      <div class="btn-row"><a class="btn" href="/">Fungura Inzira</a><a class="btn ghost" href="/download">Pakura APK ya Android</a></div>
    </div>
    <section>
      <h2>Ibisobanuro by'inyongera</h2>
      ${guideGrid(slug)}
    </section>
  </article>
</main>
<footer class="site-foot">
  <div class="wrap">
    <nav class="foot-links" aria-label="Footer">
      <a href="/">Ahabanza</a><a href="/download">Pakura APK</a><a href="/ikizamini-cya-provisoire/">Ikizamini cya provisoire</a><a href="/amategeko-y-umuhanda/">Amategeko y'umuhanda</a><a href="/ibyapa-by-umuhanda/">Ibyapa by'umuhanda</a><a href="/ibibazo-by-ikizamini/">Ibibazo n'ibisubizo</a><a href="/privacy/">Politiki y'ibanga</a>
    </nav>
    <p class="foot-disc">Inzira ni igikoresho cyigenga cyo kwiga no kwimenyereza ibizamini by'imyitofo ku kizamini cya provisoire cyo gutwara mu Rwanda. Ntabwo ni ikizamini cyemewe cyangwa ikizamini gitangwa na Polisi, ntabwo itanga uruhushya rwo gutwara (harimo uruhushya rw'agateganyo rwo gutwara - permis provisoire), kandi ntabwo igisha gutwara ku muhanda. Ntabwo yemewe na Polisi y'Igihugu (RNP) cyangwa Leta y'u Rwanda.</p>
  </div>
</footer>
</body>
</html>
`;
}

/* ------------------------------------------------------------- 1. Lessons */
{
  const slug = "amategeko-y-umuhanda";
  const title = "Amategeko y'umuhanda mu Rwanda: amasomo 24 yo kwitegura | Inzira";
  const desc = "Soma amasomo 24 y'amategeko y'umuhanda: inzira, umuyobozi, ibyapa, amatara, umuvuduko, inkomane n'impaka zo ku kizamini cya provisoire mu Rwanda.";
  const h1 = "Amategeko y'umuhanda mu Rwanda: amasomo 24 yo kwitegura ikizamini cya provisoire";
  const lede = "Amasomo 24 ya Inzira ashingiye ku Iteka 85/01 rishyiraho amategeko y'umuhanda. Buri somo rifite ingingo z'itegeko, icyo ukora n'urugero — birimo inzira, umuyobozi, ibyapa, amatara, umuvuduko, inkomane, inyandiko, impanuka n'ibindi. Soma amasomo, hanyuma ukore ibibazo 394 n'ibizamini 19 by'imyitofo.";
  const toc = lessons.map((l) => `<li><a href="#isomo-${l.n}">Isomo ${l.n}: ${esc(l.title.rw)}</a></li>`).join("");
  const cards = lessons.map((l) => {
    const blocks = l.blocks.map((b) => `<div class="block">
          <h3>${esc(b.t)}</h3>
          ${b.law ? `<p><b>Itegeko:</b> ${esc(b.law)}</p>` : ""}
          ${b.do ? `<p><b>Icyo ukora:</b> ${esc(b.do)}</p>` : ""}
          ${b.ex ? `<p><b>Urugero:</b> ${esc(b.ex)}</p>` : ""}
        </div>`).join("");
    const arts = Array.isArray(l.articles) ? l.articles.join(", ") : "";
    return `<section class="lesson-card" id="isomo-${l.n}">
        <h2>Isomo ${l.n}: ${esc(l.title.rw)}</h2>
        <p class="lede">${esc(l.lede.rw)}</p>
        <p class="refs">Ingingo z'itegeko: ${esc(arts)} · Ingingo z'isomo: ${l.blocks.length}</p>
        ${blocks}
        <a class="totop" href="#toc">↑ Subira ku birimo</a>
      </section>`;
  }).join("\n");
  const body = `<div class="callout info"><b>Ibyo ushobora gukora:</b> rimwe na rimwe, soma isomo rimwe, hanyuma ukore ibibazo 10 by'ubwoko bumwe muri Inzira. Ibi bifasha kumenya aho utari munsi no kwibuka amategeko.</div>
    <nav class="toc" id="toc" aria-label="Ibirimo by'amasomo"><b>Ibirimo: amasomo 24</b><ol>${toc}</ol></nav>
    <div class="article-body">${cards}</div>`;
  const out = page({ slug, title, desc, h1, eyebrow: "Amategeko y'umuhanda", lede, body });
  fs.mkdirSync(path.join(ROOT, slug), { recursive: true });
  fs.writeFileSync(path.join(ROOT, slug, "index.html"), out, "utf8");
  console.log(slug, "words", wordCount(out));
}

/* --------------------------------------------------------------- 2. Signs */
{
  const slug = "ibyapa-by-umuhanda";
  const title = "Ibyapa by'umuhanda mu Rwanda: amoko, ibisobanuro n'ibyapa 49 | Inzira";
  const desc = "Menya ibyapa 49 by'umuhanda mu Rwanda: ibiburira, ibibuza, ibitegeka, iby'uburenganzira, ibiyobora n'amatara n'icyo buri cyapa gisobanura.";
  const h1 = "Ibyapa by'umuhanda mu Rwanda: amoko n'ibisobanuro by'ibyapa 49 byo mu kizamini";
  const lede = "Ibyapa ni uruhande rukomeye rw'ikizamini cya provisoire. Muri Inzira hari ibyapa 69: ibyapa 20 byo kwigisha n'ibyapa 49 byo mu bibazo by'imyitofo. Aha hari ibisobanuro by'ibyapa 49 byo mu kizamini, bifatanye n'amoko yabyo n'ingingo z'itegeko.";
  // Rebuild the public sign image folder from the original PNGs only.
  fs.rmSync(path.join(ROOT, "assets", "seo", "signs"), { recursive: true, force: true });
  const familyOrder = ["warning", "prohibition", "mandatory", "priority", "information", "lights"];
  const familyInfo = {
    warning: { label: "Ibyapa biburira", desc: "Mpandeshatu y'umutuku iburira ku cyago kiri imbere. Ntibibuza urugendo, ariko bikutegeka kwitonda, kugabanya umuvuduko no kwitegura." },
    prohibition: { label: "Ibyapa bibuza", desc: "Uruziga rutukura bubuza igikorwa runaka — urugero kunyura, guhagarara, guhindukira cyangwa kurenza umuvuduko runaka." },
    mandatory: { label: "Ibyapa bitegeka", desc: "Uruziga rw'ubururu butegeka igikorwa runaka — urugero umuvuduko muto, icyerekezo cyangwa inzira y'abanyamaguru n'abanyamitende." },
    priority: { label: "Ibyapa by'uburenganzira", desc: "Bigena uwagomba gutambuka mbere cyangwa gutanga inzira ku binyabiziga bindi." },
    information: { label: "Ibyapa biyobora", desc: "Bitanga amakuru ku nzira, ku birango byayo, ku bitaro cyangwa ku iherezo ry'ibibujijwe." },
    lights: { label: "Amatara y'ibimenyetso", desc: "Amatara atukura, y'umuhondo n'icyatsi agenzura urugendo ku masanganano n'ahandi." },
  };
  const keys = Object.keys(signs);
  const familySections = familyOrder.map((fam) => {
    const list = keys.filter((k) => signs[k].family === fam);
    const items = list.map((k) => {
      const s = signs[k];
      const name = clean(s.name && s.name.rw) || clean(s.name && s.name.en) || k;
      const meaning = clean(s.meaning && s.meaning.rw) || "";
      let thumb = "";
      const srcMatch = String(s.svg || "").match(/src="([^"]+)"/);
      if (srcMatch) {
        const src = srcMatch[1].replace(/^\/+/, "");
        if (src.startsWith("assets/q/")) {
          // Always use the original raster image (never the auto-traced "clean"
          // SVGs, which deform some signs). assets/q/ is excluded from Vercel,
          // so copy the original PNGs to a public SEO folder that is deployed.
          const base = path.posix.basename(src).replace(/\.(svg|png|jpe?g|webp)$/i, "");
          const pngRel = base + ".png";
          const pngSrc = path.join(ROOT, "assets", "q", pngRel);
          if (fs.existsSync(pngSrc)) {
            const dest = path.join(ROOT, "assets", "seo", "signs", pngRel);
            fs.mkdirSync(path.dirname(dest), { recursive: true });
            fs.copyFileSync(pngSrc, dest);
            thumb = `<span class="sign-thumb"><img src="/assets/seo/signs/${esc(pngRel)}" alt="${esc(name)}" loading="lazy" width="48" height="48"></span>`;
          } else if (fs.existsSync(path.join(ROOT, src))) {
            const rel = src.slice("assets/q/".length);
            const dest = path.join(ROOT, "assets", "seo", "signs", rel);
            fs.mkdirSync(path.dirname(dest), { recursive: true });
            fs.copyFileSync(path.join(ROOT, src), dest);
            thumb = `<span class="sign-thumb"><img src="/assets/seo/signs/${esc(rel)}" alt="${esc(name)}" loading="lazy" width="48" height="48"></span>`;
          }
        } else if (src.startsWith("assets/seo/") && fs.existsSync(path.join(ROOT, src))) {
          thumb = `<span class="sign-thumb"><img src="/${esc(src)}" alt="${esc(name)}" loading="lazy" width="48" height="48"></span>`;
        }
      }
      const type = clean(s.type && s.type.rw) || familyInfo[fam].label;
      const ref = s.article ? ` · Ingingo ${esc(s.article)}` : "";
      return `<li class="sign-item">${thumb}<div class="sign-body"><b>${esc(name)}</b><p>${esc(meaning)}</p><span class="sign-ref">${esc(type)}${ref}</span></div></li>`;
    }).join("\n");
    return `<section class="signs-family" id="ifamilye-${fam}">
        <span class="pill">${list.length} ibyapa</span>
        <h2>${esc(familyInfo[fam].label)}</h2>
        <p>${esc(familyInfo[fam].desc)}</p>
        <ul class="sign-list">${items}</ul>
      </section>`;
  }).join("\n");
  const toc = familyOrder.map((fam) => `<li><a href="#ifamilye-${fam}">${esc(familyInfo[fam].label)} (${keys.filter((k) => signs[k].family === fam).length})</a></li>`).join("");
  const body = `<div class="callout info"><b>Uko usoma icyapa:</b> banza urebe ishape n'ibara — uruziga rutukura bubuza, mpandeshatu y'umutuku iburira, uruziga rw'ubururu butegeka — hanyuma usome ikirango n'icyapa cy'inyongera. Muri Inzira ushobora kubona ibyapa 69 byose n'ibisobanuro byabyo.</div>
    <nav class="toc" aria-label="Ibirimo by'ibyapa"><b>Amoko y'ibyapa</b><ol>${toc}</ol></nav>
    ${familySections}`;
  const out = page({ slug, title, desc, h1, eyebrow: "Ibyapa by'umuhanda", lede, body });
  fs.mkdirSync(path.join(ROOT, slug), { recursive: true });
  fs.writeFileSync(path.join(ROOT, slug, "index.html"), out, "utf8");
  console.log(slug, "signs", keys.length, "words", wordCount(out));
}

/* ---------------------------------------------------------- 3. Exam guide */
{
  const slug = "ikizamini-cya-provisoire";
  const title = "Ikizamini cya provisoire mu Rwanda: Irembo n'uko witegura | Inzira";
  const desc = "Uko ikizamini cya provisoire gikorwa mu Rwanda: iyandikisha kuri Irembo, amafaranga RWF 5,000, indimi, uburyo bwo kwiga n'ibizamini by'imyitofo bya Inzira.";
  const h1 = "Ikizamini cya provisoire mu Rwanda: uko witegura n'ibyo ukwiye kumenya";
  const lede = "Ikizamini cya provisoire ni urugendo rwa mbere rwo kubona uruhushya rw'agateganyo rwo gutwara (permis provisoire). Aha usanga amakuru y'iyandikisha kuri Irembo n'uko Inzira igufasha kwitegura ikizamini — nka porogaramu yigenga, atari ikizamini cyemewe.";
  const faqs = [
    ["Ikizamini cya provisoire gitangwa na nde?", "Ikizamini cya provisoire gitangwa na Polisi y'Igihugu y'u Rwanda (RNP), kandi iyandikishe rikorwa kuri Irembo. Inzira ni igikoresho cyigenga cyo kwitegura, ntabwo gitanga ikizamini."],
    ["Ni amafaranga angahe yo kwiyandikisha ku kizamini cya provisoire?", "Amakuru ya Irembo yemejwe ku wa 24 Ukuboza 2026 yerekana amafaranga y'ikizamini ari RWF 5,000, yishyurwa kuri Irembo. Reba amafaranga agezweho kuri irembo.gov.rw; Inzira ntibika ayo mafaranga."],
    ["Ikizamini cya provisoire gikorwa mu ndimi zihe?", "Irembo itanga uburyo bwo gukora ikizamini mu Kinyarwanda, mu Cyongereza cyangwa mu Gifaransa, haba mu buryo bwa mudasobwa cyangwa impapuro. Reba amahitamo agezweho igihe wiregistra kuri Irembo."],
    ["Nshobora kwiga nta murongo (offline)?", "Yego. Nyuma yo kwifungura rimwe, amasomo, ibibazo n'ibyapa bibikwa kuri telefone cyangwa muri browser, ugakomeza kwiga utaronse interineti. Kwishyura no gufungura ibizamini by'ifatabuguzi bikeneye interineti."],
    ["Inzira ni ikizamini cyemewe?", "Oya. Inzira ntiyemewe na RNP cyangwa Leta y'u Rwanda; ntatanga uruhushya rwo gutwara kandi ntiyigisha gutwara ku muhanda. Inzira ni igikoresho cyigenga cyo kwiga no kwimenyereza."],
    ["Inzira isaba ijambo ry'ibanga cyangwa OTP ya Irembo?", "Oya. Inzira ntisaba ijambo ry'ibanga cyangwa OTP ya Irembo, ifoto y'indangamuntu cyangwa icyemezo cy'urukingo. Ibi ni iby'agenga ku makuru yawe."],
  ];
  const faqHtml = faqs.map(([q, a], i) => `<details class="faq-item"${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><div class="a">${esc(a)}</div></details>`).join("\n");
  const faqSchema = { "@type": "FAQPage", "@id": `${BASE}/${slug}/#faq`, mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const body = `<div class="callout info"><b>Inzira ni igikoresho cyigenga.</b> Ikizamini nyakuri cyo kubona provisoire gitangwa na Polisi y'Igihugu (RNP) kandi iyandikishe ryacyo rikorwa kuri <a href="https://irembo.gov.rw" rel="noopener noreferrer">Irembo</a>. Amakuru y'iyandikisha ahinduka; buri gihe reba amakuru agezweho kuri Irembo.</div>

<h2>Ikizamini cya provisoire ni iki?</h2>
<p>Ikizamini cya provisoire ni ikizamini cy'amategeko y'umuhanda gitangwa na Polisi y'Igihugu y'u Rwanda (RNP), gikorwa mbere yo kubona uruhushya rw'agateganyo rwo gutwara (permis provisoire). Iyandikishe ryacyo rikorwa kuri Irembo mu serivisi yitwa <b>Registration for driving test - provisional paper based or computer based</b>.</p>
<p>Amakuru yemejwe kuri Irembo ku wa 24 Ukuboza 2026:</p>
<ul>
  <li><b>Amafaranga:</b> RWF 5,000, yishyurwa kuri Irembo; Inzira ntibika ayo mafaranga. Inzira ikoresha amafaranga yayo yihariye ku buyobozi n'ifatabuguzi.</li>
  <li><b>Igihe cyo gutunganya:</b> umunsi umwe (1 day).</li>
  <li><b>Imyaka n'ibirango:</b> indangamuntu y'u Rwanda, imyaka 16 cyangwa hejuru; telefoni cyangwa imeyili ikora.</li>
  <li><b>Indimi:</b> Kinyarwanda, Icyongereza cyangwa Igifaransa.</li>
  <li><b>Uburyo:</b> ikizamini cya mudasobwa (computer-based) cyangwa impapuro (paper-based).</li>
  <li><b>Igihe cyo kwishyura:</b> nimero ya fagitire (billing number) igira amasaha 8 mbere yo guhagarika; umwanya utishyuwe usubizwa abandi.</li>
  <li><b>Iyandikishe:</b> binyuze kuri interineti gusa; USSD ntabwo ikoreshwa.</li>
</ul>

<h2>Uko witegura ikizamini cya provisoire: intambwe eshanu</h2>
<ol>
  <li><b>Soma amategeko.</b> Tangira ku masomo 24 ya Inzira: inzira, umuyobozi, ibyapa, amatara, umuvuduko, inkomane, inyandiko, impanuka n'abandi bakoresha umuhanda. <a href="/amategeko-y-umuhanda/">Reba amasomo yose</a>.</li>
  <li><b>Menya ibyapa.</b> Omenya ishape, ibara n'ikirango cy'icyapa; ibyapa 69 biri muri Inzira, harimo ibyapa 49 byo mu kizamini. <a href="/ibyapa-by-umuhanda/">Reba ibisobanuro by'ibyapa</a>.</li>
  <li><b>Kora ibibazo ku ngingo.</b> Kora ibibazo 394 by'imyitofo, urebe aho ukunda kwibeshya hanyuma usubiremo iyo ngingo. <a href="/ibibazo-by-ikizamini/">Raba ibibazo 20 by'imyitofo n'ibisubizo</a>.</li>
  <li><b>Kora ibizamini by'imyitofo.</b> Inzira ifite ibizamini 19 by'imyitofo: buri kimwe gifite ibibazo 20 mu minota 20, amanota yo gutsinda 12/20. Nta bisubizo bigaragara kugeza wohereje ikizamini. Ikizamini cya 01 ni ubuntu; ibindi bisaba ifatabuguzi cyangwa umwanya w'ishuri.</li>
  <li><b>Subiramo amakosa.</b> Nyuma ya buri kizamini, reba ingingo z'ibibazo wibeshye, usome isomo ryayo, hanyuma wongere ukore ikizamini gishya.</li>
</ol>

<h2>Inzira ifasha gute mu kwitegura?</h2>
<ul>
  <li><b>Ibibazo 394 by'imyitofo</b> ku ngingo: amategeko, ibyapa, umuvuduko, amatara, umutekano n'inyandiko.</li>
  <li><b>Ibizamini 19 by'imyitofo</b> ku ishuri ry'ikizamini: ibibazo 20, iminota 20, gutsinda 12/20.</li>
  <li><b>Amasomo 24</b> ashingiye kuri Gazette, buri somo rifite ingingo z'itegeko, icyo ukora n'urugero.</li>
  <li><b>Ibyapa 69</b>: ibyapa 20 byo kwigisha n'ibyapa 49 byo mu bibazo by'imyitofo.</li>
  <li><b>Iterambere ryawe</b>: amanota, ingingo zigoye, imyitozo n'ibizamini byakozwe — bibikwa kuri telefone, kandi bikomeza hamwe n'ikindi gikoresho niba ufite konti.</li>
  <li><b>Nta murongo:</b> nyuma yo kwifungura rimwe, ushobora kwiga utaronse interineti.</li>
</ul>
<p>Ufite ibintu by'ubuntu: ibibazo 10, amasomo 2, ibyapa 10 n'ikizamini cy'imyitofo 01. Ifatabuguzi rifungura ibintu byose; ureba ibiciro ku <a href="/download">paji yo pakuriro</a>.</p>

<h2>Ibibazo bikunze kubazwa ku kizamini cya provisoire</h2>
<div class="faq-list">${faqHtml}</div>`;
  const out = page({ slug, title, desc, h1, eyebrow: "Ikizamini cya provisoire", lede, body, extraSchema: [faqSchema] });
  fs.mkdirSync(path.join(ROOT, slug), { recursive: true });
  fs.writeFileSync(path.join(ROOT, slug, "index.html"), out, "utf8");
  console.log(slug, "words", wordCount(out));
}

/* ------------------------------------------------------ 4. Sample questions */
{
  const slug = "ibibazo-by-ikizamini";
  const title = "Ibibazo by'ikizamini cya provisoire: ibibazo 20 n'ibisubizo | Inzira";
  const desc = "Kora ibibazo 20 byo kwitegura ikizamini cya provisoire mu Rwanda, urebe ibisubizo by'ukuri, hanyuma ukomeze kuri Inzira ibibazo 394 n'ibizamini 19.";
  const h1 = "Ibibazo by'ikizamini cya provisoire: ibibazo 20 by'imyitofo n'ibisubizo";
  const lede = "Aya ni ibibazo 20 biri mu kizamini cy'imyitofo 01 (ubuntu) cya Inzira. Kora buri kibazo, urebe igisubizo cy'ukuri, hanyuma ukomeze kuri porogaramu aho hari ibibazo 394 n'ibizamini 19 by'imyitofo. Si ibibazo by'ikizamini cyemewe.";
  const topics = { safety: "Umutekano", signs: "Ibyapa", speed: "Umuvuduko", lights: "Amatara", docs: "Inyandiko", priority: "Uburenganzira" };
  const letters = ["A", "B", "C", "D", "E"];
  const qs = freeBank.questions;
  const cards = qs.map((q, i) => {
    const img = q.img && fs.existsSync(path.join(ROOT, q.img)) ? `<div class="q-img"><img src="/${esc(q.img)}" alt="Ifoto y'ikibazo ${i + 1}" loading="lazy"></div>` : "";
    const opts = q.o.map((o, j) => `<li${j === q.a ? ' class="correct"' : ""}>${letters[j]}) ${esc(o)}${j === q.a ? " — igisubizo cy'ukuri" : ""}</li>`).join("");
    return `<section class="question-card" id="ikibazo-${i + 1}">
        <div class="q-meta">Ikibazo ${i + 1}/${qs.length} · ${esc(topics[q.t] || q.t)} · ${esc(q.id)}</div>
        <h2>${esc(q.q)}</h2>
        ${img}
        <ul class="options">${opts}</ul>
        <p class="answer-line">Igisubizo cy'ukuri: ${letters[q.a]}) ${esc(q.o[q.a])}</p>
      </section>`;
  }).join("\n");
  const body = `<div class="callout info"><b>Uko wakoresha iyi paji:</b> banza ufunge ibisubizo (ushobora kwandika ku karatasi), hanyuma urebe igisubizo cy'ukuri kuri buri kibazo. Nyuma yaho, kora ikizamini cy'imyitofo cyuzuye muri Inzira kugira ngo ubone amanota yawe n'ingingo zigoye.</div>
    <div class="article-body">${cards}</div>`;
  const out = page({ slug, title, desc, h1, eyebrow: "Ibibazo n'ibisubizo", lede, body });
  fs.mkdirSync(path.join(ROOT, slug), { recursive: true });
  fs.writeFileSync(path.join(ROOT, slug, "index.html"), out, "utf8");
  console.log(slug, "questions", qs.length, "words", wordCount(out));
}
