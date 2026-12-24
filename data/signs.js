/* Inzira sign library - offline SVG teaching cards.
 * These are teaching illustrations, not official reproductions.
 * Every entry carries rw / en / fr so the language switch works everywhere.
 */
window.SIGNS = {
  stop: {
    name: { rw: "Hagarara (STOP)", en: "Stop", fr: "Arrêt" },
    type: { rw: "Itegeko", en: "Mandatory", fr: "Obligation" },
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa STOP"><polygon points="30,5 70,5 95,30 95,70 70,95 30,95 5,70 5,30" fill="#c8102e" stroke="#fff" stroke-width="4"/><text x="50" y="59" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="24" font-weight="800" fill="#fff">STOP</text></svg>`,
    meaning: { rw: "Hagarara burundu mbere y'umurongo, hanyuma ukomeze gusa iyo bibaye ngombwa kandi bitekanye.", en: "Come to a complete stop before the line, then proceed only when safe.", fr: "Arrêtez-vous complètement avant la ligne, puis repartez seulement si c'est sûr." }
  },
  giveway: {
    name: { rw: "Tanga inzira", en: "Give way", fr: "Cédez le passage" },
    type: { rw: "Uburenganzira", en: "Priority", fr: "Priorité" },
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa tanga inzira"><polygon points="50,94 4,12 96,12" fill="#c8102e"/><polygon points="50,74 22,25 78,25" fill="#fff"/></svg>`,
    meaning: { rw: "Tanga inzira ku binyabiziga biri ku muhanda winjiramo.", en: "Give way to traffic on the road you are joining.", fr: "Cédez le passage aux véhicules sur la route que vous rejoignez." }
  },
  noentry: {
    name: { rw: "Ntihanyurwa", en: "No entry", fr: "Sens interdit" },
    type: { rw: "Kubuza", en: "Prohibitory", fr: "Interdiction" },
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa ntihanyurwa"><circle cx="50" cy="50" r="44" fill="#c8102e"/><rect x="19" y="41" width="62" height="18" rx="3" fill="#fff"/></svg>`,
    meaning: { rw: "Ntukinjire muri uyu muhanda uva mu cyerekezo ukiramo.", en: "Do not enter this road from this direction.", fr: "N'entrez pas dans cette route depuis cette direction." }
  },
  speed60: {
    name: { rw: "Umuvuduko ntarengwa 60", en: "Maximum 60 km/h", fr: "Maximum 60 km/h" },
    type: { rw: "Kubuza", en: "Prohibitory", fr: "Interdiction" },
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa umuvuduko 60"><circle cx="50" cy="50" r="43" fill="#fff" stroke="#c8102e" stroke-width="9"/><text x="50" y="62" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="36" font-weight="800" fill="#111">60</text></svg>`,
    meaning: { rw: "Nturenze 60 km/h kugeza aho umuvuduko urangirira cyangwa ikindi cyapa ukawuhindura.", en: "Do not exceed 60 km/h until the limit ends or another sign changes it.", fr: "Ne dépassez pas 60 km/h jusqu'à la fin de la limitation ou un autre panneau." }
  },
  pedestrian: {
    name: { rw: "Ahanyura abanyamaguru", en: "Pedestrian crossing", fr: "Passage piétons" },
    type: { rw: "Uburenganzira", en: "Priority", fr: "Priorité" },
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa abanyamaguru"><rect x="4" y="4" width="92" height="92" rx="8" fill="#0057b8"/><polygon points="50,12 88,84 12,84" fill="#fff"/><circle cx="51" cy="34" r="6" fill="#111"/><path d="M51 41 L49 58 L39 76 M49 58 L61 76 M49 47 L40 53 M49 47 L61 51" stroke="#111" stroke-width="5" stroke-linecap="round" fill="none"/><g fill="#111"><rect x="24" y="78" width="9" height="4"/><rect x="38" y="78" width="9" height="4"/><rect x="52" y="78" width="9" height="4"/><rect x="66" y="78" width="9" height="4"/></g></svg>`,
    meaning: { rw: "Ahanyura abanyamaguru: gabanya umuvuduko kandi utange inzira ku bambuka.", en: "Pedestrian crossing: slow down and give way to people crossing.", fr: "Passage piétons : ralentissez et cédez le passage." }
  },
  noparking: {
    name: { rw: "Ntihahagararwa", en: "No parking", fr: "Stationnement interdit" },
    type: { rw: "Kubuza", en: "Prohibitory", fr: "Interdiction" },
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa ntihahagararwa"><circle cx="50" cy="50" r="43" fill="#0057b8" stroke="#c8102e" stroke-width="9"/><line x1="22" y1="22" x2="78" y2="78" stroke="#c8102e" stroke-width="9" stroke-linecap="round"/></svg>`,
    meaning: { rw: "Ntushobora guhagarika ikinyabiziga aha.", en: "You may not park here.", fr: "Vous ne pouvez pas stationner ici." }
  },
  noovertaking: {
    name: { rw: "Ntukunyuranaho", en: "No overtaking", fr: "Dépassement interdit" },
    type: { rw: "Kubuza", en: "Prohibitory", fr: "Interdiction" },
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa ntukunyuranaho"><circle cx="50" cy="50" r="43" fill="#fff" stroke="#c8102e" stroke-width="9"/><g fill="#111"><rect x="17" y="49" width="25" height="15" rx="4"/><path d="M21 49 L25 40 H36 L40 49 Z"/><circle cx="23" cy="65" r="3.5"/><circle cx="36" cy="65" r="3.5"/></g><g fill="#c8102e"><rect x="57" y="37" width="25" height="15" rx="4"/><path d="M61 37 L65 28 H76 L80 37 Z"/><circle cx="63" cy="53" r="3.5"/><circle cx="76" cy="53" r="3.5"/></g></svg>`,
    meaning: { rw: "Gukunyuraho birabujijwe kugeza icyapa kirangiye.", en: "Overtaking is prohibited until the sign ends.", fr: "Le dépassement est interdit jusqu'à la fin du panneau." }
  },
  children: {
    name: { rw: "Abana / ishuri", en: "Children / school", fr: "Enfants / école" },
    type: { rw: "Iburira", en: "Warning", fr: "Danger" },
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa abana"><polygon points="50,6 96,88 4,88" fill="#f7c600" stroke="#c8102e" stroke-width="7" stroke-linejoin="round"/><g fill="#111"><circle cx="41" cy="40" r="5.5"/><path d="M41 47 L41 63 M41 51 L33 58 M41 51 L49 57 M41 63 L35 76 M41 63 L47 76" stroke="#111" stroke-width="4.5" stroke-linecap="round" fill="none"/><circle cx="61" cy="46" r="5"/><path d="M61 52 L61 66 M61 55 L54 61 M61 55 L68 60 M61 66 L56 77 M61 66 L66 77" stroke="#111" stroke-width="4" stroke-linecap="round" fill="none"/></g></svg>`,
    meaning: { rw: "Ishuri cyangwa abana bari hafi: gabanya umuvuduko kandi witegure guhagarara.", en: "School or children nearby: slow down and be ready to stop.", fr: "École ou enfants à proximité : ralentissez et soyez prêt à vous arrêter." }
  },
  slippery: {
    name: { rw: "Umuhanda unyerera", en: "Slippery road", fr: "Route glissante" },
    type: { rw: "Iburira", en: "Warning", fr: "Danger" },
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa umuhanda unyerera"><polygon points="50,6 96,88 4,88" fill="#f7c600" stroke="#c8102e" stroke-width="7" stroke-linejoin="round"/><g fill="#111"><rect x="36" y="52" width="28" height="12" rx="4"/><path d="M40 52 L44 43 H56 L60 52 Z"/><circle cx="42" cy="65" r="3"/><circle cx="58" cy="65" r="3"/></g><path d="M25 76 Q32 71 39 76 T53 76 T67 76" stroke="#111" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M31 68 Q36 64 41 68" stroke="#111" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
    meaning: { rw: "Umuhanda ushobora kuba unyerera: gabanya umuvuduko kandi wirinde gufata feri mu buryo bukaze.", en: "The road may be slippery: reduce speed and avoid sudden braking.", fr: "La chaussée peut être glissante : ralentissez et évitez les freinages brusques." }
  },
  roadworks: {
    name: { rw: "Ibikorwa byo mu muhanda", en: "Road works", fr: "Travaux" },
    type: { rw: "Iburira", en: "Warning", fr: "Danger" },
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa ibikorwa byo mu muhanda"><polygon points="50,6 96,88 4,88" fill="#f7c600" stroke="#c8102e" stroke-width="7" stroke-linejoin="round"/><g fill="#111"><circle cx="43" cy="37" r="5.5"/><path d="M43 43 L43 61 M43 47 L34 55 M43 47 L53 53 M43 61 L36 77 M43 61 L50 77" stroke="#111" stroke-width="4.5" stroke-linecap="round" fill="none"/><path d="M56 43 L72 68" stroke="#111" stroke-width="4.5" stroke-linecap="round"/><path d="M68 64 L78 66 L74 75 Z"/><path d="M22 77 H62" stroke="#111" stroke-width="4" stroke-linecap="round" fill="none"/></g></svg>`,
    meaning: { rw: "Hari ibikorwa imbere: gabanya umuvuduko kandi ukurikire ibimenyetso by'agateganyo.", en: "Road works ahead: slow down and follow temporary signs.", fr: "Travaux devant : ralentissez et suivez la signalisation temporaire." }
  },
  mandatory: {
    name: { rw: "Icyerekezo gitegetswe", en: "Mandatory direction", fr: "Direction obligatoire" },
    type: { rw: "Itegeko", en: "Mandatory", fr: "Obligation" },
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa icyerekezo gitegetswe"><circle cx="50" cy="50" r="44" fill="#0057b8"/><path d="M50 76 V32" stroke="#fff" stroke-width="11" stroke-linecap="round"/><path d="M30 48 L50 26 L70 48" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`,
    meaning: { rw: "Ugomba kugenda mu cyerekezo kigaragazwa.", en: "You must travel in the direction shown.", fr: "Vous devez circuler dans la direction indiquée." }
  },
  trafficlight: {
    name: { rw: "Amatara y'isangano", en: "Traffic light", fr: "Feu de circulation" },
    type: { rw: "Ikimenyetso", en: "Signal", fr: "Signal" },
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Amatara y'isangano"><rect x="32" y="6" width="36" height="88" rx="11" fill="#1b1b1b"/><circle cx="50" cy="27" r="10.5" fill="#e53935"/><circle cx="50" cy="50" r="10.5" fill="#f7c600" opacity="0.35"/><circle cx="50" cy="73" r="10.5" fill="#2e7d32" opacity="0.35"/></svg>`,
    meaning: { rw: "Umutuku = hagarara; umuhondo = witegure guhagarara; icyatsi = komeza gusa iyo inzira iriho.", en: "Red = stop; amber = prepare to stop; green = go only if the way is clear.", fr: "Rouge = arrêt ; orange = préparez-vous à arrêter ; vert = passez si la voie est libre." }
  },
  brokenline: {
    name: { rw: "Umurongo ucagaguye", en: "Broken centre line", fr: "Ligne discontinue" },
    type: { rw: "Ikimenyetso cyo mu muhanda", en: "Road marking", fr: "Marquage" },
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Umurongo wera ucagaguye"><rect x="8" y="4" width="84" height="92" rx="4" fill="#4a4a4a"/><g fill="#fff"><rect x="44" y="8" width="12" height="18"/><rect x="44" y="34" width="12" height="18"/><rect x="44" y="60" width="12" height="18"/></g></svg>`,
    meaning: { rw: "Ushobora kwambuka umurongo ucagaguye niba ushaka kunyuranaho kandi bitekanye.", en: "You may cross a broken line to overtake when it is safe.", fr: "Vous pouvez franchir une ligne discontinue pour dépasser si c'est sûr." }
  },
  solidline: {
    name: { rw: "Umurongo ukomeye", en: "Solid centre line", fr: "Ligne continue" },
    type: { rw: "Ikimenyetso cyo mu muhanda", en: "Road marking", fr: "Marquage" },
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Umurongo wera ukomeye"><rect x="8" y="4" width="84" height="92" rx="4" fill="#4a4a4a"/><rect x="44" y="4" width="12" height="92" fill="#fff"/></svg>`,
    meaning: { rw: "Nturenge umurongo ukomeye kandi ntukunyuranaho.", en: "Do not cross or overtake on a solid line.", fr: "Ne franchissez pas une ligne continue et ne dépassez pas." }
  },
  roundabout: {
    name: { rw: "Inkomane izenguruka", en: "Roundabout", fr: "Rond-point" },
    type: { rw: "Iburira", en: "Warning", fr: "Danger" },
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa inkomane izenguruka"><polygon points="50,6 96,88 4,88" fill="#f7c600" stroke="#c8102e" stroke-width="7" stroke-linejoin="round"/><circle cx="50" cy="59" r="16" fill="none" stroke="#111" stroke-width="5"/><path d="M50 43 V30" stroke="#111" stroke-width="5" stroke-linecap="round"/><path d="M43 37 L50 29 L57 37" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M66 59 H79" stroke="#111" stroke-width="5" stroke-linecap="round"/><path d="M73 52 L80 59 L73 66" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 59 H21" stroke="#111" stroke-width="5" stroke-linecap="round"/><path d="M27 52 L20 59 L27 66" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    meaning: { rw: "Inkomane izenguruka imbere: gabanya umuvuduko kandi utange inzira ku binyabiziga bisanzwe bizenguruka.", en: "Roundabout ahead: slow down and give way to traffic already circulating.", fr: "Rond-point devant : ralentissez et cédez le passage aux véhicules engagés." }
  },
  narrow: {
    name: { rw: "Umuhanda muto", en: "Road narrows", fr: "Chaussée rétrécie" },
    type: { rw: "Iburira", en: "Warning", fr: "Danger" },
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa umuhanda muto"><polygon points="50,6 96,88 4,88" fill="#f7c600" stroke="#c8102e" stroke-width="7" stroke-linejoin="round"/><path d="M36 80 L42 42 M64 80 L58 42" stroke="#111" stroke-width="6" stroke-linecap="round"/></svg>`,
    meaning: { rw: "Umuhanda ugenda uto: gabanya umuvuduko kandi witegure guhura n'ibinyabiziga bindi.", en: "The road narrows ahead: slow down and expect oncoming traffic.", fr: "La chaussée se rétrécit : ralentissez et attendez-vous à du trafic." }
  },
  steep: {
    name: { rw: "Akazamuko gashinze", en: "Steep hill", fr: "Forte pente" },
    type: { rw: "Iburira", en: "Warning", fr: "Danger" },
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa akazamuko"><polygon points="50,6 96,88 4,88" fill="#f7c600" stroke="#c8102e" stroke-width="7" stroke-linejoin="round"/><path d="M18 78 L82 42" stroke="#111" stroke-width="6" stroke-linecap="round"/><path d="M18 78 H82" stroke="#111" stroke-width="4" stroke-linecap="round"/><text x="58" y="35" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="15" font-weight="700" fill="#111">10%</text></svg>`,
    meaning: { rw: "Akazamuko gashinze: koresha umwanya muto (low gear) kandi wirinde guhagarara ku muvuduko.", en: "Steep hill: use a low gear and avoid stopping on the slope.", fr: "Forte pente : utilisez un rapport court et évitez de vous arrêter." }
  },
  crossroad: {
    name: { rw: "Inkomane", en: "Crossroads", fr: "Intersection" },
    type: { rw: "Iburira", en: "Warning", fr: "Danger" },
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa inkomane"><polygon points="50,6 96,88 4,88" fill="#f7c600" stroke="#c8102e" stroke-width="7" stroke-linejoin="round"/><path d="M50 80 V38 M32 60 H68" stroke="#111" stroke-width="6" stroke-linecap="round"/></svg>`,
    meaning: { rw: "Inkomane imbere: gabanya umuvuduko kandi witegure gutanga inzira.", en: "Crossroads ahead: slow down and be ready to give way.", fr: "Intersection devant : ralentissez et préparez-vous à céder le passage." }
  },
  oncoming: {
    name: { rw: "Ibinyabiziga biva imbere", en: "Two-way traffic", fr: "Circulation à double sens" },
    type: { rw: "Iburira", en: "Warning", fr: "Danger" },
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa ibinyabiziga biva imbere"><polygon points="50,6 96,88 4,88" fill="#f7c600" stroke="#c8102e" stroke-width="7" stroke-linejoin="round"/><path d="M40 80 V30" stroke="#111" stroke-width="5" stroke-linecap="round"/><path d="M34 38 L40 28 L46 38" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M60 20 V70" stroke="#111" stroke-width="5" stroke-linecap="round"/><path d="M54 62 L60 72 L66 62" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    meaning: { rw: "Hari ibinyabiziga biva mu cyerekezo gitandukanye: komeza mu ruhande rwawe rw'iburyo.", en: "Oncoming traffic: keep to your side of the road.", fr: "Trafic en sens inverse : restez de votre côté de la route." }
  },
  nocycle: {
    name: { rw: "Nta magare", en: "No bicycles", fr: "Vélos interdits" },
    type: { rw: "Kubuza", en: "Prohibitory", fr: "Interdiction" },
    svg: `<svg viewBox="0 0 100 100" role="img" aria-label="Icyapa nta magare"><circle cx="50" cy="50" r="43" fill="#fff" stroke="#c8102e" stroke-width="9"/><g fill="none" stroke="#111" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="33" cy="61" r="12"/><circle cx="67" cy="61" r="12"/><path d="M33 61 L44 42 L58 42 L67 61 M44 42 L50 61 L33 61 M58 42 L60 36 H66"/></g><line x1="22" y1="22" x2="78" y2="78" stroke="#c8102e" stroke-width="9" stroke-linecap="round"/></svg>`,
    meaning: { rw: "Amagare ntayemerewe kunyura aha.", en: "Bicycles are not allowed here.", fr: "Les vélos ne sont pas autorisés ici." }
  }
};
