/* Inzira landing page — language switch, reveal on scroll, header state. */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  const STR = {
    rw: {
      metaTitle: "Inzira — Pakura porogaramu ya Android | Menya amategeko. Tsinda ikizamini.",
      metaDesc: "Inzira: ibibazo 394 by'ikizamini, amasomo 24 ashingiye kuri Gazette, ibyapa 69 n'ibizamini 19 by'imyitozo. Pakura APK ya Android cyangwa ukoreshe kuri interineti — nta murongo ukenera.",
      skip: "Simbukira ku birimo",
      brandTag: "Menya amategeko",
      navFeatures: "Ibirimo", navHow: "Uko bikorwa", navDownload: "Pakura", navCommunity: "Umuryango",
      ctaSmall: "Pakura APK",
      heroEyebrow: "Porogaramu y'ikizamini cy'ubushoferi · Android na interineti",
      heroTitleA: "Menya amategeko.",
      heroTitleB: "Tsinda ikizamini.",
      heroLede: "Inzira igufasha kwiga ibibazo 394 by'ikizamini, amasomo 24 ashingiye kuri Gazette, ibyapa 69 n'ibizamini 19 by'imyitozo — mu Kinyarwanda, n'utaronse umurongo.",
      heroDownload: "Pakura kuri Android",
      heroWeb: "Fungura kuri interineti",
      heroDownloadMeta: "APK ya v1.3.6 · Android 8.0+ · 9.7 MB",
      heroNote: "Ntabwo turi kuri Play Store kuri ubu: pakura APK uyishyire muri telefoni.",
      phoneAlt: "Urugero rw'ipaji y'intangiriro ya Inzira",
      floatSigns: "ibyapa",
      floatMocks: "ibizamini by'imyitozo",
      statQ: "ibibazo by'ikizamini", statL: "amasomo ashingiye kuri Gazette", statS: "ibyapa byigwa", statM: "ibizamini by'imyitozo",
      featEyebrow: "Ibirimo muri Inzira",
      featTitle: "Byose ukeneye kugira utsinde ikizamini",
      featSub: "Ibirimo byose bikora nta murongo, ku telefoni cyangwa muri browser.",
      f1Title: "Ibibazo 394 n'ibizamini 19",
      f1Body: "Kora ibibazo ku ngingo, cyangwa ikizamini cy'imyitozo y'ibibazo 20 mu minota 20, usabwe 12 kugira gutsinda.",
      f2Title: "Amasomo 24 ashingiye kuri Gazette",
      f2Body: "Amategeko y'umuhanda (Decree 85/01) mu masomo yoroshye, n'ibice 96 bisobanura itegeko, icyo ukora n'urugero.",
      f3Title: "Ibyapa 69 bishushanyije",
      f3Body: "Ibyapa 20 byo kwigisha n'ibyapa 49 by'ikizamini, bishobora gushakishwa no kugabanywa mu byiciro.",
      f4Title: "Ntukeneye umurongo",
      f4Body: "Ikimenyetso cyose n'amasomo bibarizwa mu telefoni, ugakomeza kwiga utaronse interineti.",
      f5Title: "Kinyarwanda mbere, na EN/FR",
      f5Body: "Hindura ururimi n'isura (light/dark) ako kanya. Amasomo, ibizamini n'ibyapa bijyana n'ururimi.",
      f6Title: "Iterambere ryawe rigaragara",
      f6Body: "Amanota, imyitozo y'ibice bigoye n'umusaruro wa buri ngingo — kandi ubashishije konti, bigenda hamwe n'ibindi bikoresho.",
      showMocksAlt: "Ibizamini by'imyitozo muri Inzira bifite amafoto y'ibyapa",
      show1Eyebrow: "Ibizamini by'imyitozo",
      show1Title: "19 ibizamini mu buryo bw'ikizamini nyakuri",
      show1Body: "Ikizamini cya mbere ni ubuntu; ibindi 18 bisaba ifatabuguzi. Kuri buri karita, ubona ikimenyetso kigaragaza ibyapa bizaba mu kizamini.",
      show1B1: "Ibibazo 20 · Iminota 20 · 12/20 kugira gutsinda",
      show1B2: "Nta gisubizo kiboneka kugeza wohereje ikizamini",
      show1B3: "Amanota ya buri kizamini abikwa mu telefoni",
      show2Eyebrow: "Ibyapa n'amasomo",
      show2Title: "Menya ikimenyetso mbere y'ikizamini",
      show2Body: "Fungura ibyapa 69 n'amasomo 24: buri somo rifite ibice bigufi, ingingo z'itegeko n'ibisobanuro by'icyo ukora. Amasomo 17–24 (Exam Pack) yongeweho ku byapa, amatara, ibikoresho, imitwaro, inyandiko, impanuka, abandi bakoresha umuhanda n'ibirango.",
      show2B1: "Ibyapa 49 by'ikizamini bifite izina n'icyo bisobanura",
      show2B2: "Ingingo z'itegeko kuri buri somo",
      show2B3: "Ururimi n'isura wahindura ako kanya",
      showSignsAlt: "Ibyapa byo mu muhanda muri Inzira",
      howEyebrow: "Uko ubona Inzira",
      howTitle: "Intambwe eshatu zo gutangira",
      howSub: "Nta konti ikenewe mbere yo kwiga. Tangira n'abintu by'ubuntu.",
      s1Title: "Pakura APK",
      s1Body: "Kanda buto ya “Pakura kuri Android”. APK ni 9.7 MB, ikora kuri Android 8.0 no hejuru.",
      s2Title: "Yishyire mu telefoni",
      s2Body: "Fungura dosiye yapakuwe. Niba Android ibaza, emera “Install unknown apps” ku browser wakoresheje, hanyuma ukande Install.",
      s3Title: "Tangira kwiga",
      s3Body: "Kora ibibazo 10 by'ubuntu, amasomo 2, ibyapa 10 n'ikizamini cya mbere ku buntu. Nufuza byose, hitamo ifatabuguzi cyangwa kode y'ishuri.",
      dlEyebrow: "Pakura",
      dlTitle: "Inzira kuri telefoni yawe",
      dlBody: "Porogaramu yuzuye iri mu APK imwe: amasomo, ibizamini, ibyapa n'ubushobozi bwo kwiga utaronse interineti. Iyi ni yo verisiyo nshya.",
      dlBtn: "Pakura APK (v1.3.6)",
      dlWeb: "Fungura kuri interineti",
      dlChip3: "Verisiyo 1.3.6",
      dlChip2: "APK · 9.7 MB",
      dlPanelTitle: "Icyo ukenera mbere yo gukanda Install",
      dlReq1: "Telefoni cyangwa tablet ya Android 8.0 cyangwa hejuru.",
      dlReq2: "Umwanya w'ubusa wa MB 10 (APK ni 9.7 MB).",
      dlReq3: "Browser n'ubushobozi bwo kwemera “Install unknown apps”.",
      dlReqNote: "Ntabwo turi kuri Google Play kuri ubu. Iyi APK ni iya Inzira, ishyizweho umukono n'urufunguzo rumwe n'izindi verisiyo.",
      commEyebrow: "Umuryango",
      commTitle: "Jya mu muryango wa Inzira kuri WhatsApp",
      commBody: "Baza ibibazo, sanganira inama n'abandi biga, kandi ubone amakuru mashya.",
      commBtn: "Injira kuri WhatsApp",
      plansEyebrow: "Ifatabuguzi",
      plansTitle: "Tangira ku buntu. Fungura byose igihe witeguye.",
      plansSub: "Iby'ubuntu bihagije kugerageza Inzira. Ifatabuguzi rifungura ibintu byose.",
      freeTitle: "Ubuntu",
      freeSub: "Ibirimo kuri konti y'ubuntu",
      free1: "Ibibazo 10 (6 bifite amafoto)",
      free2: "Amasomo 2 kuri 24",
      free3: "Ibyapa 10 kuri 69",
      free4: "Ikizamini cya mbere (01)",
      freeCta: "Tangira ku rubuga",
      paidTitle: "Ifatabuguzi rya Inzira",
      paidSub: "Ibintu byose: ibibazo 394, amasomo 24, ibyapa 69 n'ibizamini 19",
      plan1: "Umunsi 1", plan2: "Iminsi 7", plan3: "Ukwezi (30 iminsi)", plan4: "Amezi 3 (90 iminsi)",
      paidNote: "Wishyura ukoresheje MTN MoMo; umuyobozi yemeza nyuma y'uko wohereje FT Id. Kode y'ishuri ifungura ibintu byose.",
      footTag: "Menya amategeko. Tsinda ikizamini.",
      footDisclaimer: "Inzira ni igikoresho cyo kwigisha. Ntabwo ihagarariye Polisi y'Igihugu (RNP) cyangwa Leta y'u Rwanda.",
      footWeb: "Fungura porogaramu",
      footDownload: "Pakura APK (v1.3.6)",
      footCommunity: "Umuryango kuri WhatsApp",
      footCopy: "© 2026 Inzira · Rwanda",
      footVersion: "Verisiyo 1.3.6 · APK ya Android"
    },
    en: {
      metaTitle: "Inzira — Download the Android app | Learn the rules. Pass the test.",
      metaDesc: "Inzira: 394 exam questions, 24 lessons drawn from the Official Gazette, 69 road signs and 19 mock exams. Download the Android APK or use it in your browser — works offline.",
      skip: "Skip to content",
      brandTag: "Learn the rules",
      navFeatures: "Features", navHow: "How it works", navDownload: "Download", navCommunity: "Community",
      ctaSmall: "Get the APK",
      heroEyebrow: "Driving-theory exam prep · Android & web",
      heroTitleA: "Learn the rules.",
      heroTitleB: "Pass the test.",
      heroLede: "Inzira helps you study 394 exam questions, 24 lessons drawn from the Official Gazette, 69 road signs and 19 mock exams — in Kinyarwanda, even offline.",
      heroDownload: "Download for Android",
      heroWeb: "Open the web app",
      heroDownloadMeta: "APK v1.3.6 · Android 8.0+ · 9.7 MB",
      heroNote: "Not on Google Play yet: download the APK and install it on your phone.",
      phoneAlt: "Inzira home screen preview",
      floatSigns: "road signs",
      floatMocks: "mock exams",
      statQ: "exam questions", statL: "lessons from the Gazette", statS: "road signs to learn", statM: "mock exams",
      featEyebrow: "What's inside Inzira",
      featTitle: "Everything you need to walk into the exam prepared",
      featSub: "Everything works offline, on your phone or in your browser.",
      f1Title: "394 questions, 19 mock exams",
      f1Body: "Practise by topic, or sit a 20-question, 20-minute mock exam — 12/20 to pass.",
      f2Title: "24 lessons from the Official Gazette",
      f2Body: "Road rules from Decree 85/01 in plain lessons — 96 blocks covering the law, what to do and an example.",
      f3Title: "69 road signs, picture-first",
      f3Body: "20 teaching cards and 49 exam sign pictures, searchable and filterable by family.",
      f4Title: "Works offline",
      f4Body: "Every image and lesson is stored on your device, so you can keep studying without a connection.",
      f5Title: "Kinyarwanda first, plus EN & FR",
      f5Body: "Switch language and light/dark theme instantly. Lessons, exams and signs follow your language.",
      f6Title: "See your progress",
      f6Body: "Score, weak-topic drills and per-topic accuracy — synced across devices when you sign in.",
      showMocksAlt: "Inzira mock exams showing sign picture thumbnails",
      show1Eyebrow: "Mock exams",
      show1Title: "19 mocks in the real exam format",
      show1Body: "Mock 01 is free; the other 18 need a subscription. Every card previews a sign picture from that exam.",
      show1B1: "20 questions · 20 minutes · 12/20 to pass",
      show1B2: "No answers shown until you submit",
      show1B3: "Every mock score is saved on your device",
      show2Eyebrow: "Signs & lessons",
      show2Title: "Know the sign before the test",
      show2Body: "Explore 69 sign cards and 24 lessons: each lesson breaks the rules into short blocks with article references and what to do. Lessons 17–24 (Exam Pack) cover signs, lights, equipment, loads, documents, accidents, other road users and road markings.",
      show2B1: "49 exam sign pictures with a name and meaning",
      show2B2: "Article references on every lesson",
      show2B3: "Change language and theme instantly",
      showSignsAlt: "Inzira road sign library",
      howEyebrow: "How to get Inzira",
      howTitle: "Three simple steps to start",
      howSub: "No account needed to start learning. Begin with the free content.",
      s1Title: "Download the APK",
      s1Body: "Tap “Download for Android”. The APK is 9.7 MB and runs on Android 8.0 and newer.",
      s2Title: "Install it",
      s2Body: "Open the downloaded file. If Android asks, allow “Install unknown apps” for your browser, then tap Install.",
      s3Title: "Start learning",
      s3Body: "Try 10 free questions, 2 lessons, 10 signs and Mock 01 free. When you are ready, choose a plan or use a school code.",
      dlEyebrow: "Download",
      dlTitle: "Inzira on your phone",
      dlBody: "The full app is one APK: lessons, mock exams, signs and offline study. This is the latest version.",
      dlBtn: "Download APK (v1.3.6)",
      dlWeb: "Open the web app",
      dlChip3: "Version 1.3.6",
      dlChip2: "APK · 9.7 MB",
      dlPanelTitle: "Before you tap Install",
      dlReq1: "An Android phone or tablet on 8.0 or newer.",
      dlReq2: "About 10 MB of free space (the APK is 9.7 MB).",
      dlReq3: "A browser and permission to allow “Install unknown apps”.",
      dlReqNote: "We are not on Google Play yet. This is Inzira's signed APK, using the same signing key as earlier versions.",
      commEyebrow: "Community",
      commTitle: "Join the Inzira community on WhatsApp",
      commBody: "Ask questions, share tips with other learners and get updates.",
      commBtn: "Join on WhatsApp",
      plansEyebrow: "Plans",
      plansTitle: "Start free. Unlock everything when ready.",
      plansSub: "The free tier is enough to try Inzira. A subscription unlocks everything.",
      freeTitle: "Free",
      freeSub: "Included on the free account",
      free1: "10 questions (6 with pictures)",
      free2: "2 of 24 lessons",
      free3: "10 of 69 signs",
      free4: "Mock exam 01",
      freeCta: "Start on the web",
      paidTitle: "Inzira subscription",
      paidSub: "Everything: 394 questions, 24 lessons, 69 signs and 19 mocks",
      plan1: "1 day", plan2: "7 days", plan3: "30 days", plan4: "90 days",
      paidNote: "Pay with MTN MoMo; an admin confirms after you submit the FT ID. A school code unlocks everything.",
      footTag: "Learn the rules. Pass the test.",
      footDisclaimer: "Inzira is a study aid. It is not endorsed by the Rwanda National Police (RNP) or the Government of Rwanda.",
      footWeb: "Open the app",
      footDownload: "Download APK (v1.3.6)",
      footCommunity: "WhatsApp community",
      footCopy: "© 2026 Inzira · Rwanda",
      footVersion: "Version 1.3.6 · Android APK"
    },
    fr: {
      metaTitle: "Inzira — Télécharger l'application Android | Apprenez le code. Réussissez l'examen.",
      metaDesc: "Inzira : 394 questions d'examen, 24 leçons tirées du Journal officiel, 69 panneaux et 19 examens blancs. Téléchargez l'APK Android ou utilisez-la dans votre navigateur — fonctionne hors ligne.",
      skip: "Aller au contenu",
      brandTag: "Apprenez le code",
      navFeatures: "Fonctionnalités", navHow: "Comment ça marche", navDownload: "Télécharger", navCommunity: "Communauté",
      ctaSmall: "Obtenir l'APK",
      heroEyebrow: "Préparation au code de la route · Android et web",
      heroTitleA: "Apprenez le code.",
      heroTitleB: "Réussissez l'examen.",
      heroLede: "Inzira vous aide à étudier 394 questions d'examen, 24 leçons tirées du Journal officiel, 69 panneaux et 19 examens blancs — en kinyarwanda, même hors ligne.",
      heroDownload: "Télécharger pour Android",
      heroWeb: "Ouvrir l'application web",
      heroDownloadMeta: "APK v1.3.6 · Android 8.0+ · 9,7 Mo",
      heroNote: "Pas encore sur Google Play : téléchargez l'APK et installez-le sur votre téléphone.",
      phoneAlt: "Aperçu de l'écran d'accueil d'Inzira",
      floatSigns: "panneaux",
      floatMocks: "examens blancs",
      statQ: "questions d'examen", statL: "leçons tirées du Journal officiel", statS: "panneaux à apprendre", statM: "examens blancs",
      featEyebrow: "Ce que contient Inzira",
      featTitle: "Tout ce qu'il faut pour aborder l'examen sereinement",
      featSub: "Tout fonctionne hors ligne, sur téléphone ou dans le navigateur.",
      f1Title: "394 questions, 19 examens blancs",
      f1Body: "Entraînez-vous par thème ou faites un examen blanc de 20 questions en 20 minutes — 12/20 pour réussir.",
      f2Title: "24 leçons tirées du Journal officiel",
      f2Body: "Le code de la route (décret 85/01) en leçons claires — 96 blocs : la loi, que faire, un exemple.",
      f3Title: "69 panneaux illustrés",
      f3Body: "20 fiches pédagogiques et 49 panneaux d'examen, avec recherche et filtres par famille.",
      f4Title: "Fonctionne hors ligne",
      f4Body: "Chaque image et leçon est enregistrée sur l'appareil : continuez à étudier sans connexion.",
      f5Title: "Kinyarwanda d'abord, puis EN et FR",
      f5Body: "Changez de langue et de thème instantanément. Leçons, examens et panneaux suivent votre langue.",
      f6Title: "Suivez vos progrès",
      f6Body: "Score, exercices ciblés et précision par thème — synchronisés quand vous vous connectez.",
      showMocksAlt: "Examens blancs d'Inzira avec vignettes de panneaux",
      show1Eyebrow: "Examens blancs",
      show1Title: "19 examens blancs au format réel",
      show1Body: "L'examen 01 est gratuit ; les 18 autres nécessitent un abonnement. Chaque carte montre un panneau présent dans cet examen.",
      show1B1: "20 questions · 20 minutes · 12/20 pour réussir",
      show1B2: "Aucune réponse affichée avant l'envoi",
      show1B3: "Chaque score est enregistré sur l'appareil",
      show2Eyebrow: "Panneaux et leçons",
      show2Title: "Maîtrisez le panneau avant l'examen",
      show2Body: "Explorez 69 fiches de panneaux et 24 leçons : chaque leçon découpe les règles en blocs courts avec les articles et ce qu'il faut faire. Les leçons 17–24 (Exam Pack) couvrent panneaux, feux, équipements, charges, documents, accidents, autres usagers et marquages.",
      show2B1: "49 panneaux d'examen avec nom et signification",
      show2B2: "Références d'articles sur chaque leçon",
      show2B3: "Langue et thème modifiables instantanément",
      showSignsAlt: "Bibliothèque de panneaux d'Inzira",
      howEyebrow: "Comment obtenir Inzira",
      howTitle: "Trois étapes simples pour commencer",
      howSub: "Aucun compte n'est nécessaire pour commencer. Essayez d'abord le contenu gratuit.",
      s1Title: "Téléchargez l'APK",
      s1Body: "Touchez « Télécharger pour Android ». L'APK fait 9,7 Mo et fonctionne sur Android 8.0 ou plus récent.",
      s2Title: "Installez-le",
      s2Body: "Ouvrez le fichier téléchargé. Si Android le demande, autorisez « Installer des applications inconnues » pour votre navigateur, puis touchez Installer.",
      s3Title: "Commencez à apprendre",
      s3Body: "Essayez gratuitement 10 questions, 2 leçons, 10 panneaux et l'examen 01. Ensuite, choisissez une formule ou utilisez un code école.",
      dlEyebrow: "Téléchargement",
      dlTitle: "Inzira sur votre téléphone",
      dlBody: "L'application complète tient dans un APK : leçons, examens blancs, panneaux et étude hors ligne. Ceci est la dernière version.",
      dlBtn: "Télécharger l'APK (v1.3.6)",
      dlWeb: "Ouvrir l'application web",
      dlChip3: "Version 1.3.6",
      dlChip2: "APK · 9,7 Mo",
      dlPanelTitle: "Avant de toucher Installer",
      dlReq1: "Un téléphone ou une tablette Android 8.0 ou plus récent.",
      dlReq2: "Environ 10 Mo d'espace libre (l'APK fait 9,7 Mo).",
      dlReq3: "Un navigateur et l'autorisation « Installer des applications inconnues ».",
      dlReqNote: "Nous ne sommes pas encore sur Google Play. Ceci est l'APK signé d'Inzira, avec la même clé de signature que les versions précédentes.",
      commEyebrow: "Communauté",
      commTitle: "Rejoignez la communauté Inzira sur WhatsApp",
      commBody: "Posez vos questions, partagez des conseils et recevez les actualités.",
      commBtn: "Rejoindre WhatsApp",
      plansEyebrow: "Formules",
      plansTitle: "Commencez gratuitement. Débloquez tout quand vous êtes prêt.",
      plansSub: "La formule gratuite suffit pour essayer Inzira. Un abonnement débloque tout.",
      freeTitle: "Gratuit",
      freeSub: "Inclus dans le compte gratuit",
      free1: "10 questions (6 avec images)",
      free2: "2 leçons sur 24",
      free3: "10 panneaux sur 69",
      free4: "Examen blanc 01",
      freeCta: "Commencer sur le web",
      paidTitle: "Abonnement Inzira",
      paidSub: "Tout : 394 questions, 24 leçons, 69 panneaux et 19 examens blancs",
      plan1: "1 jour", plan2: "7 jours", plan3: "30 jours", plan4: "90 jours",
      paidNote: "Payez avec MTN MoMo ; un admin confirme après l'envoi du FT ID. Un code école débloque tout.",
      footTag: "Apprenez le code. Réussissez l'examen.",
      footDisclaimer: "Inzira est un outil d'étude. Il n'est pas approuvé par la Police nationale du Rwanda (RNP) ni par le gouvernement rwandais.",
      footWeb: "Ouvrir l'application",
      footDownload: "Télécharger l'APK (v1.3.6)",
      footCommunity: "Communauté WhatsApp",
      footCopy: "© 2026 Inzira · Rwanda",
      footVersion: "Version 1.3.6 · APK Android"
    }
  };

  const LANGS = ["rw", "en", "fr"];

  function setLang(lang, persist) {
    if (!STR[lang]) lang = "rw";
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.dataset.i18n;
      if (STR[lang][k] != null) el.textContent = STR[lang][k];
    });
    document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
      const k = el.dataset.i18nAlt;
      if (STR[lang][k] != null) el.setAttribute("alt", STR[lang][k]);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const k = el.dataset.i18nAria;
      if (STR[lang][k] != null) el.setAttribute("aria-label", STR[lang][k]);
    });
    document.title = STR[lang].metaTitle;
    const md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", STR[lang].metaDesc);
    document.querySelectorAll(".lang button").forEach((b) => {
      const on = b.dataset.lang === lang;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (persist) {
      try { localStorage.setItem("inzira.landing.lang", lang); } catch (e) { /* ignore */ }
    }
  }

  let initial = "rw";
  try {
    const q = new URLSearchParams(location.search).get("lang");
    const saved = localStorage.getItem("inzira.landing.lang");
    if (q && STR[q]) initial = q;
    else if (saved && STR[saved]) initial = saved;
  } catch (e) { /* ignore */ }
  setLang(initial, false);
  document.querySelectorAll(".lang button").forEach((b) => {
    b.addEventListener("click", () => setLang(b.dataset.lang, true));
  });

  // Reveal sections as they enter the viewport.
  const reveals = Array.from(document.querySelectorAll(".reveal"));
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -7% 0px", threshold: 0.06 });
    reveals.forEach((el) => io.observe(el));
  }

  // Header shadow once the page scrolls.
  const head = document.getElementById("siteHead");
  const onScroll = () => { if (head) head.classList.toggle("scrolled", window.scrollY > 8); };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
})();
