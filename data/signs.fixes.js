/* Inzira - corrected sign artwork and clearer meanings.
 * Loaded after data/free.js and applied at runtime in app.js (including after
 * the encrypted premium bundle loads), so free and paid learners see the same
 * corrected signs. Source data/signs.js is kept in sync by the build script.
 */
window.INZIRA_SIGN_FIXES = {
  /* ----------------------- 20 teaching sign cards: clean SVG drawings */
  stop: {
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa STOP"><polygon points="30,5 70,5 95,30 95,70 70,95 30,95 5,70 5,30" fill="#c8102e" stroke="#fff" stroke-width="4"/><text x="50" y="59" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="24" font-weight="800" fill="#fff">STOP</text></svg>`
  },
  giveway: {
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa tanga inzira"><polygon points="50,94 4,12 96,12" fill="#c8102e"/><polygon points="50,74 22,25 78,25" fill="#fff"/></svg>`
  },
  noentry: {
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa ntihanyurwa"><circle cx="50" cy="50" r="44" fill="#c8102e"/><rect x="19" y="41" width="62" height="18" rx="3" fill="#fff"/></svg>`
  },
  speed60: {
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa umuvuduko 60"><circle cx="50" cy="50" r="43" fill="#fff" stroke="#c8102e" stroke-width="9"/><text x="50" y="62" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="36" font-weight="800" fill="#111">60</text></svg>`
  },
  pedestrian: {
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa abanyamaguru"><rect x="4" y="4" width="92" height="92" rx="8" fill="#0057b8"/><polygon points="50,12 88,84 12,84" fill="#fff"/><circle cx="51" cy="34" r="6" fill="#111"/><path d="M51 41 L49 58 L39 76 M49 58 L61 76 M49 47 L40 53 M49 47 L61 51" stroke="#111" stroke-width="5" stroke-linecap="round" fill="none"/><g fill="#111"><rect x="24" y="78" width="9" height="4"/><rect x="38" y="78" width="9" height="4"/><rect x="52" y="78" width="9" height="4"/><rect x="66" y="78" width="9" height="4"/></g></svg>`
  },
  noparking: {
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa ntihahagararwa"><circle cx="50" cy="50" r="43" fill="#0057b8" stroke="#c8102e" stroke-width="9"/><line x1="22" y1="22" x2="78" y2="78" stroke="#c8102e" stroke-width="9" stroke-linecap="round"/></svg>`
  },
  noovertaking: {
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa ntukunyuranaho"><circle cx="50" cy="50" r="43" fill="#fff" stroke="#c8102e" stroke-width="9"/><g fill="#111"><rect x="17" y="49" width="25" height="15" rx="4"/><path d="M21 49 L25 40 H36 L40 49 Z"/><circle cx="23" cy="65" r="3.5"/><circle cx="36" cy="65" r="3.5"/></g><g fill="#c8102e"><rect x="57" y="37" width="25" height="15" rx="4"/><path d="M61 37 L65 28 H76 L80 37 Z"/><circle cx="63" cy="53" r="3.5"/><circle cx="76" cy="53" r="3.5"/></g></svg>`
  },
  children: {
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa abana"><polygon points="50,6 96,88 4,88" fill="#f7c600" stroke="#c8102e" stroke-width="7" stroke-linejoin="round"/><g fill="#111"><circle cx="41" cy="40" r="5.5"/><path d="M41 47 L41 63 M41 51 L33 58 M41 51 L49 57 M41 63 L35 76 M41 63 L47 76" stroke="#111" stroke-width="4.5" stroke-linecap="round" fill="none"/><circle cx="61" cy="46" r="5"/><path d="M61 52 L61 66 M61 55 L54 61 M61 55 L68 60 M61 66 L56 77 M61 66 L66 77" stroke="#111" stroke-width="4" stroke-linecap="round" fill="none"/></g></svg>`
  },
  slippery: {
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa umuhanda unyerera"><polygon points="50,6 96,88 4,88" fill="#f7c600" stroke="#c8102e" stroke-width="7" stroke-linejoin="round"/><g fill="#111"><rect x="36" y="52" width="28" height="12" rx="4"/><path d="M40 52 L44 43 H56 L60 52 Z"/><circle cx="42" cy="65" r="3"/><circle cx="58" cy="65" r="3"/></g><path d="M25 76 Q32 71 39 76 T53 76 T67 76" stroke="#111" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M31 68 Q36 64 41 68" stroke="#111" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`
  },
  roadworks: {
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa ibikorwa byo mu muhanda"><polygon points="50,6 96,88 4,88" fill="#f7c600" stroke="#c8102e" stroke-width="7" stroke-linejoin="round"/><g fill="#111"><circle cx="43" cy="37" r="5.5"/><path d="M43 43 L43 61 M43 47 L34 55 M43 47 L53 53 M43 61 L36 77 M43 61 L50 77" stroke="#111" stroke-width="4.5" stroke-linecap="round" fill="none"/><path d="M56 43 L72 68" stroke="#111" stroke-width="4.5" stroke-linecap="round"/><path d="M68 64 L78 66 L74 75 Z"/><path d="M22 77 H62" stroke="#111" stroke-width="4" stroke-linecap="round" fill="none"/></g></svg>`
  },
  mandatory: {
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa icyerekezo gitegetswe"><circle cx="50" cy="50" r="44" fill="#0057b8"/><path d="M50 76 V32" stroke="#fff" stroke-width="11" stroke-linecap="round"/><path d="M30 48 L50 26 L70 48" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`
  },
  trafficlight: {
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Amatara y'isangano"><rect x="32" y="6" width="36" height="88" rx="11" fill="#1b1b1b"/><circle cx="50" cy="27" r="10.5" fill="#e53935"/><circle cx="50" cy="50" r="10.5" fill="#f7c600" opacity="0.35"/><circle cx="50" cy="73" r="10.5" fill="#2e7d32" opacity="0.35"/></svg>`
  },
  brokenline: {
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Umurongo wera ucagaguye"><rect x="8" y="4" width="84" height="92" rx="4" fill="#4a4a4a"/><g fill="#fff"><rect x="44" y="8" width="12" height="18"/><rect x="44" y="34" width="12" height="18"/><rect x="44" y="60" width="12" height="18"/></g></svg>`
  },
  solidline: {
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Umurongo wera ukomeye"><rect x="8" y="4" width="84" height="92" rx="4" fill="#4a4a4a"/><rect x="44" y="4" width="12" height="92" fill="#fff"/></svg>`
  },
  roundabout: {
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa inkomane izenguruka"><polygon points="50,6 96,88 4,88" fill="#f7c600" stroke="#c8102e" stroke-width="7" stroke-linejoin="round"/><circle cx="50" cy="59" r="16" fill="none" stroke="#111" stroke-width="5"/><path d="M50 43 V30" stroke="#111" stroke-width="5" stroke-linecap="round"/><path d="M43 37 L50 29 L57 37" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M66 59 H79" stroke="#111" stroke-width="5" stroke-linecap="round"/><path d="M73 52 L80 59 L73 66" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 59 H21" stroke="#111" stroke-width="5" stroke-linecap="round"/><path d="M27 52 L20 59 L27 66" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  narrow: {
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa umuhanda muto"><polygon points="50,6 96,88 4,88" fill="#f7c600" stroke="#c8102e" stroke-width="7" stroke-linejoin="round"/><path d="M36 80 L42 42 M64 80 L58 42" stroke="#111" stroke-width="6" stroke-linecap="round"/></svg>`
  },
  steep: {
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa akazamuko"><polygon points="50,6 96,88 4,88" fill="#f7c600" stroke="#c8102e" stroke-width="7" stroke-linejoin="round"/><path d="M18 78 L82 42" stroke="#111" stroke-width="6" stroke-linecap="round"/><path d="M18 78 H82" stroke="#111" stroke-width="4" stroke-linecap="round"/><text x="58" y="35" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="15" font-weight="700" fill="#111">10%</text></svg>`
  },
  crossroad: {
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa inkomane"><polygon points="50,6 96,88 4,88" fill="#f7c600" stroke="#c8102e" stroke-width="7" stroke-linejoin="round"/><path d="M50 80 V38 M32 60 H68" stroke="#111" stroke-width="6" stroke-linecap="round"/></svg>`
  },
  oncoming: {
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa ibinyabiziga biva imbere"><polygon points="50,6 96,88 4,88" fill="#f7c600" stroke="#c8102e" stroke-width="7" stroke-linejoin="round"/><path d="M40 80 V30" stroke="#111" stroke-width="5" stroke-linecap="round"/><path d="M34 38 L40 28 L46 38" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M60 20 V70" stroke="#111" stroke-width="5" stroke-linecap="round"/><path d="M54 62 L60 72 L66 62" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  nocycle: {
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa nta magare"><circle cx="50" cy="50" r="43" fill="#fff" stroke="#c8102e" stroke-width="9"/><g fill="none" stroke="#111" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="33" cy="61" r="12"/><circle cx="67" cy="61" r="12"/><path d="M33 61 L44 42 L58 42 L67 61 M44 42 L50 61 L33 61 M58 42 L60 36 H66"/></g><line x1="22" y1="22" x2="78" y2="78" stroke="#c8102e" stroke-width="9" stroke-linecap="round"/></svg>`
  },

  /* -------------------------- clearer meanings for the 49 exam signs */
  "ex-0200": { svg: `<img src="assets/q/229.png" alt="Iherezo ry'umuvuduko muto" loading="lazy">`, meaning: { rw: "Iherezo ry'umuvuduko muke ntarengwa wari utegetswe; ubu ukoresha umuvuduko rusanzwe w'umuhanda." } },
  "ex-0201": { meaning: { rw: "Birabujijwe guhagarara ikinyabiziga umwanya munini (guparika) muri ako karere." } },
  "ex-0205": { meaning: { rw: "Iherezo ry'ibibujijwe byose byari bishyizweho ku binyabiziga bigenda muri ako karere." } },
  "ex-0208": { meaning: { rw: "Birabujijwe kunyuranaho ibinyabiziga bindi muri ako karere." } },
  "ex-0209": { meaning: { rw: "Birabujijwe guhagarara ikinyabiziga n'akanya gato cyangwa umwanya munini." } },
  "ex-0210": { meaning: { rw: "Iburira: imbere hari inkomane izenguruka (rond-point); gabanya umuvuduko urebe ibinyabiziga bizenguruka." } },
  "ex-0211": { meaning: { rw: "Iburira: umuhanda utaringaniye imbere; gabanya umuvuduko kandi witegure." } },
  "ex-0212": { meaning: { rw: "Iburira: umuhanda unyerera (urugero ku mvura cyangwa urubura); gabanya umuvuduko kandi wirinde gufata feri cyane." } },
  "ex-0213": { meaning: { rw: "Iyobora: iherezo ry'umuhanda ufite ibice byinshi (umuhanda w'ibisate byinshi)." } },
  "ex-0214": { meaning: { rw: "Iburira: umuhanda ufunganye imbere; gabanya umuvuduko." } },
  "ex-0215": { meaning: { rw: "Iyobora: inzira idakomeza (dead end); nta nzira ikomeza imbere." } },
  "ex-0216": { meaning: { rw: "Iburira: hafi aho abanyamaguru bambukira; gabanya umuvuduko kandi utange inzira." } },
  "ex-0217": { meaning: { rw: "Hagarara burundu imbere y'umurongo wo guhagarara; tanga inzira ku binyabiziga bindi, hanyuma ukomeze iyo nta nkomyi." } },
  "ex-0218": { meaning: { rw: "Iburira: ibinyabiziga bishobora guhinguka ku nkombe cyangwa ku mwaro; gabanya umuvuduko." } },
  "ex-0219": { meaning: { rw: "Birabujijwe kunyura mu modoka n'amapikipiki muri ako karere." } },
  "ex-0221": { meaning: { rw: "Iburira: hafi aho hari aho inzira y'umuhanda ihura n'inzira ya gari ya moshi ifite ibyuma (barrier)." } },
  "ex-0222": { meaning: { rw: "Iburira: akazamuko gashinze (10%) imbere; gabanya umuvuduko kandi witegure." } },
  "ex-0224": { svg: `<img src="assets/q/253.png" alt="Itara ritukura" loading="lazy">`, meaning: { rw: "Itara ritukura: hagarara imbere y'umurongo wo guhagarara; ntukirenze." } },
  "ex-0225": { svg: `<img src="assets/q/254.png" alt="Itara ry'umuhondo" loading="lazy">`, meaning: { rw: "Itara ry'umuhondo: witegure guhagarara; ntukirenga umurongo wo guhagarara." } },
  "ex-0226": { svg: `<img src="assets/q/255.png" alt="Itara ry'icyatsi" loading="lazy">`, meaning: { rw: "Itara ry'icyatsi: ushobora gukomeza, ariko tanga inzira ku banyamaguru n'ibinyabiziga bifite uburenganzira." } },
  "ex-0228": { meaning: { rw: "Iburira: ibinyabiziga bigenda mu byerekezo byombi; guma iburyo kandi witegure." } },
  "ex-0229": { meaning: { rw: "Gutegeka: umuvuduko muto ntarengwa ni 30 km/h muri ako karere." } },
  "ex-0230": { meaning: { rw: "Iburira: icyago gisanzwe kitasobanuwe n'ikindi cyapa; gabanya umuvuduko." } },
  "ex-0231": { meaning: { rw: "Iburira: hafi aho hari aho inzira y'umuhanda ihura n'inzira ya gari ya moshi idafite ibyuma." } },
  "ex-0242": { meaning: { rw: "Uburenganzira: ufite umuhanda w'uburenganzira; ibinyabiziga biva mu nzira zisatira bigomba kugutanga inzira." } },
  "ex-0243": { meaning: { rw: "Birabujijwe kunyura mu banyamaguru muri ako karere." } },
  "ex-0245": { meaning: { rw: "Iyobora: ibitaro (hospital) hafi aho." } },
  "ex-0247": { meaning: { rw: "Birabujijwe kunyura mu binyabiziga binini (urugero amakamyo) muri icyo cyerekezo." } },
  "ex-0252": { meaning: { rw: "Iburira: utubuye dutaruka mu muhanda; gabanya umuvuduko kandi witegure amakosa." } },
  "ex-0340": { svg: `<img src="assets/q/369.png" alt="Gutambuka mbere" loading="lazy">`, meaning: { rw: "Uburenganzira: ufite uburenganzira bwo gutambuka mbere y'ibinyabiziga biturutse imbere." } },
  "ex-0342": { svg: `<img src="assets/q/371.png" alt="Ifungana ry'akayira ibumoso" loading="lazy">`, meaning: { rw: "Iburira: umuhanda w'akayira ufunganye cyangwa ugabanuka ibumoso." } },
  "ex-0345": { svg: `<img src="assets/q/374.png" alt="Ntihanyurwa mu byerekezo byombi" loading="lazy">`, meaning: { rw: "Birabujijwe kunyura mu byerekezo byombi muri ako karere." } },
  "ex-0374": { meaning: { rw: "Uburenganzira: tanga inzira ku binyabiziga bigenda mu muhanda munini wegera." } },
  "ex-0375": { svg: `<img src="assets/q/405.png" alt="Tanga inzira ku ibumoso" loading="lazy">`, meaning: { rw: "Uburenganzira: tanga inzira ku binyabiziga biturutse ibumoso." } },
  "ex-0376": { meaning: { rw: "Gutegeka: komeza imbere gusa; ntuhindukire cyangwa ntagere mu zindi nzira." } },
  "ex-0377": { meaning: { rw: "Gutegeka: kata ibumoso gusa." } },
  "ex-0378": { meaning: { rw: "Gutegeka: kata iburyo gusa." } },
  "ex-0379": { meaning: { rw: "Birabujijwe gukata iburyo." } },
  "ex-0380": { meaning: { rw: "Birabujijwe gukata ibumoso." } },
  "ex-0381": { meaning: { rw: "Birabujijwe guhindukira (kugaruka inyuma) aha hantu." } },
  "ex-0382": { meaning: { rw: "Umuvuduko ntarengwa ni 50 km/h kugeza aho umuvuduko urangirira cyangwa ikindi cyapa ukawuhindura." } },
  "ex-0383": { meaning: { rw: "Birabujijwe guhagarara (guparika) aha hantu." } },
  "ex-0384": { meaning: { rw: "Gutegeka: iyi ni inzira y'abanyamitende n'abanyamaguru gusa." } },
  "ex-0385": { svg: `<img src="assets/q/414.png" alt="Ntihanyurwa n'ibicuruzwa" loading="lazy">`, meaning: { rw: "Birabujijwe kunyura mu binyabiziga bigenewe gutwara ibicuruzwa." } },
  "ex-0386": { meaning: { rw: "Gutegeka: inkomane banyuramo bazengurutse (roundabout)." } },
  "ex-0388": { meaning: { rw: "Iburira: akamanuko gashinze (10%) imbere; gabanya umuvuduko kandi witegure." } },
  "ex-0391": { svg: `<img src="assets/q/420.png" alt="Abana" loading="lazy">`, meaning: { rw: "Iburira: abana cyangwa ishuri hafi; gabanya umuvuduko kandi witegure guhagarara." } },
  "ex-0392": { svg: `<img src="assets/q/421.png" alt="Amatungo" loading="lazy">`, meaning: { rw: "Iburira: amatungo cyangwa inyamaswa zishobora kuba mu muhanda; gabanya umuvuduko kandi witegure guhagarara." } },
  "ex-0397": { meaning: { rw: "Birabujijwe gukoresha ihembe (klaxon) muri ako karere." } }
};
(function () {
  "use strict";
  function apply(signs) {
    if (!signs) return;
    var fixes = window.INZIRA_SIGN_FIXES || {};
    Object.keys(fixes).forEach(function (k) {
      if (!signs[k]) return;
      var f = fixes[k];
      if (f.svg) signs[k].svg = f.svg;
      if (f.meaning) signs[k].meaning = Object.assign({}, signs[k].meaning || {}, f.meaning);
      if (f.name) signs[k].name = Object.assign({}, signs[k].name || {}, f.name);
    });
  }
  window.INZIRA_APPLY_SIGN_FIXES = apply;
  apply(window.SIGNS);
})();
