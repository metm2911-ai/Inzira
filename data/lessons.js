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
        law: "Ingingo ya 21(4): umuyobozi ubonye ko hari undi umukurikiye ushaka kumunyuraho agomba kwegera iruhande rw'iburyo rw'umuhanda atongeye umuvuduko.",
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
  }
];