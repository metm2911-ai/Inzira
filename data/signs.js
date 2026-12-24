/* Inzira sign library - offline SVG teaching cards.
 * These are teaching illustrations, not official reproductions.
 * Every entry carries rw / en / fr so the language switch works everywhere.
 */
window.SIGNS = {
  stop: {
    name: { rw: "Hagarara (STOP)", en: "Stop", fr: "Arrêt" },
    type: { rw: "Itegeko", en: "Mandatory", fr: "Obligation" },
    svg: `<img src="assets/signs/teaching/stop.png" alt="stop" loading="lazy">`,
    meaning: { rw: "Hagarara burundu mbere y'umurongo, hanyuma ukomeze gusa iyo bibaye ngombwa kandi bitekanye.", en: "Come to a complete stop before the line, then proceed only when safe.", fr: "Arrêtez-vous complètement avant la ligne, puis repartez seulement si c'est sûr." }
  },
  giveway: {
    name: { rw: "Tanga inzira", en: "Give way", fr: "Cédez le passage" },
    type: { rw: "Uburenganzira", en: "Priority", fr: "Priorité" },
    svg: `<img src="assets/signs/teaching/giveway.png" alt="giveway" loading="lazy">`,
    meaning: { rw: "Tanga inzira ku binyabiziga biri ku muhanda winjiramo.", en: "Give way to traffic on the road you are joining.", fr: "Cédez le passage aux véhicules sur la route que vous rejoignez." }
  },
  noentry: {
    name: { rw: "Ntihanyurwa", en: "No entry", fr: "Sens interdit" },
    type: { rw: "Kubuza", en: "Prohibitory", fr: "Interdiction" },
    svg: `<img src="assets/signs/teaching/noentry.png" alt="noentry" loading="lazy">`,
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
    svg: `<img src="assets/signs/teaching/pedestrian.png" alt="Abanyamaguru" loading="lazy">`,
    meaning: { rw: "Ahanyura abanyamaguru: gabanya umuvuduko kandi utange inzira ku bambuka.", en: "Pedestrian crossing: slow down and give way to people crossing.", fr: "Passage piétons : ralentissez et cédez le passage." }
  },
  noparking: {
    name: { rw: "Ntihahagararwa", en: "No parking", fr: "Stationnement interdit" },
    type: { rw: "Kubuza", en: "Prohibitory", fr: "Interdiction" },
    svg: `<img src="assets/signs/teaching/noparking.png" alt="noparking" loading="lazy">`,
    meaning: { rw: "Ntushobora guhagarika ikinyabiziga aha.", en: "You may not park here.", fr: "Vous ne pouvez pas stationner ici." }
  },
  noovertaking: {
    name: { rw: "Ntukunyuranaho", en: "No overtaking", fr: "Dépassement interdit" },
    type: { rw: "Kubuza", en: "Prohibitory", fr: "Interdiction" },
    svg: `<img src="assets/signs/teaching/noovertaking.png" alt="noovertaking" loading="lazy">`,
    meaning: { rw: "Gukunyuraho birabujijwe kugeza icyapa kirangiye.", en: "Overtaking is prohibited until the sign ends.", fr: "Le dépassement est interdit jusqu'à la fin du panneau." }
  },
  children: {
    name: { rw: "Abana / ishuri", en: "Children / school", fr: "Enfants / école" },
    type: { rw: "Iburira", en: "Warning", fr: "Danger" },
    svg: `<img src="assets/signs/teaching/children.png" alt="children" loading="lazy">`,
    meaning: { rw: "Ishuri cyangwa abana bari hafi: gabanya umuvuduko kandi witegure guhagarara.", en: "School or children nearby: slow down and be ready to stop.", fr: "École ou enfants à proximité : ralentissez et soyez prêt à vous arrêter." }
  },
  slippery: {
    name: { rw: "Umuhanda unyerera", en: "Slippery road", fr: "Route glissante" },
    type: { rw: "Iburira", en: "Warning", fr: "Danger" },
    svg: `<img src="assets/signs/teaching/slippery.png" alt="slippery" loading="lazy">`,
    meaning: { rw: "Umuhanda ushobora kuba unyerera: gabanya umuvuduko kandi wirinde gufata feri mu buryo bukaze.", en: "The road may be slippery: reduce speed and avoid sudden braking.", fr: "La chaussée peut être glissante : ralentissez et évitez les freinages brusques." }
  },
  roadworks: {
    name: { rw: "Ibikorwa byo mu muhanda", en: "Road works", fr: "Travaux" },
    type: { rw: "Iburira", en: "Warning", fr: "Danger" },
    svg: `<img src="assets/signs/teaching/roadworks.png" alt="roadworks" loading="lazy">`,
    meaning: { rw: "Hari ibikorwa imbere: gabanya umuvuduko kandi ukurikire ibimenyetso by'agateganyo.", en: "Road works ahead: slow down and follow temporary signs.", fr: "Travaux devant : ralentissez et suivez la signalisation temporaire." }
  },
  mandatory: {
    name: { rw: "Icyerekezo gitegetswe", en: "Mandatory direction", fr: "Direction obligatoire" },
    type: { rw: "Itegeko", en: "Mandatory", fr: "Obligation" },
    svg: `<img src="assets/signs/teaching/mandatory.png" alt="mandatory" loading="lazy">`,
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
    svg: `<img src="assets/signs/teaching/roundabout.png" alt="roundabout" loading="lazy">`,
    meaning: { rw: "Inkomane izenguruka imbere: gabanya umuvuduko kandi utange inzira ku binyabiziga bisanzwe bizenguruka.", en: "Roundabout ahead: slow down and give way to traffic already circulating.", fr: "Rond-point devant : ralentissez et cédez le passage aux véhicules engagés." }
  },
  narrow: {
    name: { rw: "Umuhanda muto", en: "Road narrows", fr: "Chaussée rétrécie" },
    type: { rw: "Iburira", en: "Warning", fr: "Danger" },
    svg: `<img src="assets/signs/teaching/narrow.png" alt="narrow" loading="lazy">`,
    meaning: { rw: "Umuhanda ugenda uto: gabanya umuvuduko kandi witegure guhura n'ibinyabiziga bindi.", en: "The road narrows ahead: slow down and expect oncoming traffic.", fr: "La chaussée se rétrécit : ralentissez et attendez-vous à du trafic." }
  },
  steep: {
    name: { rw: "Akazamuko gashinze", en: "Steep hill", fr: "Forte pente" },
    type: { rw: "Iburira", en: "Warning", fr: "Danger" },
    svg: `<img src="assets/signs/teaching/steep.png" alt="steep" loading="lazy">`,
    meaning: { rw: "Akazamuko gashinze: koresha umwanya muto (low gear) kandi wirinde guhagarara ku muvuduko.", en: "Steep hill: use a low gear and avoid stopping on the slope.", fr: "Forte pente : utilisez un rapport court et évitez de vous arrêter." }
  },
  crossroad: {
    name: { rw: "Inkomane", en: "Crossroads", fr: "Intersection" },
    type: { rw: "Iburira", en: "Warning", fr: "Danger" },
    svg: `<img src="assets/signs/teaching/crossroad.png" alt="crossroad" loading="lazy">`,
    meaning: { rw: "Inkomane imbere: gabanya umuvuduko kandi witegure gutanga inzira.", en: "Crossroads ahead: slow down and be ready to give way.", fr: "Intersection devant : ralentissez et préparez-vous à céder le passage." }
  },
  oncoming: {
    name: { rw: "Ibinyabiziga biva imbere", en: "Two-way traffic", fr: "Circulation à double sens" },
    type: { rw: "Iburira", en: "Warning", fr: "Danger" },
    svg: `<img src="assets/signs/teaching/oncoming.png" alt="oncoming" loading="lazy">`,
    meaning: { rw: "Hari ibinyabiziga biva mu cyerekezo gitandukanye: komeza mu ruhande rwawe rw'iburyo.", en: "Oncoming traffic: keep to your side of the road.", fr: "Trafic en sens inverse : restez de votre côté de la route." }
  },
  nocycle: {
    name: { rw: "Nta magare", en: "No bicycles", fr: "Vélos interdits" },
    type: { rw: "Kubuza", en: "Prohibitory", fr: "Interdiction" },
    svg: `<img src="assets/signs/teaching/nocycle.png" alt="nocycle" loading="lazy">`,
    meaning: { rw: "Amagare ntayemerewe kunyura aha.", en: "Bicycles are not allowed here.", fr: "Les vélos ne sont pas autorisés ici." }
  }
};
