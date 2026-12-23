/* Inzira — Amasomo y'amategeko y'umuhanda.
 *
 * Source: Official Gazette n° 01 of 01/01/2003 — Iteka rya Perezida n° 85/01
 * ryo ku wa 02/09/2002 rishyiraho amabwiriza rusange agenga imihanda n'uburyo
 * bwo kuyigendamo. Every lesson cites the Ingingo (article) it comes from.
 * Verified against the gazette text (docs/30-gazette-lesson-verification.md).
 * Nothing here is invented.
 *
 * Structure: each lesson is a short path of blocks. A block teaches one idea in
 * three steps — what the law says, what you do, one example — so a learner can
 * stop after any block and have learned something usable. Blocks carry a stable
 * id; data/rules.js points a wrong answer at the block that explains it.
 *
 * Kinyarwanda body for the pilot; titles and ledes also carry en/fr.
 */
window.INZIRA_LESSONS = [
  {
    id: "inzira",
    n: 1,
    topic: "safety",
    articles: [2, 8, 10],
    title: { rw: "Inzira n'abayigendamo", en: "The road and who uses it", fr: "La route et ses usagers" },
    lede: {
      rw: "Icyo itegeko rita «inzira», n'inshingano ya buri wese uri kuri yo.",
      en: "What the law calls a road, and who is responsible on it.",
      fr: "Ce que la loi appelle une route, et la responsabilité de chacun."
    },
    blocks: [
      {
        id: "public",
        t: "Inzira nyabagendwa ni iki?",
        law: "Ingingo ya 2: inzira nyabagendwa irimo imihanda minini, amabarabara, utuyira two ku muhanda, ibiraro, aho abantu bahurira n'aho imodoka zihagarara.",
        do: "Menya ko amategeko akugenderaho aho uri hose ku muhanda, atari gusa ku muhanda munini.",
        ex: "Utuyira two mu mudugudu na two ni inzira nyabagendwa: umuvuduko n'uburenganzira birakurikizwa."
      },
      {
        id: "parts",
        t: "Umuhanda, igisate n'akayira",
        law: "Umuhanda ni igice cy'inzira kigendwaho n'ibinyabiziga; igisate ni kimwe mu bice byawo mu burebure.",
        do: "Guma mu gisate cyawe kandi utarenge umurongo ugabanya umuhanda.",
        ex: "Umuhanda ufite ibisate bibiri: kimwe cyo kujya, ikindi cyo kuza."
      },
      {
        id: "block",
        t: "Ntukabangamire inzira",
        law: "Ingingo ya 8: ntibyemewe kubangamira kugenda mu muhanda — n'amavuta, ibirahure cyangwa ibintu bishobora gutera ibyago.",
        do: "Iyo uhagaze kubera impanuka, kora uko ushoboye ngo inzira itagire inkomi.",
        ex: "Imodoka yapfuye: shyira ikimenyetso kure yayo, hanyuma uyikure ku muhanda vuba."
      },
      {
        id: "driver",
        t: "Buri kinyabiziga kigomba uyobora",
        law: "Ingingo ya 10: ikinyabiziga cyose cyangwa ibinyabiziga bikururana, iyo bigenda, bigomba kugira ubiyobora.",
        do: "Nturekere ikinyabiziga kigenda nta muntu ukigenga.",
        ex: "Ndetse n'inyamaswa ikurura igare isaba uwuziyobora."
      }
    ],
    key: [
      "Inzira nyabagendwa irimo n'utuyira, ibiraro n'ahantu ho guhagarara.",
      "Kubangamira inzira ni icyaha.",
      "Nta kinyabiziga kigenda nta muyobozi ukigenga."
    ]
  },
  {
    id: "umuyobozi",
    n: 2,
    topic: "safety",
    articles: [10, 11, 13, 26, 33],
    title: { rw: "Umuyobozi n'inshingano ze", en: "The driver's duties", fr: "Les devoirs du conducteur" },
    lede: {
      rw: "Imyaka y'ifatizo, kugenga ikinyabiziga, no kutarengera ahantu hagenewe abandi.",
      en: "Minimum ages, staying in control, and keeping out of space reserved for others.",
      fr: "Âges minimum, maîtrise du véhicule, et respect des espaces réservés."
    },
    blocks: [
      {
        id: "age",
        t: "Imyaka y'ifatizo",
        law: "Ingingo ya 11: imyaka 18 ku nzego A na B, imyaka 20 ku nzego C, D, E na F. Amapikipiki: imyaka 15 ari wenyine, 17 iyo atwaye undi; inyamaswa zikurura: 14; umushumba w'amatungo: 12.",
        do: "Ntutware ikinyabiziga kirenze uruhushya rwawe n'imyaka yawe.",
        ex: "Ufite uruhushya B ntutwara imodoka y'abagenzi yo mu nzego D."
      },
      {
        id: "control",
        t: "Kugenga ikinyabiziga",
        law: "Ingingo ya 10: umuyobozi agomba kugenga ikinyabiziga igihe cyose kandi agakora ibyo ategetswe.",
        do: "Ntukemerere abagenzi benshi cyangwa ibintu bituma utabona neza cyangwa udashobora gukora.",
        ex: "Imodoka yuzuye ku buryo udashobora kubona iburyo: ntuyigende."
      },
      {
        id: "pedestrians",
        t: "Ntukarengere abanyamaguru",
        law: "Ingingo ya 13: ntibyemewe kurengera inzira y'abanyamaguru, ubwikinge, inkombe z'umuhanda cyangwa uduhanda tw'amagare n'igice cyose cy'ikinyabiziga cyangwa ibyo cyikoreye. Ubuhagarike ntiburenze m 4. Ingingo ya 33: ntuhagarare ku mwambuko w'abanyamaguru cyangwa mu m 5 mbere yawo.",
        do: "Guma mu gisate cyawe; ntuhagarare ku mwambuko w'abanyamaguru cyangwa aho utabona neza.",
        ex: "Kubika ku mwambuko w'abanyamaguru bibuza abandi kubona abambuka."
      },
      {
        id: "care",
        t: "Kwitonda n'umuvuduko",
        law: "Ingingo ya 26: umuvuduko ugomba guhura n'aho hameze, uko ubona, imimerere y'umuhanda n'ikirere.",
        do: "Gabanya umuvuduko mu mvura, mu gihu no nijoro.",
        ex: "Nijoro ku muhanda utarambaraye, 100 km/h ni ntarengwa ariko birashobora kuba byinshi."
      }
    ],
    key: [
      "Imyaka 18 ku A na B; 20 ku C–F; amapikipiki 15/17.",
      "Kugenga ikinyabiziga ni inshingano, atari uburenganzira.",
      "Ntukinjire mu nzira y'abanyamaguru cyangwa ku bwikinge."
    ]
  },
  {
    id: "ibyapa-amoko",
    n: 3,
    topic: "signs",
    articles: [5, 91, 92, 93, 97],
    title: { rw: "Ibyapa: amoko n'ububasha", en: "Signs: families and authority", fr: "Panneaux : familles et autorité" },
    lede: {
      rw: "Amoko atatu, urutonde rw'ububasha, n'aho bagishyira.",
      en: "Three families, which signal wins, and where signs are placed.",
      fr: "Trois familles, la hiérarchie des signaux, et leur implantation."
    },
    blocks: [
      {
        id: "families",
        t: "Amoko atatu",
        law: "Ingingo ya 91: ibimenyetso bigabanyijwe mu byapa, ibimenyetso bimurika n'ibimenyetso byo mu muhanda. Ingingo ya 97: uruziga rutukura (ubuso bwera) ni ukubuza; uruziga rw'ubururu ni ugutegeka.",
        do: "Menya icyapa ku ishusho yacyo mbere yo gusoma ibyanditse.",
        ex: "Uruziga rutukura ni ubuza; mpandeshatu itukura ni iburira; uruziga rw'ubururu ni itegeko."
      },
      {
        id: "order",
        t: "Icyubahiro cy'ibimenyetso",
        law: "Ingingo ya 91: ibitegekwa n'amatara n'ibimurika birenga ibyapa; ibyapa bigenga ibimenyetso byo mu muhanda. Ingingo ya 5: umugenzi akurikiza ako kanya ibitegekwa n'umukozi ubifitiye ububasha.",
        do: "Iyo umukozi wa polisi ahagaritse itara, umukurikiza we, atari itara.",
        ex: "Itara ry'icyatsi ariko umupolisi akuvuze ukuboko: uhagarara."
      },
      {
        id: "placement",
        t: "Aho bishyirwa",
        law: "Ingingo ya 92: ibyapa bishyirwa iburyo bw'umuhanda; umusozo wo hasi uri hagati ya m 1,50 na m 2,10.",
        do: "Reba ibyapa ku ruhande rwawe rw'iburyo, aho bigomba kuba biri.",
        ex: "Icyapa kiri iburyo ni icyo we; icy'ibumoso ni icy'abakurya."
      }
    ],
    key: [
      "Amatara n'ibimurika > ibyapa > ibimenyetso byo mu muhanda.",
      "Ibyapa: A iburira n'ibyapa by'uburenganzira, B bibuza cyangwa bitegeka, C iyobora.",
      "Icyapa kigomba kugaragara kandi kigashyirwa ahantu haboneye."
    ]
  },
  {
    id: "ibyapa-iburira",
    n: 4,
    topic: "signs",
    articles: [93, 94],
    title: { rw: "Ibyapa biburira", en: "Warning signs", fr: "Panneaux de danger" },
    lede: {
      rw: "Mpandeshatu itukura ntabuza urugendo: ikumenyesha icyago kandi ikutegeka kwitonda.",
      en: "A red triangle does not forbid the road: it warns and demands care.",
      fr: "Le triangle rouge n'interdit pas la route : il avertit et impose la prudence."
    },
    blocks: [
      {
        id: "shape",
        t: "Imiterere",
        law: "Ingingo ya 93: icyapa kiburira ni mpandeshatu ndinganire, ubuso bwera n'umurongo utukura; nticyibuza urugendo.",
        do: "Gabanya umuvuduko kandi witegure guhagarara.",
        ex: "Icyapa cy'urugendo rw'amakosa ntikibuza kunyura: kikubwira kwitonda."
      },
      {
        id: "distance",
        t: "Aho gishyirwa",
        law: "Ingingo ya 94: hanze y'umujyi gishyirwa muri m 150 kugeza kuri 200 mbere y'icyago; mu nsisiro hafi yacyo.",
        do: "Nturebe icyapa gusa: shakisha icyago ubwacyo imbere yawe.",
        ex: "Mu mujyi icyapa kiri hafi y'ahantu habi kuko umuvuduko ari muto."
      },
      {
        id: "react",
        t: "Icyo ukora",
        law: "Icyapa kiburira kikutegeka kwitonda, atari guhagarara burundu.",
        do: "Gabanya umuvuduko, reba imbere, witegure guhagarara niba ari ngombwa.",
        ex: "Icyapa cy'abana hafi y'ishuri: gabanya umuvuduko kandi witegure guhagarara."
      }
    ],
    key: [
      "Mpandeshatu itukura = iburira, ntabwo ibuza.",
      "Hanze y'umujyi: m 150–200 mbere y'icyago.",
      "Genda buhoro kandi witegure guhagarara."
    ]
  },
  {
    id: "ibyapa-bibuza",
    n: 5,
    topic: "signs",
    articles: [97, 98, 99, 101],
    title: { rw: "Ibyapa bibuza n'ibitegeka", en: "Prohibition and mandatory signs", fr: "Panneaux d'interdiction et d'obligation" },
    lede: {
      rw: "Uruziga rutukura rubuza; uruziga rw'ubururu rutegeka. Menya aho kikugera n'aho kirangirira.",
      en: "Red circle forbids; blue circle commands. Know where it starts and where it ends.",
      fr: "Le cercle rouge interdit ; le cercle bleu oblige. Sachez où il commence et où il finit."
    },
    blocks: [
      {
        id: "shape",
        t: "Uruziga rutukura n'ubururu",
        law: "Ingingo ya 97: icyapa kibuza gifite uruziga rutukura n'ubuso bwera (keretse icyapa cyo guhagarara cyangwa kubika, gifite ubuso bw'ubururu); icyapa gitegeka gifite uruziga rw'ubururu.",
        do: "Nturenze icyapa kibuza; kurikiza icyapa gitegeka nta kubaza.",
        ex: "Uruziga rutukura rufite imodoka ebyiri = nta kunyura."
      },
      {
        id: "range",
        t: "Aho kikugera",
        law: "Ingingo ya 98: ikubaho guhera aho kishinze kugeza ku nkomane ikurikiye, ku ruhande rw'umuhanda ishyizweho.",
        do: "Ntukirengagize n'iyo nta wundi ubona ku muhanda.",
        ex: "Icyapa cy'umuvuduko 50 kiguma kubaho kugeza ku isangano."
      },
      {
        id: "parking",
        t: "Kubika n'uguhagarara",
        law: "Ingingo ya 99: C20a (kubika mu gihe runaka bisimburana) na C20b (guhagarara no kubika mu gihe runaka bisimburana) bishyirwa kuri buri ruhande; nta ntera irenze m 100 hagati yabyo.",
        do: "Reba impande zombi z'umuhanda mbere yo kubika.",
        ex: "Kubika ibumoso bwa C20b ni ukurenga itegeko."
      },
      {
        id: "combine",
        t: "Ibyapa byinshi ku cyapa kimwe",
        law: "Ingingo ya 101: ibibujijwe byinshi bishobora kuba ku cyapa kimwe, ariko ntibirenze bitatu.",
        do: "Soma ibyapa byose ku cyapa kimwe mbere yo gukomeza.",
        ex: "Icyapa kimwe gishobora kubuza ibinyabiziga bitatu."
      }
    ],
    key: [
      "Uruziga rutukura = kubuza; uruziga rw'ubururu = gutegeka.",
      "Icyapa kikugera kugeza ku nkomane ikurikiye.",
      "Ibyapa byo kubika bishyirwa impande zombi."
    ]
  },
  {
    id: "ibyapa-iyobora",
    n: 6,
    topic: "signs",
    articles: [103, 109, 110, 111],
    title: { rw: "Ibyapa biyobora n'imirongo", en: "Information signs and road markings", fr: "Panneaux d'information et marquages" },
    lede: {
      rw: "Imirongo yera ni itegeko: umwe ntuwurenga, undi wurenga gusa mu gihe runaka.",
      en: "White lines are law: one you never cross, the other only to overtake or turn.",
      fr: "Les lignes blanches sont une loi : l'une ne se franchit jamais, l'autre seulement pour dépasser ou tourner."
    },
    blocks: [
      {
        id: "info",
        t: "Ibyapa biyobora",
        law: "Ingingo ya 103: ibyapa biyobora bifasha kumenya aho ujya, aho uhagarara n'aho wakwambuka.",
        do: "Bisome mbere y'isangano, ntuhitemo mu kanya.",
        ex: "Icyapa cy'ibitaro kikwereka aho ujya; nticyongerera uburenganzira."
      },
      {
        id: "lines",
        t: "Imirongo yo mu muhanda",
        law: "Ingingo ya 110: umurongo wera udacagaguye ntuwurenga; ucagaguye wurenga gusa kunyura, gukata ibumoso, guhindukiza cyangwa guhindura umurongo.",
        do: "Reba umurongo uri hafi iyo ibiri bibangikanye.",
        ex: "Umurongo ukomeye ibumoso, ucagaguye iburyo: urenga gusa ugiye kunyura."
      },
      {
        id: "stop",
        t: "Aho guhagarara",
        law: "Umurongo mugari wera werekana aho guhagarara kuri STOP cyangwa ku matara; imirongo y'amasonga yerekana aho gutanga inzira.",
        do: "Hagarara imbere y'umurongo, ntureka n'igice cy'imodoka kiwurenga.",
        ex: "Ku cyapa STOP, hagarara burundu mbere y'umurongo."
      }
    ],
    key: [
      "Umurongo ukomeye ntuwurenga.",
      "Ucagaguye: wurenga gusa kunyura, gukata, guhindukiza cyangwa guhindura umurongo.",
      "Reba umurongo uri hafi iyo ibiri bibangikanye."
    ]
  },
  {
    id: "amatara",
    n: 7,
    topic: "lights",
    articles: [104, 105, 106, 107],
    title: { rw: "Amatara y'ibimenyetso", en: "Traffic lights", fr: "Feux de circulation" },
    lede: {
      rw: "Itukura, umuhondo, icyatsi — n'icyo umuhondo umyatsa ushaka kukubwira.",
      en: "Red, amber, green — and what a flashing amber actually means.",
      fr: "Rouge, orange, vert — et ce que signifie vraiment l'orange clignotant."
    },
    blocks: [
      {
        id: "colors",
        t: "Amabara",
        law: "Ingingo ya 104: itukura: birabujijwe kurenga; umuhondo: nturenge umurongo wo guhagarara keretse uri hafi cyane ku buryo utakwihagarika mu mutekano; icyatsi: uburenganzira bwo kurenga.",
        do: "Ntwinjire mu isangano ku cyatsi niba utashobora guhagarara imbere y'indi modoka.",
        ex: "Icyatsi ntigutuma urenga abanyamaguru ku mwambuko."
      },
      {
        id: "sequence",
        t: "Urutonde rw'amatara",
        law: "Ingingo ya 105: icyatsi kibisi, hanyuma umuhondo, hanyuma itukura, hanyuma icyatsi kibisi. Ku matara abiri, itukura n'icyatsi bibanza gukana rimwe, hanyuma bikazimira mu kanya.",
        do: "Ntutangire ku muhondo usigaye: witegure guhagarara.",
        ex: "Umuhondo ufite amasegonda abiri: ureke kwihuta."
      },
      {
        id: "flashing",
        t: "Umuhondo umyatsa",
        law: "Ingingo ya 107: umuhondo umyatsa werekana ahantu habi cyane: wemerera gutambuka uciye ubwitonzi; ntihindura amategeko agenga uguhita mbere.",
        do: "Ntuwuteke nk'icyatsi; reba iburyo n'ibumoso mbere yo kurenga.",
        ex: "Ku isangano rifite umuhondo umyatsa, uburenganzira bukurikiza ibyapa."
      }
    ],
    key: [
      "Itukura = hagarara; umuhondo = witegure; icyatsi = komeza.",
      "Umuhondo umyatsa = kwitonda, ntabwo ari uburenganzira.",
      "Icyatsi ntigutuma urenga umunyamaguru."
    ]
  },
  {
    id: "urande",
    n: 8,
    topic: "safety",
    articles: [12, 19, 20],
    title: { rw: "Uruhande n'ibisikana", en: "Keeping right and passing oncoming traffic", fr: "Tenue à droite et croisement" },
    lede: {
      rw: "Genda iburyo; iyo uhuye n'undi, koroherana — kandi mu misozi, umanuka atanga inzira.",
      en: "Keep right; when you meet oncoming traffic, make room — downhill gives way.",
      fr: "Tenez la droite ; croisez en faisant de la place — la descente cède le passage."
    },
    blocks: [
      {
        id: "right",
        t: "Genda iburyo",
        law: "Ingingo ya 12: guma ku ruhande rw'iburyo igihe cyose bishoboka, kandi wegere inkombe iyo uhuye n'undi cyangwa utabona neza.",
        do: "Ntugende hagati y'umuhanda n'iyo nta mundi uhari.",
        ex: "Mu muhanda utarambaraye, ufata iburyo bwawe."
      },
      {
        id: "meet",
        t: "Kubisikana",
        law: "Ingingo ya 19: kubisikana ni uguhura n'ikinyabiziga giturutse aho ujya, bitandukanye no kunyuranaho.",
        do: "Koroherana n'undi kugira ngo muhite nta gukoma.",
        ex: "Imodoka nini n'igare: igare ryegera inkombe."
      },
      {
        id: "hills",
        t: "Mu misozi",
        law: "Ingingo ya 20: iyo kubisikana bigoye, umanuka agomba gushyira ku ruhande ikinyabiziga cye kugira ngo kizamuka kihite. Gusubira inyuma ni inshingano y'ikinyabiziga kimwe mbere y'ibikomatanye, ikito mbere y'ikiremereye, ikitwara imizigo mbere y'ikitwara abantu; mu byiciro kimwe, ni umanuka.",
        do: "Shyira ku ruhande uhagarare niba ari ngombwa; ntukomeze ku mupando utabona.",
        ex: "Ku mupando muto, umanuka ni we ubanza gusubira inyuma."
      }
    ],
    key: [
      "Genda iburyo, wegera inkombe iyo uhuye n'undi.",
      "Kubisikana si ukunyuranaho.",
      "Umanuka atanga inzira kuzamuka."
    ]
  },
  {
    id: "kunyura",
    n: 9,
    topic: "safety",
    articles: [21, 22],
    title: { rw: "Kunyuranaho", en: "Overtaking", fr: "Dépassement" },
    lede: {
      rw: "Kunyura ibumoso; iburyo gusa mu gihe cyihariye. Kandi hari ahantu utanyura na rimwe.",
      en: "Overtake on the left; on the right only in a specific case. Some places are never safe.",
      fr: "Dépasser à gauche ; à droite seulement dans un cas précis. Certains endroits ne le permettent jamais."
    },
    blocks: [
      {
        id: "left",
        t: "Iburyo n'ibumoso",
        law: "Ingingo ya 21: kunyura bisanzwe bikorerwa ibumoso; iburyo gusa iyo uwo unyuraho agiye gukata ibumoso.",
        do: "Ereka, reba mu ndorerwamo, hanyuma unyure.",
        ex: "Ntunyure iburyo n'iyo umuhanda uhuze."
      },
      {
        id: "space",
        t: "Umwanya usigwa",
        law: "Usiga nibura cm 50; ku banyamaguru, ku nyamaswa no ku binyamitende bibiri, ni m 1.",
        do: "Reba ko igisate kiri imbere kirimo umwanya uhagije wo kunyura nta gukoma.",
        ex: "Kunyura abanyamaguru hafi ni ugushyira ubuzima mu kaga."
      },
      {
        id: "never",
        t: "Aho utanyura",
        law: "Ingingo ya 22: ntukanyure ibumoso iyo utabona neza imbere (igihu, imvura, ikoni, impinga y'umupando), iyo ugiye kunyurwaho yerekanye ko agiye gukata ibumoso, ku cyapa C13a, hafi y'iteme rifunganye, ku muhanda mubi, hafi y'aho abanyamaguru banyura, no mu masangano (uretse amagenzurwa n'umukozi cyangwa amatara, inzira y'uburenganzira, cyangwa unyura iburyo umuyobozi ushaka gukata ibumoso).",
        do: "Tegereza aho ubona neza imbere; ntunyure ku mpuhwe.",
        ex: "Iyo utabona imbere, ntunyura n'iyo umuhanda ubishaka."
      },
      {
        id: "overtaken",
        t: "Iyo undi ashaka kukunyura",
        law: "Ingingo ya 21(6): umuyobozi ubonye ko hari undi umukurikiye ushaka kumunyuraho agomba kwegera iruhande rw'iburyo rw'umuhanda atongeye umuvuduko.",
        do: "Komeza umuvuduko wawe, jya iburyo, kandi ntukongere umuvuduko kugeza uwo anyuze.",
        ex: "Ntukongere umuvuduko iyo ugiyweho: bituma kunyura bidashoboka kandi bitera akaga."
      }
    ],
    key: [
      "Kunyura ibumoso; iburyo gusa iyo uwo unyuraho agiye gukata ibumoso.",
      "Usiga cm 50 ku kinyabiziga gikurura inyamaswa; m 1 ku banyamaguru, amagare n'inyamaswa zigenderwaho.",
      "Ntukanyure aho utabona neza cyangwa hafi y'aho abanyamaguru banyura.",
      "Iyo undi ashaka kukunyura: jya iburyo, ntukongere umuvuduko."
    ]
  },
  {
    id: "inkomane",
    n: 10,
    topic: "priority",
    articles: [15, 16],
    title: { rw: "Inkomane n'uburenganzira", en: "Junctions and priority", fr: "Intersections et priorité" },
    lede: {
      rw: "Nta cyapa, nta tara: tanga inzira iburyo. Ariko hari inzira zihariye zihindura ibi.",
      en: "No sign, no light: give way to the right. But some roads change that.",
      fr: "Sans panneau ni feu : priorité à droite. Mais certaines voies changent la règle."
    },
    blocks: [
      {
        id: "slow",
        t: "Wegere isangano buhoro",
        law: "Ingingo ya 15: gabanya umuvuduko no kureba neza mbere yo kwinjira mu isangano.",
        do: "Reba iburyo, ibumoso, hanyuma urebe iburyo ukomeye.",
        ex: "N'iyo ufite uburenganzira, ntwinjira utabona."
      },
      {
        id: "right",
        t: "Tanga inzira iburyo",
        law: "Ingingo ya 16: ahatari ibyapa cyangwa amatara, tanga inzira ibinyabiziga biturutse iburyo.",
        do: "Ntukirire urugendo iburyo n'iyo ufite umuvuduko munini.",
        ex: "Imodoka ivuye iburyo ku isangano idafite icyapa: uyireka."
      },
      {
        id: "special",
        t: "Inzira zihariye",
        law: "Ingingo ya 15: utanga inzira iyo uva mu kayira, mu nzira y'igitaka, ahantu hahana imbibi, mu nzira idakozwe na kaburimbo ujya ku yindi, cyangwa mu muhanda w'icyerekezo kimwe ujya mu w'ibyerekezo byombi. Ingingo ya 16(2): mu kizenguruka, tanga inzira abamaze kwinjiramo.",
        do: "Hagarara mbere yo kwinjira mu nzira nyabagendwa.",
        ex: "Uva ku nzira y'igitaka: utegereza umuhanda ube ubusa."
      }
    ],
    key: [
      "Nta cyapa cyangwa nta tara: tanga inzira iburyo.",
      "Uva mu kayira cyangwa mu nzira y'igitaka: utanga inzira.",
      "Mu kizenguruka: tanga inzira abamaze kwinjiramo."
    ]
  },
  {
    id: "icyerekezo",
    n: 11,
    topic: "safety",
    articles: [17, 25, 44, 45, 46],
    title: { rw: "Guhindura icyerekezo", en: "Turning and changing direction", fr: "Tourner et changer de direction" },
    lede: {
      rw: "Reba, erekena, gabanya umuvuduko — hanyuma uhindure. Kandi reka abandi bahite.",
      en: "Look, signal, slow down — then turn. And let others go first.",
      fr: "Regardez, signalez, ralentissez — puis tournez. Et laissez passer."
    },
    blocks: [
      {
        id: "signal",
        t: "Erekana mbere",
        law: "Ingingo ya 17 na 44: mbere yo guhindura icyerekezo, hindura umuvuduko, reba mu ndorerwamo, werekane hakiri kare (nibura m 50 mbere y'aho uhindukira) kandi ufashe umwanya ukwiye.",
        do: "Erekana nibura m 50 mbere y'aho uhindukira.",
        ex: "Guhindura nta kimenyetso ni ukuvuga nabi ku bandi."
      },
      {
        id: "position",
        t: "Aho wihagararira",
        law: "Ingingo ya 25: gukata iburyo, wegera iburyo; gukata ibumoso, wegera umurongo ugabanya umuhanda mo kabiri cyangwa ibumoso bw'igisate.",
        do: "Ntukate ibumoso utabanje kureba mu ndorerwamo.",
        ex: "Gukata ibumoso uva ku ruhande rw'iburyo ni akaga."
      },
      {
        id: "yield",
        t: "Reka abandi bahite",
        law: "Ingingo ya 17(2) na 25(3): ikimenyetso kiguma kugaragara kugeza uko uhinduye icyerekezo birangiye; abanyamaguru n'abagenda mu muhanda uvuyemo bahita. Ingingo ya 46: kwerekana ntibikuraho inshingano zo kwita ku bandi.",
        do: "Reka abanyamaguru n'abandi bagenda bahite mbere yo guhindura.",
        ex: "Uhinduye iburyo: abanyamaguru bambuka babanza."
      }
    ],
    key: [
      "Reba, erekena, hindura umuvuduko, hanyuma uhindure.",
      "Iburyo: wegera iburyo; ibumoso: wegera hagati cyangwa ibumoso.",
      "Reka abanyamaguru n'abandi bagenda bahite."
    ]
  },
  {
    id: "umuvuduko",
    n: 12,
    topic: "speed",
    articles: [26, 29, 31],
    title: { rw: "Umuvuduko n'intera y'umutekano", en: "Speed and safe distance", fr: "Vitesse et distance de sécurité" },
    lede: {
      rw: "Imivuduko ntarengwa, n'impamvu ituma umuvuduko wemewe na wo ushobora kuba mubi.",
      en: "The legal limits, and why a legal speed can still be too fast.",
      fr: "Les limites légales, et pourquoi une vitesse légale peut rester trop rapide."
    },
    blocks: [
      {
        id: "outside",
        t: "Hanze y'umujyi",
        law: "Ingingo ya 29: hanze y'umujyi — amapikipiki n'imodoka ≤ 3500 kg (bitari tagisi cyangwa ibinyabiziga bitwara abantu): 100 km/h; tagisi ≤ 3500 kg: 75 km/h; 3500–12500 kg n'ibinyabiziga bitwara abantu: 60 km/h; > 12500 kg na velomoteri: 50 km/h; ubuhinzi n'ibindi byihariye: 25 km/h.",
        do: "Menya icyiciro cy'ikinyabiziga cyawe mbere yo kuvuga umuvuduko.",
        ex: "Tagisi ≤ 3500 kg: 75 km/h, atari 100."
      },
      {
        id: "town",
        t: "Mu nsisiro",
        law: "Ingingo ya 29(3): mu nsisiro — imodoka zigenewe gutwara abantu gusa (bitari izitwara abantu benshi) n'izidashobora kwikorera ibirenze toni imwe: 60 km/h; ibindi binyabiziga byose: 40 km/h.",
        do: "Mu mujyi witegereza abanyamaguru n'inkingo kuruta umubare ku mbaho.",
        ex: "Imodoka itwara ibintu mu mujyi: 40 km/h."
      },
      {
        id: "conditions",
        t: "Ibihu n'imvura",
        law: "Ingingo ya 26: n'iyo utarenze umuvuduko ntarengwa, ugomba kuwugabanya bitewe n'aho ubona, imvura, ikigoroba n'abantu ku muhanda.",
        do: "Gabanya n'iyo utarenze ntarengwa.",
        ex: "Mu mvura nyinshi, 50 km/h ishobora kuba byinshi."
      },
      {
        id: "gap",
        t: "Intera y'umutekano",
        law: "Ingingo ya 31: siga intera ihagije kugira ngo uhagarare nta gukoma iyo ikinyabiziga kiri imbere gihagaze gitunguranye.",
        do: "Inama: kurikira intera y'amasegonda abiri nibura; yongere mu mvura.",
        ex: "Mu mvura, intera y'amasegonda abiri ntihagije."
      }
    ],
    key: [
      "100 hanze y'umujyi (tagisi 75); mu nsisiro 60 ku modoka z'abantu, 40 ku bindi.",
      "60 ku biremereye 3500–12500 kg; 50 ku > 12500 kg na velomoteri; 25 ku buhinzi.",
      "Umuvuduko ugomba guhura n'ibihe, atari umubare gusa.",
      "Siga intera ihagije yo guhagarara."
    ]
  },
  {
    id: "guhagarara",
    n: 13,
    topic: "safety",
    articles: [32, 33, 34, 35, 42, 43, 78],
    title: { rw: "Guhagarara, kubika n'amatara", en: "Stopping, parking and lights", fr: "Arrêt, stationnement et feux" },
    lede: {
      rw: "Aho wemera guhagarara, n'uko umurika iyo bwije.",
      en: "Where you may stop, and how you light the vehicle after dark.",
      fr: "Où s'arrêter, et comment éclairer le véhicule la nuit."
    },
    blocks: [
      {
        id: "where",
        t: "Aho guhagarara",
        law: "Ingingo ya 32: guhagarara cyangwa kubika bigomba kuba ku ruhande rw'iburyo (uretse ku muhanda w'icyerekezo kimwe), hafi y'akayira (ntarengwa cm 50), kure y'umurongo ugabanya umuhanda; ku kayira k'abanyamaguru siga nibura m 1. Ingingo ya 33: ntuhagarare ku mwambuko w'abanyamaguru cyangwa mu m 5 mbere yawo, ku kiraro, hafi y'isangano (m 10), mu ikoni cyangwa hafi y'umupando.",
        do: "Reba ibyapa C20 mbere yo kubika.",
        ex: "Kubika ku mwambuko bibuza abanyamaguru kubona imodoka."
      },
      {
        id: "parking",
        t: "Aho kubika bibujijwe",
        law: "Ingingo ya 34 na 35: C20a (kubika mu gihe runaka bisimburana) na C20b (guhagarara no kubika mu gihe runaka bisimburana) bibuza kubika ahari izo nyapara; umukozi ubifitiye ububasha ashobora gukura ikinyabiziga.",
        do: "Ntubicishe aho bibujijwe n'ubwo wihutira.",
        ex: "Imodoka ihagaze aho ibujijwe ishobora gukurwa."
      },
      {
        id: "lights",
        t: "Amatara nijoro",
        law: "Ingingo ya 42: kuva bwije kugeza bukeye, cyangwa iyo utabona muri m 200, murika urumuri rwera cyangwa rw'umuhondo imbere n'urutukura inyuma.",
        do: "Murika n'iyo ubona neza mu mujyi.",
        ex: "Utabonye muri m 200: murika."
      },
      {
        id: "beams",
        t: "Amaremare n'amagufi",
        law: "Ingingo ya 43: amatara maremare azimwa iyo umuhanda umurikiwe bihagije, iyo ugiye kubisikana n'undi, no iyo ukurikiye undi ku ntera itarengeje m 50; amatara magufi n'ay'urugendo acanwa iyo utabona muri m 100; amatara kamenabihu iyo utabona muri m 100. Ingingo ya 78: amaremare amurika nibura m 100, amagufi nibura m 40.",
        do: "Hindura amagufi iyo uhuye n'undi.",
        ex: "Amaremare ku modoka iri imbere bitera iparike."
      }
    ],
    key: [
      "Hagarara iburyo; ntuhagarare ku mwambuko w'abanyamaguru cyangwa hafi y'isangano.",
      "C20a = kubika bisimburana; C20b = guhagarara no kubika bisimburana.",
      "Nijoro: urumuri rwera imbere, rutukura inyuma; tara kamenabihu iyo utabona muri m 100.",
      "Amaremare m 100, amagufi m 40; azimwa iyo uhuye n'undi cyangwa ukurikiye undi ku m 50."
    ]
  },
  {
    id: "abanyamaguru",
    n: 14,
    topic: "safety",
    articles: [14, 27, 36, 37, 38],
    title: { rw: "Abanyamaguru n'ubutabazi", en: "Pedestrians and emergency vehicles", fr: "Piétons et véhicules d'urgence" },
    lede: {
      rw: "M 1 ku banyamaguru, 5 km/h iyo bidashoboka, n'uburyo bwo gutanga inzira ku butabazi.",
      en: "One metre for pedestrians, 5 km/h when you cannot, and how to clear the way for emergency vehicles.",
      fr: "Un mètre pour les piétons, 5 km/h sinon, et comment laisser passer les secours."
    },
    blocks: [
      {
        id: "meter",
        t: "Intera ya m 1",
        law: "Ingingo ya 14: iyo unyuye iruhande rw'inkomi, siga nibura m 1 hagati yawe n'abanyamaguru; bidashoboka, gabanya umuvuduko utarengeje 5 km/h.",
        do: "Gabanya cyane iyo abanyamaguru bari ku nkombe.",
        ex: "Kunyura umunyamaguru hafi ya m 1 ni akaga."
      },
      {
        id: "crossing",
        t: "Ku mwambuko",
        law: "Ingingo ya 27: ku mwambuko w'abanyamaguru utagenzurwa n'umukozi ubifitiye ububasha cyangwa amatara, gabanya umuvuduko kandi ureke umunyamaguru ahite; niba ari ngombwa hagarara.",
        do: "Hagarara niba ari ngombwa.",
        ex: "Ku mwambuko utagenzurwa n'amatara cyangwa umupolisi, umunyamaguru uri ku mwambuko abanza."
      },
      {
        id: "emergency",
        t: "Ibinyabiziga by'ubutabazi",
        law: "Ingingo ya 36 na 37: ibinyabiziga by'ubutabazi biranga amatara y'ubururu amyatsa n'ihoni ryihariye.",
        do: "Bigenze ku ruhande, hagarara niba ari ngombwa.",
        ex: "Ambulansi iri inyuma: ntukayikureho umwanya."
      },
      {
        id: "groups",
        t: "Imyirongo y'abanyeshuri n'abasirikare",
        law: "Ingingo ya 38: ntukinjire mu murongo w'abasirikare cyangwa uw'abanyeshuri bayobowe n'umwarimu, kandi ntukabakureho umwanya.",
        do: "Tegereza urangire.",
        ex: "Abanyeshuri bambuka mu murongo: hagarara."
      }
    ],
    key: [
      "Siga m 1 ku banyamaguru; 5 km/h iyo bidashoboka.",
      "Ku mwambuko utagenzurwa n'amatara cyangwa umupolisi, umunyamaguru abanza.",
      "Ibinyabiziga by'ubutabazi: bigenze, hagarara niba ari ngombwa.",
      "Ntukinjire mu mirongo y'abanyeshuri n'abasirikare."
    ]
  },
  {
    id: "inyandiko",
    n: 15,
    topic: "docs",
    articles: [6, 11, 121, 122, 141, 142],
    title: { rw: "Inyandiko, uruhushya n'isuzuma", en: "Documents, licence and inspection", fr: "Documents, permis et visite technique" },
    lede: {
      rw: "Uruhushya, iyandikwa ry'ikinyabiziga, n'isuzuma — ibyo ugeza ku kizamini.",
      en: "Licence, vehicle registration and inspection — what the exam expects you to carry.",
      fr: "Permis, carte grise et visite technique — ce que l'examen attend de vous."
    },
    blocks: [
      {
        id: "licence",
        t: "Uruhushya rwo gutwara",
        law: "Ingingo ya 6(2): uruhushya rutangwa ku nzego A–F (A amapikipiki, B imodoka ≤ ibyicaro 8 n'ibintu ≤ 5 t, C ibintu > 5 t, D abagenzi > 8, E ibikomatanye, F ibimashini byihariye). Ingingo ya 11: imyaka 18 ku A na B, 20 ku C–F; amapikipiki 15/17; inyamaswa 14; amatungo 12.",
        do: "Twaya uruhushya rukora gusa, kandi ruhuye n'icyiciro cy'ikinyabiziga.",
        ex: "Uruhushya rwarangiye ntirukora."
      },
      {
        id: "registration",
        t: "Iyandikwa ry'ikinyabiziga",
        law: "Ingingo ya 121 na 122: ikinyabiziga ntikigenda mu nzira nyabagendwa kitabanje kwandikwa mu gitabo cy'amashakiro; iyandikwa ritanga ikarita iranga ikinyabiziga (ingingo ya 124) igomba kuba mu kinyabiziga.",
        do: "Tunga ikarita y'ikinyabiziga mu modoka.",
        ex: "Ikarita itari mu modoka ni ikosa."
      },
      {
        id: "inspection",
        t: "Isuzuma ry'ikinyabiziga",
        law: "Ingingo ya 141 na 142: isuzuma ni itegeko guhera ku myaka ibiri; buri mezi 6 ku bitwara abagenzi, ibiremereye > 3,5 t n'iby'ibigo byigisha gutwara; buri mwaka ku bindi.",
        do: "Menya itariki y'isuzuma ryawe ntuyirenze.",
        ex: "Imodoka itwara abagenzi: buri mezi 6."
      },
      {
        id: "exam",
        t: "Ibyo ugeza ku kizamini",
        law: "Ingingo ya 6: uruhushya rutangwa na Polisi y'Igihugu nyuma yo gutsinda ikizamini cy'amasomo n'ikizamini cyo gutwara; ikigo cyigisha nticyitanga uruhushya.",
        do: "Zana indangamuntu n'ibyangombwa bisabwa.",
        ex: "Inzira ntitanga uruhushya: ikwigisha gusa."
      }
    ],
    key: [
      "A/B: imyaka 18; C–F: imyaka 20.",
      "Ikinyabiziga kigomba kwandikwa kandi kigire ikarita.",
      "Isuzuma: buri mezi 6 cyangwa buri mwaka.",
      "Inzira ntitanga uruhushya."
    ]
  },
  {
    id: "amatara-yikinyabiziga",
    n: 16,
    topic: "lights",
    articles: [42, 43, 75, 76, 77, 78, 79, 80],
    title: { rw: "Amatara y'ikinyabiziga", en: "Vehicle lights", fr: "Feux du véhicule" },
    lede: {
      rw: "Kumurika ngo ubone kandi uboneke: amatara maremare, amagufi, indangacyerekezo n'itara ryo guhagarara.",
      en: "Lighting so you can see and be seen: main beams, dipped beams, indicators and the brake light.",
      fr: "Éclairer pour voir et être vu : feux de route, feux de croisement, clignotants et feu stop."
    },
    blocks: [
      {
        id: "visibility",
        t: "Kumurika ngo uboneke",
        law: "Ingingo ya 42: kuva bwije kugeza bukeye, cyangwa iyo utabona muri m 200, imbere hakoreshwa urumuri rwera cyangwa rw'umuhondo, inyuma urutukura.",
        do: "Cana amatara mbere y'uko bwije, no mu gihu cyangwa imvura nyinshi.",
        ex: "Mu gihu, amatara atuma undi ukubona mbere y'uko ukubona."
      },
      {
        id: "beams",
        t: "Amatara maremare n'amagufi",
        law: "Ingingo ya 78: amatara maremare yera cyangwa y'umuhondo amurika nibura muri m 100 imbere y'ikinyabiziga (m 75 ku binyabiziga bifite moteri ≤ cm³ 125); amagufi amurika nibura m 40. Ingingo ya 43: amaremare azimwa iyo uhuye n'undi cyangwa ukurikiye undi ku ntera itarengeje m 50, no ku muhanda umurikiwe bihagije.",
        do: "Koresha amaremare aho nta wundi uri imbere; uhuye n'undi cyangwa ukurikiye undi, hindukira ku magufi.",
        ex: "Amaremare aho hari abandi arahumisha: koresha amagufi."
      },
      {
        id: "signals",
        t: "Indangacyerekezo n'amatara y'inyuma",
        law: "Ingingo ya 76 na 77: ikinyabiziga kigomba kugira amatara ndanga imbere n'inyuma n'utugarurarumuri. Ingingo ya 80: amatara ndangacyerekezo agomba kuba imbere (yera cyangwa y'umuhondo) n'inyuma (atukura cyangwa icunga rihishije), agaragara nijoro muri m 150 no ku manywa muri m 20.",
        do: "Erekana mbere yo guhindura icyerekezo cyangwa gukata; reba ko amatara yose akora.",
        ex: "Guhindura icyerekezo nta kimenyetso ni ryo ryica abantu ku muhanda."
      },
      {
        id: "layout",
        t: "Umubare, ibara n'aho bishyirwa",
        law: "Ingingo ya 75: ntibyemewe kurenza amatara abiri y'ubwoko bumwe; iyo ari abiri cyangwa menshi agomba kugira ibara rimwe n'ingufu zingana kandi yashyizwe ku buryo buteganye. Ingingo ya 76: amatara ndangaburumbarare ashyirwa ku binyabiziga bifite ubugari burenga m 2,10.",
        do: "Ntuhindure ibara cyangwa umubare w'amatara; uko byatanzwe ni ko bikwiye kuguma.",
        ex: "Itara ryera n'irindi ry'umuhondo ku ruhande rumwe ntibyemewe."
      },
      {
        id: "brake",
        t: "Itara ryo guhagarara",
        law: "Ingingo ya 79: itara ryo guhagarara ritukura rigomba kwaka iyo feri y'urugendo ikoreshejwe, kandi rigaragare nijoro muri m 150.",
        do: "Reba ko itara ryo guhagarara rikora; rikoreshe buri gihe ugabanya umuvuduko.",
        ex: "Itara ryo guhagarara rikora ni ukubwira ukurikira ko ugabanya umuvuduko."
      }
    ],
    key: [
      "Bwije cyangwa utabona m 200: imbere umweru cyangwa umuhondo, inyuma umutuku.",
      "Amaremare m 100, amagufi m 40; uhuye n'undi cyangwa ukurikiye undi ku m 50, koresha amagufi.",
      "Indangacyerekezo mbere yo guhindura; itara ryo guhagarara rikora.",
      "Amabara n'umubare w'amatara ntibihindurwa."
    ]
  },
  {
    id: "ibyapa-ikizamini",
    n: 17,
    topic: "signs",
    articles: [92, 93, 97, 98, 99, 101, 103, 115],
    title: { rw: "Ibyapa by'ikizamini: uko usoma icyapa", en: "Exam signs: how to read a sign", fr: "Panneaux d'examen : lire un panneau" },
    lede: {
      rw: "Uko utsinda ibibazo by'ibyapa: ishusho, ibara, ikirango n'icyapa cy'inyongera — hanyuma ukoreshe Ibyapa wige buri cyapa.",
      en: "How to answer sign questions: shape, colour, symbol and supplementary plate — then learn every sign in the Signs tab.",
      fr: "Comment répondre aux questions de panneaux : forme, couleur, symbole et panneau additionnel — puis révisez chaque panneau dans l'onglet Panneaux."
    },
    blocks: [
      {
        id: "shape",
        t: "Ishusho n'ibara ni ijambo rya mbere",
        law: "Ingingo ya 93 na 97: icyapa kiburira n'ibyapa byinshi by'uburenganzira ni mpandeshatu y'ubuso bwera n'umurongo utukura (uretse bike muri byo bifite ishusho itandukanye). Icyapa kibuza ni uruziga rufite umurongo utukura n'ubuso bwera (keretse ibyapa bibuza guhagarara cyangwa kubika, bifite ubuso bw'ubururu). Icyapa gitegeka ni uruziga rw'ubururu; icyapa kiyobora kiboneka nk'urukiramende, uruziga cyangwa ikindi gishushanyo.",
        do: "Banza urebe ishusho n'ibara: mpandeshatu = kwitonda cyangwa uburenganzira; uruziga rutukura = kubuza; uruziga rw'ubururu = gutegeka; urukiramende cyangwa ibara ry'ubururu = kuyobora no kumenyesha.",
        ex: "Uruziga rwera rufite umurongo utukura ni icyapa kibuza (urugero: nta kunyuraho cyangwa umuvuduko ntarengwa)."
      },
      {
        id: "priority",
        t: "Ibyapa by'uburenganzira n'ibyo guhagarara",
        law: "Ingingo ya 93: ibyapa by'uburenganzira bimenyesha amategeko yihariye y'uburenganzira mu masangano. Ingingo ya 111: umurongo mugari wera werekana aho guhagarara kuri STOP cyangwa ku matara; umurongo w'amasonga werekana aho gutanga inzira (icyapa cyo gutanga inzira).",
        do: "Icyapa cyo gutanga inzira (mpandeshatu ihindukije): gabanya umuvuduko, hagarara niba ari ngombwa, utange inzira ku banyura ku muhanda munini. Ku cyapa STOP: hagarara burundu imbere y'umurongo.",
        ex: "Ku cyapa cyo gutanga inzira ntuhagarara burundu iyo nta muntu uri ku muhanda munini; kuri STOP uhagarara burundu iyo nta muntu ubona."
      },
      {
        id: "forbid",
        t: "Ibyapa bibuza n'ibitegeka",
        law: "Ingingo ya 98: icyapa kibuza cyangwa gitegeka kibaho guhera aho kishinze kugeza ku nkomane ikurikiye, ku ruhande rw'umuhanda ishyizweho. Ingingo ya 101: ibibujijwe byinshi bishobora kuba ku cyapa kimwe, ariko ntibirenze bitatu.",
        do: "Soma ikirango kiri mu nuziga n'icyapa cy'inyongera kiri munsi yacyo: cyerekana ingano, intera cyangwa abo kireba. Ibyapa byinshi kuri icyapa kimwe ntibirenza bitatu.",
        ex: "Uruziga rutukura ruriho imodoka ebyiri = nta kunyura ku binyabiziga; uruziga rw'ubururu ruriho umwambi = icyerekezo gitegetswe."
      },
      {
        id: "info",
        t: "Ibyapa kiyobora n'ibyapa by'inyongera",
        law: "Ingingo ya 92(3): ibyapa by'inyongera ni mabwiriza y'urukiramende ku buso bwera (ibirango cyangwa inyandiko y'umukara) cyangwa ku buso bw'ubururu (ibirango byera) bishyirwa munsi y'icyapa. Ingingo ya 103: ibyapa kiyobora bifasha kumenya aho ujya, aho uhagarara n'aho wambuka; bishyirwa ahantu hakwiye.",
        do: "Icyapa cy'inyongera gituma icyapa kiri hejuru gisobanuka: urukiramende rwera = intera cyangwa uburebure; ibimenyetso byo hejuru = ubwoko bw'ibinyabiziga cyangwa iminsi; ntikibuza ikindi cyapa.",
        ex: "Icyapa cy'inyongera cy'urukiramende rufite ubuso bwera munsi y'icyapa kiburira: gisobanura intera aho icyago gitangirira cyangwa gikurikizwa."
      },
      {
        id: "learn",
        t: "Uko wiga ibyapa byose",
        law: "Ingingo ya 115: ibyapa bigomba guhura n'ishusho, amabara, ibimenyetso n'inyandiko ziteganyijwe ku mugereka wa 1 kugeza kuri 4 w'iri teka.",
        do: "Jya kuri 'Ibyapa' urebe amakarita yose (69): ay'amasomo 20 n'ay'ikizamini 49. Kuri buri cyapa wige ishusho, ibara, ikirango n'icyo gisobanura, hanyuma ukore 'Imyitozo y'ibyapa'.",
        ex: "Mu kizamini ubonye icyapa utazi: banza usuzume ishusho n'ibara, hanyuma ushushanye ikirango n'ikintu kizwi (inzira, akazamuko, abana, inyamaswa, uruzitiro)."
      }
    ],
    key: [
      "Ishusho + ibara + ikirango = igisubizo cy'icyapa.",
      "Mpandeshatu = kwitonda cyangwa uburenganzira; uruziga rutukura = kubuza; uruziga rw'ubururu = gutegeka.",
      "Kuri STOP hagarara burundu; kuri 'tanga inzira' utanga inzira.",
      "Ibyapa bibuza cyangwa bitegeka bikurikizwa kugeza ku nkomane ikurikiye.",
      "Wiga buri cyapa muri 'Ibyapa' mbere y'ikizamini."
    ]
  },
  {
    id: "amatara-ibisabwa",
    n: 18,
    topic: "lights",
    articles: [75, 76, 77, 78, 79, 80],
    title: { rw: "Amatara y'ikinyabiziga: ibisabwa", en: "Vehicle lights: what is required", fr: "Feux du véhicule : ce qui est exigé" },
    lede: {
      rw: "Amabara, umubare, aho ashirwa n'uko agaragara — ibyo kizamini kibaza kenshi kuri amatara.",
      en: "Colours, number, position and visibility distances — what the exam keeps asking about lights.",
      fr: "Couleurs, nombre, position et distances de visibilité — ce que l'examen demande sur les feux."
    },
    blocks: [
      {
        id: "rules",
        t: "Amategeko rusange y'amatara",
        law: "Ingingo ya 75: nta tara ritukura cyangwa akagarurarumuri gatukura kigaragara imbere y'ikinyabiziga; nta tara ryera cyangwa ry'umuhondo kigaragara inyuma (uretse itara ryo gusubira inyuma n'amatara ndangacyerekezo). Ikinyabiziga ntigishobora kugira amatara arenga abiri y'ubwoko bumwe (uretse ndangamubyimba, ndangaburumbarare n'amatara ndangacyerekezo). Amatara abiri cyangwa menshi y'ubwoko bumwe agomba kugira ibara rimwe n'ingufu zingana, kandi yashyizwe ku buryo buteganye ku murongo ugabanya ikinyabiziga mo kabiri. Utugarurarumuri: imbere twera, inyuma dutukura, ku mbavu tw'umuhondo cyangwa icunga rihishije.",
        do: "Urabajwe n'umubare w'amatara: wibuke ko atarenga abiri y'ubwoko bumwe keretse ayo yavuzwe, kandi abiri bagomba kuba amabara amwe n'ingufu zingana. Utugarurarumuri: imbere twera, inyuma dutukura, ku mbavu umuhondo.",
        ex: "Itara ryera n'irindi ry'umuhondo ku ruhande rumwe ntibyemewe: amatara y'ubwoko bumwe agomba kuba afite ibara rimwe."
      },
      {
        id: "height",
        t: "Aho ashirwa n'ubuhagarike",
        law: "Ingingo ya 75(7): igice cyo hasi cyane gimurika cy'itara cyangwa akagarurarumuri ntigishobora kuba hasi ya cm 40 kuva ku butaka (uretse amatara kamenabihu n'ayo gusubira inyuma). Ingingo ya 77: hejuru y'ubuso bumurika bw'amatara ndanga imbere na nyuma ntishobora kurenga m 1,90; utugarurarumuri ntitugomba kurenga m 1,20; amatara ndanga nyuma ashirwa hafi y'inguni y'ibumoso y'inyuma. Ingingo ya 79: itara ryo guhagarara ntirishobora kurenga m 1,55 hejuru y'ubutaka.",
        do: "Kwibuka ibipimo: hasi cm 40; hejuru — amatara ndanga m 1,90, indangacyerekezo m 1,90, itara ryo guhagarara m 1,55, utugarurarumuri m 1,20.",
        ex: "Itara ndanganyuma rishyirwa hafi y'inguni y'ibumoso y'inyuma y'ikinyabiziga, kandi hejuru yaryo ntirenga m 1,90."
      },
      {
        id: "range",
        t: "Kureba kure: amaremare n'amagufi",
        law: "Ingingo ya 78: amatara maremare yera cyangwa y'umuhondo amurika nibura muri m 100 imbere y'ikinyabiziga (m 75 ku binyabiziga bifite moteri itarengeje cm³ 125). Amatara magufi amurika nibura muri m 40 (m 15 kuri moteri ≤ cm³ 125); isonga ryo hejuru ry'urumuri rw'amagufi ntirishobora kurenga m 1,20 ku butaka. Itara ryo gusubira inyuma ryera cyangwa ry'umuhondo ntiryenewe kurenga m 20, kandi rikaka gusa iyo gusubira inyuma byatangiye.",
        do: "Kwibuka: amaremare = m 100 (m 75 ≤ 125 cm³); amagufi = m 40 (m 15 ≤ 125 cm³); itara ryo gusubira inyuma ntirenza m 20.",
        ex: "Ipikipiki ya cm³ 125: amaremare amurika muri m 75, atari m 100."
      },
      {
        id: "signal",
        t: "Indangacyerekezo, itara ryo guhagarara n'ibindi",
        law: "Ingingo ya 80: amatara ndangacyerekezo agomba kuba imbere (yera cyangwa y'umuhondo) n'inyuma (atukura cyangwa icunga rihishije), agaragara nijoro muri m 150 no ku manywa muri m 20, atarengeje m 1,90 hejuru, kandi amyatsa inshuro 90 ku munota (90 ± 30). Ingingo ya 79: itara ryo guhagarara ritukura rigaragara nijoro muri m 150 no ku manywa muri m 20, kandi rikaka iyo feri y'urugendo ikoreshejwe. Ingingo ya 77: amatara ndanga agaragara nijoro muri m 300 (inyuma y'amagare na velomoteri m 100); utugarurarumuri tugagaragara muri m 150; amatara ndangaburumbarare mu m 200.",
        do: "Kwibuka urutonde: m 300 = amatara ndanga; m 200 = ndangaburumbarare; m 150 = utugarurarumuri, indangacyerekezo n'itara ryo guhagarara nijoro; m 100 = amaremare; m 75 = amaremare ≤ 125 cm³; m 40 = amagufi; m 20 = itara ryo guhagarara n'indangacyerekezo ku manywa.",
        ex: "Indangacyerekezo: imbere yera cyangwa y'umuhondo, inyuma itukura cyangwa icunga rihishije; ntizirenza m 1,90 hejuru."
      },
      {
        id: "special",
        t: "Amatara yihariye",
        law: "Ingingo ya 36 na 76: ibinyabiziga by'ubutabazi bifite amatara y'ubururu amyatsa aboneka mu mpande zose; ibinyabiziga bifite ubugari burenga m 2,10 bigomba kugira amatara ndangaburumbarare; kuri tagisi n'otobisi, itara ry'icyatsi aho imbere ryerekana ko ikinyabiziga kitakodeshejwe; otobisi z'abanyeshuri zishobora kugira amatara abiri y'icunga rihishije amyatsa — rimwe imbere, irindi inyuma — agaragara muri m 100 muri buri ruhande rw'aho zihagarara; ibinyabiziga by'ubuhinzi ntibitegetswe kugira ibimenyetso kuva izuba rirenga kugeza rirashe.",
        do: "Amatara y'ubururu amyatsa = ikinyabiziga cy'ubutabazi: kigende, uhagarare niba ari ngombwa. Amatara y'icyatsi imbere kuri tagisi = nta mukiriya. Otobisi y'abanyeshuri ihagaze: gabanya umuvuduko, witegure guhagarara.",
        ex: "Otobisi y'abanyeshuri ihagaze: amatara y'icunga rihishije amyatsa imbere n'inyuma, agaragara muri m 100 buri ruhande."
      }
    ],
    key: [
      "Nta rutukura imbere, nta rwera cyangwa umuhondo inyuma (uretse gusubira inyuma n'indangacyerekezo).",
      "Atarenze abiri y'ubwoko bumwe, amabara amwe n'ingufu zingana, ateganye.",
      "Hasi cm 40; hejuru: ndanga n'indangacyerekezo m 1,90, itara ryo guhagarara m 1,55, utugarurarumuri m 1,20.",
      "300 / 200 / 150 / 100 / 75 / 40 / 20: ndanga, ndangaburumbarare, utugarurarumuri + indangacyerekezo + stop, amaremare, ≤ 125 cm³, amagufi, ku manywa.",
      "Indangacyerekezo imyatsa inshuro 90 (± 30) ku munota."
    ]
  },
  {
    id: "ibikoresho",
    n: 19,
    topic: "safety",
    articles: [74, 83, 84, 85, 86, 87, 88],
    title: { rw: "Ibikoresho by'ikinyabiziga", en: "Vehicle equipment", fr: "Équipement du véhicule" },
    lede: {
      rw: "Feri, ihoni, indorerwamo, ibiziga, umukandara n'agahago k'ubutabazi: ibintu byose kizamini kibaza ku modoka ikwiye kuba ibifite.",
      en: "Brakes, horn, mirrors, tyres, seat belts and the first-aid kit: everything the exam asks about what a car must carry.",
      fr: "Freins, klaxon, rétroviseurs, pneus, ceintures et trousse de secours : ce que l'examen demande sur l'équipement d'une voiture."
    },
    blocks: [
      {
        id: "brakes",
        t: "Feri eshatu",
        law: "Ingingo ya 74: feri y'urugendo (service) igabanya kandi ikahagarika ikinyabiziga mu mutekano; feri yo guhagarara umwanya munini (parking) iguma ifashe ikinyabiziga ku muzamuko cyangwa ku gacuri kugeza kuri 16% nta muyobozi; feri yo gutabara (emergency) igabanya cyangwa ihagarika ikinyabiziga iyo feri y'urugendo yananiwe. Imodoka igomba kugira nibura uburyo bubiri bwigenga bwo kuyihagarika.",
        do: "Urabajwe n'izina ry'iferi: iy'urugendo = guhagarara bisanzwe; iyo guhagarara umwanya munini = kuguma ihagaze ku muzamuko wa 16%; iyo gutabara = iyo iy'urugendo yananiwe.",
        ex: "Imodoka ihagaze ku muzamuko wa 16% nta muyobozi: ni feri yo guhagarara umwanya munini ibifashe."
      },
      {
        id: "horn-mirror",
        t: "Ihoni n'indorerwamo",
        law: "Ingingo ya 83: ihoni ry'ikinyabiziga kigendeshwa na moteri ryumvikanira muri m 100 (m 50 iyo umuvuduko ntarengwa ku butaka buteganbye utarengeje km 50), irya velomoteri muri m 20; ijwi ry'injyana imwe, rikomeza kandi ridacengera amatwi. Ingingo ya 84: buri kinyabiziga kigendeshwa na moteri kigomba kuba nibura indorerwamo imwe yerekana inyuma n'ibumoso; iyo imiterere cyangwa umutwaro bidatuma indorerwamo yo mu kinyabiziga ikora neza, hashyirwa indorerwamo ku mpande zombi.",
        do: "Kwibuka: ihoni = m 100 (m 50 ≤ 50 km/h), velomoteri = m 20. Indorerwamo: imwe ihagije keretse umutwaro cyangwa imiterere ibuza; ubwo hashirwa ebyiri ku mpande.",
        ex: "Ihoni ry'ikinyabiziga kigendeshwa na moteri rigomba kumvikana muri m 100, kandi ijwi ryaryo ridacengera amatwi."
      },
      {
        id: "tyres-glass",
        t: "Ibiziga, ibirahure n'ibyotsi",
        law: "Ingingo ya 85: ikirahure cy'imbere kigomba kuba kigaragaza neza nta guhindura ishape y'ibintu; buri modoka ifite ikirahure cy'imbere (uretse ipikipiki) igomba kugira nibura agahanagura-kirahuri kamwe gakora ahantu hahagije, n'akoza-kirahure. Ingingo ya 87: ibiziga bigomba kuba bifite imigongo idahagwa ifite ubujyakuzimu butari munsi ya mm 1, nta gucika cyangwa udushyundu dushobora kwangiza umuhanda; iminyururu irwanya ubunyerere ikoreshwa gusa kuva ahantu hanyerereye cyangwa hari urwondo. Ingingo ya 86: impombo yohereza ibyotsi igomba kuguma ikora neza kandi ntibangamire abandi.",
        do: "Gerageza ibiziga: imigongo ≥ mm 1, nta gucika. Mu mvura, agahanagura-kirahuri n'akoza-kirahure bikwiye kuba bikora.",
        ex: "Ikipi cy'ikiziga gishaje cyane (imigongo irenga munsi ya mm 1) ntigishobora kugenda ku muhanda."
      },
      {
        id: "safety-kit",
        t: "Ibirango n'ibikoresho byo mu modoka",
        law: "Ingingo ya 88: buri modoka igomba kugira icyerekana umuvuduko kigaragara umuyobozi iyo ishobora kurenza km 40; imikandara yo kwirinda ibyago ku muyobozi no ku mugenzi w'intebe y'imbere ku modoka zifite abantu batarengeje 6; agahago k'ubutabazi karimo nibura udupfunyika 4 tw'ibitambaro byagagwe neza, udufatisho 4 cyangwa amapine 4, agacupa gato k'umuti wica mikorobi, n'inyandiko ebyiri (ubutabazi butegereje muganga; gufasha guhumeka umunwa ku wundi); mpandeshatu y'ibara itukura ifite ubunini bwa cm 40 n'umurongo utukura wa cm 5 ishobora guhagarikwa; n'igikoresho kirinda kwibwa.",
        do: "Iyo ubajijwe ibikoresho: wibuke imikandara (abantu < 6), agahago k'ubutabazi, mpandeshatu y'ibara itukura (cm 40), icyerekana umuvuduko (> 40 km/h), indorerwamo, agahanagura-kirahuri n'akoza-kirahure.",
        ex: "Agahago k'ubutabazi kagomba kuba karimo ibipfunyika 4, udufatisho 4, umuti wica mikorobi n'inyandiko 2."
      },
      {
        id: "other",
        t: "Ibindi bisabwa",
        law: "Ingingo ya 88: buri modoka igomba kugira uburyo bwo gusubira inyuma bukoreshwa ku ntebe y'umuyobozi n'ibyuma biyobora bikomeye. Birabujijwe kongera ku mpande z'ikinyabiziga imitako cyangwa ibintu bishobora gutera ibyago abandi. Ntukigendeshe ku mamanuka moteri izimye cyangwa vitesi idakora, uretse iyo gikururwa n'ikindi kinyabiziga.",
        do: "Isuzuma rya buri munsi: amatara, feri, ihoni, ibiziga, indorerwamo, agahanagura-kirahuri, imikandara, agahago k'ubutabazi, mpandeshatu.",
        ex: "Kugenda ku mupando moteri izimye cyangwa vitesi idakora birabujijwe (ingingo ya 88)."
      }
    ],
    key: [
      "Feri: iy'urugendo, iyo guhagarara umwanya munini (16% ku muzamuko) n'iyo gutabara.",
      "Ihoni: m 100 (m 50 ≤ 50 km/h), velomoteri m 20; ijwi rimwe ridacengera amatwi.",
      "Indorerwamo imwe ihagije; ebyiri ku mpande iyo umutwaro cyangwa imiterere ibuza kureba.",
      "Ibiziga: imigongo ≥ mm 1; agahanagura-kirahuri n'akoza-kirahure ku birahure by'imbere.",
      "Agahago k'ubutabazi: ibipfunyika 4, udufatisho 4, umuti wica mikorobi, inyandiko 2; mpandeshatu ya cm 40."
    ]
  },
  {
    id: "ingano-nimitwaro",
    n: 20,
    topic: "safety",
    articles: [57, 61, 62, 63, 64, 65, 67, 70, 71],
    title: { rw: "Ingano, imitwaro n'uburemere", en: "Dimensions, loads and weights", fr: "Dimensions, charges et poids" },
    lede: {
      rw: "Imipimo ntarengwa y'ikinyabiziga n'imitwaro yacyo, uko ipakirwa n'uburemere ntarengwa — ibibazo bikunze kuboneka ku kizamini.",
      en: "Maximum vehicle and load dimensions, how a load is packed, and the weight limits the exam asks about.",
      fr: "Dimensions maximales du véhicule et du chargement, arrimage et limites de poids demandés à l'examen."
    },
    blocks: [
      {
        id: "vehicle-size",
        t: "Ingano y'ikinyabiziga ubwacyo",
        law: "Ingingo ya 57: ubugari ntarengwa bw'ikinyabiziga ni m 2,65 (romoruki zikururwa n'amagare cyangwa velomoteri: cm 75; ipikipiki idafite akanyabiziga: m 1,25; imashini z'ubuhinzi ku muvuduko ≤ 20 km/h: m 3). Uburebure: m 7 ku binyabiziga bifite imitambiko imwe cyangwa ibiri ihinukitse (intera ≤ 1,60 m); m 11 ku binyabiziga bifite imitambiko 2 cyangwa irenga; romoruki y'igice (semi-trailer): m 17,4; umurongo w'ibinyabiziga bikururwa n'inyamaswa: m 18. Ubuhagarike: m 4,20. Igice kirenga ku biziga: imbere m 2,70; inyuma m 3,50.",
        do: "Kwibuka: ubugari 2,65 m; uburebure 7 m (imitambiko 1 cyangwa 2 ihinukitse) cyangwa 11 m (2+); ubuhagarike 4,20 m; imbere 2,70 m; inyuma 3,50 m.",
        ex: "Imodoka ifite imitambiko ibiri isanzwe (itari ihinukitse) ntishobora kurenga m 11 z'uburebure."
      },
      {
        id: "load-size",
        t: "Ingano y'umutwaro",
        law: "Ingingo ya 61 na 62: ubugari bw'ikinyabiziga cyapakiwe ntibushobora kurenga m 2,50. Ibiro by'imyaka, ikawa mbisi, amakara y'ibiti, ipamba idatonoye, ibishara, ibyatsi cyangwa ibiryo by'amatungo bidahambiriye bishobora kugera kuri m 2,75; iyo bijyanwa mu karere katarenga km 25 (bitari mu nsisiro) bishobora kugera kuri m 3. Ubuhagarike bw'ikinyabiziga cyapakiwe ntiburenge m 4. Umutwaro ntugomba kurenga imbere cyangwa inyuma y'ikinyabiziga, keretse ibintu bidashobora gutandukanywa: inyuma ntibirenze m 3.",
        do: "Kwibuka: 2,50 m = umutwaro usanzwe; 2,75 m = ibiryo by'ubuhinzi bidahambiriye; 3 m = iyo bigenda ≤ 25 km; 4 m = ubuhagarike bwose.",
        ex: "Imodoka yapakiye ibyatsi bidahambiriye ku ntera ya km 20: ubugari bushobora kugera kuri m 3, bitari mu mujyi."
      },
      {
        id: "moto-load",
        t: "Umutwaro ku ipikipiki, igare na romoruki",
        law: "Ingingo ya 64 na 65: ubugari bw'umutwaro ku igare, velomoteri na romoruki zabyo ntiburenge cm 75; ku ipikipiki idafite akanyabiziga na romoruki yayo ntiburenge m 1,25; ku ipikipiki ifite akanyabiziga, ku binyamitende bitatu cyangwa bine cyangwa romoruki yabyo ntiburenge ubugari bwabyo + cm 30 (ntarengwa m 2,50). Umutwaro ntugomba kurenga imbere cyangwa inyuma y'ikinyabiziga ku kirenze cm 50.",
        do: "Kwibuka: 0,75 m (igare cyangwa velomoteri); 1,25 m (ipikipiki nta kanyabiziga); +0,30 m (ipiko ifite akanyabiziga cyangwa ibiziga 3–4); imbere n'inyuma +0,50 m.",
        ex: "Ipikipiki idafite akanyabiziga ko kuruhande: umutwaro ntarengwa ni m 1,25 z'ubugari."
      },
      {
        id: "weights",
        t: "Uburemere ntarengwa",
        law: "Ingingo ya 67: mu mujyi no ku mihanda y'igihugu igenwa na Minisitiri: umutambiko umwe = t 10; imitambiko ibiri ikurikiranye = t 16; imitambiko itatu = t 24; ikamyo ntarengwa = t 46. Ku zindi mihanda: imodoka ifite imitambiko 2 (bitari semi-trailer) = t 12; imitambiko 3+ = t 16; ikinyabiziga gikomatanye: imitambiko 3 = t 12, 4+ = t 16; umurongo w'ibinyabiziga = t 20. Uburemere bw'ikinyabiziga ntibushobora kurenga ubwemejwe n'ikarita yacyo.",
        do: "Kwibuka urutonde: 10–16–24 mu mujyi (umutambiko, ibiri, itatu); 12–16–20 ku yandi mihanda.",
        ex: "Imodoka ifite imitambiko itatu ku muhanda w'igihugu: ntarengwa ni t 24."
      },
      {
        id: "trailer",
        t: "Romoruki n'imirongo",
        law: "Ingingo ya 70 na 71: ikinyabiziga cyigenda cyangwa ikinyabiziga gikururwa n'inyamaswa ntibishobora gukurura ibirenze bibiri (velomoteri ifite akanyabiziga ntishobora gukurura na kimwe); imirongo y'ibintu birenga bitatu isaba uruhushya rwa Minisitiri. Iyo umwanya hagati y'imbere ya romoruki n'inyuma y'ikinyabiziga gikurura urenze m 3, umurongo ubifatanya ugaragazwa ku manywa n'agatambaro gatukura ka cm 50 kuri buri ruhande, n'ijoro n'amatara y'icunga riboneka ku mpande. Imodoka zikururwa n'umugozi zigenwa umuvuduko ≤ 20 km/h kandi zishyirwaho icyapa cyera cy'urukiramende cya cm 30.",
        do: "Iyo ubonye romoruki ndende cyangwa ikinyabiziga gikururwa n'umugozi: kigende buhoro, kigire umwanya munini.",
        ex: "Imodoka ikurura romoruki n'umugozi: umuvuduko ntarengwa km 20 mu isaha n'icyapa cyera cya cm 30 imbere."
      }
    ],
    key: [
      "Icyinyabiziga ubwacyo: ubugari 2,65 m; uburebure 7 m cyangwa 11 m; ubuhagarike 4,20 m; imbere 2,70 m; inyuma 3,50 m.",
      "Umutwaro: 2,50 m (2,75 m ibiryo by'ubuhinzi; 3 m ≤ 25 km), ubuhagarike 4 m, inyuma ≤ 3 m.",
      "Imoto: 0,75 m igare/velomoteri; 1,25 m ipikipiki nta kanyabiziga; +0,30 m ifite akanyabiziga; imbere/inyuma +0,50 m.",
      "Uburemere: 10–16–24 mu mujyi; 12–16–20 ku yandi mihanda; uruhushya ku mirongo > 3.",
      "Romoruki ndende: ibimenyetso by'umurongo; umugozi = km 20 n'icyapa cya cm 30."
    ]
  },
  {
    id: "inyandiko-zose",
    n: 21,
    topic: "docs",
    articles: [6, 11, 121, 122, 124, 129, 130, 141, 142],
    title: { rw: "Inyandiko, uruhushya n'iyandikwa", en: "Documents, licence and registration", fr: "Documents, permis et immatriculation" },
    lede: {
      rw: "Uruhushya, ikarita y'ikinyabiziga, isuzuma n'ubwishingizi: ibyangombwa ugomba kumenya n'ibihe bakubaza.",
      en: "Licence, registration card, inspection and insurance — the documents the exam asks about.",
      fr: "Permis, carte grise, visite technique et assurance — les documents demandés à l'examen."
    },
    blocks: [
      {
        id: "categories",
        t: "Uruhushya n'icyiciro cyacyo",
        law: "Ingingo ya 6: uruhushya rutangwa na Polisi y'Igihugu nyuma yo gutsinda ikizamini cy'amasomo n'ikizamini cyo gutwara. Inzego: A amapikipiki n'ibinyamitende bitatu bifite moteri; B imodoka z'abantu ≤ imyanya 8 (hatabariwemo umuyobozi) n'izitwara ibintu ≤ t 5 n'ibinyamitende bine; C izitwara ibintu > t 5; D izitwara abantu > imyanya 8; E ibikomatanye; F ibimashini byihariye. Uruhushya rw'agateganyo rumara amezi 3, rwongerwa inshuro eshatu gusa; uwurufite agomba kugendana n'umwigisha wemewe kandi ikinyabiziga kigire ikimenyetso 'L' cyangwa icyapa 'AUTO-ECOLE'.",
        do: "Urabajwe n'icyiciro: B = abantu ≤ 8 cyangwa ibintu ≤ t 5; C = ibintu > t 5; D = abantu > 8; E = ibikomatanye; F = ibimashini. Agateganyo = amezi 3, inshuro 3.",
        ex: "Ufite uruhushya B ntushobora gutwara imodoka itwara abagenzi barenze umunani: ni icyiciro D."
      },
      {
        id: "registration",
        t: "Iyandikwa n'ikarita y'ikinyabiziga",
        law: "Ingingo ya 121, 122 na 124: ibinyabiziga bigendeshwa na moteri n'iza romoruki bigomba kwandikwa mu gitabo cy'amashakiro mbere yo kugenda mu nzira nyabagendwa; iyandikwa ritanga ikarita iranga ikinyabiziga. Ingingo ya 124: ikintu cyose gituma hahindurwa ibyanditswe (nyirikarita, ikiranga ikinyabiziga) kigomba kumenyeshwa ibiro by'imisoro mu minsi 8.",
        do: "Kwibuka: nta genda utandikishije; impinduka z'amakuru y'ikarita zimenyeshwa mu minsi 8; ikarita igomba kuba mu kinyabiziga.",
        ex: "Wagurishije imodoka: nyirikarita mushya n'ibyanditswe bishya bimenyeshwa ibiro by'imisoro mu minsi 8."
      },
      {
        id: "plates",
        t: "Ibyapa ndanga n'ibyangombwa byo gutwara",
        law: "Ingingo ya 125–130: ikinyabiziga kigomba kugira ibyapa ndanga bibiri (imbere n'inyuma) biboneka kandi bisomeka; icyapa cy'inyuma gishyirwa inyuma hagati y'ikinyabiziga, mu buryo bugororotse kandi kigaragara neza. Ingingo ya 129: kubura icyapa cyangwa ikarita bigomba kumenyeshwa ibiro byabitanze. Kugira ngo utware ugomba kuba ufite uruhushya rwemewe, icyemezo cy'iyandikwa ry'ikinyabiziga n'ubwishingizi bwemewe.",
        do: "Ibyapa bibiri: imbere n'inyuma. Ibyangombwa bitatu: uruhushya, ikarita y'ikinyabiziga, ubwishingizi. Icyapa cyangwa ikarita yabuze: ubimenyesha ibiro by'imisoro bidatinze.",
        ex: "Ikinyabiziga kidakora cyangwa cyoherejwe mu mahanga: ibyapa byacyo bigarukwa mu biro by'imisoro mu mezi abiri."
      },
      {
        id: "inspection",
        t: "Isuzuma ry'ikinyabiziga",
        law: "Ingingo ya 141 na 142: isuzuma ni itegeko ku binyabiziga byose nyuma y'imyaka ibiri ishyizwe mu muhanda; buri gisuzumwa gishyirwaho icyemezo. Insuzuma zikurikira: buri mezi 6 ku binyabiziga bitwara abagenzi muri rusange, ibitwara ibintu > t 3,5 n'ibigo byigisha gutwara; buri mwaka ku bindi binyabiziga byose. Icyemezo cy'isuzuma kimara amezi 6 cyangwa 12 bitewe n'icyiciro.",
        do: "Isuzuma rya mbere: nyuma y'imyaka 2. Ibinyabiziga by'abagenzi, ibiremereye > 3,5 t, iby'ibigo byigisha = buri mezi 6; ibindi = buri mwaka.",
        ex: "Imodoka ikoreshwa n'ikigo cyigisha gutwara: isuzumwa buri mezi 6."
      }
    ],
    key: [
      "Uruhushya: A amapikipiki, B abantu ≤ 8 / ibintu ≤ 5 t, C ibintu > 5 t, D abantu > 8, E ibikomatanye, F ibimashini.",
      "Agateganyo: amezi 3, inshuro 3; umwigisha wemewe n'ikimenyetso L cyangwa AUTO-ECOLE.",
      "Iyandikwa mbere yo kugenda; impinduka zimenyeshwa mu minsi 8; ibyapa bibiri n'ikarita iri mu modoka.",
      "Ibyangombwa byo gutwara: uruhushya, ikarita y'ikinyabiziga, ubwishingizi.",
      "Isuzuma: nyuma y'imyaka 2; buri mezi 6 cyangwa buri mwaka; icyemezo kirangira mu mezi 6 cyangwa 12."
    ]
  },
  {
    id: "impanuka",
    n: 22,
    topic: "safety",
    articles: [4, 5, 8, 88],
    title: { rw: "Impanuka n'ubutabazi", en: "Accidents and first aid", fr: "Accidents et premiers secours" },
    lede: {
      rw: "Icyo ukora ku isegonda ya mbere nyuma y'impanuka: guhagarara, kurinda ahantu, guhamagara ubutabazi n'ibyo utakora ku bakomeretse.",
      en: "What to do in the first seconds after an accident: stop, secure the scene, call for help, and what not to do to the injured.",
      fr: "Que faire dans les premières secondes après un accident : s'arrêter, sécuriser, appeler les secours, et ce qu'il ne faut pas faire aux blessés."
    },
    blocks: [
      {
        id: "stop",
        t: "Hagarara, rinda ahantu",
        law: "Ingingo ya 4: umuntu wese wagize uruhare mu mpanuka agomba guhagarara ako kanya nta kaga gashya; gushyira ahantu ahateza ibyago ibimenyetso byo kuburira — mpandeshatu y'ibara itukura (A29), amatara yose ndangacyerekezo, cyangwa itara ry'umuhondo rijyanywe mu ntoki.",
        do: "Hagarara utarinze; cana amatara yose ndangacyerekezo; shyira mpandeshatu y'ibara itukura kure y'ikinyabiziga; niba bishoboka, bwiriza abandi binyabiziga kuza.",
        ex: "Imodoka yahagaze ku muhanda nijoro: cana amatara yose ndangacyerekezo, shyira mpandeshatu."
      },
      {
        id: "victims",
        t: "Abakomeretse",
        law: "Ingingo ya 4: mu mpanuka hari uwapfuye cyangwa wakomerekeye bikomeye, ntugomba gukora ibintu byangiza aho impanuka yabereye cyangwa ibimenyetso; menyesha polisi yegereye kandi ugumane aho impanuka yabereye kugeza polisi ihageze, keretse ubifitiwe uburenganzira cyangwa ugomba gufasha abakomeretse cyangwa ukajya kwivuza.",
        do: "Hamagara ubutabazi (112). Ntukimike umukomeretse uretse iyo ari mu kaga gakomeye (umuriro cyangwa ikindi kinyabiziga). Ntumuhe ibinyobwa. Hamagara n'abandi binyabiziga n'abantu bafashe.",
        ex: "Ugeze ahabereye impanuka bwambere: banza urebe ko ubutabazi (112) bwahamagawe, hanyuma ubwirize n'abandi bakoresha umuhanda ngo badahita macumbi."
      },
      {
        id: "details",
        t: "Amakuru n'inyandiko",
        law: "Ingingo ya 4: iyo abandi barwanyije impanuka bakusabye umwirondoro wawe, ubahawe. Ku byangijwe gusa cyangwa abakomeretse byoroheje, ugumane aho impanuka yabereye kugira ngo mukorane inyandiko cyangwa umukozi ubifitiye ububasha azikore; niba nta mukozi ashoboye kuhagera vuba, ubimenyesha polisi yegereye cyangwa iyo uri impunzi bidatinze.",
        do: "Wandike: nomero y'imodoka, amazina, aderesi, nimero ya telefone, ubwishingizi; shyiraho ifoto z'ahantu n'ibyangijwe.",
        ex: "Impanuka nta wakomeretse: mwikorera inyandiko y'impaka mwembi cyangwa mwitegereze umukozi wa polisi."
      },
      {
        id: "duty",
        t: "Kurinda umuhanda n'ibimenyetso",
        law: "Ingingo ya 8: ntugakure ku muhanda ibintu byaguye cyangwa ibinyabiziga byahagaze nta kurinda umutekano w'abandi; uwahagaritse ikinyabiziga kubera impanuka agomba gukora ibishoboka ngo hatagire ikindi cyago. Ingingo ya 5: iyo ubajijwe n'umukozi ubifitiye ububasha, wemere kwerekana uruhushya n'ibyangombwa.",
        do: "Ntuhite ukura ibinyabiziga ku muhanda utabanje kurinda ahantu; kora kuntuza abandi banyura n'uburyo butekanye.",
        ex: "Imoni yamenetse ku muhanda: banza ubwirize abandi, hanyuma uyikure."
      }
    ],
    key: [
      "Hagarara, rinda ahantu: mpandeshatu y'ibara itukura + amatara yose ndangacyerekezo.",
      "Menyesha polisi; ntugahindure ibimenyetso by'ahantu impanuka.",
      "Hamagara 112; ntukimike umukomeretse uretse mu kaga gakomeye; ntumuhe ibinyobwa.",
      "Ku byangijwe gusa: inyandiko mwembi cyangwa umukozi wa polisi; umwirondoro ku basabye."
    ]
  },
  {
    id: "abandi-bakoresha",
    n: 23,
    topic: "safety",
    articles: [14, 21, 27, 28, 36, 37, 38, 47, 48, 53, 76],
    title: { rw: "Abandi bakoresha umuhanda", en: "Other road users", fr: "Les autres usagers" },
    lede: {
      rw: "Abanyamaguru, abana, abanyeshuri, abanyamagare, inyamaswa n'ibinyabiziga by'ubutabazi: uko ubaha umwanya n'uburenganzira bwabo.",
      en: "Pedestrians, children, school groups, cyclists, animals and emergency vehicles: how to share the road and respect their rights.",
      fr: "Piétons, enfants, groupes scolaires, cyclistes, animaux et véhicules prioritaires : partager la route et respecter leurs droits."
    },
    blocks: [
      {
        id: "pedestrians",
        t: "Abanyamaguru",
        law: "Ingingo ya 14: iyo unyuye iruhande ry'inkomyi abanyamaguru bagomba kurenga mu muhanda, siga nibura m 1; bidashoboka, utarenge umuvuduko wa km 5. Ingingo ya 27: ku mwambuko utagenzurwa n'umukozi cyangwa amatara, gabanya umuvuduko ureke umunyamaguru ahite (hagarara niba ari ngombwa). Ingingo ya 48: abanyamaguru bagenda ku kayira cyangwa ku nkengero; iyo nta kayira, bagenda hafi y'inkombe, ku ruhande rw'ibumoso uretse ku muhanda w'icyerekezo kimwe.",
        do: "Reba kure abanyamaguru ku mwambuko no hafi y'ibitaro, amashuri n'amasoko; gabanya umuvuduko utegure guhagarara.",
        ex: "Umunyamaguru uri ku mwambuko utagenzurwa n'amatara: umureke ahite."
      },
      {
        id: "children",
        t: "Abana n'abanyeshuri",
        law: "Ingingo ya 38: ntibyemewe kunyura mu murongo w'abanyeshuri bari ku murongo bayobowe n'umwarimu, mu murongo w'abasirikare cyangwa mu ruhererekane; ibinyabiziga by'ubutabazi byonyine ntibibujijwe. Ingingo ya 76: otobisi z'abanyeshuri zishobora kugira amatara abiri y'icunga rihishije amyatsa (imbere n'inyuma) agaragara muri m 100 muri buri ruhande rw'aho zihagarara.",
        do: "Icyitonderwa cy'ikizamini: umwana uri munsi y'imyaka 12 ntagomba kwicara ku ntebe y'imbere iyo hari indi myanya. Iyo ubonye otobisi y'abanyeshuri ihagaze: gabanya umuvuduko witegure guhagarara kuko abana bashobora kwambuka bitunguranye.",
        ex: "Icyapa cy'ishuri n'icyapa cy'abana: gabanya umuvuduko, witegure guhagarara; ntukavuze ihoni."
      },
      {
        id: "animals",
        t: "Inyamaswa n'abanyamagare",
        law: "Ingingo ya 28: iyo ugeze hafi y'inyamaswa zikurura, zikorera cyangwa amatungo atangiye kwikanga, gabanya umuvuduko, witaze cyangwa uhagarare. Ingingo ya 21: kunyura ku munyamagare cyangwa ku nyamaswa zigenderwaho usiga nibura m 1. Ingingo ya 53: abanyamagare ntibashobora kugenda batafashe umuyoboro, bitambukira ku binyabiziga cyangwa bakururwa n'ikindi kinyabiziga.",
        do: "Ntukavuze ihoni hafi y'amatungo; ureke inyamaswa zihite; ku banyamagare siga nibura m 1.",
        ex: "Ufite imodoka uhuye n'umukumbi w'amatungo mu muhanda: gabanya umuvuduko, witaze, uhagarare niba ari ngombwa."
      },
      {
        id: "priority-vehicles",
        t: "Ibinyabiziga by'ubutabazi",
        law: "Ingingo ya 36 na 37: ibinyabiziga by'ubutabazi (Polisi, abazimya umuriro, ambulansi mu butumwa bwihutirwa) birangwa n'amatara y'ubururu amyatsa n'ihoni ryihariye; iyo ubibonye cyangwa ubyumvise, higamire ako kanya utange inzira, uhagarare niba ari ngombwa. Ibyo binyabiziga ntibitegetswe kubahiriza umuvuduko ntarengwa cyangwa amatara mu gihe butumwa bwihutirwa (uretse ibitegekwa n'umukozi).",
        do: "Ntukagume inyuma y'ambulansi cyangwa uyikureho umwanya; menya aho wava mu nzira.",
        ex: "Ambulansi iri inyuma ikoresheje amatara y'ubururu n'ihoni: jya iburyo, uhagarare niba ari ngombwa."
      },
      {
        id: "horn",
        t: "Ibimenyetso by'amajwi n'amatara",
        law: "Ingingo ya 47: gukoresha ihoni bigomba kuba bigufi; ryemewe gusa iyo ari ngombwa kugira ngo wirinde impanuka cyangwa hanze y'umujyi uburira umuyobozi uri imbere ngo akureke kunyura. Kuva saa kumi n'igice z'amanywa (18:30) kugeza bukeye, uretse mu kaga gakomeye, ihoni risimburwa n'ibimenyetso by'amatara (gucana no kuzimya amatara maremare). Ntukavuze ihoni hafi y'inyamaswa zikurura cyangwa amatungo.",
        do: "Ntukoreshe ihoni mu mujyi nijoro keretse mu kaga; koresha amatara mu buryo bw'ibimenyetso.",
        ex: "Nijoro ushaka kuburira umuyobozi uri imbere: cana ukazimya amatara maremare vuba vuba, ntukavuze ihoni."
      }
    ],
    key: [
      "Ku banyamaguru: m 1 cyangwa km 5; ku mwambuko utagenzurwa n'amatara, umunyamaguru abanza.",
      "Ntunyure mu mirongo y'abanyeshuri, abasirikare cyangwa imperekerane; otobisi y'abanyeshuri ihagaze = gabanya umuvuduko.",
      "Inyamaswa zishimishije: gabanya umuvuduko, witaze cyangwa uhagarare; ku banyamagare siga m 1.",
      "Ambulansi/ubutabazi: amatara y'ubururu + ihoni = tanga inzira ako kanya.",
      "Ihoni: bigufi, nijoro amatara; ntukavuze hafi y'amatungo."
    ]
  },
  {
    id: "ibirango",
    n: 24,
    topic: "signs",
    articles: [109, 110, 111, 113, 114, 117, 119],
    title: { rw: "Ibirango byo ku muhanda", en: "Road markings", fr: "Marquages au sol" },
    lede: {
      rw: "Imirongo yera, umuhondo n'ibimenyetso by'agateganyo ku muhanda: ibisobanuro byuzuye n'uko wakwirinda amakosa ku kizamini.",
      en: "White lines, yellow kerb lines and temporary road markings: full meanings and how to avoid mistakes in the exam.",
      fr: "Lignes blanches, lignes jaunes de trottoir et marquages temporaires : leur sens complet et les pièges de l'examen."
    },
    blocks: [
      {
        id: "lines",
        t: "Umurongo ukomeje n'ucagaguye",
        law: "Ingingo ya 110: umurongo wera udacagaguye (ukomeje) ntuwurenga, kandi ntugendere ibumoso bwawo iyo utandukanya ibyerekezo byombi. Umurongo ucagaguye wurengwa gusa kunyura, gukatira ibumoso, guhindukira cyangwa kujya mu kindi gice cy'umuhanda; iyo uduce twawo ari tugufi kandi twegeranye, werekana ko umurongo ukomeje wegereje.",
        do: "Urabajwe n'umurongo: ukomeje = ntuwurenga; ucagaguye = wurenga gusa mu byo byavuzwe; uduce tugufi = umurongo ukomeje uregereye.",
        ex: "Umurongo ukomeje hagati y'ibyerekezo bibiri: ntukawurenga ngo unyure."
      },
      {
        id: "mixed",
        t: "Imirongo ibangikanye n'iyindi",
        law: "Ingingo ya 110: iyo umurongo ukomeje n'ucagaguye bibangikanye, umuyobozi akurikiza umurongo uri hafi ye. Uwarengeye umurongo ucagaguye n'ukomeje bibangikanye ashobora kongera kuyarenga ngo asubire mu mwanya we. Igice cy'umuhanda gikikijwe n'imirongo ibiri yera icagaguye kandi kidahagije ku modoka ni akayira k'amagare na velomoteri. Umurongo w'umuhondo ucagaguye ku nkengero y'umuhanda uvuga ko kubika birabujijwe.",
        do: "Reba umurongo uri hafi yawe: ni wo ugenga (ukomeje = nturenge; ucagaguye = urenge ku byo byemewe).",
        ex: "Umurongo ukomeje uri hafi yawe: nturenge; niba ucagaguye ari wo uri hafi yawe: urenge ku byemewe gusa."
      },
      {
        id: "stop",
        t: "Umurongo wo guhagarara n'uw'amasonga",
        law: "Ingingo ya 111: umurongo mugari wera udacagaguye uciye ku nkengero y'umuhanda werekana aho guhagarara kuri STOP cyangwa ku matara. Umurongo w'amasonga yera (mpandeshatu zerekeza ku muyobozi) werekana aho gutanga inzira (icyapa cyo gutanga inzira). Ahanyurwa n'abanyamaguru haciye imirongo yera iteganye n'umurongo ugabanya umuhanda; imirongo y'ibinyamagare na velomoteri icagaguye igizwe n'uturyango twera.",
        do: "Ku murongo mugari wera: hagarara imbere yawo — ntureka umurongo. Ku mashonga: hagarara niba ari ngombwa ngo utange inzira.",
        ex: "Ku cyapa STOP: hagarara burundu imbere y'umurongo mugari wera, imodoka yose iri inyuma yawo."
      },
      {
        id: "temporary",
        t: "Ibimenyetso by'agateganyo n'iby'inkombe",
        law: "Ingingo ya 110: imirongo y'agateganyo igizwe n'utushyundu tw'icunga rihishije isimbura imirongo yera idacagaguye n'icagaguye ku murongo umwe, kandi ihagarika imirongo yera yariho mbere. Ingingo ya 119: inkombe z'inzira nyabagendwa zishyirwaho ibimenyetso bigarura urumuri ku buryo iburyo hagaragazwa ibara ritukura cyangwa icunga rihishije, ibumoso hakagaragazwa ibyera.",
        do: "Urabonye imirongo y'icunga rihishije: ikoreshwa nk'iyera, ariko ni yo y'agateganyo igenga uko ugenda.",
        ex: "Aho hari utushyundu tw'icunga rihishije: ukurikiza utwo tushyundu, ntukirengagize imirongo yera yariho mbere."
      },
      {
        id: "works",
        t: "Ahakorerwa imirimo",
        law: "Ingingo ya 113 na 114: ibimenyetso by'ahakorerwa imirimo bishyirwaho n'ukora imirimo, kandi ibimenyetso byo mu muhanda bigomba kuvaho iyo imirimo irangiye. Ku kibanza gito, ku manywa hakoreshwa ibimenyetso biboneka cyangwa amabendera; nijoro amatara cyangwa ibimenyetso bigarura urumuri bigaragara muri m 150 mu kirere gikeye. Ingingo ya 117: ntibyemewe kwomeka ku cyapa inyandiko zinyuranyije n'icyo gisobanura.",
        do: "Mu gace hakorerwa imirimo: gabanya umuvuduko, kurikiza ibimenyetso by'agateganyo n'umukozi, witegure guhagarara.",
        ex: "Ubone icyapa cy'agateganyo ku muhanda: kigende gahoro kandi witonde abakozi n'ibimenyetso."
      }
    ],
    key: [
      "Umurongo ukomeje: ntuwurenga; ucagaguye: kunyura, gukata ibumoso, guhindukira cyangwa kujya mu kindi gice gusa.",
      "Imirongo ibiri ibangikanye: ukurikiza umurongo uri hafi yawe.",
      "Umurongo mugari wera = aho guhagarara kuri STOP cyangwa ku matara; amashonga = aho gutanga inzira.",
      "Umurongo w'umuhondo ucagaguye ku nkengero = ntubike.",
      "Utushyundu tw'icunga rihishije = ibimenyetso by'agateganyo bisimbura ibyera."
    ]
  }
];
