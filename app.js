/* Inzira - offline driving-theory trainer (pilot build)
 * Vanilla JS, no build step. All progress stays on the device.
 */
(function () {
  "use strict";

  let BANK = (window.INZIRA_BANK && window.INZIRA_BANK.questions) || [];
  let SIGNS = window.SIGNS || {};
  let LESSONS = window.INZIRA_LESSONS || [];
  const RULES = window.INZIRA_RULES || [];
  const LINKS = window.INZIRA_LINKS || {};
  const RULEMAP = window.INZIRA_RULEMAP || {};

  // Server-side corrections overlay (reviewed/approved) + learning-material gate.
  // Fail closed: with no overlay, no corrections are applied and no material shows.
  let materialsEnabled = false;
  let approvedMaterials = {};
  let hiddenQuestions = new Set();
  const STORE = "inzira.v1";
  const ENTITLEMENT_KEY = "inzira.entitlement.v1";
  const FREE_BANK_META = window.INZIRA_BANK;
  const FREE_BUNDLE_BANK = BANK;
  const FREE_BUNDLE_LESSONS = LESSONS;
  const FREE_BUNDLE_SIGNS = SIGNS;
  const EXAM_SIZE = 20;
  const EXAM_MINUTES = 20;
  const PASS_MARK = 12;
  const WHATSAPP_URL = "https://chat.whatsapp.com/LMIk2OfYeE4Cyi2oNIpFKm";
  const ANDROID_PAGE_URL = "https://menyamategeko.vercel.app/download";
  const PRIVACY_URL = "https://menyamategeko.vercel.app/privacy/";

  /* ------------------------------------------------------------------ i18n */
  const I18N = {
    rw: {
      tagline: "Witegure ikizamini cya provisoire.",
      navHome: "Ahabanza", navPractice: "Kwiga", navMocks: "Ibizamini", navSigns: "Ibyapa", navStats: "Amanota",
      greeting: "Muraho", heroTitle: "Witegure ikizamini cya Provisoire",
      continueLearning: "Komeza kwiga", whatNext: "Ubutaha wakora iki?", recentActivity: "Ibikorwa bya vuba",
      avgMock: "Impuzandengo y'ibizamini", lessonsDone: "Amasomo yarangiye", questionsPracticed: "Ibibazo byakozwe",
      lastMock: "Ikizamini cya vuba", lastLesson: "Isomo rya vuba", noRecent: "Nta bikorwa bihari.",
      startLearningSub: "Tangira isomo rya mbere.",
      readiness: "Kwitegura ikizamini cya provisoire", ready: "Witegure neza",
      almost: "Uragera", notReady: "Ugikeneye kwiga",
      startExam: "Tangira ikizamini cy'imyitozo", startExamSub: "Ibibazo 20 · iminota 20 · 12/20 ni byo bisabwa mu kizamini cy'imyitozo",
      mocksTitle: "Ibizamini by'imyitozo",
      mocksSub: "Hitamo ikizamini cy'imyitozo. Icya mbere ni ubuntu; ibindi bisaba ifatabuguzi.",
      mockFree: "Ubuntu", mockLocked: "Bifunze", mockUnlocked: "Byafunguwe",
      mockStart: "Tangira", mockBest: "Amanota menshi", mockAttempts: "Byakozwe",
      mockQuestions: "ibibazo", mockPhotos: "ifoto", mockUnlockAll: "Fungura ibizamini byose by'imyitozo",
      mockNote: "Ikizamini cy'imyitozo 01 ni ubuntu. Ibindi bisaba ifatabuguzi.",
      adRewardBtn: "Reba amatangazo make ufungure ikizamini kimwe",
      adRewardLoading: "Turashakisha amatangazo...",
      adRewardFail: "Nta matangazo yabonetse. Ongera ugerageze cyangwa wishyure.",
      adRewardDone: "Ikizamini cyafunguwe ku rugerero rumwe.",
      adRewardPending: "Igitangaza kiracyegenzwa. Ongera ugerageze mu kanya gato.",
      adRewardUnverified: "Igitangaza ntikwemezwa. Ongera ugerageze cyangwa wishyure.",
      mockLabel: "Ikizamini cy'imyitozo", mockOf: "kuri",
      mockNext: "Ikizamini cy'imyitozo gikurikira", mockList: "Ibizamini byose by'imyitozo",
      examFactQuestions: "Ibibazo", examFactTime: "Igihe", examFactPass: "Amanota yo gutsinda",
      examIntroTimer: "Igihe gitangira guhita ukanda 'Tangira'. Nta bisobanuro bizagaragara kugeza ikizamini kirangiye.",
      minutesLabel: "iminota", blocksLabel: "ibice",
      topicSummary: "Ingingo",
      drillTitle: "Imyitozo y'ibibazo",
      drillTab: "Imyitozo",
      drillSub: "Subiza ikibazo, hanyuma urebe igisubizo n'itegeko.",
      startDrill: "Tangira imyitozo",
      savedQuestions: "Ibibazo wabitse", saveQuestion: "Bika ikibazo", savedMark: "Byabitswe",
      savedSub: "Ibibazo wabitse mu myitozo, uzabisubiramo igihe ushaka.",
      noSaved: "Nta kibazo wabitse. Mu myitozo, kanda ku kimenyetso cyo kubika.",
      savedToast: "Ikibazo cyabitswe.", unsavedToast: "Ikibazo cyakuweho.",
      removeSaved: "Kuraho", practiceSaved: "Kora ibyo wabitse",
      drillDone: "Imyitozo yarangiye", drillResult: "Amanota yawe", seeScore: "Reba amanota",
      restart: "Subiramo", chooseOther: "Hitamo ikindi",
      practice: "Kwiga", practiceSub: "Kora ibibazo, ubone igisubizo n'itegeko.",
      hubSub: "Soma amasomo kandi wimenyereze ibibazo", hubTopics: "Imyitozo ku ngingo", hubStart: "Tangira imyitozo",
      signsTitle: "Ibyapa", signsSub: "Reba ibyapa byose n'ibisobanuro byabyo.",
      weak: "Ibyo ugomba gusubiramo", weakSub: "Subiramo ibibazo bikugora",
      streak: "Iminsi ikurikiranye", answered: "Ibibazo byasubijwe", best: "Amanota menshi",
      pilot: "Verisiyo y'igerageza",
      pilotNote: "Gahunda y'ubuntu ifite aho igarukira. Saba umwanya w'ishuri ukoresheje kode yaryo, cyangwa hitamo ifatabuguzi.",
      continue: "Komeza",
      examTitle: "Ikizamini cy'imyitozo", question: "Ikibazo", of: "kuri", timeLeft: "Igihe gisigaye",
      questionCount: "Umubare w'ibibazo", passMark: "Amanota yo gutsinda",
      next: "Ibikurikira", submit: "Ohereza ikizamini", confirmSubmit: "Wemeza ko wohereje ikizamini?",
      quit: "Hagarika", quitConfirm: "Gusohoka bizakura amanota. Wemeza?",
      answeredCount: "Byasubijwe",
      examTitle: "Ikizamini cy'imyitozo", allQuestions: "Ibibazo byose", unansweredCount: "Bitarasubijwe", finishExam: "Soza ikizamini",
      resultTitle: "Ibisubizo by'ikizamini cy'imyitozo", statusPass: "WATSINZE IKIZAMINI CY'IMYITOZO", statusFail: "ONGERA UGERAGEZE", toPass: "kugira ngo utsinde",
      answersCorrect: "zisubijwe neza", answersWrong: "zitari zo",
      interpPass: "Wakoze neza cyane mu mategeko shingiro y'umuhanda. Komeza kwiga kugira ngo ugumane amanota yo gutsinda mu kizamini cy'imyitozo.",
      interpPassWeak: "Watsinze ikizamini cy'imyitozo, ariko wongere wibande kuri", interpFail: "Uri munsi y'amanota yo gutsinda mu kizamini cy'imyitozo. Ongera wibande kuri",
      focusArea: "Icyo wakwihuguraho", practiceAction: "Kora imyitozo",
      reviewTitle: "Ibibazo n'ibisubizo", correctShort: "Byagenze neza", wrongShort: "Ntibyagenze neza", yourAnswer: "Igisubizo cyawe",
      retryAnswers: "Subiramo ibisubizo", backToMocks: "Garuka ku bizamini",
      practiceOnly: "Iki ni ikizamini cy'imyitozo cya Inzira gusa — si ikizamini cya provisoire gitangwa na Polisi, kandi ntigitanga uruhushya rwo gutwara.",
      pass: "Watsinze!", fail: "Ntibyagenze neza",
      passMsg: "Amanota yawe ari hejuru y'amanota yo gutsinda mu kizamini cy'imyitozo. Komeza kwiga kugira ngo witegure ikizamini cya provisoire.",
      celebrate: "Watsinze ikizamini cy'imyitozo!",
      celebrateSub: "Ufite amanota yo gutsinda iki kizamini cy'imyitozo. Komeza ukore imyitozo kugira ngo witegure ikizamini cya provisoire.",
      confirmTitle: "Emeza", notifRegion: "Imenyesha",
      adminQuestionsTab: "Ibibazo", adminQuestionsSub: "Genzura ibibazo, kosora ibisubizo, wemeze ibisobanuro.",
      qSearch: "Shakisha ku nimero cyangwa amagambo", qAll: "Byose",
      qFilterTopic: "Ikiciro", qFilterStatus: "Imimerere",
      qStatusPending: "Bitegereje", qStatusUnderReview: "Bigenzurwa", qStatusApproved: "Byemejwe", qStatusNeedsCorrection: "Bikeneye gukosorwa",
      qMatUnverified: "Ibisobanuro ntibyemejwe", qMatPending: "Ibisobanuro bitegereje", qMatApproved: "Ibisobanuro byemejwe", qMatRejected: "Ibisobanuro byanzwe",
      qOriginal: "Umwimerere", qProposed: "Icyifuzo cyo gukosora", qApprovedVersion: "Byemejwe",
      qQuestionText: "Ikibazo", qOptions: "Ibisubizo", qCorrectAnswer: "Igisubizo cy'ukuri", qTopic: "Ikiciro",
      qSubmitCorrection: "Ohereza ikosora", qApprove: "Emeza", qReject: "Anga",
      qNoChange: "Ni byo (nta kosora)", qNeedsCorrection: "Bikeneye gukosorwa",
      qMaterialTitle: "Ibikoresho byo kwiga n'ibisobanuro", qMaterialSuggested: "Icyifuzo",
      qMaterialLesson: "Isomo", qMaterialBlock: "Igice", qMaterialArticle: "Ingingo",
      qMaterialApprove: "Emeza ibikoresho", qMaterialReject: "Anga ibikoresho",
      qNote: "Icyitonderwa", qAudit: "Amateka", qNoEvents: "Nta mateka.",
      qMaterialsOn: "Ibikoresho byo kwiga: BIFUNGUYE", qMaterialsOff: "Ibikoresho byo kwiga: BIFUNZE",
      qMaterialsHint: "Iyo bifunze, abiga ntibabona ibisobanuro. Iyo bifunguye, bigaragara gusa ku bibazo byemejwe.",
      qToastSubmitted: "Ikosora ryatanzwe.", qToastDecided: "Icyemezo cyabitswe.", qToastSetting: "Igenamiterere ryabitswe.",
      qLoading: "Turashakisha ibibazo…", qOffline: "Kugenzura ibibazo bisaba internet.",
      qNoCorrections: "Nta kosora.", qKeySuspect: "Genzura urufunguzo rw'igisubizo", qNeedsVerification: "Bikeneye kwemezwa",
      qHideUntilVerified: "Hisha kugeza byemejwe", qUnhide: "Kwerekana", qHidden: "Byahishwe kugeza byemejwe",
      statCorrect: "Ibisubizo byiza", statIncorrect: "Ibisubizo bibi", statPassRate: "Igipimo cyo gutsinda",
      statStrongest: "Ibyiciro bikomeye", statWeakest: "Ibyiciro bikennye",
      adminGenStats: "Imibare nyayo", adminActiveLearners: "Abiga bakoresha (iminsi 30)",
      adminCompletedExams: "Ibizamini byarangiye", adminPassRate: "Igipimo cyo gutsinda", adminFailRate: "Igipimo cyo kunanirwa",
      adminAvgPerf: "Impuzandengo y'amanota", adminTopicPerf: "Imikorere ku byiciro",
      adminMostMissed: "Ibibazo bitsindwa kenshi", adminDifficulty: "Urwego rw'ibibazo",
      adminNotEnoughData: "Nta makuru ahagije.", adminAnswerRecords: "Ibisubizo byanditswe",
      adminTrend: "Ibikorwa ku munsi",
      googleSignIn: "Komeza ukoresheje Google", googleError: "Kwinjira na Google ntibyakunze. Ongera ugerageze.",
      googleOr: "cyangwa",
      failMsg: "Mu kizamini cy'imyitozo, amanota yo gutsinda ni 12/20. Subiramo ibibazo wacitse, hanyuma ugerageze ukundi.",
      yourScore: "Amanota yawe", correctAnswers: "Ibisubizo byiza",
      review: "Reba ibisubizo", retry: "Gerageza ukundi", backHome: "Subira ahabanza",
      breakdown: "Amanota ku ngingo",
      chooseTopic: "Hitamo ikiganiro", allTopics: "Ingingo zose",
      imageDrill: "Ibibazo bifite amafoto", imageDrillSub: "Ibibazo bikoresha ifoto y'ikimenyetso",
      contentInfo: "Uburyo bw'ibiri muri porogaramu", withImages: "bifite amafoto",
      checkUpdates: "Reba niba hari ibishya", updatesDone: "Byongeye kugaruka.",
      guide: "Icyo wakwiye kumenya", nextQ: "Ikibazo gikurikira",
      correct: "Ni byo!", wrong: "Si byo", checkAnswer: "Reba igisubizo",
      signsHeading: "Ibyapa byo mu muhanda", signsHeadingSub: "Kanda ku cyapa urebe icyo gisobanura.",
      signMeaning: "Icyo gisobanura", signWhatToDo: "Icyo umushoferi agomba gukora", signExample: "Urugero mu buzima busanzwe", signPrev: "Icyabanjirije", signNext: "Igikurikira",
      statsTitle: "Iterambere ryanjye", attempts: "Ikizamini cyakozwe", average: "Impuzandengo",
      statsSub: "Reba uko urugendo rwawe rwo kwiga ruhagaze.",
      readinessTitle: "Kwitegura ikizamini cya provisoire", readinessNote: "Iki ni kigereranyo cya Inzira gusa, si isezano ryo gutsinda ikizamini cya provisoire.",
      readinessHow: "Bishingiye ku bizamini bya nyuma n'ibisubizo by'imyitozo.",
      statQuestions: "Ibibazo byakozwe", practiceAccuracy: "Umusaruro w'imyitozo",
      topicsStand: "Uko uhagaze mu ngingo", weakArea: "Ahantu wakongera imbaraga",
      weakHint: "Kora imyitozo kuri iyi ngingo kugira ngo wongere amahirwe yo gutsinda.",
      recentExams: "Ibizamini bya vuba", today: "Uyu munsi", yesterday: "Ejo hashize",
      histPass: "Watsinze", histFail: "Ntiwatsinze", showAll: "Reba byose", showLess: "Reba bike",
      accuracy: "Umusaruro w'ibibazo", weakTopics: "Ingingo zigikeneye imbaraga",
      noData: "Nta makuru arahari. Tangira ikizamini.",
      settings: "Igenamiterere", language: "Ururimi", schoolCode: "Kode y'ishuri",
      schoolSignIn: "Injira cyangwa fungura konti mbere yo kwinjira mu ishuri.",
      schoolOffline: "Ukeneye kuba kuri interineti kugira ngo winjire mu ishuri.",
      reviewer: "Umwarimu (reviewer)", reviewerCode: "Kode y'umwarimu",
      reviewerNote: "Aha ni ho umwarimu yagenzura ibibazo: agakosora igisubizo, amagambo, cyangwa ifoto, akanongeraho ibibazo bishya.",
      openReviewer: "Fungura ikibaho cy'umwarimu", reviewerUnlocked: "Umwarimu yafunguwe", invalidCode: "Kode ntibyemewe",
      account: "Konti", signIn: "Injira", register: "Fungura konti", signOut: "Sohoka",
      name: "Amazina", email: "Imeyili", phone: "Telefone", password: "Ijambo ry'ibanga",
      accountSub: "Injira kugira ngo amanota yawe aboneke kuri telefone zose, kandi ufungure ibiri mu Inzira byose.",
      haveAccount: "Usanzwe ufite konti? Injira", noAccount: "Nta konti ufite? Fungura",
      saveProfile: "Bika", profileSaved: "Byabitswe.", planFree: "Ubuntu", planFull: "Byuzuye",
      profTitle: "Umwirondoro wanjye", profActive: "Konti irakora",
      profEdit: "Hindura umwirondoro", profCancel: "Reka",
      profPlanEyebrow: "Ifatabuguzi", profPlanPremium: "Premium", profPlanSchool: "Ishuri",
      profExpires: "Rizarangira",
      planTitleDay: "Ifatabuguzi ry'umunsi", planTitleWeek: "Ifatabuguzi ry'iminsi 7", planTitleMonth: "Ifatabuguzi ry'ukwezi",
      profFreeTitle: "Gahunda y'ubuntu", profFreeSub: "Ubu ukoresha gahunda y'ubuntu. Fungura ibibazo byose, amasomo yose n'ibizamini byose by'imyitozo.",
      profRenew: "Ongera ifatabuguzi",
      profDocs: "Inyandiko n'ibimenyetso", profCerts: "Ibimenyetso byanjye", profReceipts: "Inyemezabwishyu",
      profPrefs: "Ururimi n'igenamiterere", profNotif: "Amamenyesha", profNewNotif: "nshya",
      profSignOut: "Sohoka muri konti",
      upgrade: "Bona byose", paywallTitle: "Bisaba kwishyura",
      paywallMock: "Konti y'ubuntu ifite ikizamini kimwe cy'imyitozo. Bona byose kugira ukore ibizamini byinshi.",
      paywallBank: "Konti y'ubuntu ibona ibibazo 10 n'amasomo 2. Bona byose kugira ubone ibibazo 394.",
      notSignedIn: "Ntiwinjiye", wrongCreds: "Imeyili/telefone cyangwa ijambo ry'ibanga sibyo.",
      acctExists: "Iyi konti isanzweho.", weakPassword: "Ijambo ry'ibanga rigomba nibura inyuguti 6.",
      forgotPassword: "Wibagiwe ijambo ry'ibanga?",
      resetSent: "Ifatabuguzi ryo guhindura ijambo ry'ibanga ryoherejwe mu imeyili.",
      resetNeedEmail: "Andika imeyili yawe mbere.",
      recoverTitle: "Hindura ijambo ry'ibanga", recoverSub: "Andika ijambo ry'ibanga rishya.",
      newPassword: "Ijambo ry'ibanga rishya", recoverSave: "Bika", recoverCancel: "Reka",
      recoverDone: "Ijambo ry'ibanga ryahinduwe.",
      needEmail: "Andika imeyili yawe.", badEmail: "Iyi imeyili ntisa n'iyumvikana.",
      useEmail: "Injira ukoresheje imeyili yawe.", phoneOptional: "Telefone (si ngombwa)",
      signInWithEmail: "Injira ukoresheje imeyili", showPassword: "Erekana ijambo ry'ibanga", hidePassword: "Hisha ijambo ry'ibanga",
      signSearch: "Shakisha icyapa…", signNoResults: "Nta cyapa kibonetse.", goPractice: "Jya kwiga",
      firstDataHint: "Soma isomo cyangwa ukore imyitozo, hanyuma ubone hano uko witeguye.",
      startLearning: "Tangira kwiga",
      statsFirstHint: "Nta manota arahari — tangira isomo cyangwa imyitozo.",
      needIdentity: "Shyiramo imeyili cyangwa telefone.", checkEmail: "Reba imeyili yawe wemeze konti.",
      authNetwork: "Nta murandasi cyangwa seriveri ntibashoboye kugerwaho. Ongera ugerageze.",
      emailNotConfirmed: "Konti yawe ntiyemejwe. Reba imeyili yawe ukande umurongo wo kwemeza.",
      authRateLimit: "Imyitozo myinshi. Tegereza akanya gato hanyuma wongere ugerageze.",
      authFailed: "Habaye ikibazo. Ongera ugerageze.",
      unlock: "Fungura", unlocked: "Byafunguwe", reset: "Siba amakuru yose",
      resetConfirm: "Siba amanota n'amakuru yose? Ntibishobora gusubizwa.",
      about: "Ibyerekeye Inzira",
      disclaimer: "Inzira ni igikoresho cyigenga cyo kwiga no kwimenyereza ibizamini by'imyitozo ku kizamini cya provisoire cyo gutwara mu Rwanda. Ntabwo ni ikizamini cyemewe cyangwa ikizamini gitangwa na Polisi, ntabwo itanga uruhushya rwo gutwara (harimo uruhushya rw'agateganyo rwo gutwara — permis provisoire), kandi ntabwo igisha gutwara ku muhanda. Ntabwo yemewe na Polisi y'Igihugu (RNP) cyangwa Leta y'u Rwanda.",
      install: "Shyira kuri telefone",
      installed: "Inzira iri kuri telefone yawe.",
      ok: "Sawa", cancel: "Hagarika", back: "Subira",
      noQuestions: "Nta bibazo birahari.",
      examIntro: "Ubu ni ikizamini cy'imyitozo: ibibazo 20, iminota 20, nta bisobanuro kugeza birangiye. Ntabwo ari ikizamini cya provisoire gitangwa na Polisi.",
      startNow: "Tangira", topicAll: "Byose",
      lastExam: "Ikizamini giheruka", noExam: "Nta kizamini kirakorwa",
      needMore: "Kora ibizamini byinshi kugira ngo ubone ishusho nyayo.",
      weekGoal: "Intego y'iki cyumweru",
      lessons: "Amasomo", lessonsSub: "Soma, reba urugero, hanyuma ukore ibibazo.",
      lesson: "Isomo", lessonsRead: "Amasomo yasomye", articles: "Ingingo z'itegeko",
      keyPoints: "Ibyo wibuka", practiceTopic: "Kora ibibazo kuri iyi ngingo",
      nextLesson: "Isomo rikurikira", prevLesson: "Isomo ribanza",
      contentRw: "Ibisobanuro biri mu Kinyarwanda.",
      signsCurated: "Amasomo y'ibyapa", signsExam: "Ibyapa mu bibazo by'imyitozo",
      signsTabCards: "Amasomo", signsTabExam: "Ibyapa mu bibazo",
      correctAnswer: "Igisubizo cy'ukuri", readLesson: "Soma isomo",
      lessonsProgress: "wasomye", backLessons: "Amasomo",
      theme: "Isura", themeAuto: "Nk'uko telefone iri", themeLight: "Umucyo", themeDark: "Umwijima",
      nextStep: "Kora iki ubu", nextFirst: "Kora ikizamini cya mbere cy'imyitozo",
      nextWeak: "Komeza kwiga", nextMock: "Kora ikizamini cy'imyitozo",
      nextReady: "Witeguye — kora ikizamini cy'imyitozo cya nyuma", nextContinue: "Komeza",
      welcome1Title: "Iki n'Inzira", welcome1Body: "Ni application igufasha gukora ibizamini by'imyitozo witegura gukora ikizamini cya provisoire mu Rwanda. Ntabwo ari ikizamini nyakuri gitangwa na Polisi.",
      welcome2Title: "Uko ikora", welcome2Body: "Kora ikizamini cy'imyitozo, ubone aho ugwa, soma isomo, hanyuma ugerageze ukundi.",
      welcome3Title: "Ibyo ufite ubuntu", welcome3Body: "Ibibazo 10, amasomo 2, ibyapa 10 n'ikizamini kimwe cy'imyitozo. Ibindi ubibona wishyuye.",
      welcomeStart: "Tangira kwiga", welcomeSkip: "Simbuka", welcomeNext: "Komeza",
      pathTitle: "Aho uri mu masomo", pathSub: "Soma isomo, hanyuma ukore ibibazo byaryo.",
      lawSays: "Icyo itegeko rivuga", whatYouDo: "Icyo ukora", example: "Urugero",
      lessonCovers: "Isomo rikwiye", topicCovers: "Icyo wakwiye kumenya",
      trap: "Icyitonderwa", whyWrong: "Icyatumye ukora ikosa", readThis: "Soma aha",
      lessonCovers: "Isomo rikwiye", topicCovers: "Icyo wakwiye kumenya",
      practiseRule: "Kora ibindi bibazo kuri iyi ntegeko",
      lockedLesson: "Isomo rizafunguka nyuma y'iribanza", lockedSign: "Reba ibyapa byose",
      unlockMore: "Bona ibindi", freeNote: "Ubu uri ku buntu buke.",
      payTitle: "Bona ibibazo byose", paySub: "Ibibazo 394, ibyapa 69, n'ibizamini by'imyitozo bitagira aho birangira.",
      payChoose: "Hitamo igihe",
      payUnlock: "Bona byose", payPerDay: "ku munsi", payPopular: "Ikunzwe",
      payHow: "Uko wishyura", payStepPay: "Ohereza", payStepPay2: "kuri MoMo.",
      payStepTxn: "Andika nomero ya transaction yo mu SMS ya MoMo.",
      payStepWait: "Twegera tukwemeze vuba (isaha imwe mu masaha y'akazi).",
      payNumber: "Nomero ya MoMo", payCode: "Kode ya MoMo Pay", payName: "Izina",
      payCopy: "Koporora", payCopied: "Byakoporowe",
      payRef: "Kode yawe y'ubwishyu", payRefNote: "Iyi kode igaragaza ubwishyu bwawe muri Inzira. Tuzayikoresha iyo duhuye kuri telefone.",
      payPaid: "Nishyuye", payTxn: "Nomero ya transaction (FT Id)", payTxnPh: "urugero 12345678901",
      payTxnHint: "Koresha «FT Id» iri mu SMS ya MoMo (imibare 10–11). Ntukoreshe «ET Id» ibanza na CMZ.",
      payAmtSent: "Amafaranga wohereje (Frw)",
      payPhone: "Telefone wakoresheje", payPhonePh: "07xx xxx xxx", paySend: "Ohereza",
      payNeedTxn: "Andika FT Id iri mu SMS ya MoMo.", payNeedAmt: "Andika amafaranga wohereje.", payBusy: "Tegereza...",
      payPending: "Twabonye ubwishyu bwawe", payPendingSub: "Tuzakwemeza vuba. Ushobora gukomeza kwiga ubu.",
      payApproved: "Byemejwe", payRejected: "Byanzwe", payPendingTag: "Bitegereje",
      payRejectedSub: "Reba niba nomero ya transaction ari yo, hanyuma wongere kohereza.",
      payUntil: "Byose bifunguye kugeza", payDaysLeft: "iminsi isigaye",
      paySignIn: "Injira mbere yo kwishyura", paySignInSub: "Ubwishyu bufitanye isano na konti yawe, kugira ngo ubushoboza bukurikire ku bindi bikoresho.",
      payGoAccount: "Jya kuri konti", payOffline: "Nta internet. Ukeneye urusaku kugira ngo wohereze ubwishyu.",
      payMine: "Ubwishyu bwanjye", payNone: "Nta bwishyu buhari.",
      payRenew: "Ongeraho igihe", payErr: "Ntibyakunze. Ongera ugerageze.", refreshAccess: "Ongera ugenzure uburenganzira", premiumNeedOnline: "Koresha interineti rimwe kugira ngo upakurure ibiri muri gahunda yawe.", premiumPendingTitle: "Konti yawe iri gukora", premiumPendingBody: "Ifatabuguzi ryawe rirakora, ariko ibikoresho bya premium ntibirazakara. Ongera ugerageze cyangwa ufungure porogaramu.", premiumReload: "Fungura porogaramu",
      adminTitle: "Ubuyobozi", adminSub: "Genzura ubwishyu, abiga n'ububiko.",
      adminEmpty: "Nta bwishyu butegereje.", adminApprove: "Emeza", adminReject: "Injiza mu kosa",
      adminDone: "Byemejwe. Ubushoboza bwarongerewe.", adminRejected: "Byanzwe.",
      adminLess: "Amafaranga ari munsi y'igiciro",
      verifyTitle: "Genzura SMS ya MoMo", verifySub: "Koporora SMS yahawe telefone yakiriye amafaranga, uyishyire hano. Tuzagereranya FT Id n'amafaranga n'ubwishyu butegereje.",
      verifyPh: "Shyira SMS yose hano…", verifyBtn: "Genzura", verifyClear: "Siba",
      verifyNeedInput: "Shyira SMS mbere.",
      verifyNoFt: "Nta FT Id yabonetse muri iyi SMS.",
      verifyOk: "Byahuye", verifyOkSub: "FT Id n'amafaranga bihura n'ubwishyu bukuri.",
      verifyAmount: "FT Id irahari, ariko amafaranga ntahura", verifyAmountSub: "Iyi SMS ntihura n'ayo yanditswe. Ntukemere.",
      verifyNone: "Nta bwishyu bufitanye iyi FT Id", verifyNoneSub: "Niba hari ubwishyu bufite amafaranga amwe, reba hepfo — wenda umunyeshuri yanditse FT Id nabi.",
      verifyParsed: "Byabonetse",
      adminPending: "Bitegereje", adminHistory: "Amateka", adminNeedAdmin: "Iyi paje ni iy'abayobozi gusa.",
      adminConsole: "Ubuyobozi", adminOverview: "Incamake", adminPayments: "Ubwishyu",
      adminLearners: "Abiga", adminContent: "Ibiri mu bubiko", adminSystem: "Sisitemu",
      adminRefresh: "Ongera usuzume", adminWho: "Uyobora",
      adminKpiPending: "Ubwishyu butegereje", adminKpiRevenue: "Amafaranga yemejwe",
      adminKpiLearners: "Abiga", adminKpiCoverage: "Ibibazo bifite isomo",
      adminThisMonth: "uku kwezi", adminNeedsAttention: "Ibyitaweho",
      adminRecent: "Ubwishyu buheruka", adminNoPending: "Nta bwishyu butegereje.",
      adminSearch: "Shakisha", adminAll: "Byose", adminExport: "Kurura CSV",
      adminTotal: "Bose", adminFull: "Bafite uburenganzira", adminFree: "Ubuntu",
      adminSchools: "Amashuri", adminName: "Amazina", adminPhone: "Telefone",
      adminPlan: "Gahunda", adminExpires: "Irangira", adminSchool: "Ishuri",
      adminRole: "Uruhare", adminJoined: "Yinjiye", adminNoLearners: "Nta mwiga wabonetse.",
      adminDirectoryLocked: "Urutonde rw'abiga rurasaba konfigurasiyo ya admin (profiles_select_admin).",
      adminSignInFirst: "Injira nka admin urebe amakuru aba.",
      adminContentInventory: "Ibiri mu bubiko", adminQuestions: "Ibibazo", adminImages: "Amafoto",
      adminLessons: "Amasomo", adminSigns: "Ibyapa", adminMocks: "Ibizamini",
      adminLinkCoverage: "Aho ibibazo bihuriye n'isomo", adminLinked: "Byahujwe",
      adminUnlinked: "Bisigaye", adminNeeds: "Ibikenewe", adminNeedBlocks: "Ibice bishya",
      adminNeedCatalogue: "Ibyapa bidafite ifoto", adminNeedInstructor: "Bisaba umwarimu",
      adminReviewerNote: "Igikoresho cyo gusuzuma giri mu bubiko gusa (tools/link-review.html).",
      adminSystemTitle: "Amakuru ya sisitemu", adminVersion: "Verisiyo", adminCache: "Cache",
      adminCloud: "Cloud", adminOnline: "Interineti", adminSignedIn: "Winjiye nka",
      adminStorage: "Ububiko bukoreshwa", adminDataLive: "Amakuru ari ku murandasi",
      adminDataLocal: "Nta murandasi cyangwa nta konti",
      adminOverviewSub: "Ubwishyu, abiga n'ububiko ahantu hamwe.",
      adminPaymentsSub: "Genzura SMS ya MoMo, emeza cyangwa injize mu kosa ubwishyu.",
      adminLearnersSub: "Reba abiga, gahunda zabo n'amashuri.",
      adminContentSub: "Ibiri mu bubiko n'aho ibibazo bihuriye n'isomo.",
      adminSystemSub: "Verisiyo, cache, cloud n'umutekano.",
      adminRefreshDone: "Byavuguruwe.",
      adminOffline: "Nta murandasi",
      adminOfflineNote: "Nta murandasi cyangwa nta konti: ubwishyu n'abiga ntibishobora kuboneka.",
      adminNoMatch: "Nta kintu gihuye n'ishakisha.",
      adminAllClear: "Nta kintu gitegereje.",
      adminWorkQueue: "Ibikorwa bitegereje", adminMorePending: "Reba ubwishyu bwose butegereje",
      adminWorkSchoolsSub: "Amashuri afite ubwishyu butegereje.",
      adminWorkSupportSub: "Ibibazo abakoresha bategereje igisubizo.",
      adminWorkQuestionsSub: "Ikosora cyangwa ibisobanuro bitegereje kwemezwa.",
      adminAmount: "Amafaranga", adminDate: "Itariki", adminStatus: "Imimerere",
      adminActions: "Ibikorwa", adminLearner: "Umwiga", adminRejectShort: "Kosa",
      adminSearchLearners: "Shakisha izina, telefone cyangwa ishuri...",
      adminSearchPayments: "Shakisha FT Id, telefone cyangwa ref...",
      adminExportLearners: "Kurura abiga (CSV)", adminExportPayments: "Kurura ubwishyu (CSV)",
      adminExpired: "Yarangiye", adminOpen: "Fungura", adminLive: "Bihuye", adminLocal: "Iyi mudasobwa",
      adminLinkBreakdown: "Ibibazo ku isomo",
      adminLinkNote: "Aho guhura n'isomo ni ngombwa kugira ngo igisubizo kigere ku ngingo nyayo y'itegeko.",
      adminNeedsNote: "Ibibazo bisigaye bisuzumwa n'umwarimu hakoreshejwe igikoresho kiri mu bubiko (tools/).",
      adminSecurityNote: "Uruhare rwa admin rugenzurwa na Supabase RLS. Emeza ubwishyu gusa nyuma yo kugenzura SMS ya MoMo.",
      adminLastRefresh: "Byavuguruwe", adminNotLoaded: "Ntibiraboneka", adminUpdated: "Itariki y'ububiko",
      adminUnlinkedPictures: "Amafoto adafite isomo",
      adminFreeLearners: "Abiga b'ubuntu", adminPaidLearners: "Abiga bafite uburenganzira",
      adminPaidShort: "Yishyuwe",
      adminPendingValue: "Agaciro k'ibitegereje",
      adminSchoolNew: "Ishuri rishya", adminSchoolProfile: "Umwirondoro w'ishuri",
      adminSchoolMembers: "Abakozi b'ishuri", adminSchoolPayments: "Ubwishyu bw'ishuri",
      adminSchoolReviews: "Ibitekerezo", adminSchoolSeats: "Imyanya", adminSchoolStarts: "Itangira",
      adminSchoolContacts: "Abo guhuza", adminSchoolNotes: "Ibisobanuro",
      adminSchoolSave: "Bika", adminSchoolCreated: "Ishuri ryakozwe.",
      adminSchoolUpdated: "Ishuri ryavuguruwe.", adminSchoolNoData: "Nta mashuri ahari.",
      adminSchoolBridgeNote: "Kode y'ishuri ni kode yo kwinjira. Umunyeshuri asaba umwanya akoresheje iyi kode, umuyobozi akemeza; kuyihindura bigira ingaruka ku basaba bashya.",
      adminSchoolCode: "Kode y'ishuri", adminCancel: "Reka",
      adminMemberAdd: "Ongeraho umukozi", adminMemberRole: "Uruhare",
      adminMemberSeat: "Nomero y'umwanya", adminMemberRevoke: "Kuraho",
      adminMemberSaved: "Umukozi yabitswe.", adminMemberOnlyStaff: "Abakozi b'ishuri: nyir'ishuri cyangwa umwarimu gusa.",
      adminMemberChoose: "Hitamo umukoresha",
      adminRoleOwner: "Nyir'ishuri", adminRoleInstructor: "Umwarimu",
      adminPayCreate: "Andika ubwishyu", adminPaySeats: "Imyanya yaguzwe",
      adminPayMethod: "Uburyo", adminPayRef: "Ref", adminPaySaved: "Ubwishyu bwanditswe.",
      adminPayApproved: "Ubwishyu bwemejwe.", adminPayRejected: "Ubwishyu bwanze.",
      adminReviewCreate: "Andika igitekerezo", adminReviewRating: "Amanota (1-5)",
      adminReviewBody: "Igitekerezo", adminReviewPublishName: "Emeza izina",
      adminReviewPeriod: "Igihe", adminReviewPublish: "Tangaza", adminReviewHide: "Hisha",
      adminReviewPending: "Bitegereje", adminReviewPublished: "Byatangajwe", adminReviewHidden: "Byahishwe",
      adminReviewSaved: "Igitekerezo cyabitswe.",
      adminKpiSchools: "Amashuri", adminKpiSchoolPending: "Ubwishyu bw'ishuri butegereje",
      adminKpiSeats: "Imyanya y'ishuri", adminSearchSchools: "Shakisha ishuri...",
      adminStatusPilot: "Pilot", adminStatusActive: "Bikora", adminStatusSuspended: "Byahagaritswe", adminStatusExpired: "Byarangiye",
      adminExportSchools: "Kurura amashuri (CSV)", adminExportSchoolPayments: "Kurura ubwishyu bw'ishuri (CSV)",
      adminExportSchoolReviews: "Kurura ibitekerezo (CSV)",
      adminInsights: "Ibipimo (insights)",
      adminInsEvents: "Ibyabaye", adminInsUsers: "Abakoresha", adminInsPaid: "Bishyuwe", adminInsPassed: "Batsinze",
      adminInsFunnel: "Urugendo rw'umukoresha", adminInsWindow: "Iminsi",
      adminInSignup: "Kwiyandikisha", adminInLesson: "Isomo", adminInMock: "Ikizamini", adminInPass: "Gutsinda", adminInPay: "Kwishyura",
      adminInsDaily: "Buri munsi", adminInsByEvent: "Ibyabaye byinshi", adminInsNoData: "Nta makuru",
      adminInsPrivacy: "Ibi bipimo ntibifata amazina, telefone cyangwa imeyili; ni ibarura ry'ibikorwa gusa.",
      adminRoleAdmin: "Ubuyobozi",
      schoolTitle: "Ishuri ryanjye", schoolAttributed: "Abiga bahujwe n'ishuri",
      schoolActive7: "Bakora mu minsi 7", schoolUnverifiedShort: "Ntibigenzuwe",
      schoolUnverifiedNotice: "Iyi mibare ishingiye kuri kode y'ishuri n'amakuru yanditswe n'umwiga; ntabwo ari abanyamuryango bagenzuwe kandi ntigaragaza umwiga ku giti cye.",
      schoolPhase3Note: "Urutonde rw'abiga n'imibare bigaragaza gusa abiga bemewe bakoresha umwanya w'ishuri. Imibare ikubiyemo ibikorwa byabaye nyuma y'uko umwanya wemejwe; imibare munsi ya 5 ntigaragazwa.",
      schoolPaymentsReadOnly: "Ubwishyu bugaragara gusa; kwemeza bikorwa mu buyobozi.",
      schoolReviewSubmit: "Ohereza igitekerezo",
      schoolReviewMonthly: "Igitekerezo kimwe ku kwezi; kigomba kwemezwa n'ubuyobozi.",
      schoolReviewDone: "Igitekerezo cyoherejwe.", schoolFewerThan5: "Munsi ya 5",
      schoolNotStaff: "Ntabwo uri umukozi w'ishuri",
      schoolNotStaffSub: "Iyi paje ni iy'abayobozi n'abarimu b'ishuri gusa.",
      schoolVerified: "Yemewe", schoolVerifiedLearners: "Abiga bemewe", schoolRoster: "Urutonde rw'abiga", schoolRequests: "Abasaba kwinjira",
      schoolNoLearners: "Nta mwiga wemewe agaragara.", schoolNoRequests: "Nta gusaba kuri ubu.",
      schoolApprove: "Emeza", schoolApproved: "Yemejwe.", schoolRevoke: "Kuraho", schoolRevoked: "Yakuweho.",
      schoolSeat: "Umwanya", schoolLastActive: "Iheruka gukora",
      schoolLastMock: "Ikizamini cya nyuma",
      schoolDecline: "Anga",
      schoolDeclined: "Ubusabe bwanze.",
      schoolDeclineConfirmTitle: "Anga ubusabe?",
      schoolDeclineConfirmBody: "Uyu munyeshuri ntazinjira mu ishuri. Azashobora kongera gusaba.",
      schoolRemoveConfirmTitle: "Kuraho umunyeshuri?",
      schoolRemoveConfirmBody: "Azavaho mu ishuri, umwanya we uzaboneka, kandi azasaba ubusabe bushya kandi bwemezwe niba yifuza kugaruka.",
      schoolJoinSeesTitle: "Ibyo ishuri rizabona",
      schoolJoinSeesBody: "Nyuma y'uko umuyobozi yemeza ubusabe bwawe, nyir'ishuri n'abarimu bazabona izina ryawe, nimero y'umwanya, amanota y'ibizamini, insanganyamatsiko nkeya, uko witeguye n'ibikorwa bya vuba — guhera gusa ku italiki umwanya wawe wemejwe. Ntibazabona telefone, imeyili, ijambo ry'ibanga, ubwishyu, ibisubizo mbisi, cyangwa ibikorwa byabanje kwinjira mu ishuri.",
      schoolSeesNote: "Ishuri ribona gusa ibikorwa byabaye nyuma y'uko umwanya wawe wemejwe. Gusohoka cyangwa gukurwaho bihagarika uburenganzira bw'ishuri kandi bikabohora umwanya.",
      schoolLeave: "Sida ishuri",
      schoolLeaveConfirmTitle: "Sida umwanya w'ishuri?",
      schoolLeaveConfirmBody: "Umwanya wawe uzabohorwa, ishuri ntirizongera kubona amanota yawe, kandi kugaruka bizasaba ko wohereza ubusabe bushya n'uko bwemezwa. Uzakomeza gukoresha Inzira ku buntu cyangwa ku ifatabuguzi bwihariye.",
      schoolLeft: "Wasohotse mu ishuri.",
      schoolLicenceInactiveTitle: "Uruhushya rw'ishuri ntirukora",
      schoolLicenceInactiveLearner: "Uruhushya rw'ishuri rwawe rwahagaritswe cyangwa rwarangiye. Uburenganzira bwawe bwo kwiga nka ishuri burahagarikwa, kandi ishuri ntiribona amakuru yawe kugeza ubwo uruhushya rukora.",
      schoolLicenceInactiveStaff: "Uruhushya rw'ishuri rwahagaritswe cyangwa rwarangiye. Urutonde rw'abiga, abasaba kwinjira n'amakuru yabo birahishwe kugeza ubwo uruhushya rukora.",
      tourReplayTitle: "Urugendo mu Inzira",
      tourReplaySub: "Reba aho ibintu biri muri Inzira ku konti yawe.",
      tourSkip: "Simbuka",
      tourBack: "Subira inyuma",
      tourNext: "Komeza",
      tourDone: "Rangiza",
      tourStart: "Nyereka uko bikora",
      tourOfflineNote: "Ntabwo twashoboye kumenya uruhare rw'ishuri uri offline; iyi ni urugendo rusanzwe rw'umwiga.",
      tourOpenHelp: "Fungura Ubufasha",
      tourOptionalLearner: "Reba amasomo y'ibanze y'umwiga",
      tourRoleAdmin: "Ubuyobozi bw'Inzira",
      tourRoleOwner: "Nyir'ishuri",
      tourRoleInstructor: "Umwarimu w'ishuri",
      tourRoleLearner: "Umunyeshuri",
      tourAllSetTitle: "Byose byiteguye",
      tourAllSetLearnerB: "Tangira ku somo ryawe rikurikira cyangwa ikizamini cy'imyitozo. Ushobora kongera kubona uru rugendo igihe cyose muri <b>Ubufasha</b> cyangwa <b>Igenamiterere</b>. Niba wari witeze paji y'abakozi b'ishuri, umuyobozi wa Inzira agomba guhuza konti yawe n'ishuri — koresha <b>Ubufasha → Support</b>.",
      tourAllSetStaffB: "Ushobora kongera kubona uru rugendo igihe cyose muri <b>Ubufasha</b> cyangwa <b>Igenamiterere</b>. Niba <b>Ishuri ryanjye</b> itagaragara cyangwa igaragaza ifishi yo kwinjira, konti yawe ntiyahuijwe n'ishuri: saba umuyobozi wa Inzira kubihuza ukoresheje <b>Igenamiterere → Ubufasha → Support</b>. Ubuyobozi ni ubw'abakozi ba Inzira gusa.",
      tourAllSetAdminB: "Ushobora kongera kubona uru rugendo igihe cyose muri <b>Ubufasha</b> cyangwa <b>Igenamiterere</b>. Niba Ubuyobozi butagaragara, konti yawe nta burenganzira bwa admin wa Inzira ifite — koresha <b>Ubufasha → Support</b>. Niba kandi uhujwe n'ishuri, <b>Ishuri ryanjye</b> ni ahantu hatandukanye.",
      tourLearnWelcomeT: "Murakaza neza kuri Inzira",
      tourLearnWelcomeB: "Urugendo rugufi rwo kwiga amategeko y'umuhanda n'ibyapa, kwimenyereza ibibazo no gukora ibizamini by'imyitozo byo kwitegura ikizamini cya provisoire kugira ngo ubone uruhushya rw'agateganyo rwo gutwara (permis provisoire). <b>Inzira si ikizamini nyakuri gitangwa na Polisi.</b>",
      tourLearnNavT: "Hindura amapaji",
      tourLearnNavB: "Koresha iyi menu kugira ngo ufungure <b>Kwiga</b>, <b>Ibizamini</b>, <b>Ibyapa</b> na <b>Amanota</b>. <b>Ishuri ryanjye</b> na <b>Ubuyobozi</b> bigaragara gusa iyo konti yawe ibifitiye uburenganzira.",
      tourLearnHomeT: "Icyo ukora ibikurikira",
      tourLearnHomeB: "Iyi karita iguhitiriza icyo kwiga cyangwa kwimenyereza ibikurikira. Kanda buto y'umuhondo kugira ngo utangire ako kanya.",
      tourLearnPracticeT: "Amasomo n'imyitozo",
      tourLearnPracticeB: "Fungura isomo usome itegeko n'ingero, cyangwa uhitemo ikiganiro hepfo. Ibisubizo by'imyitozo byemezwa ako kanya.",
      tourLearnMocksT: "Ibizamini by'imyitozo",
      tourLearnMocksB: "Tangira kuri <b>Ikizamini cy'imyitozo 01</b>, kugerageza ni ubuntu. Buri kizamini cy'imyitozo gifite <b>ibibazo 20 mu minota 20</b>; <b>amanota yo gutsinda ni 12/20</b>. Ibibazo n'ibisubizo birahinduka buri gerageza.",
      tourLearnStatsT: "Kurikirana iterambere ryawe",
      tourLearnStatsB: "Ubushobozi bwawe, amanota, ingingo zigikeneye imbaraga n'ibizamini bya vuba bigaragara hano nyuma yo kwimenyereza no gukora ibizamini by'imyitozo.",
      tourOfflineSchoolT: "Ishuri rikenera interineti",
      tourOfflineSchoolB: "Uhuze interineti winjire mu konti kugira ngo winjire mu ishuri cyangwa urebe umwanya wawe. Amasomo, imyitozo n'ibizamini bikomeza gukora nta internet.",
      tourLearnJoinT: "Injira mu ishuri ryawe",
      tourLearnJoinB: "Ufite kode y'ishuri? Yandike hano usabe umwanya. Ishuri ryawe <b>ntacyo ribona</b> kugeza nyir'ishuri yemeje; nyuma yo kwemezwa ureba ibyo ribona kandi ushobora kuva igihe icyo ari cyo cyose.",
      tourLearnPendingT: "Ubusabe bw'umwanya burategereje",
      tourLearnPendingB: "Ubusabe bwawe bwoherejwe ariko ntiburicyemezwa. Kugeza nyir'ishuri yemeje, nta burenganzira bw'ishuri ufite kandi ishuri <b>nta makuru</b> abona kuri wewe.",
      tourLearnActiveT: "Umwanya w'ishuri urakora",
      tourLearnActiveB: "Ishuri ryawe ribona izina ryawe, amanota y'ibizamini, ingingo nkeya n'ibikorwa bya vuba guhera ku kwemezwa — <b>ntibona telefone cyangwa imeyili yawe</b>. Ushobora kuva ku mwanya igihe icyo ari cyo cyose uri hano.",
      tourLearnPausedT: "Umwanya urakora, ariko ishuri ntiribona",
      tourLearnPausedB: "Uruhushya rw'ishuri rwahagaritswe cyangwa rwarangiye, ni yo mpamvu ishuri <b>ntiribona makuru y'abiga</b> ubu. Iyo uruhushya rugiye gukora, uguhuza bikomeza byikora.",
      tourOwnerWelcomeT: "Murakaza neza mu ishuri ryawe",
      tourOwnerWelcomeB: "Urugendo rugufi mu <b>Ishuri ryanjye</b>: abiga, abasaba, urutonde n'ibitekerezo.",
      tourOwnerTabsT: "Ahantu h'ishuri ryawe",
      tourOwnerTabsB: "Hindura hagati ya <b>Incamake</b>, <b>Urutonde rw'abiga</b>, <b>Abasaba kwinjira</b>, <b>Ubwishyu bw'ishuri</b> n'<b>Ibitekerezo</b> hano. Nyir'ishuri gusa ni we wemera abasaba, ukuraho abiga, ureba amafaranga cyangwa yohereza ibitekerezo.",
      tourOwnerOverviewT: "Imyanya n'abiga bemewe",
      tourOwnerOverviewB: "Iyi mibare ikomoka ku myanya ikora y'ishuri ryawe. Iyo uruhushya rwahagaritswe cyangwa rwarangiye, amakuru y'abiga abisibwa kugeza rukomeje.",
      tourOwnerRequestsT: "Emeza cyangwa unange abasaba",
      tourOwnerRequestsB: "Fungura <b>Abasaba kwinjira</b> wemere cyangwa unange abiga. Kwemera biha umwanya kandi bitangira kugaragaza ibikorwa byabo guhera uwo munsi; kugeza icyo gihe ishuri ntacyo ribona.",
      tourOwnerPaymentsT: "Amafaranga n'ibitekerezo",
      tourOwnerPaymentsB: "Amafaranga y'ishuri agaragara gusa hano; umuyobozi wa Inzira ni we ayemeza. Ushobora kohereza ikitekerezo kimwe ku kwezi muri <b>Ibitekerezo</b>.",
      tourRosterT: "Urutonde rw'abiga",
      tourRosterB: "Urutonde rukubiyemo abiga bemewe gusa. Fungura umunyeshuri urebe amanota y'ibizamini, ingingo nkeya n'ibikorwa bya vuba kugira ngo ufashe kwigisha — <b>nta telefone cyangwa imeyili</b>.",
      tourInstWelcomeT: "Murakaza neza mu ishuri ryawe",
      tourInstWelcomeB: "Urugendo rugufi rw'ibyo abarimu babona kandi bashobora gukora.",
      tourInstTabsT: "Amafishi y'ishuri",
      tourInstTabsB: "Abarimu babona <b>Incamake</b> na <b>Urutonde rw'abiga</b> gusa. Abasaba, amafaranga n'ibitekerezo ni ibya nyir'ishuri gusa, ntibigaragara.",
      tourInstOverviewT: "Incamake",
      tourInstOverviewB: "Imyanya n'abiga bemewe by'ishuri ryanyu. Amakuru y'abiga abisibwa iyo uruhushya rw'ishuri rwahagaritswe cyangwa rwarangiye.",
      tourAdminWelcomeT: "Murakaza neza mu buyobozi",
      tourAdminWelcomeB: "Urugendo rugufi mu bikoresho by'ubuyobozi bwa Inzira. Ubu buyobozi ni <b>ubw'abakozi ba Inzira gusa</b>.",
      tourAdminTabsT: "Ibikoresho by'ubuyobozi",
      tourAdminTabsB: "Hindura hagati ya <b>Incamake</b>, <b>Ubwishyu</b>, <b>Amashuri</b>, <b>Support</b>, <b>Ibibazo</b>, <b>Ibiri mu bubiko</b>, <b>Abiga</b> n'ibindi muri iyi menu.",
      tourAdminSchoolsT: "Amashuri",
      tourAdminSchoolsB: "Kora kandi ucunge amashuri, imyanya, uruhushya, abakozi b'ishuri, amafaranga y'ishuri n'ibitekerezo hano.",
      tourAdminPaymentsT: "Ubwishyu",
      tourAdminPaymentsB: "Ubwishyu bw'abiga butegereza kwemezwa hano. <b>Abiga</b> ikubiyemo konti z'abakoresha.",
      tourAdminQuestionsT: "Ibibazo n'ibiri mu bubiko",
      tourAdminQuestionsB: "<b>Ibibazo</b> bicunga banki y'ibibazo n'ikosora; <b>Ibiri mu bubiko</b> bicunga amasomo, ibyapa n'ubufasha.",

      schoolBand: "Uko yiteguye", schoolBandNoData: "Nta makuru", schoolBandAtRisk: "Mu kaga",
      schoolBandInsufficient: "Amakuru atuzuye", schoolBandBorderline: "Hafi", schoolBandReady: "Yiteguye",
      schoolWeakTopics: "Insanganyamatsiko nkeya", schoolNone: "Nta na imwe",
      schoolReportUnverified: "Bishingiye ku bizamini byanditswe (amanota yatanzwe n'umwiga)",
      schoolRosterNote: "Hano hagaragara abiga bemewe bakoresha umwanya w'ishuri. Imibare ikubiyemo ibikorwa byabaye nyuma y'uko umwanya wemejwe gusa. Nta nimero za telefone.",
      schoolRequestsNote: "Kwemeza biha umwanya kandi bitangira guha ishuri amakuru y'umwiga. Nta makuru y'itumanaho agaragazwa.",
      schoolWorkRequestsSub: "Abiga basaba kwinjira mu ishuri.",
      schoolWorkPaymentsSub: "Bitegereje ko admin yemeza.",
      schoolWorkReviewSub: "Ntarasohoka ibitekerezo by'iki cyiciro.",
      schoolJoinTitle: "Injira mu ishuri", schoolJoin: "Ohereza ubusabe", schoolCode: "Kode y'ishuri",
      schoolJoinNote: "Andika kode y'ishuri wahawe n'umwarimu cyangwa umuyobozi w'ishuri.",
      schoolJoinSent: "Ubusabe bwoherejwe.", schoolJoinErr: "Ntibyashobotse. Reba kode.",
      schoolCancel: "Siba ubusabe", schoolCancelled: "Ubusabe bwasibwe.",
      schoolPendingNote: "Ubusabe bwawe bwoherejwe. Tegereza ko ishuri rirwemeza.",
      schoolSeesTitle: "Ibyo ishuri ribona",
      schoolOfflineTitle: "Nta murandasi", schoolOfflineSub: "Ibikorwa by'ishuri bikeneye interineti.",
      schoolSearchLearners: "Shakisha umunyeshuri…", schoolNoMatch: "Nta munyeshuri ubonetse.",
      schoolLearnerPeriod: "Igihe: guhera ku kwemezwa kw'umwanya. Bishingiye ku bizamini byanditswe.",
      schoolLearnerSupport: "Koresha aya makuru gufasha umunyeshuri, ntabwo kubarankanya.",
      helpTitle: "Ubufasha", helpSub: "Ibibazo bikunze kubazwa n'ibisubizo.", helpOpen: "Fungura ubufasha",
      privacyTitle: "Politiki y'ibanga", privacySub: "Uko amakuru yawe abikwa, arebwa n'uko asibwa.",
      adPrivacyOptions: "Amahitamo y'ibanga ry'amatangazo", adPrivacySub: "Hindura uburenganzira bwawe ku matangazo.",
      iremboEntryTitle: "Kwiyandikisha ikizamini kuri Irembo",
      iremboEntrySub: "Inzira ikoresha uburyo bwikora; wishyura amafaranga ya Inzira n'ayemewe ya Irembo ukwabo.",
      iremboTitle: "Serivisi za Irembo",
      iremboSub: "Inzira ifasha kwandika ubusabe bwawe kuri Irembo ukoresheje uburyo bwikora. Amafaranga yemewe ya Irembo uyishyura kuri Irembo; amafaranga y'ubufasha bwa Inzira uyishyura kuri Inzira. Inzira ntabwo ari Irembo cyangwa Polisi, kandi ntitwizera umwanya cyangwa gutsinda.",
      iremboSignIn: "Injira ukoresheje konti yawe kugira ngo ukoreshe serivisi za Irembo.",
      iremboOffline: "Ukeneye interineti kugira ngo urebe cyangwa wohereze ubusabe.",
      iremboOfficialTitle: "Amafaranga yemewe ya Irembo",
      iremboOfficialBody: "Amafaranga yemewe ya Irembo uyishyura kuri Irembo, atari kuri Inzira. Inzira ntabwo ari Irembo cyangwa Polisi, kandi ntitwizera umwanya cyangwa gutsinda.",
      iremboFeeTitle: "Amafaranga y'ubufasha bwa Inzira",
      iremboFeeBody: "Aya mafaranga uyishyura kuri Inzira kugira ngo ubusabe bwawe bwandikwe kuri Irembo ukoresheje uburyo bwikora. Ntaho ahuriye n'amafaranga yemewe ya Irembo.",
      iremboNewTitle: "Tangira ubusabe",
      iremboNewSub: "Uzuza amakuru asabwa. Uburyo bwa Inzira bwikora buzayakoresha mu kwandika ubusabe kuri Irembo. Wishyura amafaranga y'ubufasha ya Inzira hano; amafaranga yemewe ya Irembo wayishyura kuri Irembo.",
      iremboLangLabel: "Ururimi wakoresha mu kizamini",
      iremboModeLabel: "Uburyo bw'ikizamini",
      iremboModeComputer: "Kuri mudasobwa",
      iremboModePaper: "Ku mpapuro",
      iremboDistrict: "Akarere ukoreramo ikizamini",
      iremboDistrictPh: "Urugero: Gasabo",
      iremboCenter: "Ikigo wifuza (si ngombwa)",
      iremboCenterPh: "Urugero: Busanza",
      iremboDate: "Itariki wifuza",
      iremboTime: "Igihe wifuza (si ngombwa)",
      iremboTimeAny: "Igihe icyo ari cyo cyose",
      iremboTimeMorning: "Mu gitondo",
      iremboTimeAfternoon: "Nyuma ya saa sita",
      iremboAltDate: "Itariki y'indi (si ngombwa)",
      iremboPhone: "Telefone (igomba kuba kuri Irembo)",
      iremboEmail: "Imeyili (si ngombwa)",
      iremboNotes: "Ubutumwa bwongeyeho (si ngombwa)",
      iremboNationalId: "Nimero y'indangamuntu (16 imibare)",
      iremboNationalIdHint: "Ikorwa n'uburyo bwa Inzira bwikora gusa mu kwandika ubusabe kuri Irembo; isibwa nyuma yo kurangiza cyangwa kwanga.",
      iremboIdCleared: "Yasibwe",
      iremboPayTitle: "Kwishyura amafaranga y'ubufasha bwa Inzira",
      iremboAckLabel: "Ndemeza ko Inzira itari Irembo cyangwa Polisi; ko amafaranga yemewe ya Irembo ari {official} nzayishyura kuri Irembo; ko {service} ari amafaranga y'ubufasha bwa Inzira gusa; ko Inzira ishobora gukoresha amakuru yanjye (harimo nimero y'indangamuntu) mu buryo bwayo bwikora kugira ngo yandike ubusabe kuri Irembo; kandi ko ntazohereza ijambo ry'ibanga cyangwa OTP ya Irembo, ifoto y'indangamuntu, cyangwa icyemezo cy'urukingo.",
      iremboSubmit: "Ohereza ubusabe",
      iremboSending: "Tubika ubusabe...",
      iremboSent: "Ubusabe bwakiriwe. Umuyobozi azagenzura amafaranga y'ubufasha; uburyo bwikora buzatangira nyuma yo kwemeza.",
      iremboRetry: "Ongera ugerageze",
      iremboErr: "Ntibyashobotse kohereza ubusabe. Raba interineti cyangwa FT Id (ntishobora kuba yarakoreshejwe).",
      iremboFillAll: "Uzuza amakuru yose asabwa (itariki itari mu gihe gishize, telefone, FT Id, na nimero y'indangamuntu y'imbare 16 iyo isabwa).",
      iremboRef: "Kode y'ubusabe",
      iremboStatusPending: "Bitegereje kwemezwa kwishyura",
      iremboStatusInProgress: "Byemejwe — birimo gukorwa",
      iremboStatusCompleted: "Byarangiye",
      iremboStatusRejected: "Byanzwe",
      iremboAdminNote: "Ubutumwa bw'umuyobozi",
      iremboHistory: "Amateka y'ubusabe",
      iremboNone: "Nta busabe buhari.",
      iremboOpenNote: "Ufite ubusabe butarangiye; ntushobora gutangira ubundi. Reba aha hepfo ku majyambere.",
      iremboService: "Serivisi",
      iremboServicesTitle: "Serivisi za Irembo",
      iremboStart: "Tangira",
      iremboComingSoon: "Bizaza vuba",
      iremboBackServices: "Serivisi zose",
      iremboOfficialFee: "Amafaranga yemewe ya Irembo",
      iremboServiceFee: "Amafaranga y'ubufasha bwa Inzira",
      iremboPayOnIrembo: "Wishyura kuri Irembo",
      iremboPayInInzira: "Wishyura kuri Inzira",
      iremboFeeSplitNote: "Amafaranga abiri atandukanye: ay'Irembo wishyura kuri Irembo; ay'Inzira wayishyura hano.",
      iremboAutomationTitle: "Uburyo bwikora",
      iremboJobQueued: "Byashyizwe ku murongo — bizatangira vuba.",
      iremboJobClaimed: "Birimo gutangira...",
      iremboJobRunning: "Inzira irimo kwandika ubusabe bwawe kuri Irembo.",
      iremboJobAwaitingPayment: "Ubusabe bwoherejwe kuri Irembo. Wishyure amafaranga yemewe ya Irembo ukoresheje kode iri hepfo.",
      iremboJobAwaitingLearner: "Ubusabe bukeneye amakuru yongeyeho. Vugana n'ubufasha.",
      iremboJobFailed: "Uburyo bwikora ntibwashoboye kurangiza ubusabe. Ubufasha buzabikemura.",
      iremboJobCompleted: "Byarangiye.",
      iremboJobCancelled: "Byahagaritswe.",
      iremboJobAttempts: "Ibigeragezo",
      iremboBillingRef: "Kode yo kwishyura kuri Irembo",
      iremboPaymentNote: "Nyuma yo kwishyura kuri Irembo, ubusabe bwazakomezwa n'umuyobozi.",
      iremboRefresh: "Vugurura",
      iremboNoServices: "Nta serivisi zihari.",
      adminIremboRetryJob: "Ongera ugerageze uburyo bwikora",
      adminIremboRequeued: "Ubusabe bwashyizwe ku murongo.",
      adminIremboJob: "Uburyo bwikora",
      iremboAdapterAutomation: "Uburyo bwikora (selector)",
      iremboAdapterApi: "API yemewe ya Irembo",
      iremboAdapterHandoff: "Kwiyandikisha kuri Irembo wenyine",
      adminIrembo: "Irembo",
      adminIremboSub: "Genzura amafaranga y'ubufasha n'uburyo bwikora; abanyeshuri kwiyandikisha kuri Irembo ni uburyo bwikora bukora.",
      adminIremboEmpty: "Nta busabe buhari.",
      adminIremboConfirm: "Emeza amafaranga & tangira",
      adminIremboComplete: "Rangiza",
      adminIremboReject: "Anga",
      adminIremboNotePh: "Ubutumwa ku busabe (si ngombwa; ngombwa igihe unaniwe)",
      adminIremboNoteRequired: "Andika ubutumwa mbere yo kwanga ubusabe.",
      adminIremboUpdated: "Ubusabe bwavuguruwe.",
      adminIremboSafety: "Emeza gusa amafaranga y'ubufasha bwa Inzira. Ntukabaze ijambo ry'ibanga cyangwa OTP ya Irembo, ifoto y'indangamuntu, cyangwa icyemezo cy'urukingo. Uburyo bwikora bukoresha nimero y'indangamuntu gusa mu kwandika ubusabe kuri Irembo; isibwa byikora nyuma yo kurangiza cyangwa kwanga. Amafaranga yemewe ya Irembo uyishyura kuri Irembo.",
      communityTitle: "Umuryango n'porogaramu",
      waHomeTitle: "Injira mu muryango wa Inzira",
      waHomeSub: "Baza ibibazo, sanganira inama n'abandi biga.",
      waSettingsSub: "Grupu y'umuryango kuri WhatsApp: ibibazo, inama n'amakuru.",
      androidTitle: "Porogaramu ya Android",
      androidSub: "Pakura APK ya Inzira, uyikoreshe nta murongo.",
      navCommunity: "Umuryango (WhatsApp)",
      navAndroid: "Porogaramu ya Android",
      faqSearch: "Shakisha ubufasha…", faqNoResults: "Nta gisubizo kibonetse.", faqEmpty: "Nta bufasha burahari.", faqEmptySub: "Buzaza vuba.",
      faqCat_general: "Rusange", faqCat_learning: "Kwiga", faqCat_exams: "Ibizamini", faqCat_payments: "Kwishyura", faqCat_account: "Konti", faqCat_schools: "Amashuri",
      adminHelp: "Ubufasha (FAQ)", faqTitle: "Umutwe", faqCategory: "Icyiciro", faqStatus: "Imimerere", faqSort: "Urutonde",
      faqTitleRw: "Umutwe (RW)", faqTitleEn: "Umutwe (EN)", faqTitleFr: "Umutwe (FR)",
      faqBodyRw: "Igisubizo (RW)", faqBodyEn: "Igisubizo (EN)", faqBodyFr: "Igisubizo (FR)",
      faqDraft: "Umushinga", faqPublished: "Byatangajwe", faqEdit: "Hindura", faqNew: "Nshya",
      faqSave: "Bika", faqDelete: "Siba", faqDeleteConfirm: "Siba iki gisubizo?", faqNeedRw: "Umutwe n'igisubizo (RW) ni ngombwa.",
      faqSaved: "Byabitswe.", faqReviewNote: "Ibisubizo by'ubwishyu, ikizamini n'amategeko bigomba kwemezwa mbere yo gutangaza.",
      faqAdminNote: "Ibi bisubizo bigaragara ku biga ari uko byatangajwe gusa.", cancel: "Reka",
      notifTitle: "Imenyesha", notifSub: "Ubutumwa n'imenyesha yawe.", notifEmpty: "Nta menyesha arahari.", notifEmptySub: "Uzabona ubutumwa hano.",
      notifMarkAll: "Menyekanisha byose nk'ibyasomwe", notifSignIn: "Injira urebe imenyesha", notifSignInSub: "Imenyesha ibarizwa kuri konti yawe.",
      adminNotifications: "Imenyesha", notifSendTitle: "Ohereza imenyesha", notifUserId: "Konti (ID, usige ubusa kuri bose)",
      notifUserIdPh: "UUID y'ukoresha cyangwa ubusa = bose", notifSend: "Ohereza", notifSendNote: "Muri app gusa; nta push/imeyili/SMS.",
      notifRecent: "Iheruka koherejwe", notifReads: "Byasomwe", notifToOne: "Kuri umwe", notifBroadcast: "Kuri bose",
      notifNeedTitle: "Umutwe (RW) ni ngombwa.", notifBroadcastConfirm: "Ohereza kuri bose?", notifSent: "Byoherejwe.",
      receiptsTitle: "Inyemezabwishyu", receiptsSub: "Inyemezabwishyu z'ubwishyu bwawe.", receiptsOpen: "Reba inyemezabwishyu",
      receiptDownload: "Kurura", receiptNone: "Nta nyemezabwishyu irahari.", receiptNoneSub: "Izagaragara hano nyuma y'ubwishyu.",
      receiptNote: "Inyemezabwishyu ziva ku bwishyu bwemejwe gusa; izitaragenzurwa zigaragaramo imimerere yazo.",
      receiptNo: "Nimero y'inyemezabwishyu", receiptDate: "Itariki", receiptPlan: "Gahunda", receiptAmount: "Amafaranga",
      receiptMethod: "Uburyo", receiptRef: "Nimero y'iyemezo", receiptTxn: "FT Id",
      receiptPaid: "Byishyuwe", receiptPending: "Bitegereje kwemezwa", receiptRejected: "Byanzwe",
      receiptDoc: "Inyemezabwishyu y'ubwishyu", receiptFoot: "Iyi nyemezabwishyu ntiyemezwa nk'inyemezabwishyu ya Leta.",
      receiptSignIn: "Injira urebe inyemezabwishyu", receiptSignInSub: "Inyemezabwishyu zibarizwa kuri konti yawe.",
      renewalTitle: "Uruhushya", renewalSub: "Reba uruhushya rwawe n'uko wongera kwishyura.", renewalOpen: "Reba uruhushya",
      renewalStatus: "Imimerere", renewalActive: "Rurakora", renewalExpired: "Rwarangiye", renewalFree: "Ubuntu",
      renewalPlan: "Gahunda", renewalEnds: "Rurangira", renewalDaysLeft: "Iminsi isigaye",
      renewalManual: "Kwiyongera ni ukwishyura n'intoki: ohereza amafaranga, hanyuma umuyobozi yemeze. Nta kwiyongera ku buryo bwikora.",
      renewalRenew: "Ongera wishyure", renewalHistory: "Ubwishyu bwa mbere",
      renewalEndingMsg: "Uruhushya rurarenga mu minsi {n}. Ongera wishyure utakaza access.",
      renewalEndedMsg: "Uruhushya rwarangiye. Ongera wishyure kugira ngo ukomeze gukoresha Inzira.",
      supportTitle: "Ubufasha bw'umuntu", supportSub: "Vugana n'itsinda ry'Inzira (asikuronike).", supportNew: "Tangira ikiganiro", supportCategory: "Icyiciro", supportSubject: "Umutwe", supportBody: "Ubutumwa", supportSend: "Ohereza",
      supportEmpty: "Nta kiganiro urahari.", supportEmptySub: "Tangira ikiganiro hejuru.", supportOpen: "Vugana n'ubufasha", supportMine: "Ibiganiro byanjye",
      supportReply: "Subiza", supportReplyPh: "Andika ubutumwa…", supportStatusOpen: "Bikira", supportStatusResolved: "Byakemutse",
      supportAsyncNote: "Ubutumwa ni bwa asikuronike; itsinda risubiza ku gihe gikwiye.", supportSignIn: "Injira uvugane n'ubufasha", supportSignInSub: "Ibiganiro bibarizwa kuri konti yawe.",
      supportStaff: "Itsinda", supportLearner: "Wowe", supportSent: "Byoherejwe.", supportNeedFields: "Uzuza umutwe n'ubutumwa.",
      supportNoThreads: "Nta biganiro.", supportResolve: "Kemura", supportReopen: "Ongera ufungure", adminSupport: "Ubufasha (support)",
      supCat_general: "Rusange", supCat_learning: "Kwiga", supCat_exams: "Ibizamini", supCat_payments: "Kwishyura", supCat_account: "Konti", supCat_schools: "Amashuri", supCat_other: "Ibindi",
      certTitle: "Icyemezo cy'ibizamini by'imyitozo", certSub: "Kiboneka nyuma y'ibizamini 3 by'imyitozo ufite impuzandengo ya 70%+.", certOpen: "Reba icyemezo",
      certProgress: "Uko bigeze", certMocks: "Ibizamini byakozwe", certAvg: "Impuzandengo", certEligible: "Ubuyobozi bwo kubona", certYes: "Yego", certNo: "Oya",
      certGet: "Fata icyemezo", certNotEligible: "Kora ibizamini 3 by'imyitozo nibura ufite impuzandengo ya 70% kugira ngo ubone icyemezo.",
      certAchievement: "Icyo wagezeho", certPracticeReady: "Witeguye ikizamini cy'imyitozo", certIssuedAt: "Yatanzwe", certCode: "Kode yo kugenzura",
      certDownload: "Kurura", certCopyVerify: "Koporora umurongo wo kugenzura", certIssued: "Yatanzwe", certRevoked: "Yakuweho",
      certRevokedNote: "Iki cyemezo cyakuweho ntikigikora.", certIssuedToast: "Icyemezo cyatanzwe.", certSignIn: "Injira ubone icyemezo",
      certDocTitle: "Icyemezo cy'ibizamini by'imyitozo cya Inzira",
      certDisclaimer: "Iki ni icyemezo cy'ibizamini by'imyitozo cya Inzira gusa. Ntabwo ni uruhushya rwa Leta cyangwa uruhushya rw'agateganyo rwo gutwara, ntabwo ni impamyabumenyi y'igihugu, kandi ntisimbura ikizamini cya provisoire gitangwa na Polisi.",
      verifyTitle: "Kugenzura icyemezo", verifySub: "Andika kode y'icyemezo kugira ngo ukigenzure.", verifyValid: "Icyemezo ni ukuri", verifyInvalid: "Nta cyemezo kibonetse", verifyInvalidSub: "Kode ntiyumvikana cyangwa icyemezo ntikibaho.", verifyRevoked: "Icyemezo cyakuweho",
      adminCertificates: "Ibyemezo", certRevoke: "Kuraho", certRevokeReason: "Impamvu yo gukuraho icyemezo", certNoCerts: "Nta byemezo.", certAdminNote: "Gukuraho icyemezo bibujijwe gusubizwa; kiguma mu byemezo byakuwemo.",
      welcomeRoleTitle: "Uzakoresha Inzira ute?", welcomeRoleBody: "Hitamo uburyo bwo gutangira. Ntibihindura uburenganzira bwawe — inshingano zigenwa na seriveri.",
      staffNoteTitle: "Uri umwarimu cyangwa ishuri?",
      welcomeRoleLearner: "Ndi umwiga", welcomeRoleLearnerSub: "Kwiga amategeko, imyitozo n'ibizamini by'imyitozo.",
      welcomeRoleStaff: "Ndi umwarimu / ishuri", welcomeRoleStaffSub: "Konti z'ishuri zitangwa na Inzira; injira ukoresheje konti wahawe n'ishuri.",
      welcomeRoleNote: "Konti za admin n'iz'ishuri ntizishobora kwiyandikisha ubwawe.",
      welcomeStaffToast: "Konti z'ishuri zitangwa na Inzira. Injira ukoresheje konti wahawe n'ishuri.",
      navigator: "Indanganturo y'ibibazo", examHistory: "Amateka y'ibizamini",
      trialBannerTitle: "Iminota 40 y'ubuhamya: Inzira yose ifunguye", trialBannerSub: "Igihe gisigaye", trialBannerAria: "Igihe gisigaye mu minota y'ubuhamya",
      trialEndedToast: "Iminota 40 byarangiye. Ibikubiye mu bufasha byakuweho kuri iki gikoresho.",
      trialRevokedToast: "Iminota 40 byahagaritswe. Ibikubiye mu bufasha byakuweho kuri iki gikoresho.",
      profPlanTrial: "Iminota 40 y'ubuhamya", trialPlanTitle: "Inzira yose iminota 40", trialPlanSub: "Igihe gisigaye", trialKeep: "Komeza ubone byose",
      refTitle: "Tumira inshuti, mubone iminota 40",
      refSub: "Inshuti yawe iyo irangiza ikizamini cyayo cya mbere cy'imyitozo, mwembi muhabwa iminota 40 yo gukoresha Inzira yose.",
      refPaused: "Gahunda y'ubuhamya irahagaritswe.",
      refTrialsPaused: "Gutangira iminota 40 byahagaritswe; urashobora kubika iminota.",
      refBlockPaid: "Ufite gahunda yishyuwe ikora. Uzayikoresha nyuma.",
      refBlockSchool: "Ufite umwanya w'ishuri ukora. Uzayikoresha nyuma.",
      refBlockActive: "Iminota yawe iri gukora.",
      refBlockNoPass: "Nta minota 40 ubikawe. Tumira inshuti cyangwa wemeze kode.",
      refPassesLabel: "Iminota 40 ubikawe", refMinUnit: "iminota",
      refStart: "Tangira iminota 40",
      refStartConfirmTitle: "Gutangira iminota 40?",
      refStartConfirmMsg: "Igihe gitangira ako kanya. Iminota 40 ikoreshwa rimwe, ntushobora kuyihagarika, kandi ibikubiye mu bufasha bizasibwa kuri iki gikoresho igihe kirangiye.",
      refTrialStarted: "Iminota 40 byatangiye! Inzira yose irafunguye.",
      refTrialErr: "Ntibyashobotse gutangira iminota. Ongera ugerageze.",
      refYourCode: "Kode yawe yo gutumira", refCopyCode: "Koporora kode", refCopyLink: "Koporora umurongo",
      refCopied: "Byakopowe!", refCopyErr: "Ntibyashobotse gukoporora.", refWaShare: "Sangiza kuri WhatsApp",
      refShareText: "Injira kuri Inzira ukoreshe kode {code} ubone iminota 40 nyuma y'ikizamini cyawe cya mbere:",
      refStatInvited: "Abo watumiriye", refStatQualified: "Bakora ikizamini cya mbere", refStatPending: "Bategereje",
      refReferredPending: "Kode yemejwe. Rangiza ikizamini cyawe cya mbere cy'imyitozo ubone iminota 40.",
      refReferredQualified: "Kode yawe yemejwe: wabonye iminota 40!",
      refRedeemTitle: "Ufite kode y'ubuhamya?", refRedeemHint: "Andika kode wahawe n'inshuti utaranakora ikizamini cya mbere.",
      refRedeemPlaceholder: "Kode y'ubuhamya", refRedeemBtn: "Emeza kode",
      refRedeemDone: "Kode yemejwe! Ubona iminota 40 urangije ikizamini cyawe cya mbere cy'imyitozo.",
      refEarnedToast: "Ubuhamya bwagenze! Ufite iminota 40 ubikawe. Yatangira mu iporofili yawe.",
      refErrInvalid: "Kode ntiyemewe.", refErrSelf: "Ntushobora kwemeza kode yawe bwite.", refErrAlready: "Wamaze kwemezwa kode y'ubuhamya.",
      refErrNotNew: "Iyi kode ikoreshwa gusa abatarakora ikizamini cya mbere.", refErrAge: "Konti yawe ntiyemerewe iyi kode.",
      refErrPaused: "Gahunda y'ubuhamya irahagaritswe.", refErrNet: "Ntibyashobotse. Reba interineti.",
      refRedeemMockDone: "Wamaze gukora ikizamini cya mbere; ntushobora kwemeza kode.",
      refRedeemAge: "Kode y'ubuhamya yemewe gusa kuri konti nshya (iminsi 30).",
      refRules: "Iminota 40 kuri wembi wese iyo inshuti irangije ikizamini cyayo cya mbere; ibikizwa ntibikoreshwa byikora; ntushobora gutangira ufite gahunda yishyuwe cyangwa umwanya w'ishuri; iminota imwe icyarimwe; ntibisubizwa.",
      refLoad: "Ongera ugerageze", refLoadErr: "Ntibyashobotse kubona amakuru y'ubuhamya.", refWait: "Tegereza...",
      refInvitePending: "Waherewe kode y'ubuhamya",
      refInviteNote: "Iyandikishe cyangwa winjire, hanyuma ukande kode yoherejwe ubone iminota 40 nyuma y'ikizamini cyawe cya mbere.",
      adminReferrals: "Ubuhamya", adminRefTitle: "Gahunda y'ubuhamya",
      adminRefHint: "Iminota 40 kuri buri wembi iyo inshuti irangije ikizamini cya mbere. Aya mahinduka akora ako kanya.",
      adminRefMasterOn: "Gahunda irakora", adminRefMasterOff: "Gahunda yahagaritswe", adminRefTrialsOn: "Iminota 40 irakora", adminRefTrialsOff: "Iminota 40 yahagaritswe",
      adminRefToggleMaster: "Hindura gahunda", adminRefToggleTrials: "Hindura iminota 40",
      adminRefOffWarn: "Kuzimya gahunda cyangwa iminota 40 bihagarika ako kanya iminota iri gukora, kandi ntizisubira.",
      adminRefKpiPending: "Abategereje", adminRefKpiQualified: "Bemejwe", adminRefKpiActive: "Iri gukora", adminRefKpiBanked: "Ibikawe", adminRefKpiCredited: "Byatanzwe", adminRefKpiTrialMin: "Byakoreshejwe",
      adminRefReward: "Igihembo", adminRefCap: "Umupaka w'ububiko", adminRefAge: "Iminsi kode yemewe", adminRefRecent: "Abavuye vuba", adminRefNoRecent: "Nta buhamya buhari.",
      adminRefStatusPending: "Itegereje", adminRefStatusQualified: "Byemejwe", adminRefToastSaved: "Byabitswe.", adminRefToastErr: "Ntibyashobotse.",
      adminRefConfirmOffTitle: "Guhagarika iminota 40?", adminRefConfirmOffMsg: "Iminota yose iri gukora izahagarikwa ako kanya kandi ntizisubira.",
      menu: "Menu", closeMenu: "Funga menu",
    },
    en: {
      tagline: "Prepare for the driving theory exam.",
      navHome: "Home", navPractice: "Learn", navMocks: "Mocks", navSigns: "Signs", navStats: "Stats",
      greeting: "Hello", heroTitle: "Prepare for the provisional licence exam",
      continueLearning: "Continue learning", whatNext: "What to do next?", recentActivity: "Recent activity",
      avgMock: "Mock average", lessonsDone: "Lessons completed", questionsPracticed: "Questions practiced",
      lastMock: "Last mock exam", lastLesson: "Last lesson", noRecent: "No activity yet.",
      startLearningSub: "Start your first lesson.",
      readiness: "Theory exam readiness", ready: "Looks ready",
      almost: "Almost ready", notReady: "Keep studying",
      startExam: "Start a mock exam", startExamSub: "20 questions · 20 minutes · mock pass mark: 12/20",
      mocksTitle: "Mock exams",
      mocksSub: "Choose a mock exam. The first one is free; the rest need a subscription.",
      mockFree: "Free", mockLocked: "Locked", mockUnlocked: "Unlocked",
      mockStart: "Start", mockBest: "Best score", mockAttempts: "Taken",
      mockQuestions: "questions", mockPhotos: "photos", mockUnlockAll: "Unlock all mock exams",
      mockNote: "Mock exam 01 is free. The rest need a subscription.",
      adRewardBtn: "Watch a short ad to unlock one mock exam",
      adRewardLoading: "Loading ad…",
      adRewardFail: "No ad available. Try again or subscribe.",
      adRewardDone: "Mock unlocked for one attempt.",
      adRewardPending: "Your ad reward is still being verified. Try again in a moment.",
      adRewardUnverified: "We could not verify that ad. Please try again or subscribe.",
      mockLabel: "Mock", mockOf: "of",
      mockNext: "Next mock exam", mockList: "All mock exams",
      examFactQuestions: "Questions", examFactTime: "Time", examFactPass: "Mock pass mark",
      examIntroTimer: "The timer starts the moment you tap Start. No feedback until you submit.",
      minutesLabel: "min", blocksLabel: "blocks",
      topicSummary: "Topics",
      drillTitle: "Question practice",
      drillTab: "Practice",
      drillSub: "Answer a question, then see the right answer and the rule.",
      startDrill: "Start practice",
      savedQuestions: "Saved questions", saveQuestion: "Save question", savedMark: "Saved",
      savedSub: "Questions you saved during practice, ready to review.",
      noSaved: "No saved questions yet. In practice, tap the bookmark icon.",
      savedToast: "Question saved.", unsavedToast: "Question removed.",
      removeSaved: "Remove", practiceSaved: "Practise saved",
      drillDone: "Practice complete", drillResult: "Your score", seeScore: "See score",
      restart: "Try again", chooseOther: "Choose another",
      practice: "Practice", practiceSub: "Questions with explanations",
      hubSub: "Read lessons and practise questions", hubTopics: "Practise by topic", hubStart: "Start practice",
      signsTitle: "Road signs", signsSub: "Learn every sign",
      weak: "Weak spots", weakSub: "Repeat what trips you up",
      streak: "Day streak", answered: "Questions answered", best: "Best score",
      pilot: "Pilot build",
      pilotNote: "The free plan is limited. Request a school seat with your school's code, or choose a plan.",
      continue: "Continue",
      examTitle: "Mock exam", question: "Question", of: "of", timeLeft: "Time left",
      questionCount: "Questions", passMark: "Pass mark",
      next: "Next", submit: "Submit exam", confirmSubmit: "Submit your exam now?",
      quit: "Quit", quitConfirm: "Leaving will discard your score. Continue?",
      answeredCount: "Answered",
      examTitle: "Mock exam", allQuestions: "All questions", unansweredCount: "Unanswered", finishExam: "Finish exam",
      resultTitle: "Mock exam result", statusPass: "MOCK PASSED", statusFail: "TRY AGAIN", toPass: "to pass",
      answersCorrect: "correct", answersWrong: "incorrect",
      interpPass: "Strong work on the core road rules. Keep practising so you stay above the mock pass mark.",
      interpPassWeak: "You passed the mock exam, but put more work into", interpFail: "You are below the mock pass mark. Focus next on",
      focusArea: "What to work on", practiceAction: "Practise",
      reviewTitle: "Questions and answers", correctShort: "Correct", wrongShort: "Incorrect", yourAnswer: "Your answer",
      retryAnswers: "Retake exam", backToMocks: "Back to mocks",
      practiceOnly: "This is an Inzira mock exam only — not the official driving theory exam, and it does not award a licence.",
      pass: "You passed!", fail: "Not this time",
      passMsg: "Your score is above the pass mark for this mock exam. Keep practising to prepare for the theory exam.",
      celebrate: "You passed the mock exam!",
      celebrateSub: "You reached the mock pass mark. Keep practising to prepare for the theory exam.",
      confirmTitle: "Please confirm", notifRegion: "Notifications",
      adminQuestionsTab: "Questions", adminQuestionsSub: "Review questions, correct answers and approve explanations.",
      qSearch: "Search by ID or text", qAll: "All",
      qFilterTopic: "Topic", qFilterStatus: "Status",
      qStatusPending: "Pending review", qStatusUnderReview: "Under review", qStatusApproved: "Approved", qStatusNeedsCorrection: "Needs correction",
      qMatUnverified: "Material unverified", qMatPending: "Material pending", qMatApproved: "Material approved", qMatRejected: "Material rejected",
      qOriginal: "Original", qProposed: "Proposed correction", qApprovedVersion: "Approved",
      qQuestionText: "Question text", qOptions: "Answer options", qCorrectAnswer: "Correct answer", qTopic: "Topic",
      qSubmitCorrection: "Submit correction", qApprove: "Approve", qReject: "Reject",
      qNoChange: "Verified, no change", qNeedsCorrection: "Needs correction",
      qMaterialTitle: "Learning material & explanation", qMaterialSuggested: "Suggested",
      qMaterialLesson: "Lesson", qMaterialBlock: "Block", qMaterialArticle: "Article",
      qMaterialApprove: "Approve material", qMaterialReject: "Reject material",
      qNote: "Review note", qAudit: "Audit history", qNoEvents: "No history yet.",
      qMaterialsOn: "Learning materials: ON", qMaterialsOff: "Learning materials: OFF",
      qMaterialsHint: "When OFF, learners see no explanations. When ON, only approved question-material associations are shown.",
      qToastSubmitted: "Correction submitted.", qToastDecided: "Decision saved.", qToastSetting: "Setting saved.",
      qLoading: "Loading the question bank…", qOffline: "Reviewing questions needs a connection.",
      qNoCorrections: "No corrections.", qKeySuspect: "Check answer key", qNeedsVerification: "Needs verification",
      qHideUntilVerified: "Hide until verified", qUnhide: "Unhide", qHidden: "Hidden until verified",
      statCorrect: "Correct answers", statIncorrect: "Incorrect answers", statPassRate: "Pass rate",
      statStrongest: "Strongest topics", statWeakest: "Weakest topics",
      adminGenStats: "Genuine statistics", adminActiveLearners: "Active learners (30d)",
      adminCompletedExams: "Completed exams", adminPassRate: "Pass rate", adminFailRate: "Failure rate",
      adminAvgPerf: "Average performance", adminTopicPerf: "Topic performance",
      adminMostMissed: "Most-missed questions", adminDifficulty: "Question difficulty",
      adminNotEnoughData: "Not enough data yet.", adminAnswerRecords: "Recorded answers",
      adminTrend: "Activity trend",
      googleSignIn: "Continue with Google", googleError: "Google sign-in didn't complete. Please try again.",
      googleOr: "or",
      failMsg: "The mock pass mark is 12/20. Review the ones you missed, then try again.",
      yourScore: "Your score", correctAnswers: "Correct answers",
      review: "Review answers", retry: "Try again", backHome: "Back home",
      breakdown: "Score by topic",
      chooseTopic: "Choose a topic", allTopics: "All topics",
      imageDrill: "Questions with pictures", imageDrillSub: "Questions that use a sign photo",
      contentInfo: "Content in this app", withImages: "with pictures",
      checkUpdates: "Check for updates", updatesDone: "Reloaded.",
      guide: "Remember this", nextQ: "Next question",
      correct: "Correct", wrong: "Not quite", checkAnswer: "Check answer",
      signsHeading: "Road signs", signsHeadingSub: "Tap a sign to see what it means.",
      signMeaning: "What it means", signWhatToDo: "What the driver must do", signExample: "Real-life example", signPrev: "Previous", signNext: "Next",
      statsTitle: "My progress", attempts: "Mock exams taken", average: "Average score",
      statsSub: "See how your learning journey is going.",
      readinessTitle: "Theory exam readiness", readinessNote: "This is an Inzira estimate only — not a guarantee of passing the official exam.",
      readinessHow: "Based on recent mocks and practice answers.",
      statQuestions: "Questions practised", practiceAccuracy: "Practice accuracy",
      topicsStand: "How you stand by topic", weakArea: "Where to build strength",
      weakHint: "Practise this topic to improve your chances of passing.",
      recentExams: "Recent exams", today: "Today", yesterday: "Yesterday",
      histPass: "Passed", histFail: "Not passed", showAll: "Show all", showLess: "Show fewer",
      accuracy: "Question accuracy", weakTopics: "Topics that need work",
      noData: "No data yet. Take a mock exam.",
      settings: "Settings", language: "Language", schoolCode: "School code",
      schoolSignIn: "Sign in or create an account before joining your school.",
      schoolOffline: "You need to be online to join your school.",
      reviewer: "Instructor (reviewer)", reviewerCode: "Reviewer code",
      reviewerNote: "Where an instructor fixes a question's answer, wording or picture, and adds new questions.",
      openReviewer: "Open the review page", reviewerUnlocked: "Reviewer unlocked", invalidCode: "Invalid code",
      account: "Account", signIn: "Sign in", register: "Create account", signOut: "Sign out",
      name: "Name", email: "Email", phone: "Phone", password: "Password",
      accountSub: "Sign in to keep your results on every phone, and to unlock all practice content.",
      haveAccount: "Already have an account? Sign in", noAccount: "No account? Create one",
      saveProfile: "Save", profileSaved: "Saved.", planFree: "Free", planFull: "Full",
      profTitle: "My profile", profActive: "Account active",
      profEdit: "Edit profile", profCancel: "Cancel",
      profPlanEyebrow: "Subscription", profPlanPremium: "Premium", profPlanSchool: "School",
      profExpires: "Expires",
      planTitleDay: "1-day pass", planTitleWeek: "7-day pass", planTitleMonth: "Monthly pass",
      profFreeTitle: "Free plan", profFreeSub: "You are on the free plan. Unlock all questions, lessons and mock exams.",
      profRenew: "Renew subscription",
      profDocs: "Documents & certificates", profCerts: "My certificates", profReceipts: "Receipts",
      profPrefs: "Language & preferences", profNotif: "Notifications", profNewNotif: "new",
      profSignOut: "Sign out of account",
      upgrade: "Unlock full", paywallTitle: "Free limit reached",
      paywallMock: "A free account gets one mock exam. Unlock full to practise without limits.",
      paywallBank: "A free account sees 10 questions and 2 lessons. Unlock full to get all 394.",
      notSignedIn: "Not signed in", wrongCreds: "Wrong email/phone or password.",
      acctExists: "That account already exists.", weakPassword: "Password must be at least 6 characters.",
      forgotPassword: "Forgot your password?",
      resetSent: "A reset link has been sent to your email.",
      resetNeedEmail: "Enter your email first.",
      recoverTitle: "Set a new password", recoverSub: "Choose a new password for your account.",
      newPassword: "New password", recoverSave: "Save", recoverCancel: "Cancel",
      recoverDone: "Password updated.",
      needEmail: "Enter your email.", badEmail: "That email doesn't look right.",
      useEmail: "Sign in with your email address.", phoneOptional: "Phone (optional)",
      signInWithEmail: "Sign in with your email", showPassword: "Show password", hidePassword: "Hide password",
      signSearch: "Search signs…", signNoResults: "No signs found.", goPractice: "Go to practice",
      firstDataHint: "Read a lesson or do a drill and your readiness will appear here.",
      startLearning: "Start learning",
      statsFirstHint: "No scores yet — start a lesson or a drill.",
      needIdentity: "Add an email or a phone number.", checkEmail: "Check your email to confirm the account.",
      authNetwork: "No internet or the server can't be reached. Please try again.",
      emailNotConfirmed: "Your account isn't confirmed yet. Check your email and tap the confirmation link.",
      authRateLimit: "Too many attempts. Wait a moment and try again.",
      authFailed: "Something went wrong. Please try again.",
      unlock: "Unlock", unlocked: "Unlocked", reset: "Erase all data",
      resetConfirm: "Erase all scores and data? This cannot be undone.",
      about: "About Inzira",
      disclaimer: "Inzira is an independent study and mock-exam aid for Rwanda's driving theory exam. It is not the official exam, does not issue a driving licence (including a provisional licence), and does not provide practical driving instruction. It is not endorsed by the Rwanda National Police (RNP) or the Government of Rwanda.",
      install: "Install on your phone",
      installed: "Inzira is installed on this device.",
      ok: "OK", cancel: "Cancel", back: "Back",
      noQuestions: "No questions available.",
      examIntro: "This is a mock exam: 20 questions, 20 minutes, no feedback until you submit. It is not the official exam.",
      startNow: "Start", topicAll: "All",
      lastExam: "Last mock", noExam: "No mock yet",
      needMore: "Take a few more mocks to get a reliable picture.",
      weekGoal: "This week's goal",
      lessons: "Lessons", lessonsSub: "Read the law, not just the questions.",
      lesson: "Lesson", lessonsRead: "Lessons read", articles: "Law articles",
      keyPoints: "Key points", practiceTopic: "Practise this topic",
      nextLesson: "Next lesson", prevLesson: "Previous lesson",
      contentRw: "Lesson text is in Kinyarwanda.",
      signsCurated: "Teaching cards", signsExam: "Signs in practice questions",
      signsTabCards: "Cards", signsTabExam: "Sign questions",
      correctAnswer: "Correct answer", readLesson: "Read the lesson",
      lessonsProgress: "read", backLessons: "Lessons",
      theme: "Appearance", themeAuto: "Follow device", themeLight: "Light", themeDark: "Dark",
      nextStep: "Do this now", nextFirst: "Take your first mock exam",
      nextWeak: "Keep studying", nextMock: "Take a mock exam",
      nextReady: "You look ready — take a final mock exam", nextContinue: "Continue",
      welcome1Title: "This is Inzira", welcome1Body: "An app that helps you take practice exams as you prepare for the driving theory exam for a provisional driving licence in Rwanda. It is not an official exam given by the Police.",
      welcome2Title: "How it works", welcome2Body: "Take a mock exam, see where you lose marks, read the lesson, then try again.",
      welcome3Title: "What is free", welcome3Body: "10 questions, 2 lessons, 10 signs and one mock exam. The rest unlocks when you pay.",
      welcomeStart: "Start learning", welcomeSkip: "Skip", welcomeNext: "Continue",
      pathTitle: "Learning path", pathSub: "Read a lesson, then practise its questions.",
      lawSays: "What the law says", whatYouDo: "What you do", example: "Example",
      lessonCovers: "Lesson to read", topicCovers: "What to know",
      trap: "Watch out", whyWrong: "What went wrong", readThis: "Read this",
      lessonCovers: "Lesson to read", topicCovers: "What to know",
      practiseRule: "Practise this rule",
      lockedLesson: "Unlocks after the previous lesson", lockedSign: "Unlock all signs",
      unlockMore: "Unlock more", freeNote: "You are on the limited free plan.",
      payTitle: "Unlock every question", paySub: "394 questions, every sign, and unlimited mock exams.",
      payChoose: "Choose a duration",
      payUnlock: "Unlock everything", payPerDay: "per day", payPopular: "Most popular",
      payHow: "How to pay", payStepPay: "Send", payStepPay2: "by MoMo.",
      payStepTxn: "Enter the transaction number from the MoMo SMS.",
      payStepWait: "We check it and approve you shortly (within an hour in working hours).",
      payNumber: "MoMo number", payCode: "MoMo Pay code", payName: "Name",
      payCopy: "Copy", payCopied: "Copied",
      payRef: "Your payment code", payRefNote: "This code identifies your payment inside Inzira. We use it if we need to contact you.",
      payPaid: "I have paid", payTxn: "Transaction number (FT Id)", payTxnPh: "e.g. 12345678901",
      payTxnHint: "Use the \"FT Id\" from the MoMo SMS (10–11 digits). Do not use the \"ET Id\" that starts with CMZ.",
      payAmtSent: "Amount you sent (RWF)",
      payPhone: "Phone you paid with", payPhonePh: "07xx xxx xxx", paySend: "Submit",
      payNeedTxn: "Enter the FT Id from the MoMo SMS.", payNeedAmt: "Enter the amount you sent.", payBusy: "Working...",
      payPending: "We have your payment", payPendingSub: "We will approve it shortly. You can keep studying meanwhile.",
      payApproved: "Approved", payRejected: "Rejected", payPendingTag: "Pending",
      payRejectedSub: "Check the transaction number and submit again.",
      payUntil: "Everything unlocked until", payDaysLeft: "days left",
      paySignIn: "Sign in before paying", paySignInSub: "Payments belong to your account, so access follows you to other devices.",
      payGoAccount: "Go to account", payOffline: "No internet. You need a connection to submit a payment.",
      payMine: "My payments", payNone: "No payments yet.",
      payRenew: "Add time", payErr: "That did not work. Please try again.", refreshAccess: "Refresh access", premiumNeedOnline: "Connect once to download your premium content.", premiumPendingTitle: "Your plan is active", premiumPendingBody: "Your subscription is active, but the premium content has not loaded yet. Try again or reopen the app.", premiumReload: "Reopen app",
      adminTitle: "Admin console", adminSub: "Manage payments, learners and the library.",
      adminEmpty: "No payments waiting.", adminApprove: "Approve", adminReject: "Reject",
      adminDone: "Approved. Access extended.", adminRejected: "Rejected.",
      adminLess: "Amount below the price",
      verifyTitle: "Check a MoMo SMS", verifySub: "Copy the SMS from the phone that received the money and paste it here. We compare its FT Id and amounts with the pending claims.",
      verifyPh: "Paste the whole SMS here…", verifyBtn: "Check", verifyClear: "Clear",
      verifyNeedInput: "Paste the SMS first.",
      verifyNoFt: "No FT Id found in this SMS.",
      verifyOk: "Matches", verifyOkSub: "The FT Id and the amount match a real pending claim.",
      verifyAmount: "FT Id found, but the amount does not match", verifyAmountSub: "This SMS does not match what was claimed. Do not approve.",
      verifyNone: "No claim carries this FT Id", verifyNoneSub: "If a claim has the same amount, check it below — the learner may have mistyped the FT Id.",
      verifyParsed: "Found",
      adminPending: "Waiting", adminHistory: "History", adminNeedAdmin: "This page is for administrators.",
      adminConsole: "Admin console", adminOverview: "Overview", adminPayments: "Payments",
      adminLearners: "Learners", adminContent: "Library", adminSystem: "System",
      adminRefresh: "Refresh", adminWho: "Signed in",
      adminKpiPending: "Pending payments", adminKpiRevenue: "Approved revenue",
      adminKpiLearners: "Learners", adminKpiCoverage: "Questions with a lesson",
      adminThisMonth: "this month", adminNeedsAttention: "Needs attention",
      adminRecent: "Recent payments", adminNoPending: "No payments waiting.",
      adminSearch: "Search", adminAll: "All", adminExport: "Export CSV",
      adminTotal: "Total", adminFull: "Paid", adminFree: "Free",
      adminSchools: "Schools", adminName: "Name", adminPhone: "Phone",
      adminPlan: "Plan", adminExpires: "Expires", adminSchool: "School",
      adminRole: "Role", adminJoined: "Joined", adminNoLearners: "No learner found.",
      adminDirectoryLocked: "The learner directory needs the admin policy (profiles_select_admin).",
      adminSignInFirst: "Sign in as an administrator to load live data.",
      adminContentInventory: "Library", adminQuestions: "Questions", adminImages: "Images",
      adminLessons: "Lessons", adminSigns: "Signs", adminMocks: "Mocks",
      adminLinkCoverage: "Question to lesson links", adminLinked: "Linked",
      adminUnlinked: "Remaining", adminNeeds: "Needs", adminNeedBlocks: "New blocks",
      adminNeedCatalogue: "Signs without a photo", adminNeedInstructor: "Instructor",
      adminReviewerNote: "The review tool is repo-only (tools/link-review.html).",
      adminSystemTitle: "System", adminVersion: "Version", adminCache: "Cache",
      adminCloud: "Cloud", adminOnline: "Online", adminSignedIn: "Signed in as",
      adminStorage: "Storage used", adminDataLive: "Live data from the cloud",
      adminDataLocal: "No cloud session or no account",
      adminOverviewSub: "Payments, learners and the library in one place.",
      adminPaymentsSub: "Match the MoMo SMS, approve or reject a claim.",
      adminLearnersSub: "See learners, their plans and their schools.",
      adminContentSub: "What ships in the library and how questions map to lessons.",
      adminSystemSub: "Version, cache, cloud and security.",
      adminRefreshDone: "Refreshed.",
      adminOffline: "Offline",
      adminOfflineNote: "Offline or signed out: payments and learners cannot load.",
      adminNoMatch: "Nothing matches your search.",
      adminAllClear: "Nothing needs attention.",
      adminWorkQueue: "Work queue", adminMorePending: "Open all pending payments",
      adminWorkSchoolsSub: "Schools with payments waiting.",
      adminWorkSupportSub: "Learner conversations waiting for a reply.",
      adminWorkQuestionsSub: "Corrections or materials waiting for approval.",
      adminAmount: "Amount", adminDate: "Date", adminStatus: "Status",
      adminActions: "Actions", adminLearner: "Learner", adminRejectShort: "Reject",
      adminSearchLearners: "Search name, phone or school...",
      adminSearchPayments: "Search FT Id, phone or ref...",
      adminExportLearners: "Export learners (CSV)", adminExportPayments: "Export payments (CSV)",
      adminExpired: "Expired", adminOpen: "Open", adminLive: "Live", adminLocal: "This device",
      adminLinkBreakdown: "Questions per lesson",
      adminLinkNote: "A link is what makes a wrong answer open the exact article.",
      adminNeedsNote: "The remaining questions are triaged by the instructor with the repo tool (tools/).",
      adminSecurityNote: "Admin access is enforced by Supabase RLS. Approve only after matching the MoMo SMS.",
      adminLastRefresh: "Refreshed", adminNotLoaded: "Not loaded", adminUpdated: "Bundle date",
      adminUnlinkedPictures: "Pictures without a lesson",
      adminFreeLearners: "Free learners", adminPaidLearners: "Paid learners",
      adminPaidShort: "Paid",
      adminPendingValue: "Pending value",
      adminSchoolNew: "New school", adminSchoolProfile: "School profile",
      adminSchoolMembers: "School staff", adminSchoolPayments: "School payments",
      adminSchoolReviews: "Reviews", adminSchoolSeats: "Seats", adminSchoolStarts: "Starts",
      adminSchoolContacts: "Contacts", adminSchoolNotes: "Notes",
      adminSchoolSave: "Save", adminSchoolCreated: "School created.",
      adminSchoolUpdated: "School updated.", adminSchoolNoData: "No schools yet.",
      adminSchoolBridgeNote: "The school code is the join code. Learners request a seat with it and an owner approves; changing it affects new join requests.",
      adminSchoolCode: "School code", adminCancel: "Cancel",
      adminMemberAdd: "Add staff", adminMemberRole: "Role",
      adminMemberSeat: "Seat no.", adminMemberRevoke: "Revoke",
      adminMemberSaved: "Staff saved.", adminMemberOnlyStaff: "School staff roles: owner or instructor only.",
      adminMemberChoose: "Choose a user",
      adminRoleOwner: "Owner", adminRoleInstructor: "Instructor",
      adminPayCreate: "Record payment", adminPaySeats: "Seats",
      adminPayMethod: "Method", adminPayRef: "Ref", adminPaySaved: "Payment saved.",
      adminPayApproved: "Payment approved.", adminPayRejected: "Payment rejected.",
      adminReviewCreate: "Record review", adminReviewRating: "Rating (1-5)",
      adminReviewBody: "Review", adminReviewPublishName: "Publish name",
      adminReviewPeriod: "Period", adminReviewPublish: "Publish", adminReviewHide: "Hide",
      adminReviewPending: "Pending", adminReviewPublished: "Published", adminReviewHidden: "Hidden",
      adminReviewSaved: "Review saved.",
      adminKpiSchools: "Schools", adminKpiSchoolPending: "Pending school payments",
      adminKpiSeats: "School seats", adminSearchSchools: "Search school...",
      adminStatusPilot: "Pilot", adminStatusActive: "Active", adminStatusSuspended: "Suspended", adminStatusExpired: "Expired",
      adminExportSchools: "Export schools (CSV)", adminExportSchoolPayments: "Export school payments (CSV)",
      adminExportSchoolReviews: "Export reviews (CSV)",
      adminInsights: "Insights",
      adminInsEvents: "Events", adminInsUsers: "Users", adminInsPaid: "Paid", adminInsPassed: "Passed",
      adminInsFunnel: "Activation funnel", adminInsWindow: "Days",
      adminInSignup: "Signed up", adminInLesson: "Opened a lesson", adminInMock: "Took a mock", adminInPass: "Passed a mock", adminInPay: "Started payment",
      adminInsDaily: "Daily activity", adminInsByEvent: "Top events", adminInsNoData: "No data yet",
      adminInsPrivacy: "These metrics contain no names, phones or emails; they are event counts only.",
      adminRoleAdmin: "Admin",
      schoolTitle: "My school", schoolAttributed: "Learners attributed to the school",
      schoolActive7: "Active in the last 7 days", schoolUnverifiedShort: "Unverified",
      schoolUnverifiedNotice: "These counts come from the school code and learner-synced data. They are unverified, not verified memberships, and never identify an individual learner.",
      schoolPhase3Note: "The roster and indicators show only verified learners using a school seat. Results cover activity from after the seat was approved; counts under 5 are hidden.",
      schoolPaymentsReadOnly: "Read-only. Approval happens in the Inzira admin console.",
      schoolReviewSubmit: "Submit review",
      schoolReviewMonthly: "One review per month; it must be approved by Inzira.",
      schoolReviewDone: "Review submitted.", schoolFewerThan5: "Fewer than 5",
      schoolNotStaff: "You are not school staff",
      schoolNotStaffSub: "This page is only for a school owner or instructor.",
      schoolVerified: "Verified", schoolVerifiedLearners: "Verified learners", schoolRoster: "Learner roster", schoolRequests: "Join requests",
      schoolNoLearners: "No verified learners yet.", schoolNoRequests: "No pending requests.",
      schoolApprove: "Approve", schoolApproved: "Approved.", schoolRevoke: "Remove", schoolRevoked: "Removed.",
      schoolSeat: "Seat", schoolLastActive: "Last active",
      schoolLastMock: "Last mock",
      schoolDecline: "Decline",
      schoolDeclined: "Request declined.",
      schoolDeclineConfirmTitle: "Decline request?",
      schoolDeclineConfirmBody: "This learner will not join the school. They can send a new request later.",
      schoolRemoveConfirmTitle: "Remove learner?",
      schoolRemoveConfirmBody: "They will be removed from the school, their seat will be freed, and they must submit a new request and receive approval to rejoin.",
      schoolJoinSeesTitle: "What your school will see",
      schoolJoinSeesBody: "After the owner approves your request, your school's owner and instructors will see your display name, seat number, mock scores, weak topics, readiness, and recent learning activity — only from the date your seat is approved. They will not see your phone, email, password, payments, raw answers, or activity from before you joined.",
      schoolSeesNote: "Only activity from after your seat was approved is shared. Leaving or being removed ends the school's access and frees the seat.",
      schoolLeave: "Leave school seat",
      schoolLeaveConfirmTitle: "Leave school seat?",
      schoolLeaveConfirmBody: "Your seat will be freed, your school will no longer see your learning results, and rejoining will require submitting a new request and receiving approval. You can keep using Inzira on the free plan or a personal paid plan.",
      schoolLeft: "You left the school seat.",
      schoolLicenceInactiveTitle: "School licence inactive",
      schoolLicenceInactiveLearner: "Your school's licence is suspended or expired. Your school-seat access is paused and the school cannot see your learning results until the licence is active again.",
      schoolLicenceInactiveStaff: "The school licence is suspended or expired. The learner roster, join requests and results are hidden until the licence is active again.",
      tourReplayTitle: "Guided tour",
      tourReplaySub: "See where things are in Inzira for your account.",
      tourSkip: "Skip",
      tourBack: "Back",
      tourNext: "Next",
      tourDone: "Done",
      tourStart: "Show me around",
      tourOfflineNote: "We could not confirm a school role while offline, so this is the learner tour.",
      tourOpenHelp: "Open Help",
      tourOptionalLearner: "Show learner basics",
      tourRoleAdmin: "Inzira admin",
      tourRoleOwner: "School owner",
      tourRoleInstructor: "Instructor",
      tourRoleLearner: "Learner",
      tourAllSetTitle: "You're all set",
      tourAllSetLearnerB: "Start with your next lesson or a mock exam. Replay this tour anytime from <b>Help</b> or <b>Settings</b>. If you expected a school staff screen, an Inzira admin must link your account to a school — use <b>Help → Support</b>.",
      tourAllSetStaffB: "Replay this tour anytime from <b>Help</b> or <b>Settings</b>. If <b>My school</b> is missing or shows the join form, your account is not linked to a school yet: ask an Inzira admin to link it via <b>Settings → Help → Support</b>. The Admin console is for Inzira staff only.",
      tourAllSetAdminB: "Replay this tour anytime from <b>Help</b> or <b>Settings</b>. If the Admin console is missing, your account lacks Inzira admin permission — use <b>Help → Support</b>. If you are also linked to a school, <b>My school</b> is a separate workspace.",
      tourLearnWelcomeT: "Welcome to Inzira",
      tourLearnWelcomeB: "A quick tour of studying road rules and signs, practising questions and taking mock exams to prepare for the driving theory exam for a provisional driving licence. <b>Inzira is not an official exam given by the Police.</b>",
      tourLearnNavT: "Move around",
      tourLearnNavB: "Use this menu to open <b>Learn</b>, <b>Mocks</b>, <b>Signs</b> and <b>Stats</b>. <b>My school</b> and <b>Admin</b> appear only when your account has access.",
      tourLearnHomeT: "Your next step",
      tourLearnHomeB: "This card picks what to study or practise next. Tap the yellow button to jump straight in.",
      tourLearnPracticeT: "Lessons and practice",
      tourLearnPracticeB: "Open a lesson to read the rule with examples, or pick a topic below. Practice answers are marked straight away.",
      tourLearnMocksT: "Mock exams",
      tourLearnMocksB: "Start with <b>Mock exam 01</b>, free to try. Each mock has <b>20 questions in 20 minutes</b>; the <b>mock pass mark is 12/20</b>. Questions and answers shuffle every attempt.",
      tourLearnStatsT: "Track your progress",
      tourLearnStatsB: "Your readiness, scores, weak topics and recent attempts appear here after you practise and take mocks.",
      tourOfflineSchoolT: "School needs internet",
      tourOfflineSchoolB: "Connect to the internet and sign in to join a school or see your seat. Lessons, practice and mocks still work offline.",
      tourLearnJoinT: "Join your school",
      tourLearnJoinB: "Have a school code? Enter it here to request a seat. Your school sees <b>nothing</b> until the owner approves; after approval you can see what it sees and leave anytime.",
      tourLearnPendingT: "Your seat request is pending",
      tourLearnPendingB: "Your request was sent but is not approved yet. Until the owner approves, you have no school access and the school sees <b>no info</b> about you.",
      tourLearnActiveT: "Your school seat is active",
      tourLearnActiveB: "Your school sees your name, mock scores, weak topics and recent activity from approval onward — <b>never your phone or email</b>. You can leave the seat anytime from here.",
      tourLearnPausedT: "Seat active, school visibility paused",
      tourLearnPausedB: "Your school's licence is paused or expired, so the school sees <b>no learner data</b> right now. When the licence is active again, visibility resumes automatically.",
      tourOwnerWelcomeT: "Welcome to your school workspace",
      tourOwnerWelcomeB: "A quick tour of <b>My school</b>: learners, requests, roster and reviews.",
      tourOwnerTabsT: "Your school workspace",
      tourOwnerTabsB: "Move between <b>Overview</b>, <b>Learner roster</b>, <b>Join requests</b>, <b>School payments</b> and <b>Reviews</b> here. Only owners can approve requests, remove learners, see payments or send reviews.",
      tourOwnerOverviewT: "Seats and verified learners",
      tourOwnerOverviewB: "These numbers come from your school's active seats. If the licence is paused or expired, learner details stay hidden until it is active again.",
      tourOwnerRequestsT: "Approve or decline requests",
      tourOwnerRequestsB: "Open <b>Join requests</b> to approve or decline learners. Approval gives a seat and starts showing their activity from that day; until then the school sees nothing.",
      tourOwnerPaymentsT: "Payments and reviews",
      tourOwnerPaymentsB: "School payments are read-only here; an Inzira admin confirms them. You can submit one school review each month from <b>Reviews</b>.",
      tourRosterT: "Learner roster",
      tourRosterB: "Roster lists verified learners only. Open one to see mock scores, weak topics and recent activity to support teaching — <b>never phone or email</b>.",
      tourInstWelcomeT: "Welcome to your school workspace",
      tourInstWelcomeB: "A quick tour of what instructors can see and do.",
      tourInstTabsT: "Your school tabs",
      tourInstTabsB: "Instructors see <b>Overview</b> and <b>Learner roster</b> only. Requests, payments and reviews are owner-only and stay hidden.",
      tourInstOverviewT: "Overview",
      tourInstOverviewB: "Seats and verified learners for your school. Learner details stay hidden if the school's licence is paused or expired.",
      tourAdminWelcomeT: "Welcome to the admin console",
      tourAdminWelcomeB: "A quick tour of the Inzira admin tools. This console is for <b>Inzira staff only</b>.",
      tourAdminTabsT: "Admin tools",
      tourAdminTabsB: "Switch between <b>Overview</b>, <b>Payments</b>, <b>Schools</b>, <b>Support</b>, <b>Questions</b>, <b>Library</b>, <b>Learners</b> and more from this bar.",
      tourAdminSchoolsT: "Schools",
      tourAdminSchoolsB: "Create and manage schools, seats, licences, school staff, school payments and reviews here.",
      tourAdminPaymentsT: "Payments",
      tourAdminPaymentsB: "Learner payments wait here for approval. <b>Learners</b> lists user accounts.",
      tourAdminQuestionsT: "Questions and library",
      tourAdminQuestionsB: "<b>Questions</b> manages the question bank and corrections; <b>Library</b> manages lessons, signs and help content.",

      schoolBand: "Readiness", schoolBandNoData: "No data", schoolBandAtRisk: "At risk",
      schoolBandInsufficient: "Insufficient evidence", schoolBandBorderline: "Borderline", schoolBandReady: "Ready",
      schoolWeakTopics: "Weak topics", schoolNone: "None",
      schoolReportUnverified: "Based on recorded mocks (score self-reported)",
      schoolRosterNote: "Verified learners using a school seat appear here. Results cover activity from after the seat was approved only. No phone numbers.",
      schoolRequestsNote: "Approving gives a seat and starts sharing the learner's results with the school. No contact details are shown.",
      schoolWorkRequestsSub: "Learners asking to join the school.",
      schoolWorkPaymentsSub: "Waiting for admin approval.",
      schoolWorkReviewSub: "No review for this period yet.",
      schoolJoinTitle: "Join a school", schoolJoin: "Send request", schoolCode: "School code",
      schoolJoinNote: "Enter the school code from your teacher or school office.",
      schoolJoinSent: "Request sent.", schoolJoinErr: "Could not send. Check the code.",
      schoolCancel: "Cancel request", schoolCancelled: "Request cancelled.",
      schoolPendingNote: "Your request was sent. Wait for the school to verify it.",
      schoolSeesTitle: "What your school sees",
      schoolOfflineTitle: "No connection", schoolOfflineSub: "School features need network.",
      schoolSearchLearners: "Search learners…", schoolNoMatch: "No learners found.",
      schoolLearnerPeriod: "Reporting period: since the seat was approved. Based on recorded mocks.",
      schoolLearnerSupport: "Use this to support the learner, not to rank them.",
      helpTitle: "Help", helpSub: "Frequently asked questions and answers.", helpOpen: "Open help",
      privacyTitle: "Privacy notice", privacySub: "What data is stored, who sees it and how to delete it.",
      adPrivacyOptions: "Ad privacy choices", adPrivacySub: "Change your ad privacy choices.",
      iremboEntryTitle: "Register for the theory test on Irembo",
      iremboEntrySub: "Inzira uses an automated worker; you pay the Inzira fee and the official Irembo fee separately.",
      iremboTitle: "Irembo services",
      iremboSub: "Inzira helps submit your application to Irembo using an automated worker. You pay the official Irembo fee on Irembo and the Inzira service fee in Inzira. Inzira is not Irembo or the Police and cannot guarantee a slot or pass.",
      iremboSignIn: "Sign in to your account to use Irembo services.",
      iremboOffline: "You need internet to view or submit a request.",
      iremboOfficialTitle: "Official Irembo fee",
      iremboOfficialBody: "The official Irembo fee is paid on Irembo, not to Inzira. Inzira is not Irembo or the Police and cannot guarantee a slot or pass.",
      iremboFeeTitle: "Inzira service fee",
      iremboFeeBody: "This fee is paid to Inzira to submit your application to Irembo using the automated worker. It is separate from the official Irembo fee.",
      iremboNewTitle: "Start a request",
      iremboNewSub: "Fill in the required details. Inzira's automated worker uses them to submit your application on Irembo. Pay the Inzira service fee here; pay the official Irembo fee on Irembo.",
      iremboLangLabel: "Exam language",
      iremboModeLabel: "Test mode",
      iremboModeComputer: "Computer-based",
      iremboModePaper: "Paper-based",
      iremboDistrict: "Preferred district",
      iremboDistrictPh: "e.g. Gasabo",
      iremboCenter: "Preferred test centre (optional)",
      iremboCenterPh: "e.g. Busanza",
      iremboDate: "Preferred date",
      iremboTime: "Preferred time (optional)",
      iremboTimeAny: "Any time",
      iremboTimeMorning: "Morning",
      iremboTimeAfternoon: "Afternoon",
      iremboAltDate: "Alternative date (optional)",
      iremboPhone: "Phone (must be linked to your Irembo application)",
      iremboEmail: "Email (optional)",
      iremboNotes: "Notes (optional)",
      iremboNationalId: "National ID number (16 digits)",
      iremboNationalIdHint: "Used only by Inzira's secure automation to submit your Irembo application; cleared when completed or rejected.",
      iremboIdCleared: "Cleared",
      iremboPayTitle: "Pay the Inzira service fee",
      iremboAckLabel: "I understand Inzira is not Irembo or the Police; the official Irembo fee is {official} and I will pay it on Irembo; {service} is Inzira's service fee only; Inzira may use my details (including my National ID number) in its automated worker to submit my application on Irembo; and I will not send an Irembo password or OTP, an ID photo, or a vaccination certificate.",
      iremboSubmit: "Submit request",
      iremboSending: "Sending...",
      iremboSent: "Request received. An admin will verify your Inzira service fee; automated submission to Irembo starts after confirmation.",
      iremboRetry: "Try again",
      iremboErr: "Could not submit the request. Check your internet or the FT Id (it may already be used).",
      iremboFillAll: "Fill in all required fields (date not in the past, phone, FT Id, and a 16-digit National ID when required).",
      iremboRef: "Request code",
      iremboStatusPending: "Payment pending verification",
      iremboStatusInProgress: "Confirmed — processing",
      iremboStatusCompleted: "Completed",
      iremboStatusRejected: "Rejected",
      iremboAdminNote: "Note from admin",
      iremboHistory: "Request history",
      iremboNone: "No requests yet.",
      iremboOpenNote: "You have an open request, so you cannot start another yet. Check progress below.",
      iremboService: "Service",
      iremboServicesTitle: "Irembo services",
      iremboStart: "Start",
      iremboComingSoon: "Coming soon",
      iremboBackServices: "All services",
      iremboOfficialFee: "Official Irembo fee",
      iremboServiceFee: "Inzira service fee",
      iremboPayOnIrembo: "Paid on Irembo",
      iremboPayInInzira: "Paid in Inzira",
      iremboFeeSplitNote: "Two separate fees: the Irembo fee is paid on Irembo; the Inzira fee is paid here.",
      iremboAutomationTitle: "Automation status",
      iremboJobQueued: "Queued — automation will start shortly.",
      iremboJobClaimed: "Starting...",
      iremboJobRunning: "Inzira is submitting your application on Irembo.",
      iremboJobAwaitingPayment: "Your application was submitted to Irembo. Pay the official Irembo fee using the reference below.",
      iremboJobAwaitingLearner: "This request needs extra information. Contact support.",
      iremboJobFailed: "Automation could not complete this request. Support will follow up.",
      iremboJobCompleted: "Completed.",
      iremboJobCancelled: "Cancelled.",
      iremboJobAttempts: "Attempts",
      iremboBillingRef: "Irembo payment reference",
      iremboPaymentNote: "After you pay on Irembo, an admin will confirm completion.",
      iremboRefresh: "Refresh",
      iremboNoServices: "No services available.",
      adminIremboRetryJob: "Retry automation",
      adminIremboRequeued: "Request queued again.",
      adminIremboJob: "Automation",
      iremboAdapterAutomation: "Automation (selector)",
      iremboAdapterApi: "Official Irembo API",
      iremboAdapterHandoff: "Learner registers directly on Irembo",
      adminIrembo: "Irembo",
      adminIremboSub: "Verify service fees and monitor automated submission. Learners do not need an admin to type their details on Irembo.",
      adminIremboEmpty: "No requests yet.",
      adminIremboConfirm: "Confirm fee & start",
      adminIremboComplete: "Mark completed",
      adminIremboReject: "Reject",
      adminIremboNotePh: "Note to learner (optional; required when rejecting)",
      adminIremboNoteRequired: "Write a note before rejecting a request.",
      adminIremboUpdated: "Request updated.",
      adminIremboSafety: "Confirm only the Inzira service fee. Never ask for an Irembo password or OTP, an ID photo, or a vaccination certificate. The automated worker uses the National ID number only to submit the Irembo application; it is cleared automatically when you complete or reject the request. The official Irembo fee is paid by the learner on Irembo.",
      communityTitle: "Community & app",
      waHomeTitle: "Join the Inzira community",
      waHomeSub: "Ask questions and share tips with other learners.",
      waSettingsSub: "Community group on WhatsApp: questions, tips and updates.",
      androidTitle: "Android app",
      androidSub: "Download the Inzira APK and study offline.",
      navCommunity: "Community (WhatsApp)",
      navAndroid: "Android app",
      faqSearch: "Search help…", faqNoResults: "No answers found.", faqEmpty: "No help articles yet.", faqEmptySub: "They will appear here soon.",
      faqCat_general: "General", faqCat_learning: "Learning", faqCat_exams: "Exams", faqCat_payments: "Payments", faqCat_account: "Account", faqCat_schools: "Schools",
      adminHelp: "Help (FAQ)", faqTitle: "Title", faqCategory: "Category", faqStatus: "Status", faqSort: "Sort",
      faqTitleRw: "Title (RW)", faqTitleEn: "Title (EN)", faqTitleFr: "Title (FR)",
      faqBodyRw: "Answer (RW)", faqBodyEn: "Answer (EN)", faqBodyFr: "Answer (FR)",
      faqDraft: "Draft", faqPublished: "Published", faqEdit: "Edit", faqNew: "New",
      faqSave: "Save", faqDelete: "Delete", faqDeleteConfirm: "Delete this article?", faqNeedRw: "Rwandan title and answer are required.",
      faqSaved: "Saved.", faqReviewNote: "Payment, exam and legal answers should be reviewed before publishing.",
      faqAdminNote: "Articles are visible to learners only when published.", cancel: "Cancel",
      notifTitle: "Notifications", notifSub: "Your messages and alerts.", notifEmpty: "No notifications yet.", notifEmptySub: "Messages will appear here.",
      notifMarkAll: "Mark all as read", notifSignIn: "Sign in to see notifications", notifSignInSub: "Notifications are tied to your account.",
      adminNotifications: "Notifications", notifSendTitle: "Send a notification", notifUserId: "Account (ID, blank = everyone)",
      notifUserIdPh: "User UUID, or leave blank for everyone", notifSend: "Send", notifSendNote: "In-app only; no push, email or SMS.",
      notifRecent: "Recently sent", notifReads: "Reads", notifToOne: "One user", notifBroadcast: "Everyone",
      notifNeedTitle: "Rwandan title is required.", notifBroadcastConfirm: "Send to everyone?", notifSent: "Sent.",
      receiptsTitle: "Receipts", receiptsSub: "Receipts for your payments.", receiptsOpen: "View receipts",
      receiptDownload: "Download", receiptNone: "No receipts yet.", receiptNoneSub: "They will appear here after a payment.",
      receiptNote: "Receipts are generated only from verified payments; unverified ones show their status.",
      receiptNo: "Receipt number", receiptDate: "Date", receiptPlan: "Plan", receiptAmount: "Amount",
      receiptMethod: "Method", receiptRef: "Reference", receiptTxn: "FT Id",
      receiptPaid: "Paid", receiptPending: "Awaiting verification", receiptRejected: "Rejected",
      receiptDoc: "Payment receipt", receiptFoot: "This is an Inzira payment receipt, not a government document.",
      receiptSignIn: "Sign in to see receipts", receiptSignInSub: "Receipts are tied to your account.",
      renewalTitle: "Subscription", renewalSub: "See your plan and renew.", renewalOpen: "View subscription",
      renewalStatus: "Status", renewalActive: "Active", renewalExpired: "Expired", renewalFree: "Free",
      renewalPlan: "Plan", renewalEnds: "Ends", renewalDaysLeft: "Days left",
      renewalManual: "Renewal is manual: send the payment and an administrator verifies it. There is no automatic renewal.",
      renewalRenew: "Renew", renewalHistory: "Previous payments",
      renewalEndingMsg: "Your plan ends in {n} day(s). Renew so you keep access.",
      renewalEndedMsg: "Your plan has ended. Renew to keep using Inzira.",
      supportTitle: "Support", supportSub: "Message the Inzira team (asynchronous).", supportNew: "Start a conversation", supportCategory: "Category", supportSubject: "Subject", supportBody: "Message", supportSend: "Send",
      supportEmpty: "No conversations yet.", supportEmptySub: "Start one above.", supportOpen: "Contact support", supportMine: "My conversations",
      supportReply: "Reply", supportReplyPh: "Write a message…", supportStatusOpen: "Open", supportStatusResolved: "Resolved",
      supportAsyncNote: "This is an asynchronous inbox; the team replies during working hours.", supportSignIn: "Sign in to contact support", supportSignInSub: "Conversations are tied to your account.",
      supportStaff: "Team", supportLearner: "You", supportSent: "Sent.", supportNeedFields: "Subject and message are required.",
      supportNoThreads: "No conversations.", supportResolve: "Resolve", supportReopen: "Reopen", adminSupport: "Support",
      supCat_general: "General", supCat_learning: "Learning", supCat_exams: "Exams", supCat_payments: "Payments", supCat_account: "Account", supCat_schools: "Schools", supCat_other: "Other",
      certTitle: "Mock exam record", certSub: "Available after 3 mock exams with an average of 70%+.", certOpen: "View record",
      certProgress: "Progress", certMocks: "Mocks taken", certAvg: "Average", certEligible: "Eligibility", certYes: "Yes", certNo: "Not yet",
      certGet: "Get record", certNotEligible: "Take at least 3 mock exams with an average of 70% to get this record.",
      certAchievement: "Achievement", certPracticeReady: "Mock exam ready", certIssuedAt: "Issued", certCode: "Verification code",
      certDownload: "Download", certCopyVerify: "Copy verification link", certIssued: "Issued", certRevoked: "Revoked",
      certRevokedNote: "This certificate has been revoked and is no longer valid.", certIssuedToast: "Certificate issued.", certSignIn: "Sign in to see your certificate",
      certDocTitle: "Inzira Mock Exam Record",
      certDisclaimer: "This is an Inzira mock-exam record only. It is not a government licence or provisional driving licence, not a national qualification, and it does not replace the official driving theory exam.",
      verifyTitle: "Verify a certificate", verifySub: "Enter a certificate code to verify it.", verifyValid: "Certificate is valid", verifyInvalid: "No certificate found", verifyInvalidSub: "The code is not recognised or no longer exists.", verifyRevoked: "Certificate revoked",
      adminCertificates: "Certificates", certRevoke: "Revoke", certRevokeReason: "Reason for revoking this certificate", certNoCerts: "No certificates.", certAdminNote: "A revoked certificate cannot be re-issued; it remains listed as revoked.",
      welcomeRoleTitle: "How will you use Inzira?", welcomeRoleBody: "Choose a starting path. This does not change your access — roles are set on the server.",
      staffNoteTitle: "Are you a teacher or school?",
      welcomeRoleLearner: "I'm a learner", welcomeRoleLearnerSub: "Study road rules and signs, practise questions and take mock exams.",
      welcomeRoleStaff: "I'm a teacher / school", welcomeRoleStaffSub: "School accounts are created by Inzira; sign in with the account your school gave you.",
      welcomeRoleNote: "Admin and school staff accounts cannot be self-registered.",
      welcomeStaffToast: "School accounts are created by Inzira. Sign in with the account your school gave you.",
      navigator: "Question navigator", examHistory: "Exam history",
      trialBannerTitle: "Referral trial: full access", trialBannerSub: "Time left", trialBannerAria: "Referral trial time remaining",
      trialEndedToast: "Your 40 minutes are over. Premium content was removed from this device.",
      trialRevokedToast: "The referral trial was stopped. Premium content was removed from this device.",
      profPlanTrial: "Referral trial", trialPlanTitle: "40 minutes of full access", trialPlanSub: "Time left", trialKeep: "Keep full access",
      refTitle: "Invite a friend, both get 40 minutes",
      refSub: "When your friend finishes their first mock exam, you both earn 40 minutes of full Inzira access.",
      refPaused: "The referral programme is paused.",
      refTrialsPaused: "Starting a 40-minute pass is paused; you can still bank minutes.",
      refBlockPaid: "You have an active paid plan. Your pass will wait until it ends.",
      refBlockSchool: "You have an active school seat. Your pass will wait until it ends.",
      refBlockActive: "Your 40-minute pass is running.",
      refBlockNoPass: "No 40-minute pass banked yet. Invite a friend or redeem a code.",
      refPassesLabel: "40-min passes banked", refMinUnit: "min",
      refStart: "Start 40 min",
      refStartConfirmTitle: "Start your 40 minutes?",
      refStartConfirmMsg: "The countdown starts right away. One pass is used, it cannot be paused, and premium content is removed from this device when time is up.",
      refTrialStarted: "Your 40 minutes have started! Full access is unlocked.",
      refTrialErr: "Could not start the pass. Please try again.",
      refYourCode: "Your invite code", refCopyCode: "Copy code", refCopyLink: "Copy link",
      refCopied: "Copied!", refCopyErr: "Could not copy.", refWaShare: "Share on WhatsApp",
      refShareText: "Join me on Inzira and use code {code} to get 40 minutes after your first mock:",
      refStatInvited: "Invited", refStatQualified: "Completed first mock", refStatPending: "Pending",
      refReferredPending: "Code accepted. Finish your first mock exam to get 40 minutes.",
      refReferredQualified: "Your code qualified: you earned 40 minutes!",
      refRedeemTitle: "Have an invite code?", refRedeemHint: "Enter the code from a friend before you take your first mock exam.",
      refRedeemPlaceholder: "Invite code", refRedeemBtn: "Redeem code",
      refRedeemDone: "Code accepted! Finish your first mock exam to earn 40 minutes.",
      refEarnedToast: "Referral confirmed! You have 40 minutes banked. Start it from your profile.",
      refErrInvalid: "That code is not valid.", refErrSelf: "You cannot redeem your own code.", refErrAlready: "You have already redeemed an invite code.",
      refErrNotNew: "This code only works before your first mock exam.", refErrAge: "This account cannot use this code.",
      refErrPaused: "The referral programme is paused.", refErrNet: "Could not connect. Check your internet.",
      refRedeemMockDone: "You have already taken a mock exam, so an invite code cannot be redeemed.",
      refRedeemAge: "Invite codes only work on new accounts (first 30 days).",
      refRules: "40 minutes each when your friend finishes their first mock; passes are banked, not auto-started; you cannot start one during a paid plan or school seat; one trial at a time; used passes are not refunded.",
      refLoad: "Try again", refLoadErr: "Could not load referral details.", refWait: "Loading...",
      refInvitePending: "You were invited",
      refInviteNote: "Sign up or sign in, then redeem the code you were sent to earn 40 minutes after your first mock.",
      adminReferrals: "Referrals", adminRefTitle: "Referral programme",
      adminRefHint: "Both sides bank 40 minutes when a friend finishes their first mock. These switches take effect immediately.",
      adminRefMasterOn: "Programme is ON", adminRefMasterOff: "Programme is OFF", adminRefTrialsOn: "40-min trials are ON", adminRefTrialsOff: "40-min trials are OFF",
      adminRefToggleMaster: "Toggle programme", adminRefToggleTrials: "Toggle 40-min trials",
      adminRefOffWarn: "Switching the programme or trials off immediately ends running passes (they cannot resume).",
      adminRefKpiPending: "Pending", adminRefKpiQualified: "Qualified", adminRefKpiActive: "Running trials", adminRefKpiBanked: "Banked minutes", adminRefKpiCredited: "Credited minutes", adminRefKpiTrialMin: "Minutes used",
      adminRefReward: "Reward", adminRefCap: "Bank cap", adminRefAge: "Code max age (days)", adminRefRecent: "Recent referrals", adminRefNoRecent: "No referrals yet.",
      adminRefStatusPending: "Pending", adminRefStatusQualified: "Qualified", adminRefToastSaved: "Saved.", adminRefToastErr: "Could not save.",
      adminRefConfirmOffTitle: "Turn off 40-min trials?", adminRefConfirmOffMsg: "Every running trial ends immediately and cannot resume.",
      menu: "Menu", closeMenu: "Close menu",
    },
    fr: {
      tagline: "Préparez l'examen théorique.",
      navHome: "Accueil", navPractice: "Apprendre", navMocks: "Examens", navSigns: "Panneaux", navStats: "Stats",
      greeting: "Bonjour", heroTitle: "Préparez l'examen du permis provisoire",
      continueLearning: "Continuer à apprendre", whatNext: "Que faire ensuite ?", recentActivity: "Activité récente",
      avgMock: "Moyenne aux examens", lessonsDone: "Leçons terminées", questionsPracticed: "Questions pratiquées",
      lastMock: "Dernier examen blanc", lastLesson: "Dernière leçon", noRecent: "Aucune activité.",
      startLearningSub: "Commencez votre première leçon.",
      readiness: "Préparation à l'examen théorique", ready: "Semble prêt",
      almost: "Presque prêt", notReady: "Continuez à étudier",
      startExam: "Lancer un examen blanc", startExamSub: "20 questions · 20 minutes · note de passage de l'examen blanc : 12/20",
      mocksTitle: "Examens blancs",
      mocksSub: "Choisissez un examen blanc. Le premier est gratuit ; les autres nécessitent un abonnement.",
      mockFree: "Gratuit", mockLocked: "Verrouillé", mockUnlocked: "Débloqué",
      mockStart: "Commencer", mockBest: "Meilleur score", mockAttempts: "Effectués",
      mockQuestions: "questions", mockPhotos: "photos", mockUnlockAll: "Débloquer tous les examens blancs",
      mockNote: "L'examen blanc 01 est gratuit. Les autres nécessitent un abonnement.",
      adRewardBtn: "Regarder une courte publicité pour débloquer un examen blanc",
      adRewardLoading: "Chargement de la publicité…",
      adRewardFail: "Aucune publicité disponible. Réessayez ou abonnez-vous.",
      adRewardDone: "Examen blanc débloqué pour une tentative.",
      adRewardPending: "Votre récompense est en cours de vérification. Réessayez dans un instant.",
      adRewardUnverified: "Impossible de vérifier cette publicité. Réessayez ou abonnez-vous.",
      mockLabel: "Examen blanc", mockOf: "sur",
      mockNext: "Prochain examen blanc", mockList: "Tous les examens blancs",
      examFactQuestions: "Questions", examFactTime: "Temps", examFactPass: "Note de passage (examen blanc)",
      examIntroTimer: "Le chrono démarre dès que vous appuyez sur Commencer. Aucune correction avant la fin.",
      minutesLabel: "min", blocksLabel: "blocs",
      topicSummary: "Thèmes",
      drillTitle: "Entraînement",
      drillTab: "Entraînement",
      drillSub: "Répondez, puis voyez la bonne réponse et la règle.",
      startDrill: "Commencer l'entraînement",
      savedQuestions: "Questions enregistrées", saveQuestion: "Enregistrer", savedMark: "Enregistré",
      savedSub: "Les questions enregistrées pendant l'entraînement, prêtes à réviser.",
      noSaved: "Aucune question enregistrée. En entraînement, touchez l'icône.",
      savedToast: "Question enregistrée.", unsavedToast: "Question retirée.",
      removeSaved: "Retirer", practiceSaved: "Réviser les enregistrées",
      drillDone: "Entraînement terminé", drillResult: "Votre score", seeScore: "Voir le score",
      restart: "Recommencer", chooseOther: "Choisir un autre",
      practice: "S'entraîner", practiceSub: "Questions avec explications",
      hubSub: "Lisez les leçons et entraînez-vous", hubTopics: "S'entraîner par thème", hubStart: "S'entraîner",
      signsTitle: "Panneaux", signsSub: "Apprenez tous les panneaux",
      weak: "Points faibles", weakSub: "Révisez ce qui vous bloque",
      streak: "Jours d'affilée", answered: "Questions répondues", best: "Meilleur score",
      pilot: "Version pilote",
      pilotNote: "L'offre gratuite est limitée. Demandez une place d'école avec le code de votre école ou choisissez une formule.",
      continue: "Continuer",
      examTitle: "Examen blanc", question: "Question", of: "sur", timeLeft: "Temps restant",
      questionCount: "Questions", passMark: "Note de réussite",
      next: "Suivant", submit: "Envoyer l'examen", confirmSubmit: "Envoyer l'examen maintenant ?",
      quit: "Quitter", quitConfirm: "Quitter effacera votre score. Continuer ?",
      answeredCount: "Répondues",
      examTitle: "Examen blanc", allQuestions: "Toutes les questions", unansweredCount: "Sans réponse", finishExam: "Terminer l'examen",
      resultTitle: "Résultat de l'examen blanc", statusPass: "EXAMEN BLANC RÉUSSI", statusFail: "RÉESSAYEZ", toPass: "pour réussir",
      answersCorrect: "correctes", answersWrong: "incorrectes",
      interpPass: "Bon travail sur les règles essentielles de la route. Continuez à vous entraîner pour rester au-dessus de la note de passage de l'examen blanc.",
      interpPassWeak: "Vous avez réussi l'examen blanc, mais travaillez encore", interpFail: "Vous êtes sous la note de passage de l'examen blanc. Concentrez-vous sur",
      focusArea: "À travailler", practiceAction: "S'entraîner",
      reviewTitle: "Questions et réponses", correctShort: "Correct", wrongShort: "Incorrect", yourAnswer: "Votre réponse",
      retryAnswers: "Refaire l'examen", backToMocks: "Retour aux examens",
      practiceOnly: "Ceci est un examen blanc Inzira uniquement — pas l'examen officiel théorique, et il ne délivre aucun permis.",
      pass: "Réussi !", fail: "Pas cette fois",
      passMsg: "Votre score dépasse la note de passage de cet examen blanc. Continuez à vous entraîner pour préparer l'examen théorique.",
      celebrate: "Vous avez réussi l'examen blanc !",
      celebrateSub: "Vous avez atteint la note de passage de l'examen blanc. Continuez à vous entraîner pour préparer l'examen théorique.",
      confirmTitle: "Veuillez confirmer", notifRegion: "Notifications",
      adminQuestionsTab: "Questions", adminQuestionsSub: "Révisez les questions, corrigez les réponses et approuvez les explications.",
      qSearch: "Rechercher par ID ou texte", qAll: "Tous",
      qFilterTopic: "Thème", qFilterStatus: "Statut",
      qStatusPending: "En attente", qStatusUnderReview: "En révision", qStatusApproved: "Approuvé", qStatusNeedsCorrection: "À corriger",
      qMatUnverified: "Contenu non vérifié", qMatPending: "Contenu en attente", qMatApproved: "Contenu approuvé", qMatRejected: "Contenu rejeté",
      qOriginal: "Original", qProposed: "Correction proposée", qApprovedVersion: "Approuvé",
      qQuestionText: "Texte de la question", qOptions: "Options de réponse", qCorrectAnswer: "Bonne réponse", qTopic: "Thème",
      qSubmitCorrection: "Soumettre la correction", qApprove: "Approuver", qReject: "Rejeter",
      qNoChange: "Vérifié, sans changement", qNeedsCorrection: "À corriger",
      qMaterialTitle: "Support d'apprentissage et explication", qMaterialSuggested: "Suggestion",
      qMaterialLesson: "Leçon", qMaterialBlock: "Section", qMaterialArticle: "Article",
      qMaterialApprove: "Approuver le support", qMaterialReject: "Rejeter le support",
      qNote: "Note de révision", qAudit: "Historique", qNoEvents: "Aucun historique.",
      qMaterialsOn: "Supports d'apprentissage : ON", qMaterialsOff: "Supports d'apprentissage : OFF",
      qMaterialsHint: "Lorsque OFF, les apprenants ne voient aucune explication. Lorsque ON, seules les associations approuvées s'affichent.",
      qToastSubmitted: "Correction soumise.", qToastDecided: "Décision enregistrée.", qToastSetting: "Réglage enregistré.",
      qLoading: "Chargement de la banque de questions…", qOffline: "La révision nécessite une connexion.",
      qNoCorrections: "Aucune correction.", qKeySuspect: "Vérifier la clé de réponse", qNeedsVerification: "À vérifier",
      qHideUntilVerified: "Masquer jusqu'à vérification", qUnhide: "Réafficher", qHidden: "Masqué jusqu'à vérification",
      statCorrect: "Bonnes réponses", statIncorrect: "Mauvaises réponses", statPassRate: "Taux de réussite",
      statStrongest: "Points forts", statWeakest: "Points faibles",
      adminGenStats: "Statistiques réelles", adminActiveLearners: "Apprenants actifs (30j)",
      adminCompletedExams: "Examens terminés", adminPassRate: "Taux de réussite", adminFailRate: "Taux d'échec",
      adminAvgPerf: "Performance moyenne", adminTopicPerf: "Performance par thème",
      adminMostMissed: "Questions les plus ratées", adminDifficulty: "Difficulté des questions",
      adminNotEnoughData: "Pas encore assez de données.", adminAnswerRecords: "Réponses enregistrées",
      adminTrend: "Tendance d'activité",
      googleSignIn: "Continuer avec Google", googleError: "La connexion Google n'a pas abouti. Réessayez.",
      googleOr: "ou",
      failMsg: "Pour cet examen blanc, il faut 12/20. Révisez vos erreurs puis réessayez.",
      yourScore: "Votre score", correctAnswers: "Bonnes réponses",
      review: "Voir les réponses", retry: "Réessayer", backHome: "Accueil",
      breakdown: "Score par thème",
      chooseTopic: "Choisir un thème", allTopics: "Tous les thèmes",
      imageDrill: "Questions avec images", imageDrillSub: "Questions qui utilisent une image de panneau",
      contentInfo: "Contenu de l'application", withImages: "avec images",
      checkUpdates: "Vérifier les mises à jour", updatesDone: "Rechargé.",
      guide: "À retenir", nextQ: "Question suivante",
      correct: "Correct", wrong: "Incorrect", checkAnswer: "Vérifier la réponse",
      signsHeading: "Panneaux routiers", signsHeadingSub: "Touchez un panneau pour voir sa signification.",
      signMeaning: "Ce que cela signifie", signWhatToDo: "Ce que le conducteur doit faire", signExample: "Exemple concret", signPrev: "Précédent", signNext: "Suivant",
      statsTitle: "Ma progression", attempts: "Examens blancs", average: "Moyenne",
      statsSub: "Voyez où en est votre parcours d'apprentissage.",
      readinessTitle: "Préparation à l'examen théorique", readinessNote: "Ceci est une estimation d'Inzira uniquement — pas une garantie de réussite à l'examen officiel.",
      readinessHow: "Basé sur les examens blancs récents et vos réponses d'entraînement.",
      statQuestions: "Questions travaillées", practiceAccuracy: "Précision à l'entraînement",
      topicsStand: "Votre niveau par thème", weakArea: "Où renforcer",
      weakHint: "Entraînez-vous sur ce thème pour augmenter vos chances de réussir.",
      recentExams: "Examens récents", today: "Aujourd'hui", yesterday: "Hier",
      histPass: "Réussi", histFail: "Non réussi", showAll: "Tout voir", showLess: "Afficher moins",
      accuracy: "Précision", weakTopics: "Thèmes à travailler",
      noData: "Pas encore de données. Faites un examen blanc.",
      settings: "Réglages", language: "Langue", schoolCode: "Code école",
      schoolSignIn: "Connectez-vous ou créez un compte avant de rejoindre votre école.",
      schoolOffline: "Vous devez être en ligne pour rejoindre votre école.",
      reviewer: "Moniteur (révision)", reviewerCode: "Code moniteur",
      reviewerNote: "Où un moniteur corrige la réponse, le texte ou l'image d'une question, et en ajoute de nouvelles.",
      openReviewer: "Ouvrir la page de révision", reviewerUnlocked: "Moniteur déverrouillé", invalidCode: "Code invalide",
      account: "Compte", signIn: "Se connecter", register: "Créer un compte", signOut: "Se déconnecter",
      name: "Nom", email: "E-mail", phone: "Téléphone", password: "Mot de passe",
      accountSub: "Connectez-vous pour garder vos résultats sur tous les téléphones, et débloquer tout le contenu d'entraînement.",
      haveAccount: "Déjà un compte ? Se connecter", noAccount: "Pas de compte ? Créer",
      saveProfile: "Enregistrer", profileSaved: "Enregistré.", planFree: "Gratuit", planFull: "Complet",
      profTitle: "Mon profil", profActive: "Compte actif",
      profEdit: "Modifier le profil", profCancel: "Annuler",
      profPlanEyebrow: "Abonnement", profPlanPremium: "Premium", profPlanSchool: "École",
      profExpires: "Expire le",
      planTitleDay: "Pass 1 jour", planTitleWeek: "Pass 7 jours", planTitleMonth: "Pass mensuel",
      profFreeTitle: "Forfait gratuit", profFreeSub: "Vous êtes sur le forfait gratuit. Débloquez toutes les questions, leçons et examens blancs.",
      profRenew: "Renouveler l'abonnement",
      profDocs: "Documents et certificats", profCerts: "Mes certificats", profReceipts: "Reçus",
      profPrefs: "Langue et préférences", profNotif: "Notifications", profNewNotif: "nouvelles",
      profSignOut: "Se déconnecter du compte",
      upgrade: "Débloquer complet", paywallTitle: "Limite gratuite atteinte",
      paywallMock: "Un compte gratuit a un examen blanc. Débloquez le complet pour un accès illimité.",
      paywallBank: "Un compte gratuit voit 10 questions et 2 leçons. Débloquez le complet pour les 394.",
      notSignedIn: "Non connecté", wrongCreds: "E-mail/téléphone ou mot de passe incorrect.",
      acctExists: "Ce compte existe déjà.", weakPassword: "Le mot de passe doit faire au moins 6 caractères.",
      forgotPassword: "Mot de passe oublié ?",
      resetSent: "Un lien de réinitialisation a été envoyé à votre e-mail.",
      resetNeedEmail: "Saisissez d'abord votre e-mail.",
      recoverTitle: "Définir un nouveau mot de passe", recoverSub: "Choisissez un nouveau mot de passe.",
      newPassword: "Nouveau mot de passe", recoverSave: "Enregistrer", recoverCancel: "Annuler",
      recoverDone: "Mot de passe mis à jour.",
      needEmail: "Saisissez votre e-mail.", badEmail: "Cet e-mail semble incorrect.",
      useEmail: "Connectez-vous avec votre e-mail.", phoneOptional: "Téléphone (facultatif)",
      signInWithEmail: "Se connecter avec l'e-mail", showPassword: "Afficher le mot de passe", hidePassword: "Masquer le mot de passe",
      signSearch: "Rechercher un panneau…", signNoResults: "Aucun panneau trouvé.", goPractice: "Aller à l'entraînement",
      firstDataHint: "Lisez une leçon ou faites un exercice et votre préparation apparaîtra ici.",
      startLearning: "Commencer",
      statsFirstHint: "Pas encore de scores — commencez une leçon ou un exercice.",
      needIdentity: "Ajoutez un e-mail ou un téléphone.", checkEmail: "Vérifiez votre e-mail pour confirmer le compte.",
      authNetwork: "Pas d'internet ou serveur injoignable. Réessayez.",
      emailNotConfirmed: "Votre compte n'est pas encore confirmé. Vérifiez votre e-mail et cliquez sur le lien de confirmation.",
      authRateLimit: "Trop de tentatives. Patientez un instant puis réessayez.",
      authFailed: "Une erreur est survenue. Réessayez.",
      unlock: "Débloquer", unlocked: "Débloqué", reset: "Effacer toutes les données",
      resetConfirm: "Effacer tous les scores et données ? Action irréversible.",
      about: "À propos d'Inzira",
      disclaimer: "Inzira est un outil indépendant d'étude et d'examens blancs pour l'examen théorique de la conduite au Rwanda. Ce n'est pas l'examen officiel, elle ne délivre aucun permis de conduire (y compris le permis provisoire) et ne dispense pas de cours de conduite pratique. Elle n'est ni approuvée par la Police nationale du Rwanda (RNP) ni par le gouvernement rwandais.",
      install: "Installer sur le téléphone",
      installed: "Inzira est installée sur cet appareil.",
      ok: "OK", cancel: "Annuler", back: "Retour",
      noQuestions: "Aucune question disponible.",
      examIntro: "Ceci est un examen blanc : 20 questions, 20 minutes, pas de correction avant la fin. Ce n'est pas l'examen officiel.",
      startNow: "Commencer", topicAll: "Tout",
      lastExam: "Dernier examen", noExam: "Aucun examen",
      needMore: "Faites encore quelques examens pour une vision fiable.",
      weekGoal: "Objectif de la semaine",
      lessons: "Leçons", lessonsSub: "Lisez la loi, pas seulement les questions.",
      lesson: "Leçon", lessonsRead: "Leçons lues", articles: "Articles de loi",
      keyPoints: "À retenir", practiceTopic: "S'entraîner sur ce thème",
      nextLesson: "Leçon suivante", prevLesson: "Leçon précédente",
      contentRw: "Le texte de la leçon est en kinyarwanda.",
      signsCurated: "Fiches", signsExam: "Panneaux dans les questions",
      signsTabCards: "Fiches", signsTabExam: "Panneaux (questions)",
      correctAnswer: "Bonne réponse", readLesson: "Lire la leçon",
      lessonsProgress: "lues", backLessons: "Leçons",
      theme: "Apparence", themeAuto: "Suivre l'appareil", themeLight: "Clair", themeDark: "Sombre",
      nextStep: "À faire maintenant", nextFirst: "Passez votre premier examen blanc",
      nextWeak: "Continuez à étudier", nextMock: "Passez un examen blanc",
      nextReady: "Vous semblez prêt — passez un dernier examen blanc", nextContinue: "Continuer",
      welcome1Title: "Voici Inzira", welcome1Body: "Une application qui vous aide à faire des examens blancs pour préparer l'examen théorique du permis de conduire provisoire au Rwanda. Ce n'est pas un examen officiel organisé par la Police.",
      welcome2Title: "Comment ça marche", welcome2Body: "Passez un examen blanc, voyez vos erreurs, lisez la leçon, puis recommencez.",
      welcome3Title: "Ce qui est gratuit", welcome3Body: "10 questions, 2 leçons, 10 panneaux et un examen blanc. Le reste se débloque en payant.",
      welcomeStart: "Commencer à apprendre", welcomeSkip: "Passer", welcomeNext: "Continuer",
      pathTitle: "Parcours d'apprentissage", pathSub: "Lisez une leçon, puis entraînez-vous sur ses questions.",
      lawSays: "Ce que dit la loi", whatYouDo: "Ce que vous faites", example: "Exemple",
      lessonCovers: "Leçon à lire", topicCovers: "À savoir",
      trap: "Attention", whyWrong: "Ce qui n'a pas marché", readThis: "Lisez ceci",
      practiseRule: "S'entraîner sur cette règle",
      lockedLesson: "Se débloque après la leçon précédente", lockedSign: "Débloquer tous les panneaux",
      unlockMore: "Débloquer plus", freeNote: "Vous êtes sur le plan gratuit limité.",
      payTitle: "Débloquer toutes les questions", paySub: "394 questions, tous les panneaux et des examens blancs illimités.",
      payChoose: "Choisissez une durée",
      payUnlock: "Tout débloquer", payPerDay: "par jour", payPopular: "Le plus choisi",
      payHow: "Comment payer", payStepPay: "Envoyez", payStepPay2: "par MoMo.",
      payStepTxn: "Saisissez le numéro de transaction du SMS MoMo.",
      payStepWait: "Nous vérifions et validons rapidement (dans l'heure aux heures ouvrables).",
      payNumber: "Numéro MoMo", payCode: "Code MoMo Pay", payName: "Nom",
      payCopy: "Copier", payCopied: "Copié",
      payRef: "Votre code de paiement", payRefNote: "Ce code identifie votre paiement dans Inzira. Nous l'utilisons si nous devons vous contacter.",
      payPaid: "J'ai payé", payTxn: "Numéro de transaction (FT Id)", payTxnPh: "ex. 12345678901",
      payTxnHint: "Utilisez le « FT Id » du SMS MoMo (10–11 chiffres). N'utilisez pas l'« ET Id » qui commence par CMZ.",
      payAmtSent: "Montant envoyé (RWF)",
      payPhone: "Téléphone utilisé", payPhonePh: "07xx xxx xxx", paySend: "Envoyer",
      payNeedTxn: "Saisissez le FT Id du SMS MoMo.", payNeedAmt: "Saisissez le montant envoyé.", payBusy: "Patientez...",
      payPending: "Paiement reçu", payPendingSub: "Nous allons le valider bientôt. Vous pouvez continuer à étudier.",
      payApproved: "Validé", payRejected: "Refusé", payPendingTag: "En attente",
      payRejectedSub: "Vérifiez le numéro de transaction et renvoyez.",
      payUntil: "Tout est débloqué jusqu'au", payDaysLeft: "jours restants",
      paySignIn: "Connectez-vous avant de payer", paySignInSub: "Le paiement est lié à votre compte, l'accès vous suit sur vos appareils.",
      payGoAccount: "Aller au compte", payOffline: "Pas d'internet. Une connexion est nécessaire pour envoyer un paiement.",
      payMine: "Mes paiements", payNone: "Aucun paiement.",
      payRenew: "Ajouter du temps", payErr: "Cela n'a pas fonctionné. Réessayez.", refreshAccess: "Actualiser l'accès", premiumNeedOnline: "Connectez-vous une fois pour télécharger votre contenu premium.", premiumPendingTitle: "Votre forfait est actif", premiumPendingBody: "Votre abonnement est actif, mais le contenu premium n'est pas encore chargé. Réessayez ou rouvrez l'application.", premiumReload: "Rouvrir l'application",
      adminTitle: "Administration", adminSub: "Gérez les paiements, les apprenants et la bibliothèque.",
      adminEmpty: "Aucun paiement en attente.", adminApprove: "Valider", adminReject: "Refuser",
      adminDone: "Validé. Accès prolongé.", adminRejected: "Refusé.",
      adminLess: "Montant inférieur au prix",
      verifyTitle: "Vérifier un SMS MoMo", verifySub: "Copiez le SMS reçu sur le téléphone qui encaisse, et collez-le ici. Nous comparons le FT Id et les montants avec les demandes en attente.",
      verifyPh: "Collez le SMS complet ici…", verifyBtn: "Vérifier", verifyClear: "Effacer",
      verifyNeedInput: "Collez d'abord le SMS.",
      verifyNoFt: "Aucun FT Id dans ce SMS.",
      verifyOk: "Correspond", verifyOkSub: "Le FT Id et le montant correspondent à une demande réelle.",
      verifyAmount: "FT Id trouvé, mais le montant ne correspond pas", verifyAmountSub: "Ce SMS ne correspond pas à la demande. Ne validez pas.",
      verifyNone: "Aucune demande ne porte ce FT Id", verifyNoneSub: "Si une demande a le même montant, vérifiez-la ci-dessous — l'apprenant a peut-être mal saisi le FT Id.",
      verifyParsed: "Trouvé",
      adminPending: "En attente", adminHistory: "Historique", adminNeedAdmin: "Cette page est réservée aux administrateurs.",
      adminConsole: "Console d'administration", adminOverview: "Vue d'ensemble", adminPayments: "Paiements",
      adminLearners: "Apprenants", adminContent: "Bibliothèque", adminSystem: "Système",
      adminRefresh: "Actualiser", adminWho: "Connecté",
      adminKpiPending: "Paiements en attente", adminKpiRevenue: "Revenus validés",
      adminKpiLearners: "Apprenants", adminKpiCoverage: "Questions avec leçon",
      adminThisMonth: "ce mois", adminNeedsAttention: "À traiter",
      adminRecent: "Paiements récents", adminNoPending: "Aucun paiement en attente.",
      adminSearch: "Rechercher", adminAll: "Tous", adminExport: "Exporter CSV",
      adminTotal: "Total", adminFull: "Payant", adminFree: "Gratuit",
      adminSchools: "Écoles", adminName: "Nom", adminPhone: "Téléphone",
      adminPlan: "Formule", adminExpires: "Expire", adminSchool: "École",
      adminRole: "Rôle", adminJoined: "Inscrit", adminNoLearners: "Aucun apprenant trouvé.",
      adminDirectoryLocked: "L'annuaire des apprenants nécessite la politique admin (profiles_select_admin).",
      adminSignInFirst: "Connectez-vous en administrateur pour charger les données.",
      adminContentInventory: "Bibliothèque", adminQuestions: "Questions", adminImages: "Images",
      adminLessons: "Leçons", adminSigns: "Panneaux", adminMocks: "Examens",
      adminLinkCoverage: "Liens question vers leçon", adminLinked: "Liés",
      adminUnlinked: "Restants", adminNeeds: "Requis", adminNeedBlocks: "Nouveaux blocs",
      adminNeedCatalogue: "Panneaux sans photo", adminNeedInstructor: "Instructeur",
      adminReviewerNote: "L'outil de revue est dans le dépôt uniquement (tools/link-review.html).",
      adminSystemTitle: "Système", adminVersion: "Version", adminCache: "Cache",
      adminCloud: "Cloud", adminOnline: "En ligne", adminSignedIn: "Connecté comme",
      adminStorage: "Stockage utilisé", adminDataLive: "Données en direct du cloud",
      adminDataLocal: "Pas de session cloud ou pas de compte",
      adminOverviewSub: "Paiements, apprenants et bibliothèque au même endroit.",
      adminPaymentsSub: "Vérifiez le SMS MoMo, validez ou refusez une demande.",
      adminLearnersSub: "Apprenants, formules et écoles.",
      adminContentSub: "Contenu de la bibliothèque et liens question → leçon.",
      adminSystemSub: "Version, cache, cloud et sécurité.",
      adminRefreshDone: "Actualisé.",
      adminOffline: "Hors ligne",
      adminOfflineNote: "Hors ligne ou déconnecté : paiements et apprenants indisponibles.",
      adminNoMatch: "Aucun résultat.",
      adminAllClear: "Rien à traiter.",
      adminWorkQueue: "À traiter", adminMorePending: "Voir tous les paiements en attente",
      adminWorkSchoolsSub: "Écoles avec paiements en attente.",
      adminWorkSupportSub: "Conversations en attente de réponse.",
      adminWorkQuestionsSub: "Corrections ou supports en attente d'approbation.",
      adminAmount: "Montant", adminDate: "Date", adminStatus: "Statut",
      adminActions: "Actions", adminLearner: "Apprenant", adminRejectShort: "Refuser",
      adminSearchLearners: "Rechercher nom, téléphone ou école...",
      adminSearchPayments: "Rechercher FT Id, téléphone ou réf...",
      adminExportLearners: "Exporter apprenants (CSV)", adminExportPayments: "Exporter paiements (CSV)",
      adminExpired: "Expiré", adminOpen: "Ouvrir", adminLive: "En direct", adminLocal: "Cet appareil",
      adminLinkBreakdown: "Questions par leçon",
      adminLinkNote: "Le lien permet à une mauvaise réponse d'ouvrir l'article exact.",
      adminNeedsNote: "Les questions restantes sont triées par l'instructeur avec l'outil du dépôt (tools/).",
      adminSecurityNote: "L'accès admin est appliqué par Supabase RLS. Validez seulement après vérification du SMS MoMo.",
      adminLastRefresh: "Actualisé", adminNotLoaded: "Non chargé", adminUpdated: "Date du paquet",
      adminUnlinkedPictures: "Images sans leçon",
      adminFreeLearners: "Apprenants gratuits", adminPaidLearners: "Apprenants payants",
      adminPaidShort: "Payant",
      adminPendingValue: "Montant en attente",
      adminSchoolNew: "Nouvelle école", adminSchoolProfile: "Profil de l'école",
      adminSchoolMembers: "Personnel de l'école", adminSchoolPayments: "Paiements de l'école",
      adminSchoolReviews: "Avis", adminSchoolSeats: "Places", adminSchoolStarts: "Début",
      adminSchoolContacts: "Contacts", adminSchoolNotes: "Notes",
      adminSchoolSave: "Enregistrer", adminSchoolCreated: "École créée.",
      adminSchoolUpdated: "École mise à jour.", adminSchoolNoData: "Aucune école.",
      adminSchoolBridgeNote: "Le code école est le code d'adhésion. Les apprenants demandent une place avec ce code et le propriétaire approuve ; le modifier concerne les nouvelles demandes.",
      adminSchoolCode: "Code école", adminCancel: "Annuler",
      adminMemberAdd: "Ajouter un membre", adminMemberRole: "Rôle",
      adminMemberSeat: "N° de place", adminMemberRevoke: "Révoquer",
      adminMemberSaved: "Membre enregistré.", adminMemberOnlyStaff: "Rôles du personnel scolaire : propriétaire ou moniteur uniquement.",
      adminMemberChoose: "Choisir un utilisateur",
      adminRoleOwner: "Propriétaire", adminRoleInstructor: "Moniteur",
      adminPayCreate: "Enregistrer un paiement", adminPaySeats: "Places",
      adminPayMethod: "Méthode", adminPayRef: "Réf", adminPaySaved: "Paiement enregistré.",
      adminPayApproved: "Paiement validé.", adminPayRejected: "Paiement refusé.",
      adminReviewCreate: "Enregistrer un avis", adminReviewRating: "Note (1-5)",
      adminReviewBody: "Avis", adminReviewPublishName: "Publier le nom",
      adminReviewPeriod: "Période", adminReviewPublish: "Publier", adminReviewHide: "Masquer",
      adminReviewPending: "En attente", adminReviewPublished: "Publié", adminReviewHidden: "Masqué",
      adminReviewSaved: "Avis enregistré.",
      adminKpiSchools: "Écoles", adminKpiSchoolPending: "Paiements d'école en attente",
      adminKpiSeats: "Places d'école", adminSearchSchools: "Rechercher une école...",
      adminStatusPilot: "Pilote", adminStatusActive: "Actif", adminStatusSuspended: "Suspendu", adminStatusExpired: "Expiré",
      adminExportSchools: "Exporter les écoles (CSV)", adminExportSchoolPayments: "Exporter les paiements d'école (CSV)",
      adminExportSchoolReviews: "Exporter les avis (CSV)",
      adminInsights: "Analytique",
      adminInsEvents: "Événements", adminInsUsers: "Utilisateurs", adminInsPaid: "Payants", adminInsPassed: "Réussites",
      adminInsFunnel: "Tunnel d'activation", adminInsWindow: "Jours",
      adminInSignup: "Inscription", adminInLesson: "Leçon ouverte", adminInMock: "Examen blanc", adminInPass: "Réussi", adminInPay: "Paiement commencé",
      adminInsDaily: "Activité quotidienne", adminInsByEvent: "Événements principaux", adminInsNoData: "Pas encore de données",
      adminInsPrivacy: "Ces métriques ne contiennent aucun nom, téléphone ou e-mail ; ce sont des comptages d'événements.",
      adminRoleAdmin: "Admin",
      schoolTitle: "Mon école", schoolAttributed: "Apprenants rattachés à l'école",
      schoolActive7: "Actifs ces 7 derniers jours", schoolUnverifiedShort: "Non vérifié",
      schoolUnverifiedNotice: "Ces chiffres viennent du code école et des données synchronisées par l'apprenant. Ils ne sont pas des adhésions vérifiées et n'identifient jamais un apprenant.",
      schoolPhase3Note: "La liste et les indicateurs ne montrent que les apprenants vérifiés utilisant une place scolaire. Les résultats couvrent l'activité postérieure à l'approbation de la place ; les chiffres inférieurs à 5 sont masqués.",
      schoolPaymentsReadOnly: "Lecture seule. La validation se fait dans la console d'administration Inzira.",
      schoolReviewSubmit: "Envoyer l'avis",
      schoolReviewMonthly: "Un avis par mois ; il doit être approuvé par Inzira.",
      schoolReviewDone: "Avis envoyé.", schoolFewerThan5: "Moins de 5",
      schoolNotStaff: "Vous n'êtes pas membre du personnel",
      schoolNotStaffSub: "Cette page est réservée au propriétaire ou à un moniteur de l'école.",
      schoolVerified: "Vérifié", schoolVerifiedLearners: "Apprenants vérifiés", schoolRoster: "Liste des apprenants", schoolRequests: "Demandes d'adhésion",
      schoolNoLearners: "Aucun apprenant vérifié pour l'instant.", schoolNoRequests: "Aucune demande en attente.",
      schoolApprove: "Approuver", schoolApproved: "Approuvé.", schoolRevoke: "Retirer", schoolRevoked: "Retiré.",
      schoolSeat: "Place", schoolLastActive: "Dernière activité",
      schoolLastMock: "Dernier examen",
      schoolDecline: "Refuser",
      schoolDeclined: "Demande refusée.",
      schoolDeclineConfirmTitle: "Refuser la demande ?",
      schoolDeclineConfirmBody: "Cet apprenant ne rejoindra pas l'école. Il pourra envoyer une nouvelle demande plus tard.",
      schoolRemoveConfirmTitle: "Retirer l'apprenant ?",
      schoolRemoveConfirmBody: "Il sera retiré de l'école, sa place sera libérée et il devra soumettre une nouvelle demande et recevoir une approbation pour revenir.",
      schoolJoinSeesTitle: "Ce que votre école verra",
      schoolJoinSeesBody: "Après l'approbation de votre demande par le propriétaire, le propriétaire et les moniteurs de votre école verront votre nom affiché, votre numéro de place, vos scores d'examens blancs, vos sujets faibles, votre préparation et votre activité récente — uniquement à partir de la date d'approbation de votre place. Ils ne verront pas votre téléphone, votre e-mail, votre mot de passe, vos paiements, vos réponses brutes ni votre activité antérieure à votre adhésion.",
      schoolSeesNote: "Seule l'activité postérieure à l'approbation de votre place est partagée. Quitter ou être retiré met fin à l'accès de l'école et libère la place.",
      schoolLeave: "Quitter l'école",
      schoolLeaveConfirmTitle: "Quitter la place scolaire ?",
      schoolLeaveConfirmBody: "Votre place sera libérée, votre école ne verra plus vos résultats d'apprentissage, et revenir exigera de soumettre une nouvelle demande et de recevoir une approbation. Vous pouvez continuer à utiliser Inzira gratuitement ou avec une formule personnelle.",
      schoolLeft: "Vous avez quitté la place scolaire.",
      schoolLicenceInactiveTitle: "Licence de l'école inactive",
      schoolLicenceInactiveLearner: "La licence de votre école est suspendue ou expirée. Votre accès via l'école est en pause et l'école ne peut plus voir vos résultats jusqu'à ce que la licence soit active.",
      schoolLicenceInactiveStaff: "La licence de l'école est suspendue ou expirée. La liste des apprenants, les demandes d'adhésion et les résultats sont masqués jusqu'à ce que la licence soit active.",
      tourReplayTitle: "Visite guidée",
      tourReplaySub: "Découvrez où se trouvent les choses dans Inzira pour votre compte.",
      tourSkip: "Passer",
      tourBack: "Retour",
      tourNext: "Suivant",
      tourDone: "Terminer",
      tourStart: "Montrez-moi",
      tourOfflineNote: "Impossible de confirmer un rôle d'école hors ligne ; voici la visite de l'apprenant.",
      tourOpenHelp: "Ouvrir Aide",
      tourOptionalLearner: "Voir les bases de l'apprenant",
      tourRoleAdmin: "Administration Inzira",
      tourRoleOwner: "Propriétaire d'école",
      tourRoleInstructor: "Moniteur",
      tourRoleLearner: "Apprenant",
      tourAllSetTitle: "Tout est prêt",
      tourAllSetLearnerB: "Commencez par votre prochaine leçon ou un examen blanc. Rejouez cette visite à tout moment depuis <b>Aide</b> ou <b>Réglages</b>. Si vous attendiez un écran de personnel scolaire, un admin Inzira doit lier votre compte à une école — utilisez <b>Aide → Support</b>.",
      tourAllSetStaffB: "Rejouez cette visite à tout moment depuis <b>Aide</b> ou <b>Réglages</b>. Si <b>Mon école</b> manque ou affiche le formulaire d'adhésion, votre compte n'est pas encore lié à une école : demandez à un admin Inzira de le lier via <b>Réglages → Aide → Support</b>. La console admin est réservée au personnel Inzira.",
      tourAllSetAdminB: "Rejouez cette visite à tout moment depuis <b>Aide</b> ou <b>Réglages</b>. Si la console admin manque, votre compte n'a pas l'autorisation admin Inzira — utilisez <b>Aide → Support</b>. Si vous êtes aussi lié à une école, <b>Mon école</b> est un espace distinct.",
      tourLearnWelcomeT: "Bienvenue sur Inzira",
      tourLearnWelcomeB: "Une visite rapide pour étudier le code de la route et les panneaux, s'entraîner et faire des examens blancs afin de préparer l'examen théorique du permis de conduire provisoire. <b>Inzira n'est pas un examen officiel organisé par la Police.</b>",
      tourLearnNavT: "Naviguer",
      tourLearnNavB: "Utilisez ce menu pour ouvrir <b>Apprendre</b>, <b>Examens</b>, <b>Panneaux</b> et <b>Stats</b>. <b>Mon école</b> et <b>Administration</b> n'apparaissent que si votre compte y a accès.",
      tourLearnHomeT: "Votre prochaine étape",
      tourLearnHomeB: "Cette carte choisit ce qu'il faut étudier ou pratiquer ensuite. Appuyez sur le bouton jaune pour commencer directement.",
      tourLearnPracticeT: "Leçons et entraînement",
      tourLearnPracticeB: "Ouvrez une leçon pour lire la règle avec des exemples, ou choisissez un thème ci-dessous. Les réponses d'entraînement sont corrigées immédiatement.",
      tourLearnMocksT: "Examens blancs",
      tourLearnMocksB: "Commencez par l'<b>examen blanc 01</b>, gratuit à essayer. Chaque examen blanc comporte <b>20 questions en 20 minutes</b> ; la <b>note de passage est 12/20</b>. Les questions et les réponses changent à chaque essai.",
      tourLearnStatsT: "Suivre vos progrès",
      tourLearnStatsB: "Votre préparation, vos scores, vos thèmes faibles et vos derniers essais apparaissent ici après vos entraînements et examens blancs.",
      tourOfflineSchoolT: "L'école nécessite Internet",
      tourOfflineSchoolB: "Connectez-vous à Internet et identifiez-vous pour rejoindre une école ou voir votre place. Les leçons, entraînements et examens blancs fonctionnent hors ligne.",
      tourLearnJoinT: "Rejoindre votre école",
      tourLearnJoinB: "Vous avez un code d'école ? Saisissez-le ici pour demander une place. Votre école ne voit <b>rien</b> avant l'approbation du propriétaire ; après approbation, vous voyez ce qu'elle voit et pouvez partir à tout moment.",
      tourLearnPendingT: "Votre demande de place est en attente",
      tourLearnPendingB: "Votre demande est envoyée mais pas encore approuvée. Jusqu'à l'approbation du propriétaire, vous n'avez pas d'accès école et l'école ne voit <b>aucune information</b> sur vous.",
      tourLearnActiveT: "Votre place scolaire est active",
      tourLearnActiveB: "Votre école voit votre nom, vos scores d'examens blancs, vos thèmes faibles et votre activité récente à partir de l'approbation — <b>jamais votre téléphone ni votre e-mail</b>. Vous pouvez quitter la place à tout moment depuis ici.",
      tourLearnPausedT: "Place active, visibilité de l'école en pause",
      tourLearnPausedB: "La licence de votre école est suspendue ou expirée, l'école ne voit donc <b>aucune donnée d'apprenant</b> pour le moment. Dès que la licence est active, la visibilité reprend automatiquement.",
      tourOwnerWelcomeT: "Bienvenue dans l'espace de votre école",
      tourOwnerWelcomeB: "Une visite rapide de <b>Mon école</b> : apprenants, demandes, liste et avis.",
      tourOwnerTabsT: "L'espace de votre école",
      tourOwnerTabsB: "Passez entre <b>Vue d'ensemble</b>, <b>Liste des apprenants</b>, <b>Demandes d'adhésion</b>, <b>Paiements de l'école</b> et <b>Avis</b> ici. Seul le propriétaire peut approuver les demandes, retirer des apprenants, voir les paiements ou envoyer des avis.",
      tourOwnerOverviewT: "Places et apprenants vérifiés",
      tourOwnerOverviewB: "Ces chiffres viennent des places actives de votre école. Si la licence est suspendue ou expirée, les données des apprenants restent masquées jusqu'à sa réactivation.",
      tourOwnerRequestsT: "Approuver ou refuser les demandes",
      tourOwnerRequestsB: "Ouvrez <b>Demandes d'adhésion</b> pour approuver ou refuser des apprenants. L'approbation attribue une place et rend leur activité visible à partir de ce jour ; avant cela, l'école ne voit rien.",
      tourOwnerPaymentsT: "Paiements et avis",
      tourOwnerPaymentsB: "Les paiements de l'école sont en lecture seule ici ; un admin Inzira les confirme. Vous pouvez envoyer un avis d'école par mois depuis <b>Avis</b>.",
      tourRosterT: "Liste des apprenants",
      tourRosterB: "La liste ne contient que les apprenants vérifiés. Ouvrez-en un pour voir ses scores d'examens blancs, ses thèmes faibles et son activité récente afin d'aider l'enseignement — <b>jamais de téléphone ni d'e-mail</b>.",
      tourInstWelcomeT: "Bienvenue dans l'espace de votre école",
      tourInstWelcomeB: "Une visite rapide de ce que les moniteurs voient et peuvent faire.",
      tourInstTabsT: "Les onglets de l'école",
      tourInstTabsB: "Les moniteurs voient seulement <b>Vue d'ensemble</b> et <b>Liste des apprenants</b>. Les demandes, paiements et avis sont réservés au propriétaire et restent masqués.",
      tourInstOverviewT: "Vue d'ensemble",
      tourInstOverviewB: "Places et apprenants vérifiés de votre école. Les données des apprenants restent masquées si la licence de l'école est suspendue ou expirée.",
      tourAdminWelcomeT: "Bienvenue dans la console admin",
      tourAdminWelcomeB: "Une visite rapide des outils d'administration Inzira. Cette console est réservée au <b>personnel Inzira</b>.",
      tourAdminTabsT: "Outils d'administration",
      tourAdminTabsB: "Passez entre <b>Vue d'ensemble</b>, <b>Paiements</b>, <b>Écoles</b>, <b>Support</b>, <b>Questions</b>, <b>Bibliothèque</b>, <b>Apprenants</b> et plus depuis cette barre.",
      tourAdminSchoolsT: "Écoles",
      tourAdminSchoolsB: "Créez et gérez ici les écoles, places, licences, personnel scolaire, paiements et avis.",
      tourAdminPaymentsT: "Paiements",
      tourAdminPaymentsB: "Les paiements des apprenants attendent validation ici. <b>Apprenants</b> liste les comptes utilisateurs.",
      tourAdminQuestionsT: "Questions et bibliothèque",
      tourAdminQuestionsB: "<b>Questions</b> gère la banque de questions et les corrections ; <b>Bibliothèque</b> gère les leçons, panneaux et l'aide.",

      schoolBand: "Préparation", schoolBandNoData: "Pas de données", schoolBandAtRisk: "À risque",
      schoolBandInsufficient: "Preuves insuffisantes", schoolBandBorderline: "Limite", schoolBandReady: "Prêt",
      schoolWeakTopics: "Sujets faibles", schoolNone: "Aucun",
      schoolReportUnverified: "D'après les examens enregistrés (score auto-déclaré)",
      schoolRosterNote: "Seuls les apprenants vérifiés utilisant une place scolaire apparaissent ici. Les résultats ne couvrent que l'activité postérieure à l'approbation de la place. Aucun numéro de téléphone.",
      schoolRequestsNote: "Approuver attribue une place et commence le partage des résultats de l'apprenant avec l'école. Aucune coordonnée n'est affichée.",
      schoolWorkRequestsSub: "Apprenants demandant à rejoindre l'école.",
      schoolWorkPaymentsSub: "En attente d'approbation de l'admin.",
      schoolWorkReviewSub: "Aucun avis pour cette période.",
      schoolJoinTitle: "Rejoindre une école", schoolJoin: "Envoyer la demande", schoolCode: "Code de l'école",
      schoolJoinNote: "Saisissez le code fourni par votre enseignant ou le bureau de l'école.",
      schoolJoinSent: "Demande envoyée.", schoolJoinErr: "Échec. Vérifiez le code.",
      schoolCancel: "Annuler la demande", schoolCancelled: "Demande annulée.",
      schoolPendingNote: "Votre demande est envoyée. Attendez la vérification de l'école.",
      schoolSeesTitle: "Ce que votre école voit",
      schoolOfflineTitle: "Pas de connexion", schoolOfflineSub: "Les fonctions scolaires nécessitent le réseau.",
      schoolSearchLearners: "Rechercher des apprenants…", schoolNoMatch: "Aucun apprenant trouvé.",
      schoolLearnerPeriod: "Période : depuis l'approbation de la place. D'après les examens enregistrés.",
      schoolLearnerSupport: "À utiliser pour aider l'apprenant, pas pour le classer.",
      helpTitle: "Aide", helpSub: "Questions fréquentes et réponses.", helpOpen: "Ouvrir l'aide",
      privacyTitle: "Politique de confidentialité", privacySub: "Données stockées, qui peut les voir et comment les supprimer.",
      adPrivacyOptions: "Choix de confidentialité publicitaire", adPrivacySub: "Modifier vos choix de confidentialité publicitaire.",
      iremboEntryTitle: "S'inscrire à l'examen théorique sur Irembo",
      iremboEntrySub: "Inzira utilise un automate ; vous payez séparément les frais Inzira et les frais officiels Irembo.",
      iremboTitle: "Services Irembo",
      iremboSub: "Inzira soumet votre demande sur Irembo grâce à un automate. Vous payez les frais officiels Irembo sur Irembo et les frais de service Inzira dans Inzira. Inzira n'est ni Irembo ni la Police et ne garantit ni place ni réussite.",
      iremboSignIn: "Connectez-vous à votre compte pour utiliser les services Irembo.",
      iremboOffline: "Vous avez besoin d'internet pour consulter ou envoyer une demande.",
      iremboOfficialTitle: "Frais officiels Irembo",
      iremboOfficialBody: "Les frais officiels Irembo se paient sur Irembo, pas à Inzira. Inzira n'est ni Irembo ni la Police et ne garantit ni place ni réussite.",
      iremboFeeTitle: "Frais de service Inzira",
      iremboFeeBody: "Ces frais sont payés à Inzira pour soumettre votre demande sur Irembo grâce à l'automate. Ils sont distincts des frais officiels Irembo.",
      iremboNewTitle: "Commencer une demande",
      iremboNewSub: "Remplissez les informations demandées. L'automate d'Inzira les utilise pour soumettre votre demande sur Irembo. Payez les frais de service Inzira ici ; payez les frais officiels Irembo sur Irembo.",
      iremboLangLabel: "Langue de l'examen",
      iremboModeLabel: "Mode d'examen",
      iremboModeComputer: "Sur ordinateur",
      iremboModePaper: "Sur papier",
      iremboDistrict: "District souhaité",
      iremboDistrictPh: "ex. Gasabo",
      iremboCenter: "Centre souhaité (facultatif)",
      iremboCenterPh: "ex. Busanza",
      iremboDate: "Date souhaitée",
      iremboTime: "Moment souhaité (facultatif)",
      iremboTimeAny: "N'importe quand",
      iremboTimeMorning: "Matin",
      iremboTimeAfternoon: "Après-midi",
      iremboAltDate: "Autre date (facultatif)",
      iremboPhone: "Téléphone (doit être lié à votre demande Irembo)",
      iremboEmail: "E-mail (facultatif)",
      iremboNotes: "Remarques (facultatif)",
      iremboNationalId: "Numéro de carte d'identité (16 chiffres)",
      iremboNationalIdHint: "Utilisé uniquement par l'automate sécurisé d'Inzira pour soumettre votre demande Irembo ; effacé une fois terminé ou refusé.",
      iremboIdCleared: "Effacé",
      iremboPayTitle: "Payer les frais de service Inzira",
      iremboAckLabel: "Je comprends qu'Inzira n'est ni Irembo ni la Police ; que les frais officiels Irembo sont de {official} et que je les paierai sur Irembo ; que {service} correspondent uniquement aux frais de service d'Inzira ; qu'Inzira peut utiliser mes informations (y compris mon numéro de carte d'identité) dans son automate pour soumettre ma demande sur Irembo ; et que je n'enverrai ni mot de passe ou OTP Irembo, ni photo de carte d'identité, ni certificat de vaccination.",
      iremboSubmit: "Envoyer la demande",
      iremboSending: "Envoi...",
      iremboSent: "Demande reçue. Un admin vérifiera les frais de service Inzira ; la soumission automatique sur Irembo commencera après confirmation.",
      iremboRetry: "Réessayer",
      iremboErr: "Impossible d'envoyer la demande. Vérifiez internet ou le FT Id (il a peut-être déjà été utilisé).",
      iremboFillAll: "Remplissez tous les champs obligatoires (date non passée, téléphone, FT Id et numéro de carte d'identité de 16 chiffres si requis).",
      iremboRef: "Code de demande",
      iremboStatusPending: "Paiement en attente de vérification",
      iremboStatusInProgress: "Confirmé — traitement en cours",
      iremboStatusCompleted: "Terminé",
      iremboStatusRejected: "Refusé",
      iremboAdminNote: "Message de l'admin",
      iremboHistory: "Historique des demandes",
      iremboNone: "Aucune demande.",
      iremboOpenNote: "Vous avez une demande en cours ; vous ne pouvez pas en commencer une autre pour l'instant. Suivez l'avancement ci-dessous.",
      iremboService: "Service",
      iremboServicesTitle: "Services Irembo",
      iremboStart: "Commencer",
      iremboComingSoon: "Bientôt disponible",
      iremboBackServices: "Tous les services",
      iremboOfficialFee: "Frais officiels Irembo",
      iremboServiceFee: "Frais de service Inzira",
      iremboPayOnIrembo: "Payés sur Irembo",
      iremboPayInInzira: "Payés dans Inzira",
      iremboFeeSplitNote: "Deux frais distincts : les frais Irembo se paient sur Irembo ; les frais Inzira se paient ici.",
      iremboAutomationTitle: "État de l'automatisation",
      iremboJobQueued: "En file — le traitement va commencer.",
      iremboJobClaimed: "Démarrage...",
      iremboJobRunning: "Inzira soumet votre demande sur Irembo.",
      iremboJobAwaitingPayment: "Votre demande a été soumise à Irembo. Payez les frais officiels Irembo avec la référence ci-dessous.",
      iremboJobAwaitingLearner: "Cette demande nécessite des informations supplémentaires. Contactez l'assistance.",
      iremboJobFailed: "L'automatisation n'a pas pu terminer cette demande. L'assistance va suivre.",
      iremboJobCompleted: "Terminé.",
      iremboJobCancelled: "Annulé.",
      iremboJobAttempts: "Tentatives",
      iremboBillingRef: "Référence de paiement Irembo",
      iremboPaymentNote: "Après votre paiement sur Irembo, un admin confirmera la fin.",
      iremboRefresh: "Actualiser",
      iremboNoServices: "Aucun service disponible.",
      adminIremboRetryJob: "Relancer l'automatisation",
      adminIremboRequeued: "Demande remise en file.",
      adminIremboJob: "Automatisation",
      iremboAdapterAutomation: "Automatisation (sélecteurs)",
      iremboAdapterApi: "API officielle Irembo",
      iremboAdapterHandoff: "L'apprenant s'inscrit directement sur Irembo",
      adminIrembo: "Irembo",
      adminIremboSub: "Vérifiez les frais de service et suivez la soumission automatique. L'apprenant n'a pas besoin d'un admin pour saisir ses informations sur Irembo.",
      adminIremboEmpty: "Aucune demande.",
      adminIremboConfirm: "Confirmer et démarrer",
      adminIremboComplete: "Marquer terminé",
      adminIremboReject: "Refuser",
      adminIremboNotePh: "Message à l'apprenant (facultatif ; obligatoire en cas de refus)",
      adminIremboNoteRequired: "Écrivez un message avant de refuser une demande.",
      adminIremboUpdated: "Demande mise à jour.",
      adminIremboSafety: "Confirmez uniquement les frais de service Inzira. Ne demandez jamais de mot de passe ou OTP Irembo, de photo de carte d'identité ni de certificat de vaccination. L'automate utilise le numéro de carte d'identité uniquement pour soumettre la demande Irembo ; il est effacé automatiquement lorsque vous terminez ou refusez la demande. Les frais officiels Irembo sont payés par l'apprenant sur Irembo.",
      communityTitle: "Communauté et application",
      waHomeTitle: "Rejoignez la communauté Inzira",
      waHomeSub: "Posez vos questions et partagez des conseils avec d'autres apprenants.",
      waSettingsSub: "Groupe communautaire WhatsApp : questions, conseils et actualités.",
      androidTitle: "Application Android",
      androidSub: "Téléchargez l'APK Inzira et étudiez hors ligne.",
      navCommunity: "Communauté (WhatsApp)",
      navAndroid: "Application Android",
      faqSearch: "Rechercher dans l'aide…", faqNoResults: "Aucune réponse trouvée.", faqEmpty: "Aucun article d'aide pour l'instant.", faqEmptySub: "Ils apparaîtront bientôt.",
      faqCat_general: "Général", faqCat_learning: "Apprentissage", faqCat_exams: "Examens", faqCat_payments: "Paiements", faqCat_account: "Compte", faqCat_schools: "Écoles",
      adminHelp: "Aide (FAQ)", faqTitle: "Titre", faqCategory: "Catégorie", faqStatus: "Statut", faqSort: "Ordre",
      faqTitleRw: "Titre (RW)", faqTitleEn: "Titre (EN)", faqTitleFr: "Titre (FR)",
      faqBodyRw: "Réponse (RW)", faqBodyEn: "Réponse (EN)", faqBodyFr: "Réponse (FR)",
      faqDraft: "Brouillon", faqPublished: "Publié", faqEdit: "Modifier", faqNew: "Nouveau",
      faqSave: "Enregistrer", faqDelete: "Supprimer", faqDeleteConfirm: "Supprimer cet article ?", faqNeedRw: "Le titre et la réponse en kinyarwanda sont requis.",
      faqSaved: "Enregistré.", faqReviewNote: "Les réponses sur les paiements, examens et aspects juridiques doivent être relues avant publication.",
      faqAdminNote: "Les articles ne sont visibles par les apprenants que lorsqu'ils sont publiés.", cancel: "Annuler",
      notifTitle: "Notifications", notifSub: "Vos messages et alertes.", notifEmpty: "Aucune notification pour l'instant.", notifEmptySub: "Les messages apparaîtront ici.",
      notifMarkAll: "Tout marquer comme lu", notifSignIn: "Connectez-vous pour voir les notifications", notifSignInSub: "Les notifications sont liées à votre compte.",
      adminNotifications: "Notifications", notifSendTitle: "Envoyer une notification", notifUserId: "Compte (ID, vide = tous)",
      notifUserIdPh: "UUID utilisateur, ou vide pour tous", notifSend: "Envoyer", notifSendNote: "In-app uniquement ; pas de push, e-mail ni SMS.",
      notifRecent: "Envoyées récemment", notifReads: "Lectures", notifToOne: "Un utilisateur", notifBroadcast: "Tous",
      notifNeedTitle: "Le titre en kinyarwanda est requis.", notifBroadcastConfirm: "Envoyer à tous ?", notifSent: "Envoyé.",
      receiptsTitle: "Reçus", receiptsSub: "Reçus de vos paiements.", receiptsOpen: "Voir les reçus",
      receiptDownload: "Télécharger", receiptNone: "Aucun reçu pour l'instant.", receiptNoneSub: "Ils apparaîtront ici après un paiement.",
      receiptNote: "Les reçus proviennent uniquement de paiements vérifiés ; les non vérifiés affichent leur statut.",
      receiptNo: "Numéro de reçu", receiptDate: "Date", receiptPlan: "Formule", receiptAmount: "Montant",
      receiptMethod: "Méthode", receiptRef: "Référence", receiptTxn: "FT Id",
      receiptPaid: "Payé", receiptPending: "En attente de vérification", receiptRejected: "Rejeté",
      receiptDoc: "Reçu de paiement", receiptFoot: "Ceci est un reçu Inzira, pas un document officiel.",
      receiptSignIn: "Connectez-vous pour voir les reçus", receiptSignInSub: "Les reçus sont liés à votre compte.",
      renewalTitle: "Abonnement", renewalSub: "Votre formule et son renouvellement.", renewalOpen: "Voir l'abonnement",
      renewalStatus: "Statut", renewalActive: "Actif", renewalExpired: "Expiré", renewalFree: "Gratuit",
      renewalPlan: "Formule", renewalEnds: "Fin", renewalDaysLeft: "Jours restants",
      renewalManual: "Le renouvellement est manuel : envoyez le paiement et un administrateur le vérifie. Aucun renouvellement automatique.",
      renewalRenew: "Renouveler", renewalHistory: "Paiements précédents",
      renewalEndingMsg: "Votre formule se termine dans {n} jour(s). Renouvelez pour garder l'accès.",
      renewalEndedMsg: "Votre formule a expiré. Renouvelez pour continuer à utiliser Inzira.",
      supportTitle: "Assistance", supportSub: "Écrivez à l'équipe Inzira (asynchrone).", supportNew: "Nouvelle conversation", supportCategory: "Catégorie", supportSubject: "Objet", supportBody: "Message", supportSend: "Envoyer",
      supportEmpty: "Aucune conversation.", supportEmptySub: "Commencez ci-dessus.", supportOpen: "Contacter l'assistance", supportMine: "Mes conversations",
      supportReply: "Répondre", supportReplyPh: "Écrire un message…", supportStatusOpen: "Ouverte", supportStatusResolved: "Résolue",
      supportAsyncNote: "Boîte asynchrone ; l'équipe répond pendant les heures ouvrables.", supportSignIn: "Connectez-vous pour contacter l'assistance", supportSignInSub: "Les conversations sont liées à votre compte.",
      supportStaff: "Équipe", supportLearner: "Vous", supportSent: "Envoyé.", supportNeedFields: "Objet et message requis.",
      supportNoThreads: "Aucune conversation.", supportResolve: "Résoudre", supportReopen: "Rouvrir", adminSupport: "Assistance",
      supCat_general: "Général", supCat_learning: "Apprentissage", supCat_exams: "Examens", supCat_payments: "Paiements", supCat_account: "Compte", supCat_schools: "Écoles", supCat_other: "Autre",
      certTitle: "Relevé d'examens blancs", certSub: "Disponible après 3 examens blancs avec une moyenne de 70 %+.", certOpen: "Voir le relevé",
      certProgress: "Progression", certMocks: "Examens passés", certAvg: "Moyenne", certEligible: "Éligibilité", certYes: "Oui", certNo: "Pas encore",
      certGet: "Obtenir le relevé", certNotEligible: "Faites au moins 3 examens blancs avec une moyenne de 70 % pour obtenir ce relevé.",
      certAchievement: "Réussite", certPracticeReady: "Prêt pour l'examen blanc", certIssuedAt: "Délivré", certCode: "Code de vérification",
      certDownload: "Télécharger", certCopyVerify: "Copier le lien de vérification", certIssued: "Délivré", certRevoked: "Révoqué",
      certRevokedNote: "Ce certificat a été révoqué et n'est plus valide.", certIssuedToast: "Certificat délivré.", certSignIn: "Connectez-vous pour voir votre certificat",
      certDocTitle: "Relevé d'examens blancs Inzira",
      certDisclaimer: "Ceci est un relevé d'examens blancs Inzira uniquement. Ce n'est pas un permis officiel ni un permis provisoire, ni une qualification nationale, et il ne remplace pas l'examen théorique officiel.",
      verifyTitle: "Vérifier un certificat", verifySub: "Saisissez un code de certificat pour le vérifier.", verifyValid: "Certificat valide", verifyInvalid: "Aucun certificat trouvé", verifyInvalidSub: "Le code n'est pas reconnu ou n'existe plus.", verifyRevoked: "Certificat révoqué",
      adminCertificates: "Certificats", certRevoke: "Révoquer", certRevokeReason: "Motif de révocation du certificat", certNoCerts: "Aucun certificat.", certAdminNote: "Un certificat révoqué ne peut pas être réémis ; il reste listé comme révoqué.",
      welcomeRoleTitle: "Comment allez-vous utiliser Inzira ?", welcomeRoleBody: "Choisissez un point de départ. Cela ne change pas vos accès — les rôles sont définis côté serveur.",
      staffNoteTitle: "Vous êtes enseignant ou école ?",
      welcomeRoleLearner: "Je suis apprenant", welcomeRoleLearnerSub: "Étudier le code et les panneaux, s'entraîner et faire des examens blancs.",
      welcomeRoleStaff: "Je suis enseignant / école", welcomeRoleStaffSub: "Les comptes école sont créés par Inzira ; connectez-vous avec le compte fourni par votre école.",
      welcomeRoleNote: "Les comptes admin et école ne peuvent pas être auto-enregistrés.",
      welcomeStaffToast: "Les comptes école sont créés par Inzira. Connectez-vous avec le compte fourni par votre école.",
      navigator: "Navigateur de questions", examHistory: "Historique des examens",
      trialBannerTitle: "Essai parrainage : accès complet", trialBannerSub: "Temps restant", trialBannerAria: "Temps restant de l'essai parrainage",
      trialEndedToast: "Vos 40 minutes sont terminées. Le contenu premium a été supprimé de cet appareil.",
      trialRevokedToast: "L'essai parrainage a été arrêté. Le contenu premium a été supprimé de cet appareil.",
      profPlanTrial: "Essai parrainage", trialPlanTitle: "40 minutes d'accès complet", trialPlanSub: "Temps restant", trialKeep: "Garder l'accès complet",
      refTitle: "Invitez un ami, 40 minutes chacun",
      refSub: "Quand votre ami termine son premier examen blanc, vous gagnez tous les deux 40 minutes d'accès complet à Inzira.",
      refPaused: "Le programme de parrainage est en pause.",
      refTrialsPaused: "Le démarrage d'un pass de 40 minutes est en pause ; vous pouvez toujours cumuler des minutes.",
      refBlockPaid: "Vous avez un forfait payant actif. Votre pass attendra la fin.",
      refBlockSchool: "Vous avez une place scolaire active. Votre pass attendra la fin.",
      refBlockActive: "Vos 40 minutes sont en cours.",
      refBlockNoPass: "Aucun pass de 40 minutes en réserve. Invitez un ami ou utilisez un code.",
      refPassesLabel: "Pass de 40 min en réserve", refMinUnit: "min",
      refStart: "Démarrer 40 min",
      refStartConfirmTitle: "Démarrer vos 40 minutes ?",
      refStartConfirmMsg: "Le compte à rebours démarre immédiatement. Un pass est utilisé, il ne peut pas être mis en pause, et le contenu premium est supprimé de cet appareil à la fin.",
      refTrialStarted: "Vos 40 minutes ont commencé ! L'accès complet est débloqué.",
      refTrialErr: "Impossible de démarrer le pass. Réessayez.",
      refYourCode: "Votre code d'invitation", refCopyCode: "Copier le code", refCopyLink: "Copier le lien",
      refCopied: "Copié !", refCopyErr: "Copie impossible.", refWaShare: "Partager sur WhatsApp",
      refShareText: "Rejoins-moi sur Inzira avec le code {code} pour gagner 40 minutes après ton premier examen blanc :",
      refStatInvited: "Invités", refStatQualified: "Premier examen fait", refStatPending: "En attente",
      refReferredPending: "Code accepté. Terminez votre premier examen blanc pour obtenir 40 minutes.",
      refReferredQualified: "Votre code est validé : vous avez gagné 40 minutes !",
      refRedeemTitle: "Vous avez un code d'invitation ?", refRedeemHint: "Saisissez le code d'un ami avant de passer votre premier examen blanc.",
      refRedeemPlaceholder: "Code d'invitation", refRedeemBtn: "Valider le code",
      refRedeemDone: "Code accepté ! Terminez votre premier examen blanc pour gagner 40 minutes.",
      refEarnedToast: "Parrainage validé ! Vous avez 40 minutes en réserve. Lancez-les depuis votre profil.",
      refErrInvalid: "Ce code n'est pas valide.", refErrSelf: "Vous ne pouvez pas utiliser votre propre code.", refErrAlready: "Vous avez déjà utilisé un code d'invitation.",
      refErrNotNew: "Ce code ne fonctionne qu'avant votre premier examen blanc.", refErrAge: "Ce compte ne peut pas utiliser ce code.",
      refErrPaused: "Le programme de parrainage est en pause.", refErrNet: "Connexion impossible. Vérifiez votre internet.",
      refRedeemMockDone: "Vous avez déjà passé un examen blanc ; un code d'invitation ne peut plus être utilisé.",
      refRedeemAge: "Les codes d'invitation ne valent que pour les nouveaux comptes (30 premiers jours).",
      refRules: "40 minutes chacun quand votre ami termine son premier examen blanc ; les pass sont cumulés, pas lancés automatiquement ; impossible d'en démarrer un pendant un forfait payant ou une place scolaire ; un essai à la fois ; les pass utilisés ne sont pas remboursés.",
      refLoad: "Réessayer", refLoadErr: "Impossible de charger les détails du parrainage.", refWait: "Chargement...",
      refInvitePending: "Vous avez été invité",
      refInviteNote: "Inscrivez-vous ou connectez-vous, puis validez le code reçu pour gagner 40 minutes après votre premier examen blanc.",
      adminReferrals: "Parrainage", adminRefTitle: "Programme de parrainage",
      adminRefHint: "Les deux côtés cumulent 40 minutes quand un ami termine son premier examen blanc. Ces interrupteurs s'appliquent immédiatement.",
      adminRefMasterOn: "Programme ACTIVÉ", adminRefMasterOff: "Programme DÉSACTIVÉ", adminRefTrialsOn: "Essais de 40 min ACTIVÉS", adminRefTrialsOff: "Essais de 40 min DÉSACTIVÉS",
      adminRefToggleMaster: "Basculer le programme", adminRefToggleTrials: "Basculer les essais de 40 min",
      adminRefOffWarn: "Désactiver le programme ou les essais met immédiatement fin aux essais en cours (sans reprise).",
      adminRefKpiPending: "En attente", adminRefKpiQualified: "Validés", adminRefKpiActive: "Essais en cours", adminRefKpiBanked: "Minutes en réserve", adminRefKpiCredited: "Minutes créditées", adminRefKpiTrialMin: "Minutes utilisées",
      adminRefReward: "Récompense", adminRefCap: "Plafond de réserve", adminRefAge: "Âge max du code (jours)", adminRefRecent: "Parrainages récents", adminRefNoRecent: "Aucun parrainage.",
      adminRefStatusPending: "En attente", adminRefStatusQualified: "Validé", adminRefToastSaved: "Enregistré.", adminRefToastErr: "Échec de l'enregistrement.",
      adminRefConfirmOffTitle: "Désactiver les essais de 40 min ?", adminRefConfirmOffMsg: "Tous les essais en cours prennent fin immédiatement et ne reprennent pas.",
      menu: "Menu", closeMenu: "Fermer le menu",
    }
  };

  const TOPICS = {
    signs:    { rw: "Ibyapa", en: "Signs", fr: "Panneaux", icon: "sign" },
    priority: { rw: "Uburenganzira", en: "Priority", fr: "Priorité", icon: "merge" },
    speed:    { rw: "Umuvuduko", en: "Speed", fr: "Vitesse", icon: "speed" },
    lights:   { rw: "Amatara", en: "Lights", fr: "Feux", icon: "light" },
    safety:   { rw: "Umutekano", en: "Safety", fr: "Sécurité", icon: "shield" },
    docs:     { rw: "Inyandiko", en: "Documents", fr: "Documents", icon: "doc" }
  };

  // One icon per topic, from the vendored Lucide set.
  const TOPIC_ICON = {
    signs: "map", priority: "flag", speed: "gauge",
    lights: "lightbulb", safety: "shield-check", docs: "book-marked"
  };

  // One accent per topic. Used as a thin strip and a soft tint, never as text
  // colour, so contrast holds in both themes. Red is reserved for wrong answers.
  const TOPIC_ACCENT = {
    signs: "#0b6bcb", priority: "#7a3ea8", speed: "#d97706",
    lights: "#b7791f", safety: "#15803d", docs: "#475569"
  };

  /* Topic rules paraphrased from Official Gazette n° 01 of 01/01/2003
   * (Presidential Decree n° 85/01 of 02/09/2002). `art` is the article the rule
   * comes from, so the answer panel can show the source instead of an invented
   * explanation. The bank has no per-question explanations; this is the honest
   * fallback. Verified against the gazette (docs/30). */
  const GUIDE = {
    signs: {
      art: "91–93, 97, 103",
      rw: "Ibyapa bigira amoko atatu: A iburira (mpandeshatu itukura, ubuso bwera), B ibuza cyangwa itegeka (uruziga rutukura cyangwa rw'ubururu), C iyobora. Icyapa kiburira nticyibuza urugendo: kikumenyesha icyago kandi kikutegeka kwitonda.",
      en: "Signs fall into three families: A warning (red triangle, white face), B prohibition or mandatory (red or blue circle), C information. A warning sign does not forbid the road: it warns and demands care.",
      fr: "Trois familles : A danger (triangle rouge, fond blanc), B interdiction ou obligation (cercle rouge ou bleu), C information. Un panneau de danger n'interdit pas la route : il avertit et impose la prudence."
    },
    priority: {
      art: "15, 16, 27",
      rw: "Ahatari ibyapa cyangwa amatara, tanga inzira ibinyabiziga biturutse iburyo. Uva mu kayira cyangwa mu nzira y'igitaka utanga inzira. Mu kizenguruka, tanga inzira abamaze kwinjiramo. Ku mwambuko w'abanyamaguru, umunyamaguru abanza.",
      en: "With no signs or lights, give way to traffic from the right. Coming off a track or dirt road, you give way. At a roundabout, give way to traffic already circulating. At a pedestrian crossing, pedestrians go first.",
      fr: "Sans panneaux ni feux, priorité à droite. En sortant d'un chemin de terre, vous cédez. Au rond-point, cédez aux véhicules engagés. Au passage piétons, le piéton passe d'abord."
    },
    speed: {
      art: "26, 29, 31",
      rw: "Hanze y'umujyi: 100 km/h ku mapikipiki n'imodoka ≤ 3500 kg (bitari tagisi cyangwa ibinyabiziga bitwara abantu); 75 ku tagisi ≤ 3500 kg; 60 ku modoka 3500–12500 kg n'izitwara abantu; 50 ku biremereye > 12500 kg na velomoteri; 25 ku buhinzi n'ibindi byihariye. Mu nsisiro: 60 ku modoka z'abantu (bitari izitwara abantu benshi) n'izidashobora kwikorera ibirenze toni imwe; 40 ku bindi. Umuvuduko ugomba kandi guhura n'ibihe n'aho ubona.",
      en: "Outside built-up areas: 100 km/h for motorcycles and cars ≤ 3500 kg (except taxis and public passenger vehicles); 75 for taxis ≤ 3500 kg; 60 for 3500–12500 kg and passenger transport; 50 for over 12500 kg and mopeds; 25 for agricultural and special vehicles. In built-up areas: 60 for person-carrying cars (except public transport) and vehicles carrying at most one tonne; 40 for everything else. The limit is also capped by conditions and visibility.",
      fr: "Hors agglomération : 100 km/h pour motos et voitures ≤ 3500 kg (sauf taxis et transport public de personnes) ; 75 pour taxis ≤ 3500 kg ; 60 pour 3500–12500 kg et transport de personnes ; 50 au-delà de 12500 kg et cyclomoteurs ; 25 pour agricole et spécial. En agglomération : 60 pour voitures de personnes (sauf transport public) et véhicules portant ≤ 1 tonne ; 40 pour les autres. La vitesse doit aussi s'adapter aux conditions."
    },
    lights: {
      art: "42, 43, 75–80, 104–107",
      rw: "Kuva bwije kugeza bukeye, cyangwa iyo utabona muri m 200, koresha urumuri rwera cyangwa rw'umuhondo imbere n'urutukura inyuma. Mu mujyi no iyo uhuye n'abandi, koresha amagufi; amaremare gusa aho ijuru rikeye kandi nta wundi uri imbere. Ku matara: itukura = hagarara, umuhondo = witegure, icyatsi = komeza. Umuhondo umyatsa ni ukwitonda gusa.",
      en: "From dusk to dawn, or when you cannot see 200 m, show white or yellow light in front and red behind. In town and around other traffic use dipped beams; main beam only when the road is clear. Lights: red = stop, amber = prepare, green = go. Flashing amber only means caution.",
      fr: "Du crépuscule à l'aube, ou si vous ne voyez pas à 200 m : feu blanc ou jaune devant, rouge derrière. En ville et avec du trafic, feux de croisement ; feux de route seulement si la voie est libre. Feux : rouge = arrêt, orange = préparez-vous, vert = passez. Orange clignotant = prudence seulement."
    },
    safety: {
      art: "10, 14, 26, 27, 36–38",
      rw: "Umuyobozi agomba kugenga ikinyabiziga igihe cyose. Siga nibura m 1 ku banyamaguru; iyo bidashoboka, gabanya umuvuduko utarengeje 5 km/h. Ku mwambuko, umunyamaguru abanza. Ibinyabiziga by'ubutabazi biranga amatara y'ubururu n'ihoni: bigenze ku ruhande, hagarara niba ari ngombwa.",
      en: "The driver must stay in control at all times. Leave at least 1 m when passing pedestrians; if you cannot, slow to 5 km/h or less. At a crossing, pedestrians go first. Emergency vehicles show blue flashing lights and a siren: move aside and stop if needed.",
      fr: "Le conducteur doit garder la maîtrise en permanence. Laissez au moins 1 m en croisant des piétons ; sinon, ralentissez à 5 km/h maximum. Au passage piétons, le piéton passe d'abord. Véhicules d'urgence (bleu clignotant + sirène) : serrez et arrêtez-vous si nécessaire."
    },
    docs: {
      art: "6, 11, 121, 122, 141, 142",
      rw: "Uruhushya rutangwa ku nzego A–F: imyaka 18 ku A na B, 20 ku C–F. Ikinyabiziga kigomba kwandikwa mu gitabo cy'amashakiro kandi kigire ikarita. Isuzuma ni itegeko guhera ku myaka ibiri: buri mezi 6 ku bitwara abagenzi, ibiremereye > 3,5 t n'iby'ibigo byigisha gutwara; buri mwaka ku bindi.",
      en: "Licences run from category A to F: 18 years for A and B, 20 for C–F. A vehicle must be registered and carry its card. Inspection is compulsory from two years old: every 6 months for public transport, over 3.5 t and driving schools; yearly for the rest.",
      fr: "Permis des catégories A à F : 18 ans pour A et B, 20 pour C–F. Le véhicule doit être immatriculé et avoir sa carte. Visite technique obligatoire dès 2 ans : tous les 6 mois pour transport public, plus de 3,5 t et auto-écoles ; annuelle sinon."
    }
  };

  /* First lesson that covers each topic, so an answer can point to reading. */
  function lessonForTopic(topic) {
    for (let i = 0; i < LESSONS.length; i++) {
      if (LESSONS[i].topic === topic) return LESSONS[i];
    }
    return null;
  }

  // Reading estimate from the real text, not a made-up number.
  function lessonMinutes(l) {
    const words = (l.blocks || []).reduce((n, b) => {
      const s = [b.t, b.law, b.do, b.ex].filter(Boolean).join(" ");
      return n + s.split(/\s+/).filter(Boolean).length;
    }, 0);
    return Math.max(2, Math.round(words / 180));
  }

  function signForQuestion(id) {
    const keys = Object.keys(SIGNS);
    for (let i = 0; i < keys.length; i++) {
      if (SIGNS[keys[i]].ref === id) return keys[i];
    }
    return null;
  }

  // Which lesson block explains this question? Two layers:
  //   suggestMaterial()  — heuristics used ONLY to prefill the admin review UI.
  //   ruleFor()          — the learner gate: an admin-approved association, and
  //                        only while the global materials switch is ON.
  function suggestMaterial(q) {
    const text = q.q || "";
    const linked = LINKS[q.id];
    if (linked) return { l: linked.l, b: linked.b, a: linked.a };
    for (let i = 0; i < RULES.length; i++) {
      if (RULES[i].m.test(text)) return RULES[i];
    }
    const mapped = RULEMAP[q.id];
    if (mapped) return { l: mapped.split("/")[0] };
    return null;
  }
  // Learner-facing material: nothing heuristic, nothing unapproved, nothing when OFF.
  function ruleFor(q) {
    if (!materialsEnabled) return null;
    const m = approvedMaterials[q.id];
    if (!m) return null;
    return { l: m.l, b: m.b, a: m.a, approved: true };
  }
  function ruleBlock(rule) {
    if (!rule) return null;
    const lesson = LESSONS.filter((l) => l.id === rule.l)[0];
    if (!lesson) return null;
    const block = rule.b ? (lesson.blocks || []).filter((b) => b.id === rule.b)[0] : null;
    return { lesson, block, article: rule.a || (lesson.articles || []).join(", ") };
  }

  // Stable hash of a question record, frozen with each future attempt so a
  // later correction can never be confused with how the question looked then.
  function hashQuestion(q) {
    const s = q.id + "|" + (q.q || "") + "|" + (q.o || []).join("~") + "|" + q.a;
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(16);
  }

  /* --------------------------------------------------------------- storage */
  function defaults() {
    return {
      lang: "rw",
      theme: "auto",
      onboarded: false,
      reviewer: false,
      answered: 0,
      correct: 0,
      streak: 0,
      lastActive: null,
      topics: {},
      exams: [],
      mocks: {},
      saved: [],
      seen: {},
      lessons: {}
    };
  }

  let state = defaults();

  function load() {
    try {
      const raw = localStorage.getItem(STORE);
      if (raw) state = Object.assign(defaults(), JSON.parse(raw));
    } catch (e) { /* ignore corrupt state */ }
    // Phase 0: these were never authority, but remove stale values so nothing
    // reads them by accident.
    delete state.premium;
    delete state.school;
    if (!I18N[state.lang]) state.lang = "rw";
  }

  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* private mode */ }
    scheduleSync();
  }

  /* ------------------------------------------------------------ cloud sync */
  let syncTimer = null;
  function cloudReady() {
    return window.INZIRA_SYNC && window.INZIRA_SYNC.available();
  }
  function scheduleSync() {
    if (!cloudReady()) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(pushSync, 1500);
  }
  async function pushSync() {
    if (!cloudReady()) return;
    try {
      const payload = Object.assign({}, state);
      await window.INZIRA_SYNC.push(payload);
    } catch (e) { /* offline or RLS error; try again on the next change */ }
  }
  // Pull the server copy, merge it with local, adopt it, and render.
  async function pullSync() {
    if (!cloudReady()) return false;
    try {
      const remote = await window.INZIRA_SYNC.pull();
      const merged = window.INZIRA_SYNC.merge(state, remote);
      state = Object.assign(defaults(), merged);
      if (!I18N[state.lang]) state.lang = "rw";
      save();
      const p = await window.INZIRA_SYNC.loadProfile();
      if (p) applyRole(p.role);
      await refreshEntitlement();
      await refreshSchoolContext();
      if (pendingRefCode && authUser() && cloudReady()) loadReferralStatus(true);
      if (pendingSchoolCode && authUser()) {
        const code = pendingSchoolCode;
        setPendingSchool(null);
        schoolJoinPrefill = code;
        touchSchoolPresence();
        nav("school");
        return true;
      }
      touchSchoolPresence();
      const btn = document.getElementById("langBtn");
      if (btn) btn.textContent = state.lang.toUpperCase();
      render();
      updateAccountBtn();
      maybeAutoTour();
      return true;
    } catch (e) { return false; }
  }

  /* ---------------------------------------------------------- entitlement */
  // Server-issued, signed lease plus an AES content key. The lease is cached;
  // the content key is kept in memory only.
  function blankEntitlement() {
    return {
      full: false, verified: false, source: "free", plan: "free", planExpires: 0,
      school: null, schoolName: null, schoolExpires: 0,
      referralTrial: false, trialStartedAt: 0, trialEndsAt: 0,
      offlineUntil: 0, serverTime: 0, bundle: null, contentKeyId: null, contentKey: null
    };
  }
  let entitlement = blankEntitlement();
  let pendingSchoolCode = null;
  let schoolJoinPrefill = null;
  let presenceBusy = false;
  let premiumReady = false;
  let premiumData = null;
  let premiumLoading = null;
  let premiumRetryBusy = false;
  let premiumPendingReason = "premiumPendingBody";
  let IMG_BLOBS = {};

  // Referral trials (Phase 13). All balances, codes and windows come from the
  // server; these are UI caches plus the short-lived worker guard record.
  const REF_PENDING_KEY = "inzira.pendingRef.v1";
  const REF_TRIAL_GUARD_CACHE = "inzira-trial";
  const REF_TRIAL_GUARD_PATH = "__inzira-trial-guard";
  const REF_SHARE_BASE = "https://menyamategeko.vercel.app/";
  let pendingRefCode = null;
  let pendingRefAutoAt = 0;
  let referralState = null;
  let referralUserId = null;
  let referralLoading = false;
  let referralLoadPromise = null;
  let referralLoadedAt = 0;
  let referralError = false;
  let referralBusy = false;
  let referralRedeeming = false;
  let trialTickerId = null;
  let trialRefreshBusy = false;
  let trialRefreshAt = 0;
  let trialGuardOn = false;
  let trialEnding = false;

  function msOf(value) {
    if (!value) return 0;
    const n = typeof value === "number" ? value : Date.parse(value);
    return isNaN(n) ? 0 : n;
  }
  function b64Bytes(value) {
    const bin = atob(String(value || ""));
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function b64ToBlob(value, path) {
    const bytes = b64Bytes(value);
    const mime = /\.svg$/i.test(path) ? "image/svg+xml"
      : /\.png$/i.test(path) ? "image/png"
      : /\.jpe?g$/i.test(path) ? "image/jpeg"
      : /\.webp$/i.test(path) ? "image/webp"
      : "application/octet-stream";
    return URL.createObjectURL(new Blob([bytes], { type: mime }));
  }
  function imgSrc(path) {
    return (path && IMG_BLOBS[path]) || path;
  }

  async function verifyLease(lease, online) {
    const pub = window.INZIRA_LEASE || {};
    if (!lease || !lease.payload || !lease.signature || !pub.publicKey || !pub.keyId) return null;
    if (lease.keyId !== pub.keyId) return null;
    try {
      const bytes = b64Bytes(lease.payload);
      const key = await crypto.subtle.importKey(
        "raw", b64Bytes(pub.publicKey), { name: "Ed25519" }, false, ["verify"]
      );
      const ok = await crypto.subtle.verify("Ed25519", key, b64Bytes(lease.signature), bytes);
      if (!ok) return null;
      const claims = JSON.parse(new TextDecoder().decode(bytes));
      const u = authUser();
      if (!u || String(claims.uid) !== String(u.id)) return null;
      const now = Date.now();
      const server = msOf(claims.serverTime);
      const issued = msOf(claims.iat);
      // A clock set behind the server-issued time is not accepted offline.
      if (server && now + 5 * 60 * 1000 < server) return null;
      if (issued && now + 5 * 60 * 1000 < issued) return null;
      if (!online) {
        let last = 0;
        try { last = Number(localStorage.getItem("inzira.leaseSeen.v1")) || 0; } catch (e) { last = 0; }
        if (last && now + 5 * 60 * 1000 < last) return null;
      }
      try { localStorage.setItem("inzira.leaseSeen.v1", String(now)); } catch (e) { /* ignore */ }
      return claims;
    } catch (e) { return null; }
  }

  function claimsToEntitlement(claims, content) {
    return {
      full: !!claims.full,
      verified: true,
      source: claims.source || "free",
      plan: claims.plan || "free",
      planExpires: msOf(claims.planExpires),
      school: claims.school || null,
      schoolName: claims.schoolName || null,
      schoolExpires: msOf(claims.schoolExpires),
      referralTrial: !!claims.referralTrial,
      trialStartedAt: msOf(claims.trialStartedAt),
      trialEndsAt: msOf(claims.trialEndsAt),
      offlineUntil: msOf(claims.offlineUntil),
      serverTime: msOf(claims.serverTime),
      bundle: claims.bundle || null,
      contentKeyId: claims.contentKeyId || null,
      contentKey: content && content.key ? content.key : null
    };
  }

  async function loadEntitlementCache() {
    try {
      const raw = JSON.parse(localStorage.getItem(ENTITLEMENT_KEY) || "null");
      if (raw && raw.lease) {
        const claims = await verifyLease(raw.lease, false);
        if (claims) entitlement = claimsToEntitlement(claims, null);
        else clearEntitlement();
      }
      localStorage.removeItem("inzira.plan.v1");
      localStorage.removeItem("inzira.plan.expires.v1");
    } catch (e) { entitlement = blankEntitlement(); }
  }
  function saveEntitlementCache(lease) {
    try { localStorage.setItem(ENTITLEMENT_KEY, JSON.stringify({ lease })); } catch (e) { /* private mode */ }
  }
  function clearEntitlement() {
    entitlement = blankEntitlement();
    try {
      localStorage.removeItem(ENTITLEMENT_KEY);
      localStorage.removeItem("inzira.plan.v1");
      localStorage.removeItem("inzira.plan.expires.v1");
    } catch (e) { /* ignore */ }
  }
  function entitlementActive() {
    if (!entitlement.full || !entitlement.verified) return false;
    if (!entitlement.offlineUntil) return false;
    if (Date.now() > entitlement.offlineUntil) return false;
    if (entitlement.serverTime && Date.now() + 5 * 60 * 1000 < entitlement.serverTime) return false;
    return true;
  }
  function deviceId() {
    try {
      let id = localStorage.getItem("inzira.device.v1");
      if (!id) {
        id = (crypto.randomUUID && crypto.randomUUID()) ||
          ("d_" + Math.random().toString(36).slice(2) + Date.now().toString(36));
        localStorage.setItem("inzira.device.v1", id);
      }
      return id;
    } catch (e) { return null; }
  }
  function setPendingSchool(code) {
    pendingSchoolCode = code || null;
    try {
      if (code) localStorage.setItem("inzira.pendingSchool.v1", code);
      else localStorage.removeItem("inzira.pendingSchool.v1");
    } catch (e) { /* ignore */ }
  }
  function loadPendingSchool() {
    try { pendingSchoolCode = localStorage.getItem("inzira.pendingSchool.v1") || null; } catch (e) { pendingSchoolCode = null; }
  }

  /* ------------------------------------------------- referral trials (Phase 13) */
  // Server-authoritative: codes, banked minutes, windows and kill switches live
  // in Postgres. This block renders them, mirrors a running trial into a
  // short-lived worker guard and purges local premium content when it ends.
  function normalizeRefCode(v) {
    return String(v || "").replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  }
  function refLink(code) {
    return REF_SHARE_BASE + "?ref=" + encodeURIComponent(String(code || ""));
  }
  function refShareText(code) {
    return t("refShareText").replace("{code}", String(code || "")) + " " + refLink(code);
  }
  function setPendingRef(code) {
    let code2 = code ? normalizeRefCode(code) : null;
    if (code2 && code2.length < 4) code2 = null;
    pendingRefCode = code2;
    try {
      if (code2) localStorage.setItem(REF_PENDING_KEY, code2);
      else localStorage.removeItem(REF_PENDING_KEY);
    } catch (e) { /* ignore */ }
  }
  function capturePendingRef() {
    try {
      const url = new URL(location.href);
      const raw = url.searchParams.get("ref");
      if (raw) {
        const code = normalizeRefCode(raw);
        if (code.length >= 4) setPendingRef(code);
        url.searchParams.delete("ref");
        const qs = url.searchParams.toString();
        try { history.replaceState(null, "", url.pathname + (qs ? "?" + qs : "") + url.hash); } catch (e) { /* ignore */ }
      } else {
        const saved = localStorage.getItem(REF_PENDING_KEY);
        if (saved) pendingRefCode = normalizeRefCode(saved) || null;
      }
    } catch (e) {
      try {
        const saved = localStorage.getItem(REF_PENDING_KEY);
        if (saved) pendingRefCode = normalizeRefCode(saved) || null;
      } catch (e2) { /* ignore */ }
    }
  }
  function refErrKey(err) {
    const m = String((err && err.message) || err || "").toLowerCase();
    if (m.indexOf("referral_disabled") >= 0) return "refErrPaused";
    if (m.indexOf("referral_code_invalid") >= 0) return "refErrInvalid";
    if (m.indexOf("referral_self") >= 0) return "refErrSelf";
    if (m.indexOf("referral_already_referred") >= 0) return "refErrAlready";
    if (m.indexOf("referral_not_new") >= 0) return "refErrNotNew";
    if (m.indexOf("referral_account_age") >= 0) return "refErrAge";
    return "refErrNet";
  }
  const REF_BLOCK_KEYS = {
    paused: "refPaused", trials_paused: "refTrialsPaused", paid: "refBlockPaid",
    school: "refBlockSchool", active: "refBlockActive", no_pass: "refBlockNoPass"
  };
  function refTrialErrKey(err) {
    const m = String((err && err.message) || err || "").toLowerCase();
    if (m.indexOf("referral_disabled") >= 0) return "refPaused";
    if (m.indexOf("referral_trials_disabled") >= 0) return "refTrialsPaused";
    if (m.indexOf("referral_active_paid") >= 0) return "refBlockPaid";
    if (m.indexOf("referral_active_school") >= 0) return "refBlockSchool";
    if (m.indexOf("referral_trial_active") >= 0) return "refBlockActive";
    if (m.indexOf("referral_no_pass") >= 0) return "refBlockNoPass";
    return "refTrialErr";
  }
  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) { /* fall through to the legacy path */ }
    try {
      const ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return !!ok;
    } catch (e) { return false; }
  }

  /* ----- worker guard: shared Cache Storage record + messages to sw.js ----- */
  function trialGuardUrl() {
    // Must resolve against the worker scope so page and sw.js agree even if
    // the app is hosted under a sub-path.
    try {
      const sw = navigator.serviceWorker;
      const ctrl = sw && sw.controller;
      if (ctrl && ctrl.scriptURL) return new URL(REF_TRIAL_GUARD_PATH, ctrl.scriptURL).href;
    } catch (e) { /* ignore */ }
    try { return new URL(REF_TRIAL_GUARD_PATH, location.href).href; }
    catch (e) { return location.origin + "/" + REF_TRIAL_GUARD_PATH; }
  }
  function postToSw(msg) {
    try {
      const sw = navigator.serviceWorker;
      const ctrl = sw && sw.controller;
      if (ctrl) { ctrl.postMessage(msg); return true; }
    } catch (e) { /* ignore */ }
    return false;
  }
  async function readTrialGuardCache() {
    try {
      if (!window.caches || !(await caches.has(REF_TRIAL_GUARD_CACHE))) return null;
      const c = await caches.open(REF_TRIAL_GUARD_CACHE);
      const hit = await c.match(trialGuardUrl());
      if (!hit) return null;
      const g = await hit.json();
      return g && typeof g.expiresAt === "number" ? g : null;
    } catch (e) { return null; }
  }
  async function writeTrialGuardCache(guard) {
    try {
      const c = await caches.open(REF_TRIAL_GUARD_CACHE);
      await c.put(trialGuardUrl(), new Response(JSON.stringify(guard), { headers: { "Content-Type": "application/json" } }));
    } catch (e) { /* storage unavailable */ }
    postToSw({ type: "trial-guard", guard });
  }
  async function clearTrialGuardCache() {
    try { if (window.caches) await caches.delete(REF_TRIAL_GUARD_CACHE); } catch (e) { /* ignore */ }
    postToSw({ type: "trial-guard-clear" });
  }

  /* ---------------------- countdown banner + 30 s server heartbeat ------- */
  function trialEndAt() {
    if (!entitlement || entitlement.source !== "referral") return 0;
    return Number(entitlement.trialEndsAt || entitlement.offlineUntil || 0);
  }
  function trialRunning() {
    return entitlementActive() && entitlement.source === "referral" && trialEndAt() > Date.now();
  }
  function updateTrialBanner() {
    const el = document.getElementById("trialBanner");
    if (!el) return;
    const on = trialRunning();
    el.classList.toggle("hide", !on);
    el.setAttribute("aria-hidden", on ? "false" : "true");
    if (!on) return;
    const left = Math.max(0, trialEndAt() - Date.now());
    const txt = fmtTime(left);
    const title = document.getElementById("trialBannerTitle");
    const sub = document.getElementById("trialBannerSub");
    const clock = document.getElementById("trialBannerClock");
    if (title) title.textContent = t("trialBannerTitle");
    if (sub) sub.textContent = t("trialBannerSub");
    if (clock) clock.textContent = txt;
    el.setAttribute("aria-label", t("trialBannerAria") + ": " + txt);
  }
  function startReferralTicker() {
    if (trialTickerId) return;
    trialTickerId = setInterval(referralTick, 1000);
  }
  function stopReferralTicker() {
    if (trialTickerId) { clearInterval(trialTickerId); trialTickerId = null; }
  }
  function referralTick() {
    if (!trialRunning()) {
      stopReferralTicker();
      updateTrialBanner();
      const expiredLease = !!(entitlement && (entitlement.source === "referral" || entitlement.referralTrial)
        && trialEndAt() && Date.now() >= trialEndAt());
      if (expiredLease) endReferralTrialByClock();
      return;
    }
    updateTrialBanner();
    // Heartbeat while the pass runs, so a kill switch or a payment made on
    // another device is seen within about half a minute.
    if (!trialRefreshBusy && Date.now() - trialRefreshAt >= 30000) {
      trialRefreshAt = Date.now();
      trialRefreshBusy = true;
      const done = () => { trialRefreshBusy = false; };
      refreshEntitlement().then(done, done);
    }
  }
  function practiceUsesPremium() {
    try {
      if (!practice || !Array.isArray(practice.pool)) return false;
      return practice.pool.some((q) => q && FREE_BUNDLE_BANK.indexOf(q) < 0);
    } catch (e) { return false; }
  }
  async function purgeTrialAccess(reason, opts) {
    opts = opts || {};
    stopReferralTicker();
    trialGuardOn = false;
    if (exam) { stopTimer(); exam = null; }
    // A live practice drill may hold premium questions from the trial; drop it.
    if (practice && practiceUsesPremium()) practice = null;
    restoreFree();
    clearEntitlement();
    try { await idbDelete(); } catch (e) { /* ignore */ }
    await clearTrialGuardCache();
    postToSw({ type: "trial-purge" });
    updateTrialBanner();
    if (opts.toast) toast.warning(reason === "revoked" ? t("trialRevokedToast") : t("trialEndedToast"));
    if (!opts.noRender) {
      if (current === "exam") { try { nav("home"); } catch (e) { /* ignore */ } }
      else {
        try { render(); }
        catch (e) { try { nav("home"); } catch (e2) { /* ignore */ } }
      }
    }
  }
  async function endReferralTrialByClock() {
    if (trialEnding) return;
    trialEnding = true;
    try {
      await purgeTrialAccess("expired", { toast: false, noRender: true });
      // Ask the server: its end may be a few seconds away, or the trial may
      // have been revoked. Only a server-verified active pass resumes.
      try { await refreshEntitlement(); } catch (e) { /* offline: stay locked */ }
      if (!trialRunning()) {
        toast.warning(t("trialEndedToast"));
        try { loadReferralStatus(true); } catch (e) { /* ignore */ }
        try { render(); } catch (e) { /* ignore */ }
      }
    } catch (e) { /* ignore */ }
    trialEnding = false;
  }
  async function reconcileReferralAccess(prev) {
    if (trialRunning()) {
      await writeTrialGuardCache({
        v: 1,
        uid: (authUser() && authUser().id) || "",
        expiresAt: trialEndAt(),
        bundle: entitlement.bundle || (window.INZIRA_PREMIUM && window.INZIRA_PREMIUM.bundle) || null
      });
      trialGuardOn = true;
      startReferralTicker();
      updateTrialBanner();
      return;
    }
    const g = await readTrialGuardCache();
    const prevWasRef = !!(prev && (prev.source === "referral" || prev.referralTrial));
    if (entitlementActive()) {
      // Paid or school access won: keep the downloaded content, drop the guard.
      if (trialGuardOn || g) await clearTrialGuardCache();
      stopReferralTicker();
      trialGuardOn = false;
      updateTrialBanner();
      return;
    }
    if (trialGuardOn || g || prevWasRef) {
      const endAt = (g && Number(g.expiresAt)) || (prev && Number(prev.trialEndsAt || prev.offlineUntil)) || 0;
      const reason = endAt && Date.now() >= endAt ? "expired" : "revoked";
      await purgeTrialAccess(reason, { toast: true });
      try { loadReferralStatus(true); } catch (e) { /* ignore */ }
      return;
    }
    stopReferralTicker();
    updateTrialBanner();
  }
  async function bootReferralSweep() {
    const g = await readTrialGuardCache();
    const leaseTrial = !!(entitlement && (entitlement.source === "referral" || entitlement.referralTrial));
    if (trialRunning()) { await reconcileReferralAccess(null); return; }
    if (!g && !leaseTrial) return;
    if (entitlementActive()) {
      // Paid or school access outlives a leftover guard.
      await clearTrialGuardCache();
      return;
    }
    const endAt = (g && Number(g.expiresAt)) || (leaseTrial ? trialEndAt() : 0) || 0;
    const reason = endAt && Date.now() >= endAt ? "expired" : "revoked";
    await purgeTrialAccess(reason, { toast: true, noRender: true });
  }
  function clearReferralLocal() {
    stopReferralTicker();
    referralState = null;
    referralUserId = null;
    referralLoading = false;
    referralLoadPromise = null;
    referralError = false;
    referralLoadedAt = 0;
    referralBusy = false;
    referralRedeeming = false;
    trialGuardOn = false;
    trialEnding = false;
    // Fire and forget: drop any leftover worker guard for the signed-out user.
    clearTrialGuardCache();
    updateTrialBanner();
  }

  /* ----------------------------- status, redeem, start, copy, share ------ */
  function refInputBusy() {
    try {
      const a = document.activeElement;
      const i = document.getElementById("refCodeInput");
      return !!(i && (a === i || String(i.value || "").trim().length > 0));
    } catch (e) { return false; }
  }
  function loadReferralStatus(force) {
    const u = authUser();
    if (!u || !cloudReady() || !window.INZIRA_SYNC.referralStatus) {
      referralState = null; referralLoading = false; updateTrialBanner(); return Promise.resolve(null);
    }
    if (referralLoading && referralLoadPromise) {
      // A forced reload (e.g. right after starting a pass) must not join a
      // request that was sent before the change; queue one fresh read.
      if (!force) return referralLoadPromise;
      return referralLoadPromise.then(() => loadReferralStatus(true));
    }
    if (!force && referralLoadedAt && Date.now() - referralLoadedAt < 15000) return Promise.resolve(referralState);
    if (referralUserId && referralUserId !== u.id) { referralState = null; referralLoadedAt = 0; referralError = false; }
    referralUserId = u.id;
    referralLoading = true;
    const p = (async () => {
      let st = null;
      try {
        st = await window.INZIRA_SYNC.referralStatus();
        referralState = st || null;
        referralError = !st;
      } catch (e) { referralError = true; }
      referralLoading = false;
      referralLoadPromise = null;
      referralLoadedAt = Date.now();
      if (referralState && pendingRefCode) {
        const br = referralState.redeemBlockReason;
        // Terminal states can never become redeemable for this account.
        if (br === "already" || br === "mock_done" || br === "age") setPendingRef(null);
        else if (referralState.canRedeem) redeemPendingRef(true);
      }
      // Another tab/device may have started or stopped the pass: sync the
      // server-issued window instead of trusting only the local countdown.
      try {
        if (referralState && referralState.active && referralState.active.running) {
          const ends = msOf(referralState.active.endsAt);
          if (!trialRefreshBusy && (!trialRunning() || Math.abs(trialEndAt() - ends) > 1500)) {
            trialRefreshBusy = true;
            const done = () => {
              trialRefreshBusy = false;
              if (current === "account" && !profileEditing && !refInputBusy()) { try { render(); } catch (e) { /* ignore */ } }
            };
            refreshEntitlement().then(done, done);
          }
        }
      } catch (e) { /* ignore */ }
      if (current === "account" && !profileEditing && !refInputBusy()) { try { render(); } catch (e) { /* ignore */ } }
      return referralState;
    })();
    referralLoadPromise = p;
    return p;
  }
  async function redeemPendingRef(auto) {
    if (!pendingRefCode || referralRedeeming) return false;
    if (!authUser() || !cloudReady()) return false;
    if (auto && Date.now() - pendingRefAutoAt < 45000) return false;
    const code = pendingRefCode;
    referralRedeeming = true;
    if (auto) pendingRefAutoAt = Date.now();
    try {
      await window.INZIRA_SYNC.referralRedeem(code);
      setPendingRef(null);
      pendingRefAutoAt = 0;
      referralRedeeming = false;
      toast.success(t("refRedeemDone"));
      await loadReferralStatus(true);
      if (current === "account" && !profileEditing) render();
      return true;
    } catch (e) {
      const key = refErrKey(e);
      const terminal = key !== "refErrNet" && key !== "refErrPaused";
      if (terminal) setPendingRef(null);
      pendingRefAutoAt = Date.now();
      if (!auto || terminal) toast.warning(t(key));
      referralRedeeming = false;
      if (terminal) {
        await loadReferralStatus(true);
        if (current === "account" && !profileEditing) render();
      }
      return false;
    }
  }
  async function refRedeemHandler() {
    if (referralRedeeming || referralBusy) return;
    const input = document.getElementById("refCodeInput");
    const code = normalizeRefCode(input && input.value);
    if (code.length < 4) { toast.warning(t("refErrInvalid")); return; }
    if (pendingRefCode !== code) setPendingRef(code);
    await redeemPendingRef(false);
    if (current === "account" && !profileEditing) render();
  }
  async function refCopyHandler(kind) {
    const st = referralState;
    if (!st || !st.code) { toast.error(t("refCopyErr")); return; }
    const ok = await copyText(kind === "code" ? st.code : refLink(st.code));
    if (ok) toast.success(t("refCopied")); else toast.error(t("refCopyErr"));
  }
  async function startReferralTrialHandler() {
    if (referralBusy || referralRedeeming) return;
    const st = referralState;
    if (!st) return;
    if (!st.eligibleToStart) {
      const k = REF_BLOCK_KEYS[st.blockReason];
      toast.warning(t(k || "refTrialErr"));
      return;
    }
    const ok = await confirmDialog({
      title: t("refStartConfirmTitle"), message: t("refStartConfirmMsg"),
      confirmText: t("refStart"), cancelText: t("cancel"), danger: false
    });
    if (!ok) return;
    referralBusy = true;
    if (current === "account") render();
    let good = false;
    try {
      await window.INZIRA_SYNC.startReferralTrial();
      let okLease = false;
      try { okLease = await refreshEntitlement(); } catch (e) { okLease = false; }
      if (!okLease) { try { okLease = await refreshEntitlement(); } catch (e) { okLease = false; } }
      if (okLease && trialRunning()) {
        await ensurePremium();
        good = true;
        toast.success(t("refTrialStarted"));
      } else {
        toast.warning(t("refTrialErr"));
      }
    } catch (e) {
      const k = refTrialErrKey(e);
      if (k === "refTrialErr") toast.error(t(k)); else toast.warning(t(k));
    }
    referralBusy = false;
    try { await loadReferralStatus(true); } catch (e) { /* ignore */ }
    if (current === "account" || current === "home" || current === "mocks") render();
  }
  function renderReferralCard() {
    if (!authUser() || !cloudReady() || !window.INZIRA_SYNC || !window.INZIRA_SYNC.referralStatus) return "";
    const st = referralState;
    const head = `<div class="ref-head">
      <span class="ref-ico">${ico("user-plus", "ico")}</span>
      <div class="ref-head-main"><h2>${esc(t("refTitle"))}</h2><p>${esc(t("refSub"))}</p></div>
    </div>`;
    if (!st) {
      if (referralError) {
        return `<section class="ref-card" id="refCard">${head}
          <div class="ref-note warn">${ico("alert-triangle", "ico")}<span>${esc(t("refLoadErr"))}</span></div>
          <button class="btn btn-ghost btn-sm" style="width:auto" data-act="ref-retry">${ico("refresh-cw", "ico")} ${esc(t("refLoad"))}</button>
        </section>`;
      }
      return `<section class="ref-card" id="refCard">${head}
        <div class="ref-wait"><span class="spinner"></span><span>${esc(t("refWait"))}</span></div>
      </section>`;
    }
    const reward = Number(st.rewardMinutes) || 40;
    const banked = Number(st.bankedMinutes) || 0;
    const passes = Number(st.bankedPasses) || 0;
    const cap = Number(st.maxBankedMinutes) || reward * 5;
    const stats = st.stats || { joined: 0, qualified: 0, pending: 0 };
    let body = "";
    if (!st.enabled) {
      body += `<div class="ref-note warn">${ico("info", "ico")}<span>${esc(t("refPaused"))}</span></div>`;
    } else if (!st.trialsEnabled) {
      body += `<div class="ref-note warn">${ico("info", "ico")}<span>${esc(t("refTrialsPaused"))}</span></div>`;
    }
    if (st.referral) {
      const okRef = st.referral.status === "qualified";
      body += `<div class="ref-note ${okRef ? "ok" : ""}">${ico(okRef ? "circle-check" : "clock", "ico")}<span>${esc(t(okRef ? "refReferredQualified" : "refReferredPending"))}</span></div>`;
    }
    const activeRun = !!(st.active && st.active.running);
    let balanceSub = `${esc(String(banked))} / ${esc(String(cap))} ${esc(t("refMinUnit"))}`;
    if (activeRun) {
      const left = Math.max(0, msOf(st.active.endsAt) - Date.now());
      balanceSub = `${esc(t("refBlockActive"))} · ${esc(fmtTime(left))}`;
    }
    const startDisabled = !st.eligibleToStart || referralBusy || referralRedeeming;
    body += `<div class="ref-balance">
        <div class="ref-bal-num"><b>${esc(String(passes))}</b><span>${esc(t("refPassesLabel"))}</span></div>
        <div class="ref-bal-main"><strong>${balanceSub}</strong><small>${esc(t("adminRefReward"))}: ${esc(String(reward))} ${esc(t("refMinUnit"))}</small></div>
        <button class="btn btn-primary btn-sm" data-act="ref-start" ${startDisabled ? "disabled" : ""}>${ico("play", "ico")} ${esc(referralBusy ? t("refWait") : t("refStart"))}</button>
      </div>`;
    if (!activeRun && st.blockReason && st.enabled && st.blockReason !== "trials_paused" && REF_BLOCK_KEYS[st.blockReason]) {
      body += `<div class="ref-note">${ico("info", "ico")}<span>${esc(t(REF_BLOCK_KEYS[st.blockReason]))}</span></div>`;
    }
    if (st.enabled && st.code) {
      const wa = "https://wa.me/?text=" + encodeURIComponent(refShareText(st.code));
      body += `<div class="ref-code-box">
        <span class="ref-label">${esc(t("refYourCode"))}</span>
        <div class="ref-code-row"><span class="ref-code" id="refCodeText">${esc(st.code)}</span></div>
        <div class="ref-actions">
          <button class="btn btn-soft btn-sm" data-act="ref-copy-code">${ico("copy", "ico")} ${esc(t("refCopyCode"))}</button>
          <button class="btn btn-ghost btn-sm" data-act="ref-copy-link">${ico("copy", "ico")} ${esc(t("refCopyLink"))}</button>
          <a class="btn btn-ghost btn-sm" href="${esc(wa)}" target="_blank" rel="noopener noreferrer">${ico("whatsapp", "ico")} ${esc(t("refWaShare"))}</a>
        </div>
        <div class="ref-stats">${esc(t("refStatInvited"))}: <b>${esc(String(stats.joined || 0))}</b> · ${esc(t("refStatQualified"))}: <b>${esc(String(stats.qualified || 0))}</b> · ${esc(t("refStatPending"))}: <b>${esc(String(stats.pending || 0))}</b></div>
      </div>`;
    }
    if (!st.referral) {
      if (st.canRedeem) {
        body += `<div class="ref-redeem">
          <span class="ref-label">${esc(t("refRedeemTitle"))}</span>
          <div class="ref-redeem-row">
            <input class="ref-input" id="refCodeInput" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="16" placeholder="${esc(t("refRedeemPlaceholder"))}" aria-label="${esc(t("refRedeemPlaceholder"))}">
            <button class="btn btn-ghost" data-act="ref-redeem" ${referralBusy || referralRedeeming ? "disabled" : ""}>${esc(t("refRedeemBtn"))}</button>
          </div>
          <p class="tiny muted">${esc(t("refRedeemHint"))}</p>
        </div>`;
      } else if (st.redeemBlockReason === "mock_done" || st.redeemBlockReason === "age") {
        body += `<div class="ref-note">${ico("info", "ico")}<span>${esc(t(st.redeemBlockReason === "mock_done" ? "refRedeemMockDone" : "refRedeemAge"))}</span></div>`;
      }
    }
    body += `<p class="tiny muted ref-rules">${esc(t("refRules"))}</p>`;
    return `<section class="ref-card" id="refCard">${head}<div class="ref-body">${body}</div></section>`;
  }

  /* ------------------------------------------------- premium content cache */
  // Every IndexedDB operation opens its own connection and closes it right
  // away, so a later deleteDatabase("inzira-content") (service worker or the
  // page's trial purge) is never blocked by a stale connection.
  function idbOpen() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error("no indexedDB")); return; }
      const req = indexedDB.open("inzira-content", 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains("premium")) req.result.createObjectStore("premium");
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => { try { db.close(); } catch (e) {} };
        resolve(db);
      };
      req.onerror = () => reject(req.error || new Error("indexedDB error"));
    });
  }
  async function idbGet(key) {
    let db = null;
    try {
      db = await idbOpen();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction("premium", "readonly");
        const req = tx.objectStore("premium").get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch (e) { return null; }
    finally { if (db) { try { db.close(); } catch (e) { /* ignore */ } } }
  }
  async function idbSet(key, value) {
    let db = null;
    try {
      db = await idbOpen();
      await new Promise((resolve, reject) => {
        const tx = db.transaction("premium", "readwrite");
        tx.objectStore("premium").put(value, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      return true;
    } catch (e) { return false; }
    finally { if (db) { try { db.close(); } catch (e) { /* ignore */ } } }
  }
  async function idbClear() {
    let db = null;
    try {
      db = await idbOpen();
      await new Promise((resolve, reject) => {
        const tx = db.transaction("premium", "readwrite");
        tx.objectStore("premium").clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (e) { /* ignore */ }
    finally { if (db) { try { db.close(); } catch (e) { /* ignore */ } } }
  }
  // Hard remove: used when a referral trial ends so the decrypted premium copy
  // cannot be read back by anything on the device.
  function idbDelete() {
    return new Promise((resolve) => {
      if (!window.indexedDB) { resolve(false); return; }
      let settled = false, tries = 0;
      const done = (ok) => {
        if (settled) return;
        settled = true;
        try { clearTimeout(guard); } catch (e) { /* ignore */ }
        resolve(!!ok);
      };
      const attempt = () => {
        tries++;
        let req;
        try { req = indexedDB.deleteDatabase("inzira-content"); }
        catch (e) { done(false); return; }
        req.onsuccess = () => done(true);
        req.onerror = () => done(false);
        req.onblocked = () => {
          if (tries < 4) setTimeout(attempt, 350);
          else done(false);
        };
      };
      const guard = setTimeout(() => done(false), 4200);
      attempt();
    });
  }
  function revokeBlobs() {
    Object.keys(IMG_BLOBS).forEach((k) => { try { URL.revokeObjectURL(IMG_BLOBS[k]); } catch (e) {} });
    IMG_BLOBS = {};
  }
  function applyPremium(data) {
    if (!data || !data.bank || !data.bank.questions || !data.lessons || !data.signs) return false;
    revokeBlobs();
    Object.keys(data.images || {}).forEach((path) => {
      try { IMG_BLOBS[path] = b64ToBlob(data.images[path], path); } catch (e) { /* skip */ }
    });
    BANK = data.bank.questions;
    LESSONS = data.lessons;
    SIGNS = data.signs;
    if (typeof window.INZIRA_APPLY_SIGN_FIXES === "function") window.INZIRA_APPLY_SIGN_FIXES(SIGNS);
    window.INZIRA_BANK = data.bank;
    window.INZIRA_LESSONS = LESSONS;
    window.SIGNS = SIGNS;
    Object.keys(SIGNS).forEach((k) => {
      const s = SIGNS[k];
      if (s && typeof s.svg === "string" && s.svg.indexOf("assets/") >= 0) {
        s.svg = s.svg.replace(/src="([^"]+)"/g, (m, p) => 'src="' + imgSrc(p) + '"');
      }
    });
    window.__inziraById = null;
    premiumData = data;
    premiumReady = true;
    return true;
  }
  function restoreFree() {
    revokeBlobs();
    BANK = FREE_BUNDLE_BANK;
    LESSONS = FREE_BUNDLE_LESSONS;
    SIGNS = FREE_BUNDLE_SIGNS;
    if (typeof window.INZIRA_APPLY_SIGN_FIXES === "function") window.INZIRA_APPLY_SIGN_FIXES(SIGNS);
    window.INZIRA_BANK = FREE_BANK_META;
    window.INZIRA_LESSONS = FREE_BUNDLE_LESSONS;
    window.SIGNS = FREE_BUNDLE_SIGNS;
    window.__inziraById = null;
    premiumData = null;
    premiumReady = false;
  }
  async function clearPremiumCache() {
    restoreFree();
    await idbClear();
  }

  /* ============================================================ corrections
     Server-side review overlay (Phase 6A). Approved corrections patch the
     in-memory bank by id; approved material associations gate explanations.
     Nothing here moves the bank into Postgres, and nothing is shown to a
     learner unless an administrator approved it. */
  const CORRECTIONS_KEY = "inzira.corrections.v1";
  let adminBankData = null;   // full bank for the admin review UI only

  // Decrypt the shipped premium bundle with a given AES key (no entitlement
  // required — used by the admin-only content-key path).
  async function decryptBundle(keyB64) {
    const manifest = window.INZIRA_PREMIUM;
    if (!manifest || !keyB64) return null;
    const cached = await idbGet(manifest.bundle);
    if (cached) return cached;
    const res = await fetch(manifest.url + "?v=" + encodeURIComponent(manifest.bundle), { cache: "no-store" });
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    const key = await crypto.subtle.importKey("raw", b64Bytes(keyB64), { name: "AES-GCM" }, false, ["decrypt"]);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64Bytes(manifest.iv) }, key, buf);
    const data = JSON.parse(new TextDecoder().decode(plain));
    if (!data || data.bundle !== manifest.bundle) return null;
    await idbSet(manifest.bundle, data);
    return data;
  }

  // The full 394-question bank for admins, via the admin-only content key.
  async function ensureAdminBank() {
    if (adminBankData) return adminBankData;
    if (!cloudReady() || !isAdmin()) return null;
    try {
      const k = await window.INZIRA_SYNC.adminContentKey();
      if (!k || !k.key) return null;
      adminBankData = await decryptBundle(k.key);
      return adminBankData;
    } catch (e) { return null; }
  }

  function resetCorrections() {
    materialsEnabled = false;
    approvedMaterials = {};
    hiddenQuestions = new Set();
  }

  function applyCorrections(overlay) {
    if (!overlay) return;
    materialsEnabled = !!overlay.materialsEnabled;
    approvedMaterials = overlay.materials || {};
    hiddenQuestions = new Set(overlay.hidden || []);
    const byId = {};
    BANK.forEach((q) => { byId[q.id] = q; });
    (overlay.corrections || []).forEach((c) => {
      const q = byId[c.id];
      const f = c.fields;
      if (!q || !f) return;
      if (typeof f.question === "string") q.q = f.question;
      if (Array.isArray(f.options) && f.options.length) q.o = f.options.slice();
      if (typeof f.answer === "number") q.a = f.answer;
      else if (typeof f.answer === "string" && "abcd".indexOf(f.answer.toLowerCase()) >= 0) q.a = "abcd".indexOf(f.answer.toLowerCase());
      if (typeof f.topic === "string") q.t = f.topic;
      if ("image" in f) q.img = f.image || undefined;
      if (typeof f.explanation === "string") q.e = f.explanation;
    });
    window.__inziraById = null;
  }

  function saveCorrectionsCache(overlay) {
    try {
      localStorage.setItem(CORRECTIONS_KEY, JSON.stringify({
        at: Date.now(),
        until: entitlement.offlineUntil || null,
        overlay
      }));
    } catch (e) { /* storage */ }
  }
  function loadCorrectionsCache() {
    try {
      const c = JSON.parse(localStorage.getItem(CORRECTIONS_KEY) || "null");
      if (!c || !c.overlay) return null;
      if (c.until && Date.now() > Date.parse(c.until)) return null;
      return c.overlay;
    } catch (e) { return null; }
  }
  function clearCorrectionsCache() {
    try { localStorage.removeItem(CORRECTIONS_KEY); } catch (e) {}
  }
  async function refreshCorrections() {
    if (!cloudReady()) return false;
    try {
      const overlay = await window.INZIRA_SYNC.getCorrections();
      if (!overlay) return false;
      applyCorrections(overlay);
      saveCorrectionsCache(overlay);
      return true;
    } catch (e) { return false; }
  }
  async function ensurePremium() {
    if (!entitlementActive()) { premiumReady = false; return false; }
    if (premiumReady && premiumData && premiumData.bundle === entitlement.bundle) return true;
    if (premiumLoading) return premiumLoading;
    const manifest = window.INZIRA_PREMIUM;
    if (!manifest) return false;
    premiumLoading = (async () => {
      try {
        if (manifest.bundle !== entitlement.bundle || manifest.keyId !== entitlement.contentKeyId) return false;
        const cached = await idbGet(manifest.bundle);
        if (cached) return applyPremium(cached);
        if (!entitlement.contentKey) return false;
        const res = await fetch(manifest.url + "?v=" + encodeURIComponent(manifest.bundle), { cache: "no-store" });
        if (!res.ok) return false;
        const buf = await res.arrayBuffer();
        const key = await crypto.subtle.importKey(
          "raw", b64Bytes(entitlement.contentKey), { name: "AES-GCM" }, false, ["decrypt"]
        );
        const plain = await crypto.subtle.decrypt(
          { name: "AES-GCM", iv: b64Bytes(manifest.iv) }, key, buf
        );
        const data = JSON.parse(new TextDecoder().decode(plain));
        if (!data || data.bundle !== manifest.bundle) return false;
        applyPremium(data);
        await idbSet(manifest.bundle, data);
        return true;
      } catch (e) { return false; }
      finally { premiumLoading = null; }
    })();
    return premiumLoading;
  }

  async function refreshEntitlement() {
    if (!cloudReady()) return false;
    try {
      const prev = Object.assign({}, entitlement);
      const raw = await window.INZIRA_SYNC.entitlement(deviceId());
      const claims = await verifyLease(raw && raw.lease, true);
      if (!claims) {
        clearEntitlement();
        if (prev.source === "referral" || prev.referralTrial) await purgeTrialAccess("revoked", { toast: true });
        return false;
      }
      entitlement = claimsToEntitlement(claims, raw.content);
      saveEntitlementCache(raw.lease);
      await reconcileReferralAccess(prev);
      if (entitlementActive()) await ensurePremium();
      else { premiumReady = false; }
      return true;
    } catch (e) { return false; }
  }
  async function touchSchoolPresence(force) {
    if (!cloudReady() || !window.INZIRA_SYNC || !window.INZIRA_SYNC.schoolTouchLastSeen) return false;
    const u = authUser();
    if (!u) return false;
    const key = "inzira.presence.v1";
    const now = Date.now();
    if (!force) {
      try {
        const prev = JSON.parse(localStorage.getItem(key) || "{}");
        if (prev.uid === u.id && now - (Number(prev.at) || 0) < 15 * 60 * 1000) return false;
      } catch (e) { /* ignore */ }
    }
    if (presenceBusy) return false;
    presenceBusy = true;
    let touched = false;
    try {
      const res = await window.INZIRA_SYNC.schoolTouchLastSeen();
      touched = !!(res && res.updated > 0);
      try { localStorage.setItem(key, JSON.stringify({ uid: u.id, at: now })); } catch (e) { /* ignore */ }
    } catch (e) { /* best effort: offline or not a school learner */ }
    presenceBusy = false;
    return touched;
  }
  async function refreshSchoolContext() {
    schoolContextSynced = false;
    if (!cloudReady()) {
      schoolContext = null;
      schoolOverviewData = null;
      schoolPaymentsData = null;
      learnerSchoolData = null;
      updateSchoolEntry();
      return;
    }
    try { schoolContext = await window.INZIRA_SYNC.schoolMe(); schoolContextSynced = true; }
    catch (e) { schoolContext = null; }
    try { learnerSchoolData = window.INZIRA_SYNC.schoolMyData ? await window.INZIRA_SYNC.schoolMyData() : null; }
    catch (e) { learnerSchoolData = null; }
    schoolOverviewData = null;
    schoolPaymentsData = null;
    schoolRosterData = null;
    schoolRequestsData = null;
    schoolTab = "overview";
    updateSchoolEntry();
    // Refresh presence before showing the learner's transparency view so the
    // activity date is current (and re-read schoolSees after the touch lands).
    const activeSeat = !!(learnerSchoolData && learnerSchoolData.status === "active"
      && learnerSchoolData.verified && learnerSchoolData.licenceActive !== false);
    if (activeSeat) {
      const touched = await touchSchoolPresence(true);
      if (touched) {
        try { learnerSchoolData = window.INZIRA_SYNC.schoolMyData ? await window.INZIRA_SYNC.schoolMyData() : learnerSchoolData; }
        catch (e) { /* keep the previous copy */ }
      }
    }
  }
  function updateSchoolEntry() {
    // Shown to any signed-in user: staff get the dashboard, learners get
    // seat request/leave, and a signed-in learner with no school gets the join form.
    const on = !!authUser();
    const side = document.getElementById("schoolNav");
    if (side) side.classList.toggle("hide", !on);
  }
  async function loadSchoolOverview() {
    if (!cloudReady()) return;
    schoolLoading = true;
    try { schoolOverviewData = await window.INZIRA_SYNC.schoolOverview(); }
    catch (e) { schoolOverviewData = null; }
    schoolLoading = false;
  }
  async function loadSchoolPayments() {
    if (!cloudReady()) return;
    schoolLoading = true;
    try { schoolPaymentsData = await window.INZIRA_SYNC.schoolPaymentsMine() || []; }
    catch (e) { schoolPaymentsData = []; }
    schoolLoading = false;
  }
  async function loadSchoolRoster() {
    if (!cloudReady()) return;
    schoolLoading = true;
    try { schoolRosterData = await window.INZIRA_SYNC.schoolRoster() || []; }
    catch (e) { schoolRosterData = []; }
    schoolLoading = false;
  }
  async function loadSchoolRequests() {
    if (!cloudReady()) return;
    schoolLoading = true;
    try { schoolRequestsData = await window.INZIRA_SYNC.schoolRequests() || []; }
    catch (e) { schoolRequestsData = []; }
    schoolLoading = false;
  }
  function schoolCountText(count) {
    if (!count) return "—";
    if (count.suppressed) return t("schoolFewerThan5");
    return count.value === null || count.value === undefined ? "—" : String(count.value);
  }

  function applyRole(role) {
    try {
      if (role === "admin") localStorage.setItem("inzira.admin.v1", "1");
      else localStorage.removeItem("inzira.admin.v1");
    } catch (e) { /* ignore */ }
    updateAdminEntry();
  }

  function updateAdminEntry() {
    const on = isAdmin();
    const side = document.getElementById("adminNav");
    const top = document.getElementById("adminTopBtn");
    if (side) side.classList.toggle("hide", !on);
    if (top) top.classList.toggle("hide", !on);
  }

  function today() {
    const d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }

  function touchStreak() {
    const t = today();
    if (state.lastActive === t) return;
    const y = new Date();
    y.setDate(y.getDate() - 1);
    const yKey = y.getFullYear() + "-" + (y.getMonth() + 1) + "-" + y.getDate();
    state.streak = state.lastActive === yKey ? (state.streak || 0) + 1 : 1;
    state.lastActive = t;
  }

  function topicStat(key) {
    if (!state.topics[key]) state.topics[key] = { seen: 0, correct: 0 };
    return state.topics[key];
  }

  /* ----------------------------------------------------------------- utils */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const view = $("#view");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Vendored Lucide icons (data/icons.js). Decorative by default.
  const ico = (name, cls) => (window.icon ? window.icon(name, cls) : "");
  function hydrateIcons(root) {
    (root || document).querySelectorAll("[data-ico]").forEach((el) => {
      const size = Number(el.getAttribute("data-size")) || 20;
      el.innerHTML = ico(el.getAttribute("data-ico"));
      const svg = el.firstElementChild;
      if (svg) { svg.setAttribute("width", size); svg.setAttribute("height", size); }
    });
  }

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.rw[key] || key;
  }

  function topicName(key) {
    const t0 = TOPICS[key];
    return t0 ? (t0[state.lang] || t0.rw) : key;
  }

  // Keep the static shell (sidebar + bottom bar) in the active language.
  function syncChrome() {
    const map = {
      home: "navHome", practice: "navPractice", mocks: "navMocks", signs: "navSigns",
      stats: "navStats", school: "schoolTitle", admin: "adminTitle",
      account: "account", settings: "settings"
    };
    document.querySelectorAll(".side-item[data-nav], .tab[data-nav]").forEach((b) => {
      const key = map[b.dataset.nav];
      if (!key) return;
      const label = b.querySelector("span:last-child");
      if (label) label.textContent = t(key);
    });
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (key && t(key) !== key) el.textContent = t(key);
    });
    const mb = document.getElementById("menuBtn");
    if (mb) mb.setAttribute("aria-label", t("menu"));
    const cb = document.getElementById("drawerClose");
    if (cb) cb.setAttribute("aria-label", t("closeMenu"));
    const region = document.getElementById("toasts");
    if (region) region.setAttribute("aria-label", t("notifRegion"));
  }

  // One place that changes the UI language, so the <html lang> attribute, the
  // top-bar button and the tagline never drift out of sync.
  function setLang(lang) {
    state.lang = lang;
    save();
    $("#langBtn").textContent = lang.toUpperCase();
    $("#brandSub").textContent = t("tagline");
    document.documentElement.lang = lang;
    syncChrome();
    render();
  }

  // Theme is applied as an attribute so it can be forced, not only follow the OS.
  function applyTheme() {
    const theme = state.theme || "auto";
    document.documentElement.setAttribute("data-theme", theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const dark = theme === "dark" ||
        (theme === "auto" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
      meta.setAttribute("content", dark ? "#0b1520" : "#0b4f8a");
    }
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* =================================================================== toasts
     One application-wide notification system. Toasts stack in a fixed region,
     carry a type (success / error / warning / info / loading), are announced to
     assistive tech, auto-dismiss after a sensible delay, can be dismissed by
     hand and de-duplicate repeated identical messages. */
  const TOAST_TYPES = {
    success: { icon: "circle-check", ms: 3200, role: "status" },
    error: { icon: "alert-triangle", ms: 5200, role: "alert" },
    warning: { icon: "alert-triangle", ms: 4400, role: "alert" },
    info: { icon: "info", ms: 3200, role: "status" },
    loading: { icon: null, ms: 0, role: "status" }
  };

  function reduceMotion() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function toastRegion() {
    let r = document.getElementById("toasts");
    if (!r) {
      r = document.createElement("div");
      r.id = "toasts";
      r.className = "toast-region";
      r.setAttribute("role", "region");
      document.body.appendChild(r);
    }
    return r;
  }

  function dismissToast(el) {
    if (!el || el.classList.contains("out")) return;
    clearTimeout(el._izTimer);
    el.classList.add("out");
    const done = () => { if (el.parentNode) el.parentNode.removeChild(el); };
    if (reduceMotion()) done();
    else setTimeout(done, 220);
  }

  function toastHandle(el) {
    return {
      el,
      close: () => dismissToast(el),
      update: (msg) => {
        const m = el.querySelector(".toast-msg");
        if (m) m.textContent = String(msg);
      }
    };
  }

  function toast(message, opts) {
    opts = opts || {};
    const type = TOAST_TYPES[opts.type] ? opts.type : "info";
    const cfg = TOAST_TYPES[type];
    const text = String(message == null ? "" : message);
    const key = opts.key || (type + "|" + text);
    const region = toastRegion();

    // De-duplicate: refresh an identical toast instead of stacking a new one.
    const existing = opts.force ? null : Array.prototype.find.call(region.children, (c) => c.dataset.toastKey === key);
    if (existing) {
      clearTimeout(existing._izTimer);
      existing._izTimer = cfg.ms ? setTimeout(() => dismissToast(existing), cfg.ms) : null;
      existing.classList.remove("pulse");
      void existing.offsetWidth;
      existing.classList.add("pulse");
      return toastHandle(existing);
    }

    const el = document.createElement("div");
    el.className = "toast toast-" + type;
    el.dataset.toastKey = key;
    el.setAttribute("role", cfg.role);
    el.setAttribute("aria-live", cfg.role === "alert" ? "assertive" : "polite");
    const iconHtml = cfg.icon
      ? `<span class="toast-ico" aria-hidden="true">${ico(cfg.icon, "ico")}</span>`
      : `<span class="toast-ico toast-spin" aria-hidden="true"></span>`;
    el.innerHTML = `${iconHtml}<span class="toast-msg">${esc(text)}</span>` +
      `<button class="toast-x" type="button" aria-label="${esc(t("closeMenu"))}">${ico("x", "ico")}</button>`;
    region.appendChild(el);
    if (!reduceMotion()) requestAnimationFrame(() => el.classList.add("in"));

    const ms = typeof opts.duration === "number" ? opts.duration : cfg.ms;
    if (ms) el._izTimer = setTimeout(() => dismissToast(el), ms);
    el.querySelector(".toast-x").addEventListener("click", () => dismissToast(el));
    return toastHandle(el);
  }

  ["success", "error", "warning", "info"].forEach((ty) => {
    toast[ty] = (msg, opts) => toast(msg, Object.assign({}, opts, { type: ty }));
  });
  // Sticky processing feedback; resolve it by closing and showing a result toast.
  toast.loading = (msg, opts) => toast(msg, Object.assign({}, opts, { type: "loading", duration: 0 }));
  toast.dismissAll = () => { const r = document.getElementById("toasts"); if (r) Array.prototype.forEach.call(r.children, dismissToast); };

  /* ==================================================================== modal
     Promise-based dialog. confirm() / prompt() are replaced everywhere by
     these so destructive actions still require explicit approval. */
  let modalSeq = 0;

  function modalRoot() {
    let r = document.getElementById("modalRoot");
    if (!r) {
      r = document.createElement("div");
      r.id = "modalRoot";
      r.className = "modal-root";
      r.hidden = true;
      document.body.appendChild(r);
    }
    return r;
  }

  function openModal(o) {
    o = o || {};
    const root = modalRoot();
    const id = "modal-" + (++modalSeq);
    const danger = !!o.danger;
    const withInput = !!o.input;
    const inputField = withInput
      ? (o.input.multiline
        ? `<textarea id="${id}-in" class="modal-input" rows="3" placeholder="${esc(o.input.placeholder || "")}">${esc(o.input.value || "")}</textarea>`
        : `<input id="${id}-in" class="modal-input" type="text" placeholder="${esc(o.input.placeholder || "")}" value="${esc(o.input.value || "")}">`)
      : "";
    root.innerHTML = `
      <div class="modal-scrim" data-modal-scrim></div>
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="${id}-t"${o.message ? ` aria-describedby="${id}-m"` : ""}>
        <div class="modal-head">
          <span class="modal-ico ${danger ? "danger" : ""}" aria-hidden="true">${ico(o.icon || (danger ? "alert-triangle" : "info"), "ico")}</span>
          <h2 id="${id}-t">${esc(o.title || t("confirmTitle"))}</h2>
        </div>
        ${o.message ? `<p class="modal-msg" id="${id}-m">${esc(o.message)}</p>` : ""}
        ${inputField}
        <div class="modal-actions">
          ${o.cancelText === null ? "" : `<button class="btn btn-ghost" type="button" data-modal-cancel>${esc(o.cancelText || t("cancel"))}</button>`}
          <button class="btn ${danger ? "btn-danger" : "btn-primary"}" type="button" data-modal-ok>${esc(o.confirmText || t("ok"))}</button>
        </div>
      </div>`;
    root.hidden = false;
    document.body.classList.add("modal-open");
    const prevFocus = document.activeElement;
    const inputEl = withInput ? document.getElementById(id + "-in") : null;
    const okBtn = root.querySelector("[data-modal-ok]");
    const cancelBtn = root.querySelector("[data-modal-cancel]");
    const focusTarget = inputEl || (danger && cancelBtn ? cancelBtn : okBtn);
    if (focusTarget) setTimeout(() => focusTarget.focus({ preventScroll: true }), 20);

    const value = () => (inputEl ? (inputEl.value || "") : true);

    return new Promise((resolve) => {
      let settled = false;
      function finish(v) {
        if (settled) return;
        settled = true;
        root.hidden = true;
        root.innerHTML = "";
        document.body.classList.remove("modal-open");
        document.removeEventListener("keydown", onKey, true);
        if (prevFocus && prevFocus.focus) { try { prevFocus.focus({ preventScroll: true }); } catch (e) {} }
        resolve(v);
      }
      function accept() {
        if (withInput && o.input.required && !String(inputEl.value || "").trim()) {
          inputEl.focus();
          return;
        }
        finish(value());
      }
      function cancel() { finish(withInput ? null : false); }
      function onKey(e) {
        if (e.key === "Escape") { e.preventDefault(); cancel(); return; }
        if (e.key === "Enter" && !(withInput && o.input.multiline)) {
          // Let Enter on the cancel button trigger its own click.
          if (document.activeElement && document.activeElement.hasAttribute && document.activeElement.hasAttribute("data-modal-cancel")) return;
          e.preventDefault(); accept(); return;
        }
        if (e.key === "Tab") {
          const f = root.querySelectorAll('button, input, textarea, a[href], [tabindex]:not([tabindex="-1"])');
          if (!f.length) return;
          const first = f[0], last = f[f.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      }
      okBtn.addEventListener("click", accept);
      if (cancelBtn) cancelBtn.addEventListener("click", cancel);
      const scrim = root.querySelector("[data-modal-scrim]");
      if (scrim) scrim.addEventListener("click", cancel);
      document.addEventListener("keydown", onKey, true);
    });
  }

  function confirmDialog(o) {
    return openModal(Object.assign({ danger: true, icon: "alert-triangle", confirmText: t("ok"), cancelText: t("cancel") }, o || {}));
  }
  // Returns the entered string, or null when cancelled.
  function promptDialog(o) {
    return openModal(Object.assign({ input: { required: false } }, o || {}));
  }

  function fmtTime(ms) {
    const s = Math.max(0, Math.round(ms / 1000));
    return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }

  function readiness() {
    const exams = state.exams.slice(-5);
    const examPct = exams.length ? exams.reduce((s, e) => s + e.score / e.total, 0) / exams.length : 0;
    const practicePct = state.answered ? state.correct / state.answered : 0;
    const evidence = Math.min(1, exams.length / 4 * 0.6 + Math.min(state.answered, 120) / 120 * 0.4);
    const raw = exams.length ? examPct * 0.7 + practicePct * 0.3 : practicePct * 0.8;
    return Math.round(Math.max(0, Math.min(1, raw)) * evidence * 100);
  }

  function readinessLabel(v) {
    if (v >= 70) return t("ready");
    if (v >= 40) return t("almost");
    return t("notReady");
  }

  function weakTopics() {
    return Object.keys(state.topics)
      .map((k) => ({ key: k, ...state.topics[k], pct: state.topics[k].seen ? state.topics[k].correct / state.topics[k].seen : 0 }))
      .filter((x) => x.seen >= 3)
      .sort((a, b) => a.pct - b.pct)
      .slice(0, 3);
  }

  function prep(q) {
    // Options are shuffled per attempt. Combination answers ("A na B ni
    // ibisubizo by'ukuri") are re-lettered against the new positions of the
    // options they name, while each answer keeps its own identity and correct
    // flag (see options.js). If the helper failed to load, show the original
    // order rather than shuffling with stale letters.
    const O = window.INZIRA_OPTIONS;
    const options = O
      ? O.prepare(q.o, q.a).options
      : q.o.map((text, i) => ({ text, correct: i === q.a }));
    return { id: q.id, q: q.q, img: q.img || null, e: q.e || null, t: q.t, options };
  }

  /* ------------------------------------------------------------- accounts */
  // The free tier is deliberately small: enough to prove the product, not
  // enough to pass without paying. Change these three numbers, nothing else.
  const FREE_MOCKS = 1;      // mock exams a free account may sit
  const FREE_SAMPLE = 10;    // questions a free account may practise
  const FREE_LESSONS = 2;    // lessons readable for free
  const FREE_SIGNS = 10;     // teaching cards visible for free

  function metric(name, props) {
    try { if (window.INZIRA_METRICS) window.INZIRA_METRICS.track(name, props); } catch (e) { /* best effort */ }
  }
  function authUser() {
    return window.INZIRA_AUTH && window.INZIRA_AUTH.current();
  }
  function isFull() {
    return entitlementActive() && premiumReady;
  }
  function lessonLocked(i) {
    return !isFull() && i >= FREE_LESSONS;
  }
  function practicePool() {
    const pool = isFull() ? BANK : freeSample();
    return pool.filter((q) => !hiddenQuestions.has(q.id));
  }
  // Evenly-spaced pick of n items across an array (deterministic).
  function even(arr, n) {
    if (arr.length <= n) return arr.slice();
    const step = arr.length / n;
    return Array.from({ length: n }, (_, i) => arr[Math.floor(i * step)]);
  }
  // The free tier's question set: one per topic first (so no topic shows zero),
  // then fill with picture questions, because signs are the main draw.
  function freeSample() {
    const out = [];
    const used = new Set();
    const src = BANK.filter((q) => !hiddenQuestions.has(q.id));
    Object.keys(TOPICS).forEach((k) => {
      const list = src.filter((q) => q.t === k);
      const pick = list.filter((q) => q.img)[0] || list[0];
      if (pick && !used.has(pick.id)) { out.push(pick); used.add(pick.id); }
    });
    const rest = src.filter((q) => !used.has(q.id));
    const pics = rest.filter((q) => q.img);
    const text = rest.filter((q) => !q.img);
    while (out.length < FREE_SAMPLE && (pics.length || text.length)) {
      const q = pics.length ? pics.shift() : text.shift();
      out.push(q);
      used.add(q.id);
    }
    return out.slice(0, FREE_SAMPLE);
  }
  function totalQuestions() {
    return (FREE_BANK_META && FREE_BANK_META.totals && FREE_BANK_META.totals.questions) || BANK.length;
  }
  function totalImages() {
    return (FREE_BANK_META && FREE_BANK_META.totals && FREE_BANK_META.totals.images) || BANK.filter((q) => q.img).length;
  }
  function totalLessons() {
    return (FREE_BANK_META && FREE_BANK_META.totals && FREE_BANK_META.totals.lessons) || LESSONS.length;
  }
  function totalSigns() {
    return (FREE_BANK_META && FREE_BANK_META.totals && FREE_BANK_META.totals.signs) || Object.keys(SIGNS).length;
  }
  function authMode() {
    return window.INZIRA_AUTH ? window.INZIRA_AUTH.mode() : "local";
  }
  function isAdmin() {
    try { return localStorage.getItem("inzira.admin.v1") === "1"; } catch (e) { return false; }
  }

  function paidExpiry() {
    // Only meaningful while the paid source is active. A school seat is shown
    // by accessLabel(), not as a paid expiry.
    return entitlement.source === "paid" ? entitlement.planExpires : 0;
  }
  function accessLabel() {
    if (entitlement.source === "school" && entitlement.schoolName) return entitlement.schoolName;
    if (entitlement.source === "referral") return t("profPlanTrial");
    const exp = paidExpiry();
    if (exp) return t("payUntil") + " " + fmtDate(exp);
    return t("planFull");
  }

  /* -------------------------------------------------------------- payments */
  // Prices are the single source of truth for the pay screen and the server row.
  const PLANS = [
    { id: "day",     days: 1,  amount: 200,  label: { rw: "Umunsi 1", en: "1 day", fr: "1 jour" } },
    { id: "week",    days: 7,  amount: 700,  label: { rw: "Iminsi 7", en: "7 days", fr: "7 jours" } },
    { id: "month",   days: 30, amount: 1500, label: { rw: "Ukwezi", en: "30 days", fr: "30 jours" }, popular: true },
    { id: "quarter", days: 90, amount: 2500, label: { rw: "Amezi 3", en: "90 days", fr: "90 jours" } }
  ];
  const MOMO = {
    number: "0781147055",
    code: "*182*8*1*857391#",
    name: "Inzira"
  };

  function planById(id) {
    return PLANS.filter((p) => p.id === id)[0] || PLANS[2];
  }
  function money(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }
  function fmtDate(ms) {
    if (!ms) return "—";
    const d = new Date(ms);
    const p2 = (n) => String(n).padStart(2, "0");
    return p2(d.getDate()) + "/" + p2(d.getMonth() + 1) + "/" + d.getFullYear();
  }
  function daysLeft(ms) {
    return Math.max(0, Math.ceil((ms - Date.now()) / 86400000));
  }
  // A short, readable claim code the learner types into the MoMo reason field.
  function newRef() {
    const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "";
    try {
      const buf = new Uint8Array(6);
      crypto.getRandomValues(buf);
      for (let i = 0; i < 6; i++) out += A[buf[i] % A.length];
    } catch (e) {
      for (let i = 0; i < 6; i++) out += A[Math.floor(Math.random() * A.length)];
    }
    return "INZ-" + out;
  }

  let pay = { plan: "month", txn: "", phone: "", busy: false, error: null };
  let payRows = null;   // null = not loaded yet
  let iremboServices = null;
  let iremboRows = null;
  let iremboJobs = null;
  let iremboServiceCode = null;
  let iremboBusy = false;
  let iremboError = false;
  let adminIremboRows = null;
  let adminIremboJobs = null;
  let adminIremboLoading = false;
  let adminIremboError = false;
  let adminIremboFilter = "pending";
  let adminRows = null;
  let adminProfiles = null;
  let adminProfilesError = false;
  let adminBusy = false;
  let adminLoading = false;
  let adminTab = "overview";
  let adminQuestionData = null;    // { materialsEnabled, reviews, corrections }
  let adminQuestionLoading = false;
  let adminQuestionId = null;      // selected question id (detail view)
  let adminQuestionBankArr = null; // full 394-question bank for review
  let adminQuestionBusy = false;
  let adminQuestionEvents = [];
  let adminReferralData = null;
  let adminReferralLoading = false;
  let adminReferralBusy = false;
  let adminReferralError = false;
  let adminQSearch = "";
  let adminQTopicFilter = "all";
  let adminQStatusFilter = "all";
  let adminPayFilter = "pending";
  let adminLearnerFilter = "all";
  let adminCacheKeys = null;
  let adminStorage = null;
  let adminLastLoaded = null;
  let adminInsightsData = null;
  let adminInsightsLoading = false;
  let adminExamStatsData = null;
  let faqData = null;
  let faqQuery = "";
  let activeFaqId = null;
  let adminFaqData = null;
  let adminFaqEditing = null;
  let adminFaqLoading = false;
  let notifData = null;
  let notifUnread = 0;
  let notifLoading = false;
  let adminNotifData = null;
  let adminNotifLoading = false;
  let adminNotifSending = false;
  let receiptsData = null;
  let supportListData = null;
  let supportThreadId = null;
  let supportThreadData = null;
  let supportBusy = false;
  let adminSupportData = null;
  let adminSupportThreadId = null;
  let adminSupportThreadData = null;
  let adminSupportBusy = false;
  let adminSupportLoading = false;
  let adminSupportThreadLoading = false;
  let certData = null;
  let certBusy = false;
  let verifyCode = null;
  let verifyResult = null;
  let verifyLoading = false;
  let adminCertData = null;
  let adminCertLoading = false;
  let adminSchools = null;
  let adminSchoolsError = false;
  let adminSchoolsLoading = false;
  let adminSchoolId = null;
  let adminSchool = null;
  let adminSchoolError = false;
  let adminSchoolLoading = false;
  let adminSchoolBusy = false;
  let adminSchoolNew = false;
  let schoolContext = null;
  let schoolOverviewData = null;
  let schoolPaymentsData = null;
  let schoolLoading = false;
  let schoolTab = "overview";
  let learnerSchoolData = null;
  let schoolRosterData = null;
  let schoolRequestsData = null;
  let schoolRosterQuery = "";
  let schoolLearnerId = null;

  /* ------------------------------------------------------------- nav state */
  let current = "home";
  let exam = null;      // live exam
  let resultReviewOpen = true;  // result screen: review list expanded?
  let resultOpenRow = -1;       // result screen: which answer row is open
  let statsHistoryAll = false;  // stats: show every recorded attempt
  let pendingCelebration = null; // result record awaiting a one-time pass flourish
  let practice = null;  // live practice session
  let activeLesson = null;
  let lessonAnchor = null;    // block to scroll to after opening a lesson
  let signTab = "cards";      // "cards" (20 teaching cards) | "exam" (exam pictures)
  let signFamily = "all";     // filter inside the exam tab
  let activeExamIndex = null; // index into state.exams for the attempt detail

  function nav(screen, opts) {
    // Re-entering the console always refetches: a stale payment list is worse
    // than one extra request.
    if (screen === "admin" && current !== "admin") resetAdminCache();
    // Only a live sit can be lost; the result screen already saved its record.
    if (exam && current === "exam" && screen !== "exam") {
      if (opts && opts.force) {
        stopTimer();
        exam = null;
      } else {
        const target = screen;
        confirmDialog({
          title: t("quit"), message: t("quitConfirm"),
          confirmText: t("quit"), cancelText: t("cancel"), danger: true
        }).then((ok) => { if (ok) nav(target, { force: true }); });
        return;
      }
    }
    // The renew toggle is a one-screen choice; leaving the pay screen resets it.
    if (screen !== "pay") state.renew = false;
    // A finished drill should not trap the learner on its summary.
    if (screen === "practice" && practice && practice.idx >= practice.pool.length) practice = null;
    document.querySelector(".tabbar")?.classList.remove("hide");
    document.querySelector(".sidebar")?.classList.remove("hide");
    current = screen;
    document.querySelectorAll(".tab, .side-item[data-nav]").forEach((b) => {
      b.classList.toggle("active", b.dataset.nav === screen);
    });
    render();
    view.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
    // Entering the school screen refreshes the server context so a learner who
    // just finished a mock sees current "What your school sees" values.
    if (screen === "school" && authUser() && cloudReady()) {
      refreshSchoolContext().then(() => { if (current === "school") render(); });
    }
  }

  function render() {
    view.dataset.screen = current;
    // Keep the referral-trial countdown visible on every screen it unlocks.
    try { updateTrialBanner(); } catch (e) { /* ignore */ }
    // Ads follow the active screen and entitlement; sync after the DOM updates.
    if (window.INZIRA_ADS) requestAnimationFrame(() => { try { window.INZIRA_ADS.sync(); } catch (e) {} });
    // Photo-backed surfaces (welcome, sign-in) are keyed on the body so the
    // fixed backdrop can sit behind the whole app shell.
    const A = window.INZIRA_AUTH;
    const recovery = !!(A && A.recoveryPending && A.recoveryPending());
    const screenKey = current === "account" && !authUser() && !recovery ? "auth" : current;
    document.body.dataset.screen = screenKey;
    document.body.classList.toggle("focus-mode", current === "exam" || current === "result" || current === "sign");
    if (current !== "exam") document.body.classList.remove("exam-sheet-open");
    if (current === "home") return renderHome();
    if (current === "welcome") return renderWelcome();
    if (current === "practice") return practice ? renderPractice() : renderPracticePicker();
    if (current === "saved") return renderSaved();
    if (current === "signs") return renderSigns();
    if (current === "mocks") return renderMocks();
    if (current === "stats") return renderStats();
    if (current === "exam-detail") return renderExamDetail();
    if (current === "settings") return renderSettings();
    if (current === "help") return renderHelp();
    if (current === "notifications") return renderNotifications();
    if (current === "receipts") return renderReceipts();
    if (current === "renewal") return renderRenewal();
    if (current === "support") return renderSupport();
    if (current === "certificates") return renderCertificates();
    if (current === "verify") return renderVerify();
    if (current === "exam-intro") return renderExamIntro();
    if (current === "exam") return renderExam();
    if (current === "result") return renderResult();
    if (current === "sign") return renderSignDetail();
    if (current === "lesson") return renderLesson();
    if (current === "premium") return renderPremiumPending();
    if (current === "pay") return renderPay();
    if (current === "irembo") return renderIrembo();
    if (current === "admin") return renderAdmin();
    if (current === "school") return renderSchool();
    if (current === "account") return renderAuth();
    renderHome();
  }

  /* ------------------------------------------------------------------ home */
  let welcomeStep = 0;

  function renderWelcome() {
    const steps = [
      { icon: "graduation-cap", t: "welcome1Title", b: "welcome1Body" },
      { icon: "target", t: "welcome2Title", b: "welcome2Body" },
      { icon: "unlock", t: "welcome3Title", b: "welcome3Body" }
    ];
    document.querySelector(".tabbar")?.classList.add("hide");
    document.querySelector(".sidebar")?.classList.add("hide");
    welcomeStep = Math.max(0, Math.min(welcomeStep, steps.length - 1));
    const s = steps[welcomeStep];
    const last = welcomeStep === steps.length - 1;
    view.innerHTML = `
      <div class="onboard">
        <div class="onboard-progress">
          <div class="bar"><i style="width:${Math.round(((welcomeStep + 1) / steps.length) * 100)}%"></i></div>
          <span class="onboard-count">${welcomeStep + 1} / ${steps.length}</span>
        </div>
        <div class="seg onboard-lang" role="group" aria-label="${esc(t("language"))}">
          ${[["rw", "Kinyarwanda"], ["en", "English"], ["fr", "Français"]].map(([code, label]) => `<button type="button" data-lang="${code}" class="${state.lang === code ? "active" : ""}" lang="${code}">${label}</button>`).join("")}
        </div>
        <div class="onboard-hero">
          <div class="onboard-icon">${ico(s.icon, "ico")}</div>
          <h1 class="onboard-title">${esc(t(s.t))}</h1>
          <p class="onboard-body">${esc(t(s.b))}</p>
        </div>
        <div class="onboard-actions">
          <button class="btn btn-primary" data-act="welcome-next">${esc(last ? t("welcomeStart") : t("welcomeNext"))}</button>
          ${last ? "" : `<button class="btn btn-ghost" data-act="welcome-skip">${esc(t("welcomeSkip"))}</button>`}
          <button class="link onboard-signin" data-act="welcome-signin">${esc(t("signIn"))}</button>
        </div>
      </div>`;
  }

  function finishWelcome(next) {
    state.onboarded = true;
    save();
    document.querySelector(".tabbar")?.classList.remove("hide");
    document.querySelector(".sidebar")?.classList.remove("hide");
    welcomeStep = 0;
    nav(next || "home");
  }

  /* ----------------------------------------------------- guided role tour */
  // Coach-mark overlay (spotlight on the real control + card beside it).
  // The screen underneath is the live app, not a separate tour screen. Steps
  // only follow existing permissions; they never change roles or access.
  // Version 2 so the new coach-mark tour still shows once even on a device that
  // saw the earlier draft slide tour (draft stored 1 under the same key).
  const TOUR_VERSION = 2;
  let tourRole = null;
  let tourSteps = [];
  let tourStep = 0;
  let tourReturn = "home";
  let tourUncertain = false;
  let tourOverlay = null;
  let tourCard = null;
  let tourSpot = null;
  let tourOpen = false;
  let tourStepSeq = 0;
  let tourSavedTabs = null;
  let tourRaf = 0;
  let schoolContextSynced = false;

  function tourWait(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }

  function tourLearnerSchoolStep() {
    const d = learnerSchoolData;
    if (!cloudReady()) {
      return {
        screen: "school",
        target: [".card.admin-denied", "#view .ui-state"],
        pos: "bottom", icon: "wifi-off", t: "tourOfflineSchoolT", b: "tourOfflineSchoolB"
      };
    }
    if (d && d.status === "pending") {
      return {
        screen: "school",
        target: ['[data-tour="school-pending"] .admin-note', '[data-tour="school-pending"]', ".school-tabs, .school-join-sees"],
        pos: "bottom", icon: "clock", t: "tourLearnPendingT", b: "tourLearnPendingB"
      };
    }
    if (d && d.status === "active" && d.licenceActive === false) {
      return {
        screen: "school",
        target: ['[data-tour="school-paused"] .admin-block-head', '[data-tour="school-paused"]'],
        pos: "bottom", icon: "lock", t: "tourLearnPausedT", b: "tourLearnPausedB"
      };
    }
    if (d && d.status === "active" && d.verified) {
      return {
        screen: "school",
        target: ['[data-tour="school-sees"] .admin-block-head', '[data-tour="school-sees"]'],
        pos: "bottom", icon: "eye", t: "tourLearnActiveT", b: "tourLearnActiveB"
      };
    }
    return {
      screen: "school",
      target: [".school-join-sees", '[data-tour="school-join"]'],
      pos: "auto", icon: "graduation-cap", t: "tourLearnJoinT", b: "tourLearnJoinB"
    };
  }

  function tourStepsFor(role) {
    if (role === "owner") {
      return [
        { icon: "graduation-cap", t: "tourOwnerWelcomeT", b: "tourOwnerWelcomeB" },
        { icon: "layers", t: "tourOwnerTabsT", b: "tourOwnerTabsB", screen: "school", tab: "overview", target: [".school-tabs"], pos: "bottom" },
        { icon: "gauge", t: "tourOwnerOverviewT", b: "tourOwnerOverviewB", screen: "school", tab: "overview", target: [".admin-kpis", ".admin-block"], pos: "bottom" },
        { icon: "user-plus", t: "tourOwnerRequestsT", b: "tourOwnerRequestsB", screen: "school", tab: "requests", target: ['.school-tabs [data-school-tab="requests"]'], pos: "bottom" },
        { icon: "users", t: "tourRosterT", b: "tourRosterB", screen: "school", tab: "roster", target: ['.school-tabs [data-school-tab="roster"]'], pos: "bottom" },
        { icon: "credit-card", t: "tourOwnerPaymentsT", b: "tourOwnerPaymentsB", screen: "school", tab: "payments", target: ['.school-tabs [data-school-tab="payments"]'], pos: "bottom" },
        { icon: "circle-check", t: "tourAllSetTitle", b: "tourAllSetStaffB" }
      ];
    }
    if (role === "instructor") {
      return [
        { icon: "graduation-cap", t: "tourInstWelcomeT", b: "tourInstWelcomeB" },
        { icon: "layers", t: "tourInstTabsT", b: "tourInstTabsB", screen: "school", tab: "overview", target: [".school-tabs"], pos: "bottom" },
        { icon: "gauge", t: "tourInstOverviewT", b: "tourInstOverviewB", screen: "school", tab: "overview", target: [".admin-kpis", ".admin-block"], pos: "bottom" },
        { icon: "users", t: "tourRosterT", b: "tourRosterB", screen: "school", tab: "roster", target: ['.school-tabs [data-school-tab="roster"]'], pos: "bottom" },
        { icon: "circle-check", t: "tourAllSetTitle", b: "tourAllSetStaffB" }
      ];
    }
    if (role === "admin") {
      return [
        { icon: "shield-check", t: "tourAdminWelcomeT", b: "tourAdminWelcomeB" },
        { icon: "layers", t: "tourAdminTabsT", b: "tourAdminTabsB", screen: "admin", tab: "overview", target: [".admin-tabs"], pos: "bottom" },
        { icon: "map", t: "tourAdminSchoolsT", b: "tourAdminSchoolsB", screen: "admin", tab: "schools", target: ['.admin-tabs [data-admin-tab="schools"]'], pos: "bottom" },
        { icon: "credit-card", t: "tourAdminPaymentsT", b: "tourAdminPaymentsB", screen: "admin", tab: "payments", target: ['.admin-tabs [data-admin-tab="payments"]'], pos: "bottom" },
        { icon: "book-open", t: "tourAdminQuestionsT", b: "tourAdminQuestionsB", screen: "admin", tab: "questions", target: ['.admin-tabs [data-admin-tab="questions"]'], pos: "bottom" },
        { icon: "circle-check", t: "tourAllSetTitle", b: "tourAllSetAdminB" }
      ];
    }
    return [
      { icon: "graduation-cap", t: "tourLearnWelcomeT", b: "tourLearnWelcomeB" },
      { icon: "list-checks", t: "tourLearnNavT", b: "tourLearnNavB", target: [".tabbar", ".sidebar .side-nav"], pos: "auto" },
      { icon: "target", t: "tourLearnHomeT", b: "tourLearnHomeB", screen: "home", target: [".home .focus .btn-accent", ".home .focus .btn", ".home .focus"], pos: "bottom" },
      { icon: "book-open", t: "tourLearnPracticeT", b: "tourLearnPracticeB", screen: "practice", target: ["#hub-lessons .hub-lesson.next", "#hub-lessons .hub-lesson:not(.locked)", ".hub-focus .btn-accent", ".hub-focus"], pos: "bottom" },
      { icon: "clipboard-check", t: "tourLearnMocksT", b: "tourLearnMocksB", screen: "mocks", target: [".mocks .mock-next", ".mock-card", ".mocks"], pos: "bottom" },
      { icon: "bar-chart-3", t: "tourLearnStatsT", b: "tourLearnStatsB", screen: "stats", target: [".ready-band", ".stats-strip", "#view .ui-state"], pos: "bottom" },
      tourLearnerSchoolStep(),
      { icon: "circle-check", t: "tourAllSetTitle", b: "tourAllSetLearnerB" }
    ];
  }

  function tourStorageKey() {
    const u = authUser();
    return u && u.id ? "inzira.tour.v1." + u.id : null;
  }
  function tourSeen(role) {
    const key = tourStorageKey();
    if (!key) return false;
    try {
      const seen = JSON.parse(localStorage.getItem(key) || "{}");
      return seen[role] === TOUR_VERSION;
    } catch (e) { return false; }
  }
  function markTourSeen(role) {
    const key = tourStorageKey();
    if (!key || !role) return;
    try {
      const seen = JSON.parse(localStorage.getItem(key) || "{}");
      seen[role] = TOUR_VERSION;
      localStorage.setItem(key, JSON.stringify(seen));
    } catch (e) { /* private mode */ }
  }
  function detectTourRole() {
    if (!authUser()) return "learner";
    if (isAdmin()) return "admin";
    const localMode = window.INZIRA_AUTH && window.INZIRA_AUTH.mode && window.INZIRA_AUTH.mode() === "local";
    if (!localMode && !schoolContextSynced) return null;
    if (schoolContext && schoolContext.schoolId) {
      return schoolContext.role === "instructor" ? "instructor" : "owner";
    }
    return "learner";
  }

  function findVisibleTourTarget(step) {
    if (!step || !step.target) return null;
    const selectors = Array.isArray(step.target) ? step.target : [step.target];
    for (const sel of selectors) {
      let list;
      try { list = document.querySelectorAll(sel); } catch (e) { list = []; }
      for (const el of list) {
        if (!el || !el.isConnected) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 5 || r.height < 5) continue;
        const cs = window.getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden") continue;
        return el;
      }
    }
    return null;
  }

  // School is shown directly so the tour can open a specific staff tab without
  // nav()'s background refresh resetting that tab back to Overview.
  function tourShowScreen(screen) {
    if (screen === "school") {
      document.querySelector(".tabbar")?.classList.remove("hide");
      document.querySelector(".sidebar")?.classList.remove("hide");
      current = screen;
      document.querySelectorAll(".tab, .side-item[data-nav]").forEach((b) => {
        b.classList.toggle("active", b.dataset.nav === screen);
      });
      render();
      window.scrollTo({ top: 0 });
      return;
    }
    nav(screen);
  }

  function positionTourCenter() {
    if (!tourOverlay || !tourCard || !tourSpot) return;
    tourSpot.style.display = "none";
    tourOverlay.classList.add("dim");
    tourCard.classList.add("center");
    tourCard.style.top = "";
    tourCard.style.left = "";
  }

  function positionTour(step) {
    if (!tourOpen || !tourOverlay || !tourCard || !tourSpot) return;
    const el = findVisibleTourTarget(step);
    if (!el) { positionTourCenter(); return; }
    const r = el.getBoundingClientRect();
    const pad = 6;
    const spot = {
      top: r.top - pad, left: r.left - pad,
      width: r.width + pad * 2, height: r.height + pad * 2
    };
    spot.right = spot.left + spot.width;
    spot.bottom = spot.top + spot.height;
    tourSpot.style.display = "block";
    tourSpot.style.top = spot.top + "px";
    tourSpot.style.left = spot.left + "px";
    tourSpot.style.width = spot.width + "px";
    tourSpot.style.height = spot.height + "px";
    tourOverlay.classList.remove("dim");
    tourCard.classList.remove("center");

    const cw = tourCard.offsetWidth;
    const ch = tourCard.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 14;
    const margin = 12;
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
    const maxLeft = Math.max(margin, vw - cw - margin);
    const maxTop = Math.max(margin, vh - ch - margin);
    const cx = clamp(r.left + r.width / 2 - cw / 2, margin, maxLeft);
    const cy = clamp(r.top + r.height / 2 - ch / 2, margin, maxTop);
    const place = (pos) => {
      if (pos === "top") return { top: spot.top - ch - gap, left: cx };
      if (pos === "right") return { top: cy, left: spot.right + gap };
      if (pos === "left") return { top: cy, left: spot.left - cw - gap };
      return { top: spot.bottom + gap, left: cx };
    };
    const fits = (p) => p.top >= margin && p.left >= margin && p.top + ch <= vh - margin && p.left + cw <= vw - margin;
    const overlaps = (p) => !(p.left + cw <= spot.left - 4 || p.left >= spot.right + 4 || p.top + ch <= spot.top - 4 || p.top >= spot.bottom + 4);

    let order;
    if (step.pos === "top") order = ["top", "bottom", "right", "left"];
    else if (step.pos === "right") order = ["right", "left", "bottom", "top"];
    else if (step.pos === "left") order = ["left", "right", "bottom", "top"];
    else if (step.pos === "bottom") order = ["bottom", "top", "left", "right"];
    else if (spot.bottom > vh * 0.72) order = ["top", "bottom", "left", "right"];
    else if (spot.right < vw * 0.32) order = ["right", "bottom", "top", "left"];
    else if (spot.top < vh * 0.18) order = ["bottom", "top", "left", "right"];
    else order = ["bottom", "top", "right", "left"];

    let chosen = null;
    for (const pos of order) {
      const p = place(pos);
      if (fits(p) && !overlaps(p)) { chosen = p; break; }
    }
    if (!chosen) {
      for (const pos of order) {
        const p = place(pos);
        if (fits(p)) { chosen = p; break; }
      }
    }
    if (!chosen) {
      const spaces = { top: spot.top, bottom: vh - spot.bottom, left: spot.left, right: vw - spot.right };
      const best = order.slice().sort((a, b) => spaces[b] - spaces[a])[0];
      const p = place(best);
      chosen = { top: clamp(p.top, margin, maxTop), left: clamp(p.left, margin, maxLeft) };
    }
    tourCard.style.top = chosen.top + "px";
    tourCard.style.left = chosen.left + "px";
  }

  function scheduleTourReposition() {
    if (!tourOpen || !tourOverlay || tourOverlay.classList.contains("preparing")) return;
    if (tourRaf) return;
    tourRaf = requestAnimationFrame(() => {
      tourRaf = 0;
      if (!tourOpen) return;
      const step = tourSteps[tourStep];
      if (step && step.target) positionTour(step);
      else positionTourCenter();
    });
  }

  function tourRoleMeta(role) {
    const map = {
      admin: { key: "tourRoleAdmin", icon: "shield-check" },
      owner: { key: "tourRoleOwner", icon: "graduation-cap" },
      instructor: { key: "tourRoleInstructor", icon: "users" },
      learner: { key: "tourRoleLearner", icon: "graduation-cap" }
    };
    return map[role] || map.learner;
  }

  function updateTourCard() {
    if (!tourOpen || !tourCard) return;
    const step = tourSteps[tourStep] || tourSteps[0];
    const meta = tourRoleMeta(tourRole);
    const roleEl = tourCard.querySelector("#tourRole");
    roleEl.innerHTML = `${ico(meta.icon, "ico")} ${esc(t(meta.key))}`;
    const langEl = tourCard.querySelector("#tourLang");
    langEl.setAttribute("aria-label", t("language"));
    langEl.innerHTML = [["rw", "Kinyarwanda"], ["en", "English"], ["fr", "Français"]].map(([code, label]) =>
      `<button type="button" data-tour-lang="${code}" class="${state.lang === code ? "active" : ""}" aria-pressed="${state.lang === code}" lang="${code}">${label}</button>`
    ).join("");
    tourCard.querySelector("#tourIcon").innerHTML = ico(step.icon || "circle-check", "ico");
    tourCard.querySelector("#tourTitle").textContent = t(step.t);
    tourCard.querySelector("#tourDesc").innerHTML = t(step.b);
    const last = tourStep === tourSteps.length - 1;
    const nextBtn = tourCard.querySelector("#tourNext");
    nextBtn.textContent = t(last ? "tourDone" : tourStep === 0 ? "tourStart" : "tourNext");
    tourCard.querySelector("#tourSkip").textContent = t("tourSkip");
    const backBtn = tourCard.querySelector("#tourBack");
    backBtn.setAttribute("aria-label", t("tourBack"));
    backBtn.innerHTML = ico("arrow-left", "ico");
    backBtn.hidden = tourStep === 0;
    const dots = tourCard.querySelector("#tourDots");
    dots.innerHTML = tourSteps.map((_, i) =>
      `<span class="tour-dot${i === tourStep ? " active" : i < tourStep ? " done" : ""}"></span>`
    ).join("");
    let extra = "";
    if (tourUncertain && tourStep <= 1) extra += `<div class="tour-note">${esc(t("tourOfflineNote"))}</div>`;
    if (last) {
      extra += `<div class="tour-extra-links">`;
      extra += `<button type="button" class="tour-link" data-tour-help>${ico("message-circle", "ico")} ${esc(t("tourOpenHelp"))}</button>`;
      if (tourRole !== "learner") {
        extra += `<button type="button" class="tour-link" data-tour-learner>${ico("play", "ico")} ${esc(t("tourOptionalLearner"))}</button>`;
      }
      extra += `</div>`;
    }
    tourCard.querySelector("#tourExtra").innerHTML = extra;
  }

  async function tourPrepareStep(step) {
    const token = ++tourStepSeq;
    if (!tourOverlay || !tourCard) return;
    tourOverlay.classList.add("preparing");
    if (step.screen) {
      if (step.screen === "admin") {
        if (step.tab) adminTab = step.tab;
        if (current !== "admin") nav("admin"); else render();
      } else if (step.screen === "school") {
        if (step.tab) { schoolTab = step.tab; schoolLearnerId = null; }
        if (current !== "school") tourShowScreen("school"); else render();
      } else {
        if (current !== step.screen) nav(step.screen); else render();
      }
    }
    let target = null;
    if (step.target) {
      for (let i = 0; i < 45; i++) {
        if (token !== tourStepSeq || !tourOpen) return;
        target = findVisibleTourTarget(step);
        if (target) break;
        await tourWait(80);
      }
      if (token !== tourStepSeq || !tourOpen) return;
      if (target) {
        try { target.scrollIntoView({ block: "center", inline: "nearest" }); } catch (e) { /* older webview */ }
        await tourWait(80);
        if (token !== tourStepSeq || !tourOpen) return;
      }
    }
    positionTour(step);
    tourOverlay.classList.remove("preparing");
    tourCard.focus({ preventScroll: true });
  }

  function goTourStep(index) {
    if (!tourOpen) return;
    tourStep = Math.max(0, Math.min(index, tourSteps.length - 1));
    updateTourCard();
    tourPrepareStep(tourSteps[tourStep]);
  }

  function tourUseRole(role) {
    if (!tourOpen) return;
    tourStepSeq++;
    tourRole = role;
    tourSteps = tourStepsFor(role);
    tourStep = 0;
    tourUncertain = false;
    markTourSeen(role);
    updateTourCard();
    tourPrepareStep(tourSteps[tourStep]);
  }

  function tourOverlayClick(e) {
    if (!tourOpen) return;
    const langBtn = e.target.closest("[data-tour-lang]");
    if (langBtn) {
      setLang(langBtn.dataset.tourLang);
      updateTourCard();
      const step = tourSteps[tourStep];
      if (step && step.target) positionTour(step); else positionTourCenter();
      return;
    }
    if (e.target.closest("#tourSkip")) { closeTour({ restore: true }); return; }
    if (e.target.closest("#tourBack")) { if (tourStep > 0) goTourStep(tourStep - 1); return; }
    if (e.target.closest("#tourNext")) {
      if (tourStep >= tourSteps.length - 1) closeTour({ restore: true });
      else goTourStep(tourStep + 1);
      return;
    }
    if (e.target.closest("[data-tour-help]")) {
      closeTour({ restore: false });
      nav("help");
      return;
    }
    if (e.target.closest("[data-tour-learner]")) { tourUseRole("learner"); return; }
  }

  function tourKeyHandler(e) {
    if (!tourOpen || !tourCard) return;
    if (e.key === "Escape") {
      e.preventDefault(); e.stopPropagation();
      closeTour({ restore: true });
      return;
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      if (tourStep < tourSteps.length - 1) goTourStep(tourStep + 1);
      else closeTour({ restore: true });
      return;
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      if (tourStep > 0) goTourStep(tourStep - 1);
      return;
    }
    if (e.key === "Tab") {
      const focusables = [...tourCard.querySelectorAll("button:not([hidden]):not([disabled])")].filter((el) => el.getClientRects().length > 0);
      if (!focusables.length) { e.preventDefault(); return; }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!tourCard.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && (document.activeElement === first || document.activeElement === tourCard)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  function closeTour(opts) {
    opts = opts || {};
    const wasOpen = tourOpen || !!tourOverlay;
    tourOpen = false;
    tourStepSeq++;
    if (tourRaf) { cancelAnimationFrame(tourRaf); tourRaf = 0; }
    document.removeEventListener("keydown", tourKeyHandler, true);
    window.removeEventListener("resize", scheduleTourReposition);
    window.removeEventListener("scroll", scheduleTourReposition, true);
    if (window.visualViewport) window.visualViewport.removeEventListener("resize", scheduleTourReposition);
    if (tourOverlay) tourOverlay.remove();
    tourOverlay = null;
    tourCard = null;
    tourSpot = null;
    const appEl = document.querySelector(".app");
    if (appEl) { appEl.removeAttribute("inert"); appEl.removeAttribute("aria-hidden"); }
    document.body.classList.remove("tour-active");
    if (opts.restore !== false && wasOpen) {
      if (tourSavedTabs) {
        adminTab = tourSavedTabs.adminTab;
        schoolTab = tourSavedTabs.schoolTab;
        schoolLearnerId = tourSavedTabs.schoolLearnerId;
      }
      const target = tourReturn || "home";
      if (!opts.keepSaved) tourSavedTabs = null;
      nav(target);
    } else if (!opts.keepSaved) {
      tourSavedTabs = null;
    }
  }

  function openTour(role, opts) {
    opts = opts || {};
    const keepSaved = opts.keepSaved && tourSavedTabs ? tourSavedTabs : null;
    closeTour({ restore: false, keepSaved: true });
    let r = role;
    let uncertain = false;
    if (!r) {
      const detected = detectTourRole();
      if (!detected) { r = "learner"; uncertain = true; }
      else r = detected;
    }
    tourRole = r;
    tourSteps = tourStepsFor(r);
    tourStep = 0;
    tourUncertain = !!uncertain;
    tourReturn = opts.returnTo || (current && current !== "welcome" ? current : "home");
    tourSavedTabs = keepSaved || { adminTab, schoolTab, schoolLearnerId };
    tourOpen = true;
    markTourSeen(r);
    tourOverlay = document.createElement("div");
    tourOverlay.id = "tourOverlay";
    tourOverlay.innerHTML = `
      <div id="tourSpot" aria-hidden="true"></div>
      <section id="tourCard" role="dialog" aria-modal="true" aria-labelledby="tourTitle" aria-describedby="tourDesc" tabindex="-1">
        <div class="tour-card-top">
          <div class="tour-role" id="tourRole"></div>
          <div class="tour-lang" id="tourLang" role="group"></div>
        </div>
        <div class="tour-card-head">
          <span class="tour-card-icon" id="tourIcon" aria-hidden="true"></span>
          <h2 class="tour-card-title" id="tourTitle"></h2>
        </div>
        <div class="tour-card-desc" id="tourDesc"></div>
        <div id="tourDots" class="tour-dots" aria-hidden="true"></div>
        <div class="tour-card-btns">
          <button type="button" class="btn btn-ghost" id="tourSkip"></button>
          <button type="button" class="btn btn-ghost" id="tourBack"></button>
          <button type="button" class="btn btn-primary" id="tourNext"></button>
        </div>
        <div id="tourExtra"></div>
      </section>`;
    document.body.appendChild(tourOverlay);
    tourCard = tourOverlay.querySelector("#tourCard");
    tourSpot = tourOverlay.querySelector("#tourSpot");
    tourOverlay.addEventListener("click", tourOverlayClick);
    document.addEventListener("keydown", tourKeyHandler, true);
    window.addEventListener("resize", scheduleTourReposition);
    window.addEventListener("scroll", scheduleTourReposition, true);
    if (window.visualViewport) window.visualViewport.addEventListener("resize", scheduleTourReposition);
    const appEl = document.querySelector(".app");
    if (appEl) { appEl.setAttribute("inert", ""); appEl.setAttribute("aria-hidden", "true"); }
    document.body.classList.add("tour-active");
    updateTourCard();
    tourPrepareStep(tourSteps[tourStep]);
  }

  function maybeAutoTour() {
    if (tourOpen) return;
    if (!authUser() || current === "welcome" || current === "exam" || current === "result" || current === "recovery" || current === "exam-intro") return;
    const role = detectTourRole();
    if (!role || tourSeen(role)) return;
    openTour(role, { returnTo: "home" });
  }

  function renderHome() {
    const r = readiness();
    const last = state.exams[state.exams.length - 1];
    const weak = weakTopics();
    const u = authUser();
    const name = (u && (u.name || "").split(" ")[0]) || "";
    const hasData = state.exams.length > 0 || state.answered > 0;

    // One action, chosen from what the learner actually needs next.
    const nextLesson = LESSONS.filter((l, i) => !lessonLocked(i) && !lessonRead(l.id))[0] || null;
    const read = LESSONS.filter((l) => lessonRead(l.id)).length;
    const pathPct = Math.round((read / LESSONS.length) * 100);
    const avgMock = state.exams.length
      ? Math.round((state.exams.reduce((a, e) => a + (e.total ? e.score / e.total : 0), 0) / state.exams.length) * 100)
      : null;

    const lessonTitle = (l) => (l && (l.title[state.lang] || l.title.rw)) || "";
    const lessonLede = (l) => (l && (l.lede[state.lang] || l.lede.rw)) || "";

    // The single learning focus at the top of Home.
    let focus;
    if (!state.exams.length && nextLesson) {
      focus = {
        title: lessonTitle(nextLesson),
        sub: lessonLede(nextLesson),
        pct: pathPct,
        act: "lesson-next",
        cta: read ? t("continueLearning") : t("startLearning"),
        icon: "graduation-cap"
      };
    } else if (state.exams.length && weak.length && weak[0].pct < 0.7) {
      focus = {
        title: topicName(weak[0].key),
        sub: t("weakSub"),
        pct: Math.round((weak[0].pct || 0) * 100),
        act: "go-weak",
        cta: t("continueLearning"),
        icon: "target"
      };
    } else if (state.exams.length && r >= 70) {
      focus = { title: t("ready"), sub: t("passMsg"), pct: r, act: "go-mocks", cta: t("nextMock"), icon: "trophy" };
    } else if (state.exams.length) {
      focus = { title: t("mocksTitle"), sub: t("mocksSub"), pct: r, act: "go-mocks", cta: t("nextMock"), icon: "clipboard-check" };
    } else {
      focus = { title: t("startLearning"), sub: t("firstDataHint"), pct: pathPct, act: "go-lessons", cta: t("startLearning"), icon: "book-open" };
    }

    // A practice recommendation drawn from real data.
    const recTopicKey = (weak.length && weak[0].key) || (nextLesson && nextLesson.topic) || null;
    const recTopic = recTopicKey ? topicName(recTopicKey) : null;

    // Recent activity — only what the app actually records (no invented times).
    const recent = [];
    if (last) {
      recent.push(lrow({
        icon: "clipboard-check", plain: true, tone: "var(--brand)",
        title: t("lastMock"), sub: schoolDate(last.date),
        meta: `<span style="color:${last.pass ? "var(--ok)" : "var(--bad)"}">${last.score}/${last.total}</span>`,
        attrs: `data-act="go-mocks"`
      }));
    }
    if (read) {
      recent.push(lrow({
        icon: "book-open", plain: true, tone: "var(--brand)",
        title: t("lastLesson"), sub: `${read}/${LESSONS.length} ${t("lessonsProgress")}`,
        attrs: `data-act="go-lessons"`
      }));
    }
    if (state.answered) {
      recent.push(lrow({
        icon: "check", plain: true, tone: "var(--ok)",
        title: t("drillTab"), sub: `${state.answered} ${t("answered")}`,
        attrs: `data-act="go-practice"`
      }));
    }

    const pct = Math.max(0, Math.min(100, focus.pct || 0));

    view.innerHTML = `
      <div class="home">
        <header class="home-head">
          <div class="home-headmain">
            <div class="home-hello">${esc(t("greeting"))}${name ? ", " + esc(name) : ""}</div>
            <h1 class="home-title">${esc(t("heroTitle"))}</h1>
          </div>
          <span class="streak-chip" title="${esc(t("streak"))}">${ico("flame", "ico")}<b>${state.streak || 0}</b></span>
        </header>

        ${(() => {
          const expMs = planExpiryMs();
          if (!expMs) return "";
          if (expMs < Date.now()) {
            return `<div class="banner">${ico("info", "bico")}<div class="grow">${esc(t("renewalEndedMsg"))}</div><button class="btn btn-sm btn-primary" style="width:auto" data-act="go-pay">${esc(t("renewalRenew"))}</button></div>`;
          }
          const d = daysLeft(expMs);
          if (d <= 3) {
            return `<div class="banner">${ico("info", "bico")}<div class="grow">${esc(t("renewalEndingMsg").replace("{n}", String(d)))}</div><button class="btn btn-sm btn-primary" style="width:auto" data-act="go-pay">${esc(t("renewalRenew"))}</button></div>`;
          }
          return "";
        })()}

        ${schoolContext ? `<button class="lrow primary" data-act="go-school">
          <span class="lico">${ico("graduation-cap", "ico")}</span>
          <span class="lmain"><b>${esc(t("schoolTitle"))}</b><small>${esc(schoolContext.name || "")} · ${esc(schoolContext.role === "owner" ? t("adminRoleOwner") : t("adminRoleInstructor"))}</small></span>
          ${ico("chevron-right", "ico")}
        </button>` : ""}

        <section class="focus" aria-label="${esc(t("continueLearning"))}">
          <div class="focus-top">
            <span class="focus-eyebrow">${esc(t("continueLearning"))}</span>
            ${hasData ? `<span class="focus-ready">${ico("target", "ico")} ${esc(t("readiness"))} ${r}%</span>` : ""}
          </div>
          <h2 class="focus-title">${esc(focus.title)}</h2>
          ${focus.sub ? `<p class="focus-sub">${esc(focus.sub)}</p>` : ""}
          <div class="focus-progress">
            <div class="gbar"><i style="width:${pct}%"></i></div>
            <span>${pct}%</span>
          </div>
          <button class="btn btn-accent" data-act="${esc(focus.act)}">${ico(focus.icon, "ico")} ${esc(focus.cta)}</button>
        </section>

        ${hasData ? `<div class="metric-strip">
          <div class="metric"><b>${read}/${LESSONS.length}</b><span>${esc(t("lessonsDone"))}</span></div>
          <div class="metric"><b>${state.answered || 0}</b><span>${esc(t("questionsPracticed"))}</span></div>
          <div class="metric"><b>${avgMock == null ? "—" : avgMock + "%"}</b><span>${esc(t("avgMock"))}</span></div>
        </div>` : ""}

        <section class="section">
          ${sectionHead(t("whatNext"))}
          <div class="section-group">
            ${recTopic
              ? lrow({ icon: "pencil", plain: true, title: t("drillTitle"), sub: recTopic, attrs: `data-act="go-practice"` })
              : lrow({ icon: "book-open", plain: true, title: t("startLearning"), sub: t("startLearningSub"), attrs: `data-act="go-lessons"` })}
            ${recTopic
              ? lrow({ icon: "layers", plain: true, title: t("lessons"), sub: `${read}/${LESSONS.length} ${t("lessonsProgress")}`, attrs: `data-act="go-lessons"` })
              : ""}
            ${lrow({ icon: "external-link", plain: true, title: t("iremboEntryTitle"), sub: t("iremboEntrySub"), attrs: `data-act="go-irembo"` })}
          </div>
        </section>

        <section class="section">
          ${sectionHead(t("recentActivity"))}
          ${recent.length
            ? `<div class="section-group">${recent.join("")}</div>`
            : uiState("clock", t("recentActivity"), t("noRecent"), `<button class="btn btn-primary btn-sm" data-act="go-lessons">${esc(t("startLearning"))}</button>`)}
        </section>

        <section class="section">
          ${sectionHead(t("communityTitle"))}
          <a class="wa-card" href="${WHATSAPP_URL}" target="_blank" rel="noopener noreferrer">
            <span class="wa-mark">${ico("whatsapp", "ico")}</span>
            <span class="wa-copy"><b>${esc(t("waHomeTitle"))}</b><small>${esc(t("waHomeSub"))}</small></span>
            <span class="wa-go">${ico("arrow-right", "ico")}</span>
          </a>
        </section>

        ${isFull()
          ? `<div class="panel">
              <div class="bold">✓ ${esc(accessLabel())}</div>
              <div class="tiny muted" style="margin-top:4px">${paidExpiry() ? esc(t("payDaysLeft")) + ": " + daysLeft(paidExpiry()) : ""}</div>
              <button class="btn btn-ghost btn-sm" style="margin-top:12px;width:auto" data-act="go-pay">${esc(t("payRenew"))}</button>
            </div>`
          : `<button class="pay-cta" data-act="go-pay">
              <span class="grow"><strong>${esc(t("payUnlock"))}</strong><span class="tiny">${esc(t("paySub"))}</span></span>
              <span class="pcta">${money(planById("month").amount)} Frw</span>
            </button>`}

        <div class="banner">
          ${ico("info", "bico")}
          <div>${esc(t("pilotNote"))}</div>
        </div>
      </div>`;
  }

  /* ------------------------------------------------------------------ exam */
  let timerId = null;
  let pendingMock = 1;       // mock chosen on the Ibizamini screen

  /* ------------------------------------------------------------ mock exams */
  function mockItems() {
    return (window.INZIRA_MOCKS && window.INZIRA_MOCKS.items) || [];
  }
  function bankById() {
    if (!window.__inziraById) {
      window.__inziraById = {};
      BANK.forEach((q) => { window.__inziraById[q.id] = q; });
    }
    return window.__inziraById;
  }
  function mockQuestions(n) {
    const item = mockItems().filter((m) => m.n === n)[0];
    if (!item) return [];
    const byId = bankById();
    return item.ids.map((id) => byId[id]).filter(Boolean);
  }
  // A mock's fixed ids, minus any hidden question, topped back up to EXAM_SIZE
  // from the same topics so hiding a question never shortens (or unbalances) an
  // exam. Hidden questions stay in the bank for the admin, never in a paper.
  function buildExamQuestions(n) {
    // Locked mocks never fall back to the free bank. The only way a free
    // learner gets a locked mock is a verified rewarded-ad unlock for that
    // exact mock; otherwise the caller must show the paywall.
    if (n > FREE_MOCKS && !isFull()) {
      if (!adUnlockActive(n)) return [];
      return adUnlockQuestions(n).filter((q) => q && !hiddenQuestions.has(q.id)).slice(0, EXAM_SIZE);
    }
    const fixed = mockQuestions(n).filter((q) => !hiddenQuestions.has(q.id));
    if (fixed.length >= EXAM_SIZE) return fixed.slice(0, EXAM_SIZE);
    const used = new Set(fixed.map((q) => q.id));
    const pool = BANK.filter((q) => !hiddenQuestions.has(q.id) && !used.has(q.id));
    const byTopic = {};
    pool.forEach((q) => { (byTopic[q.t] = byTopic[q.t] || []).push(q); });
    const topics = Object.keys(byTopic);
    let guard = 0;
    while (fixed.length < EXAM_SIZE && topics.length && guard < 1000) {
      guard++;
      const k = topics[fixed.length % topics.length];
      const cand = (byTopic[k] || []).shift();
      if (cand && !used.has(cand.id)) { fixed.push(cand); used.add(cand.id); }
    }
    return fixed.slice(0, EXAM_SIZE);
  }
  // The first mock is the free sample; the rest need an active plan.
  // Rewarded ads unlock one attempt at one locked mock. The reward is only
  // granted after Google's AdMob server-side verification (SSV) callback is
  // verified by /api/mock-reward; the verified questions for that exact mock
  // are stored for one attempt and deleted as soon as the exam starts. Trying
  // again (or quitting/retrying after starting) needs another ad.
  const AD_UNLOCK_KEY = "inzira.adunlock.v1";
  const AD_PENDING_KEY = "inzira.adpending.v1";
  const AD_DEVICE_KEY = "inzira.addv.v1";
  const AD_UNLOCK_TTL = 2 * 60 * 60 * 1000;
  const AD_PENDING_TTL = 2 * 60 * 1000;
  const AD_REWARD_TIMEOUT_MS = 30000;
  const AD_REWARD_POLL_MS = 1500;
  try { localStorage.removeItem("inzira.adpass.v1"); } catch (e) { /* old local pass removed */ }

  function adDeviceId() {
    try {
      let v = localStorage.getItem(AD_DEVICE_KEY);
      if (v && /^[A-Za-z0-9_-]{8,80}$/.test(v)) return v;
      const raw = (window.crypto && typeof window.crypto.randomUUID === "function")
        ? "iz-" + window.crypto.randomUUID()
        : "iz-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 14);
      v = raw.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 72);
      localStorage.setItem(AD_DEVICE_KEY, v);
      return v;
    } catch (e) {
      if (!window.__inziraAdDevice) {
        window.__inziraAdDevice = ("iz-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 14)).slice(0, 72);
      }
      return window.__inziraAdDevice;
    }
  }

  function adRewardApiBase() {
    const cfg = window.INZIRA_ADS_CONFIG || {};
    return cfg.rewardApiBase ? String(cfg.rewardApiBase).replace(/\/+$/, "") : "https://menyamategeko.vercel.app";
  }

  function adRewardPost(body) {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, 10000) : null;
    return fetch(adRewardApiBase() + "/api/mock-reward", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      ...(ctrl ? { signal: ctrl.signal } : {})
    }).then((res) => res.text().then((text) => {
      let data = null;
      try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
      return { status: res.status, data };
    })).finally(() => { if (timer) clearTimeout(timer); });
  }

  function validAdQuestions(n, qs) {
    if (!Array.isArray(qs) || qs.length !== EXAM_SIZE) return false;
    const item = mockItems().filter((m) => m.n === n)[0];
    if (!item || !Array.isArray(item.ids) || item.ids.length !== EXAM_SIZE) return false;
    const expected = {};
    item.ids.forEach((id) => { expected[id] = true; });
    const seen = {};
    return qs.every((q) => {
      if (!q || typeof q.id !== "string" || !expected[q.id] || seen[q.id]) return false;
      if (typeof q.q !== "string" || !Array.isArray(q.o) || q.o.length < 2 || !Number.isInteger(q.a) || q.a < 0 || q.a >= q.o.length || typeof q.t !== "string") return false;
      seen[q.id] = true;
      return true;
    });
  }

  function adUnlockMap() {
    const out = {};
    try {
      const raw = JSON.parse(localStorage.getItem(AD_UNLOCK_KEY) || "{}");
      if (raw && typeof raw === "object") {
        Object.keys(raw).forEach((k) => {
          const ent = raw[k];
          if (ent && Array.isArray(ent.qs) && ent.qs.length === EXAM_SIZE && Number(ent.exp) > Date.now()) out[k] = ent;
        });
      }
    } catch (e) { /* ignore corrupt storage */ }
    const mem = window.__inziraAdUnlock || {};
    Object.keys(mem).forEach((k) => {
      const ent = mem[k];
      if (ent && Array.isArray(ent.qs) && ent.qs.length === EXAM_SIZE && Number(ent.exp) > Date.now()) out[k] = ent;
    });
    return out;
  }
  function adUnlockActive(n) { return n > FREE_MOCKS && !!adUnlockMap()[String(n)]; }
  function adUnlockQuestions(n) {
    const ent = adUnlockMap()[String(n)];
    return ent && Array.isArray(ent.qs) ? ent.qs : [];
  }
  function grantAdUnlock(n, qs) {
    if (!validAdQuestions(n, qs)) return false;
    const entry = {
      exp: Date.now() + AD_UNLOCK_TTL,
      qs: qs.map((q) => ({
        id: q.id,
        q: q.q,
        o: q.o.slice(),
        a: q.a,
        t: q.t,
        e: q.e || null,
        img: typeof q.img === "string" && q.img.indexOf("data:image/") === 0 ? q.img : null
      }))
    };
    window.__inziraAdUnlock = window.__inziraAdUnlock || {};
    window.__inziraAdUnlock[String(n)] = entry;
    try {
      const m = adUnlockMap();
      m[String(n)] = entry;
      const keys = Object.keys(m).sort((a, b) => (m[b].exp || 0) - (m[a].exp || 0));
      keys.slice(4).forEach((k) => {
        delete m[k];
        if (window.__inziraAdUnlock) delete window.__inziraAdUnlock[k];
      });
      localStorage.setItem(AD_UNLOCK_KEY, JSON.stringify(m));
    } catch (e) { /* quota: keep the unlock in memory for this session */ }
    return true;
  }
  function consumeAdUnlock(n) {
    try {
      const m = adUnlockMap();
      if (m[String(n)]) {
        delete m[String(n)];
        localStorage.setItem(AD_UNLOCK_KEY, JSON.stringify(m));
      }
    } catch (e) { /* ignore */ }
    try { if (window.__inziraAdUnlock) delete window.__inziraAdUnlock[String(n)]; } catch (e) { /* ignore */ }
  }
  function adPendingGet() {
    try {
      const p = JSON.parse(localStorage.getItem(AD_PENDING_KEY) || "null");
      if (p && typeof p.nonce === "string" && typeof p.device === "string" && Number.isInteger(p.mock) && Number(p.expiresAt) > Date.now()) return p;
    } catch (e) { /* ignore */ }
    return null;
  }
  function adPendingSet(p) {
    try { localStorage.setItem(AD_PENDING_KEY, JSON.stringify(p)); } catch (e) { /* session only */ }
  }
  function adPendingClear() {
    try { localStorage.removeItem(AD_PENDING_KEY); } catch (e) { /* ignore */ }
  }

  async function claimAdReward(pending, waitMs) {
    const deadline = Date.now() + Math.max(0, Number(waitMs) || 0);
    while (true) {
      try {
        const r = await adRewardPost({ action: "claim", nonce: pending.nonce, device: pending.device, mock: pending.mock });
        const d = r && r.data;
        if (d && d.ok && d.mock && validAdQuestions(pending.mock, d.mock.questions)) {
          return { ok: true, questions: d.mock.questions };
        }
        if (d && d.ok) return { ok: false, status: "bad_payload", fatal: true };
        const st = d && d.status;
        if (st === "claimed" || st === "missing" || st === "expired" || st === "invalid" || st === "unverified") {
          return { ok: false, status: st, fatal: true };
        }
      } catch (e) { /* transient network error: keep polling until deadline */ }
      if (Date.now() >= deadline) return { ok: false, status: "pending" };
      await new Promise((resolve) => setTimeout(resolve, AD_REWARD_POLL_MS));
    }
  }

  async function obtainAdReward(n) {
    const device = adDeviceId();
    let pending = adPendingGet();
    if (pending && pending.mock === n && pending.device === device) {
      const resumed = await claimAdReward(pending, 2000);
      if (resumed.ok) {
        adPendingClear();
        grantAdUnlock(n, resumed.questions);
        return { ok: true };
      }
      if (!resumed.fatal) return { ok: false, pending: true };
      adPendingClear();
      if (resumed.status === "unverified" || resumed.status === "invalid" || resumed.status === "bad_payload") {
        return { ok: false, reason: "unverified" };
      }
    }
    if (!rewardedAdsReady() || !window.INZIRA_ADS || typeof window.INZIRA_ADS.showRewarded !== "function") {
      return { ok: false, reason: "unavailable" };
    }
    let start;
    try {
      start = await adRewardPost({ action: "start", mock: n, device });
    } catch (e) { return { ok: false, reason: "network" }; }
    const nonce = start && start.data && start.data.ok ? start.data.nonce : "";
    if (typeof nonce !== "string" || !/^[A-Za-z0-9_-]{20,64}$/.test(nonce)) return { ok: false, reason: "start_failed" };
    let ad;
    try {
      ad = await window.INZIRA_ADS.showRewarded({ userId: device, customData: nonce });
    } catch (e) { ad = null; }
    if (!ad || !ad.rewarded) return { ok: false, reason: "not_earned" };
    pending = { nonce, device, mock: n, expiresAt: Date.now() + AD_PENDING_TTL };
    adPendingSet(pending);
    const claimed = await claimAdReward(pending, AD_REWARD_TIMEOUT_MS);
    if (claimed.ok) {
      adPendingClear();
      grantAdUnlock(n, claimed.questions);
      return { ok: true };
    }
    if (claimed.fatal) {
      adPendingClear();
      return { ok: false, reason: "unverified" };
    }
    return { ok: false, pending: true };
  }

  function rewardedAdsReady() {
    return !!(window.INZIRA_ADS && typeof window.INZIRA_ADS.rewardedAvailable === "function" && window.INZIRA_ADS.rewardedAvailable());
  }
  function mockUnlocked(n) { return isFull() || n <= FREE_MOCKS || adUnlockActive(n); }
  function accessPending() { return entitlementActive() && !isFull(); }
  function mockRecord(n) { return (state.mocks || {})[n] || null; }

  function openMock(n) {
    if (!mockUnlocked(n)) {
      pendingMock = n;
      // An active subscriber whose premium bundle is still loading (or failed
      // to load) must never be sent to the payment screen.
      if (accessPending()) { retryPremiumAccess(n); return; }
      paywall("paywallMock");
      return;
    }
    if (!buildExamQuestions(n).length) { toast.warning(t("noQuestions")); return; }
    if (exam) { stopTimer(); exam = null; }
    pendingMock = n;
    openExamIntro();
  }

  // Mock 01 is the free sample. Every other mock is labelled by its access
  // state only — "Locked" or "Unlocked", never "Free/Ubuntu".
  function mockAccessChip(n) {
    if (n <= FREE_MOCKS) return `<span class="pchip ok">${esc(t("mockFree"))}</span>`;
    if (!mockUnlocked(n)) return `<span class="pchip no">${ico("lock", "ico")} ${esc(t("mockLocked"))}</span>`;
    return `<span class="pchip ok">${ico("unlock", "ico")} ${esc(t("mockUnlocked"))}</span>`;
  }

  // One small local sign picture per mock, taken from a sign question that is
  // actually inside that mock. These are public preview assets (not the full
  // question bank), so locked cards can show what is waiting inside the exam.
  const MOCK_THUMBS = {
    1: "assets/mocks/mock-01.png", 2: "assets/mocks/mock-02.png",
    3: "assets/mocks/mock-03.svg", 4: "assets/mocks/mock-04.png",
    5: "assets/mocks/mock-05.png", 6: "assets/mocks/mock-06.svg",
    7: "assets/mocks/mock-07.png", 8: "assets/mocks/mock-08.svg",
    9: "assets/mocks/mock-09.png", 10: "assets/mocks/mock-10.svg",
    11: "assets/mocks/mock-11.svg", 12: "assets/mocks/mock-12.png",
    13: "assets/mocks/mock-13.svg", 14: "assets/mocks/mock-14.png",
    15: "assets/mocks/mock-15.png", 16: "assets/mocks/mock-16.png",
    17: "assets/mocks/mock-17.png", 18: "assets/mocks/mock-18.png",
    19: "assets/mocks/mock-19.png"
  };
  function mockSignVisual(m) {
    return MOCK_THUMBS[Number(m.n)] || null;
  }
  const MOCK_THUMB_GLYPH = `<svg viewBox="0 0 64 64"><rect x="11" y="11" width="42" height="42" rx="9" fill="#eef3fa" stroke="#c3d3e6" stroke-width="2"/><path d="M32 19.5 45 42H19z" fill="none" stroke="#3f6d9e" stroke-width="3.2" stroke-linejoin="round"/><path d="M32 29.5v6.5" stroke="#3f6d9e" stroke-width="3.2" stroke-linecap="round"/><circle cx="32" cy="40" r="1.9" fill="#3f6d9e"/></svg>`;

  function renderMocks() {
    const items = mockItems();
    const done = items.filter((m) => mockRecord(m.n)).length;
    const next = items.filter((m) => mockUnlocked(m.n) && !mockRecord(m.n))[0]
      || items.filter((m) => mockUnlocked(m.n))[0]
      || items[0];
    const pad = (n) => String(n).padStart(2, "0");
    const byId = bankById();
    const photoCount = (m) => m.images != null ? m.images : (m.ids || []).filter((id) => byId[id] && byId[id].img).length;
    const nextVis = next ? mockSignVisual(next) : null;

    view.innerHTML = `
      <div class="stack mocks">
        ${pgHead({ title: t("mocksTitle"), sub: t("mocksSub") })}

        ${next ? `<button class="mock-next" data-mock="${next.n}">
          ${nextVis
            ? `<span class="mock-next-thumb" aria-hidden="true"><img src="${esc(nextVis)}" alt="" loading="lazy"></span>`
            : `<span class="mock-next-ico">${ico("clipboard-check", "ico")}</span>`}
          <span class="mock-next-main">
            <span class="mock-next-eyebrow">${esc(t("mockNext"))}</span>
            <span class="mock-next-title"><b>${esc(t("mockLabel"))} ${pad(next.n)}</b>${mockAccessChip(next.n)}</span>
            <small>${next.ids.length} ${esc(t("mockQuestions"))} · ${photoCount(next)} ${esc(t("mockPhotos"))} · ${esc(t("mockStart"))}</small>
          </span>
          ${ico("chevron-right", "ico")}
        </button>` : ""}

        <div>
          <div class="section-head">
            <h2>${esc(t("mockList"))}</h2>
            <span class="tiny muted">${done}/${items.length}</span>
          </div>
          <div class="mock-grid">
            ${items.map((m) => {
              const rec = mockRecord(m.n);
              const locked = !mockUnlocked(m.n);
              const vis = mockSignVisual(m);
              return `
              <button class="mock-card${locked ? " locked" : ""}${rec ? " done" : ""}${m.n <= FREE_MOCKS ? " free" : ""}" data-mock="${m.n}">
                <span class="mock-thumb${vis ? "" : " mock-thumb-off"}" aria-hidden="true">${vis ? `<img src="${esc(vis)}" alt="" loading="lazy">` : MOCK_THUMB_GLYPH}</span>
                <span class="mock-head">
                  <span class="mock-n">${pad(m.n)}</span>
                  ${mockAccessChip(m.n)}
                </span>
                <span class="mock-count">${m.ids.length} ${esc(t("mockQuestions"))} · ${photoCount(m)} ${esc(t("mockPhotos"))}</span>
                <span class="mock-foot">
                  ${rec
                    ? `<span class="mock-score"><b>${rec.best}/${m.ids.length}</b><span>${esc(t("mockBest"))}</span></span>`
                    : locked ? "" : `<span class="mock-start">${esc(t("mockStart"))}</span>`}
                  ${ico(locked ? "lock" : "arrow-right", "mock-go")}
                </span>
              </button>`;
            }).join("")}
          </div>
        </div>

        ${isFull() ? "" : accessPending() ? `<div class="locked-note">
          ${ico("refresh-cw", "ico")}
          <span class="grow">${esc(t("premiumPendingBody"))}</span>
          <button class="btn btn-sm btn-soft" style="width:auto" data-act="retry-premium">${esc(t("refreshAccess"))}</button>
        </div>` : `<div class="locked-note">
          ${ico("lock", "ico")}
          <span class="grow">${esc(t("mockNote"))}</span>
          <button class="btn btn-sm btn-primary" style="width:auto" data-act="go-pay">${esc(t("mockUnlockAll"))}</button>
        </div>`}
        ${lrow({ icon: "external-link", plain: true, title: t("iremboEntryTitle"), sub: t("iremboEntrySub"), attrs: 'data-act="go-irembo"' })}
      </div>`;
  }

  function openExamIntro() {
    current = "exam-intro";
    document.querySelectorAll(".tab").forEach((b) => b.classList.remove("active"));
    render();
    window.scrollTo({ top: 0 });
  }

  function renderExamIntro() {
    const n = pendingMock || 1;
    const total = buildExamQuestions(n).length || EXAM_SIZE;
    view.innerHTML = `
      <div class="exam-intro">
        <section class="exam-hero">
          <div class="exam-hero-top">
            <button class="exam-back" data-act="go-mocks">${ico("arrow-left", "ico")} ${esc(t("navMocks"))}</button>
            ${mockAccessChip(n)}
          </div>
          <div class="exam-hero-main">
            <h1>${esc(t("mockLabel"))} ${String(n).padStart(2, "0")}</h1>
            <p>${esc(t("examIntro"))}</p>
          </div>
        </section>
        <div class="exam-facts">
          <div class="exam-fact"><b>${total}</b><span>${esc(t("examFactQuestions"))}</span></div>
          <div class="exam-fact"><b>${EXAM_MINUTES}:00</b><span>${esc(t("examFactTime"))}</span></div>
          <div class="exam-fact"><b>${PASS_MARK}/${total}</b><span>${esc(t("examFactPass"))}</span></div>
        </div>
        <div class="banner">
          ${ico("info", "bico")}
          <div>${esc(t("examIntroTimer"))}</div>
        </div>
        <button class="btn btn-primary exam-intro-start" data-act="begin-exam">${ico("play", "ico")} ${esc(t("startNow"))}</button>
        <button class="btn btn-ghost" data-act="go-home">${esc(t("cancel"))}</button>
      </div>`;
  }

  function startExam() {
    const n = pendingMock || 1;
    if (!mockUnlocked(n)) {
      if (entitlementActive()) { premiumPending("premiumPendingBody"); return; }
      paywall("paywallMock"); return;
    }

    // Shuffle the paper's question order on every attempt; the fixed set of
    // questions (and topic balance) is unchanged, only the presentation order.
    const fixed = shuffle(buildExamQuestions(n));
    if (!fixed.length) { toast.warning(t("noQuestions")); return; }
    // A rewarded-ad unlock covers exactly one attempt. Consume it after the
    // questions are built and before the attempt starts, so quitting or
    // retrying needs another ad (or a paid plan).
    if (!isFull() && n > FREE_MOCKS) consumeAdUnlock(n);

    const picked = fixed.map(prep);
    exam = {
      questions: picked,
      idx: 0,
      answers: new Array(picked.length).fill(null),
      startedAt: Date.now(),
      endsAt: Date.now() + EXAM_MINUTES * 60 * 1000,
      mock: n,
      filter: null
    };
    metric("mock_start", { mock: n });
    current = "exam";
    document.querySelectorAll(".tab").forEach((b) => b.classList.remove("active"));
    render();
    startTimer();
    touchStreak();
    save();
  }

  function startTimer() {
    stopTimer();
    timerId = setInterval(() => {
      if (!exam) return stopTimer();
      const left = exam.endsAt - Date.now();
      const el = $("#timer");
      if (el) {
        const txt = el.querySelector(".timer-text");
        if (txt) txt.textContent = fmtTime(left);
        else el.textContent = fmtTime(left);
        el.classList.toggle("low", left < 2 * 60 * 1000);
      }
      if (left <= 0) {
        stopTimer();
        finishExam();
      }
    }, 500);
  }

  function stopTimer() {
    if (timerId) clearInterval(timerId);
    timerId = null;
  }

  function renderExam() {
    if (!exam) return nav("home");
    const q = exam.questions[exam.idx];
    const picked = exam.answers[exam.idx];
    const answered = exam.answers.filter((a) => a !== null).length;
    const pct = ((exam.idx + 1) / exam.questions.length) * 100;
    const left = exam.endsAt - Date.now();

    const total = exam.questions.length;
    const last = exam.idx === total - 1;
    const mockNo = "#" + String(exam.mock || 1).padStart(2, "0");

    view.innerHTML = `
      <div class="exam">
        <header class="exam-head">
          <div class="exam-head-inner">
            <div class="exam-head-title">${esc(t("examTitle"))} <span class="exam-no">${mockNo}</span></div>
            <div class="exam-pos">${exam.idx + 1}/${total}</div>
            <div class="exam-head-right">
              <span class="timer${left < 120000 ? " low" : ""}" id="timer" role="timer" aria-label="${esc(t("timeLeft"))}">
                ${ico("clock", "ico")}<span class="timer-text">${fmtTime(left)}</span>
              </span>
              <button class="icon-btn exam-quit" data-act="quit-exam" aria-label="${esc(t("quit"))}" title="${esc(t("quit"))}">${ico("x", "ico")}</button>
            </div>
          </div>
        </header>

        <div class="progress exam-progress"><i style="width:${pct}%"></i></div>

        <div class="exam-inner">
          <button type="button" class="exam-nav-trigger" data-act="exam-nav" id="examNavBtn" aria-haspopup="dialog" aria-expanded="false" aria-controls="examSheet">
            ${ico("list-checks", "ico")}
            <span>${esc(t("allQuestions"))} <b data-answered-short>${answered}/${total}</b></span>
            ${ico("chevron-right", "ico chev")}
          </button>

          <div class="qtext">${esc(q.q)}</div>
          ${q.img ? `<div class="qimg"><img src="${esc(imgSrc(q.img))}" alt="" loading="lazy"></div>` : ""}

          <div class="options" id="options">
            ${q.options.map((o, i) => `
              <button class="option ${picked === i ? "selected" : ""}" data-opt="${i}" aria-pressed="${picked === i}">
                <span class="letter">${"abcd"[i]}</span>
                <span>${esc(o.text)}</span>
              </button>`).join("")}
          </div>
        </div>

        <div class="exam-foot">
          <div class="exam-foot-inner">
            <div class="exam-foot-row">
              <button class="btn btn-ghost" data-act="prev-q" ${exam.idx === 0 ? "disabled" : ""}>${esc(t("back"))}</button>
              <button class="btn btn-primary" data-act="next-q" ${picked === null ? "disabled" : ""}>${last ? esc(t("submit")) : esc(t("next"))}</button>
            </div>
            <button type="button" class="link exam-finish" data-act="submit-exam">${esc(t("finishExam"))}</button>
          </div>
        </div>

        <div class="exam-sheet" id="examSheet">
          <div class="exam-sheet-veil" data-act="exam-nav-close"></div>
          <div class="exam-sheet-panel" role="dialog" aria-modal="true" aria-label="${esc(t("allQuestions"))}">
            <div class="exam-sheet-grab" aria-hidden="true"></div>
            <div class="exam-sheet-head">
              <div>
                <strong>${esc(t("allQuestions"))}</strong>
                <div class="tiny muted" data-answered>${esc(t("answeredCount"))}: ${answered}/${total}</div>
              </div>
              <button type="button" class="icon-btn" data-act="exam-nav-close" aria-label="${esc(t("cancel"))}">${ico("x", "ico")}</button>
            </div>
            <div class="qnav-grid" aria-label="${esc(t("navigator"))}">
              ${exam.questions.map((_, i) => {
                const isCur = i === exam.idx;
                const isAns = exam.answers[i] !== null;
                return `<button type="button" class="qnav-btn${isAns ? " answered" : ""}${isCur ? " current" : ""}" data-q="${i}" aria-label="${esc(t("question"))} ${i + 1}" aria-current="${isCur ? "true" : "false"}">${i + 1}</button>`;
              }).join("")}
            </div>
          </div>
        </div>
      </div>`;
  }

  function selectOption(i) {
    if (!exam) return;
    exam.answers[exam.idx] = i;
    const opts = document.querySelectorAll("#options .option");
    opts.forEach((el, idx) => {
      el.classList.toggle("selected", idx === i);
      el.setAttribute("aria-pressed", String(idx === i));
    });
    const next = $('[data-act="next-q"]');
    if (next) next.disabled = false;
    document.querySelectorAll(`.qnav-btn[data-q="${exam.idx}"]`).forEach((b) => b.classList.add("answered"));
    const total = exam.questions.length;
    const answered = exam.answers.filter((a) => a !== null).length;
    document.querySelectorAll("[data-answered-short]").forEach((el) => { el.textContent = `${answered}/${total}`; });
    document.querySelectorAll("[data-answered]").forEach((el) => { el.textContent = `${t("answeredCount")}: ${answered}/${total}`; });
  }

  function nextQuestion() {
    if (!exam) return;
    if (exam.answers[exam.idx] === null) return;
    if (exam.idx === exam.questions.length - 1) { submitExamPrompt(); return; }
    exam.idx++;
    render();
  }

  function submitExamPrompt() {
    if (!exam) return;
    const total = exam.questions.length;
    const unanswered = exam.answers.filter((a) => a === null).length;
    const message = unanswered
      ? `${t("unansweredCount")}: ${unanswered}/${total}. ${t("confirmSubmit")}`
      : t("confirmSubmit");
    confirmDialog({
      title: t("submit"), message,
      confirmText: t("submit"), cancelText: t("cancel")
    }).then((ok) => { if (ok) finishExam(); });
  }

  function setExamNav(open) {
    const sheet = $("#examSheet");
    const btn = $("#examNavBtn");
    if (!sheet) return;
    sheet.classList.toggle("open", open);
    if (btn) btn.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("exam-sheet-open", open);
    if (open) {
      const cur = sheet.querySelector(".qnav-btn.current");
      if (cur) cur.focus({ preventScroll: true });
    } else if (btn) {
      btn.focus({ preventScroll: true });
    }
  }

  function finishExam() {
    if (!exam) return;
    stopTimer();
    const score = exam.questions.reduce((s, q, i) => {
      const chosen = exam.answers[i];
      return s + (chosen !== null && q.options[chosen].correct ? 1 : 0);
    }, 0);

    const byTopic = {};
    exam.questions.forEach((q, i) => {
      byTopic[q.t] = byTopic[q.t] || { total: 0, correct: 0 };
      byTopic[q.t].total++;
      const chosen = exam.answers[i];
      if (chosen !== null && q.options[chosen].correct) byTopic[q.t].correct++;
    });

    const answerRows = exam.questions.map((q, i) => {
      const chosen = exam.answers[i];
      const correctIndex = q.options.findIndex((o) => o.correct);
      return {
        qid: q.id,
        topic: q.t,
        chosen: chosen === null ? -1 : chosen,
        correct: correctIndex,
        ok: chosen !== null && chosen === correctIndex,
        hash: hashQuestion(q)
      };
    });

    const record = {
      date: new Date().toISOString(),
      score,
      total: exam.questions.length,
      pass: score >= PASS_MARK,
      mock: exam.mock || null,
      byTopic,
      answers: answerRows
    };
    state.exams.push(record);
    if (state.exams.length > 50) state.exams = state.exams.slice(-50);

    if (exam.mock) {
      const prev = state.mocks[exam.mock] || { best: 0, attempts: 0 };
      state.mocks[exam.mock] = {
        best: Math.max(prev.best || 0, score),
        last: score,
        attempts: (prev.attempts || 0) + 1,
        at: record.date
      };
    }

    Object.keys(byTopic).forEach((k) => {
      const s = topicStat(k);
      s.seen += byTopic[k].total;
      s.correct += byTopic[k].correct;
    });

    exam.result = record;
    // Arm the one-time flourish only for a genuine pass; a re-render of the
    // same result will not replay it.
    pendingCelebration = record.pass ? record : null;
    exam.review = exam.questions.map((q, i) => ({
      id: q.id,
      q: q.q,
      img: q.img || null,
      topic: q.t,
      chosen: exam.answers[i],
      correctIndex: q.options.findIndex((o) => o.correct),
      options: q.options
    }));
    metric("mock_finish", { mock: record.mock || "drill", score: record.score, total: record.total, pass: record.pass });
    // Server-recorded result + answer-level rows. Fire and forget: the learner's
    // own device flow must not block on the network.
    if (cloudReady() && window.INZIRA_SYNC && window.INZIRA_SYNC.recordMockAttempt) {
      const topics = {};
      Object.keys(byTopic).forEach((k) => { topics[k] = { a: byTopic[k].total, c: byTopic[k].correct }; });
      const refBefore = referralState ? (Number(referralState.bankedPasses) || 0) : null;
      window.INZIRA_SYNC.recordMockAttempt({
        p_mock_id: String(record.mock || "drill"),
        p_total: record.total, p_score: record.score, p_topics: topics,
        p_answers: answerRows.map((a) => ({ qid: a.qid, topic: a.topic, chosen: a.chosen, correct: a.correct, ok: a.ok, hash: a.hash }))
      }).then(() => { learnerSchoolData = null; }).then(() => {
        // The first recorded mock can qualify this learner's invite (and,
        // for a referrer, a friend's pending invite) server-side.
        return loadReferralStatus(true);
      }).then((st) => {
        if (st && refBefore !== null && (Number(st.bankedPasses) || 0) > refBefore) toast.success(t("refEarnedToast"));
      }).catch(() => {});
    }
    save();
    resultReviewOpen = true;
    resultOpenRow = -1;
    current = "result";
    render();
    window.scrollTo({ top: 0 });
  }

  /* ---------------------------------------------------------------- result */
  function renderResult() {
    if (!exam || !exam.result) return nav("home");
    const r = exam.result;
    // Only a fresh, genuine pass gets the celebration; re-renders do not replay it.
    const celebrating = r.pass && pendingCelebration === r;
    const topics = Object.keys(r.byTopic).map((k) => ({
      key: k,
      ...r.byTopic[k],
      pct: Math.round((r.byTopic[k].correct / r.byTopic[k].total) * 100)
    })).sort((a, b) => a.pct - b.pct);

    const weakest = topics[0] || null;
    const weakName = weakest ? topicName(weakest.key) : "";
    const wrong = r.total - r.score;
    const interp = r.pass
      ? (weakest && weakest.pct < 60
        ? `${t("interpPassWeak")} ${weakName}.`
        : t("interpPass"))
      : `${t("interpFail")} ${weakName}.`;

    view.innerHTML = `
      <div class="result">
        <header class="result-head">
          <div class="result-head-inner">
            <button class="icon-btn" data-act="go-mocks" aria-label="${esc(t("navMocks"))}" title="${esc(t("navMocks"))}">${ico("x", "ico")}</button>
            <h1>${esc(t("resultTitle"))}</h1>
            <span class="result-head-gap" aria-hidden="true"></span>
          </div>
        </header>

        <div class="result-body">
          <section class="result-hero ${r.pass ? "pass" : "fail"}${celebrating ? " celebrate" : ""}">
            ${r.mock ? `<div class="result-kicker">${ico("clipboard-check", "ico")} ${esc(t("mockLabel"))} ${String(r.mock).padStart(2, "0")}</div>` : ""}
            <span class="result-chip">${esc(r.pass ? t("statusPass") : t("statusFail"))}</span>
            <div class="result-scoreline">
              <strong class="result-score"><span class="rs-num">${r.score}</span><span class="rs-total">/${r.total}</span></strong>
              <span class="result-req">${PASS_MARK}/${r.total} ${esc(t("toPass"))}</span>
            </div>
            <div class="result-counts">
              <span class="rc ok">${ico("circle-check", "ico")} ${r.score} ${esc(t("answersCorrect"))}</span>
              <span class="rc-sep" aria-hidden="true"></span>
              <span class="rc bad">${ico("circle-x", "ico")} ${wrong} ${esc(t("answersWrong"))}</span>
            </div>
            <p class="result-interp">${esc(interp)}</p>
          </section>

          ${weakest ? `<section class="result-weak">
            <div class="eyebrow">${esc(t("focusArea"))}</div>
            <div class="weak-row">
              <strong>${esc(weakName)}</strong>
              <button class="link weak-action" data-topic="${esc(weakest.key)}">${esc(t("practiceAction"))} ${ico("arrow-right", "ico")}</button>
            </div>
          </section>` : ""}

          <section class="result-review">
            <button type="button" class="review-head" data-act="toggle-review" aria-expanded="${resultReviewOpen}">
              <span>${esc(t("reviewTitle"))} (${r.total})</span>
              ${ico("chevron-right", "ico rev-chev")}
            </button>
            ${resultReviewOpen ? `<div class="review-rows">
              ${exam.review.map((item, i) => {
                const chosen = item.chosen;
                const ok = chosen !== null && chosen === item.correctIndex;
                const open = resultOpenRow === i;
                const hit = ok ? null : ruleBlock(ruleFor({ id: item.id, q: item.q }));
                return `
                  <div class="review-row${open ? " open" : ""}">
                    <button type="button" class="review-row-head" data-act="toggle-row" data-i="${i}" aria-expanded="${open}">
                      <span class="rr-no">${String(i + 1).padStart(2, "0")}</span>
                      <span class="rr-topic">${esc(topicName(item.topic))}</span>
                      <span class="rr-status ${ok ? "ok" : "bad"}">${ico(ok ? "circle-check" : "circle-x", "ico")} ${esc(ok ? t("correctShort") : t("wrongShort"))}</span>
                    </button>
                    ${open ? `<div class="review-row-body">
                      <p class="rr-q">${esc(item.q)}</p>
                      ${item.img ? `<div class="qimg small"><img src="${esc(imgSrc(item.img))}" alt="" loading="lazy"></div>` : ""}
                      <div class="rr-ans"><span>${esc(t("correctAnswer"))}</span><b>${esc(item.options[item.correctIndex].text)}</b></div>
                      ${ok ? "" : `<div class="rr-ans yours"><span>${esc(t("yourAnswer"))}</span><b>${chosen === null ? "—" : esc(item.options[chosen].text)}</b></div>`}
                      ${hit ? `<button class="btn btn-sm btn-soft" style="margin-top:4px;width:auto" data-lesson="${esc(hit.lesson.id)}"${hit.block ? ` data-anchor="${esc(hit.block.id)}"` : ""}>${esc(hit.block ? t("readThis") : t("readLesson"))}${hit.block ? ": " + esc(hit.block.t) : ""}</button>` : ""}
                    </div>` : ""}
                  </div>`;
              }).join("")}
            </div>` : ""}
          </section>

          <div class="result-actions">
            <button class="btn btn-primary" data-act="${r.mock ? "retry-mock" : "go-mocks"}">${esc(t("retryAnswers"))}</button>
            <button class="link" data-act="go-mocks">${esc(t("backToMocks"))}</button>
          </div>
          <p class="result-note">${esc(t("practiceOnly"))}</p>
        </div>
      </div>`;

    if (celebrating) {
      pendingCelebration = null;
      requestAnimationFrame(() => runPassCelebration(r));
    }
  }

  // One-shot pass flourish: haptic, animated check (CSS), count-up score and a
  // lightweight confetti burst. All motion is skipped under reduced-motion.
  function runPassCelebration(record) {
    const band = view.querySelector(".result-hero.pass.celebrate");
    if (window.__inziraHaptic) { try { window.__inziraHaptic("success"); } catch (e) {} }
    if (!band || reduceMotion()) return;
    const scoreEl = band.querySelector(".result-score .rs-num");
    countUp(scoreEl, record.score, record.total);
    confettiBurst();
  }

  function countUp(el, target, total) {
    if (!el || !el.firstChild || el.firstChild.nodeType !== 3) return;
    const node = el.firstChild;
    const dur = 900;
    const start = performance.now();
    function step(now) {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      node.nodeValue = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
      else node.nodeValue = String(target);
    }
    node.nodeValue = "0";
    requestAnimationFrame(step);
  }

  function countUpText(el, target, suffix) {
    if (!el) return;
    const dur = 900;
    const start = performance.now();
    function step(now) {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + (suffix || "");
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target + (suffix || "");
    }
    el.textContent = "0" + (suffix || "");
    requestAnimationFrame(step);
  }

  // Small canvas confetti: bounded particle count, one 2.6s pass, no library.
  function confettiBurst() {
    if (reduceMotion()) return;
    const canvas = document.createElement("canvas");
    canvas.className = "confetti-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) { canvas.remove(); return; }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let w = Math.round(window.innerWidth * dpr);
    let h = Math.round(window.innerHeight * dpr);
    canvas.width = w; canvas.height = h;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    const colors = ["#f7c600", "#0b4f8a", "#59aaf0", "#ffffff", "#12804d"];
    const count = window.innerWidth < 520 ? 90 : 140;
    const parts = [];
    for (let i = 0; i < count; i++) {
      parts.push({
        x: Math.random() * w,
        y: -Math.random() * h * 0.35,
        w0: (5 + Math.random() * 6) * dpr,
        c: colors[(Math.random() * colors.length) | 0],
        vx: (Math.random() - 0.5) * 2.4 * dpr,
        vy: (2 + Math.random() * 3) * dpr,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.22,
        ph: Math.random() * Math.PI * 2
      });
    }
    const T = 2600;
    const start = performance.now();
    let done = false;
    const stop = () => { if (!done) { done = true; canvas.remove(); } };
    setTimeout(stop, T + 400);
    function frame(now) {
      const t = now - start;
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = Math.max(0, 1 - t / T);
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.vy += 0.05 * dpr;
        p.x += p.vx + Math.sin(t / 520 + p.ph) * 0.6 * dpr;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w0 / 2, -p.w0 / 2, p.w0, p.w0 * 0.6);
        ctx.restore();
      }
      if (t < T) requestAnimationFrame(frame);
      else stop();
    }
    requestAnimationFrame(frame);
  }

  /* -------------------------------------------------------------- practice */
  // One learning hub: continue-learning band, lessons, topic practice, saved.
  // Lesson and practice detail screens stay separate.
  function renderPracticePicker() {
    const keys = Object.keys(TOPICS);
    const weak = weakTopics();
    const recommended = weak.length ? weak[0].key : null;
    const pool = practicePool();
    const poolCount = (k) => pool.filter((q) => q.t === k).length;
    const picCount = pool.filter((q) => q.img).length;
    const pad = (n) => String(n).padStart(2, "0");
    const readCount = LESSONS.filter((l) => lessonRead(l.id)).length;
    const pathPct = LESSONS.length ? Math.round((readCount / LESSONS.length) * 100) : 0;
    const nextIdx = LESSONS.findIndex((l, i) => !lessonLocked(i) && !lessonRead(l.id));
    const nextLesson = nextIdx >= 0 ? LESSONS[nextIdx] : null;
    const lessonTitle = (l) => (l.title[state.lang] || l.title.rw);
    const savedN = savedIds().length;

    // The band changes with real activity: next unread lesson first, then the
    // weakest topic once enough evidence exists, then general practice.
    let focus;
    if (nextLesson) {
      focus = {
        eyebrow: t("nextLesson"),
        title: t("lesson") + " " + pad(nextLesson.n) + " — " + lessonTitle(nextLesson),
        pct: pathPct,
        act: "lesson-next",
        topic: null,
        cta: readCount ? t("continueLearning") : t("startLearning")
      };
    } else if (recommended) {
      focus = {
        eyebrow: t("weak"),
        title: topicName(recommended),
        pct: Math.round((weak[0].pct || 0) * 100),
        act: null,
        topic: recommended,
        cta: t("practiceAction")
      };
    } else {
      focus = {
        eyebrow: t("drillTab"),
        title: t("drillTitle"),
        pct: state.answered ? Math.round((state.correct / state.answered) * 100) : 0,
        act: null,
        topic: "all",
        cta: t("startDrill")
      };
    }
    const fPct = Math.max(0, Math.min(100, focus.pct || 0));

    view.innerHTML = `
      <div class="hub">
        <header class="hub-head">
          <h1>${esc(t("practice"))}</h1>
          <p>${esc(t("hubSub"))}</p>
        </header>

        <section class="focus hub-focus" aria-label="${esc(t("continueLearning"))}">
          <div class="focus-top">
            <span class="focus-eyebrow">${esc(focus.eyebrow)}</span>
            <span class="hub-focus-pct">${fPct}%</span>
          </div>
          <h2 class="focus-title">${esc(focus.title)}</h2>
          <div class="focus-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${fPct}" aria-label="${esc(focus.eyebrow)}">
            <div class="gbar"><i style="width:${fPct}%"></i></div>
          </div>
          ${focus.topic
            ? `<button class="btn btn-accent" data-topic="${esc(focus.topic)}">${ico("play", "ico")} ${esc(focus.cta)}</button>`
            : `<button class="btn btn-accent" data-act="${esc(focus.act)}">${ico("play", "ico")} ${esc(focus.cta)}</button>`}
        </section>

        <section class="hub-sec" id="hub-lessons">
          ${sectionHead(t("lessons"))}
          <div class="hub-list hub-lessons">
            ${LESSONS.map((l, i) => {
              const read = lessonRead(l.id);
              const locked = lessonLocked(i);
              const isNext = !!nextLesson && i === nextIdx;
              const stateHtml = locked
                ? `<span class="hub-lstate locked" aria-hidden="true">${ico("lock", "ico")}</span>`
                : read
                  ? `<span class="hub-lstate done" aria-hidden="true">${ico("circle-check", "ico")}</span>`
                  : isNext
                    ? `<span class="hub-lstate go">${esc(t("continue"))} ${ico("chevron-right", "ico")}</span>`
                    : `<span class="hub-lstate" aria-hidden="true">${ico("chevron-right", "ico")}</span>`;
              return `
              <button class="hub-lesson${read ? " read" : ""}${locked ? " locked" : ""}${isNext ? " next" : ""}" data-lesson="${esc(l.id)}"${locked ? ` title="${esc(t("lockedLesson"))}"` : ""}>
                <span class="hub-lnum">${pad(l.n)}</span>
                <span class="hub-ltitle">${esc(lessonTitle(l))}</span>
                ${stateHtml}
              </button>`;
            }).join("")}
          </div>
        </section>

        <section class="hub-sec" id="hub-practice">
          ${sectionHead(t("hubTopics"))}
          ${recommended ? `<button class="hub-weak" data-topic="${esc(recommended)}">
            <span class="hub-weak-ico">${ico("target", "ico")}</span>
            <span class="hub-weak-main"><span class="hub-weak-label">${esc(t("weak"))}</span><b>${esc(topicName(recommended))}</b></span>
            <span class="hub-weak-act">${esc(t("practiceAction"))} ${ico("chevron-right", "ico")}</span>
          </button>` : ""}
          <div class="hub-list hub-topics">
            ${keys.map((k) => {
              const s = state.topics[k] || { seen: 0, correct: 0 };
              const pct = s.seen ? Math.round((s.correct / s.seen) * 100) : 0;
              const meta = poolCount(k) + " " + t("mockQuestions") + (s.seen ? " · " + pct + "%" : "");
              return `<button class="hub-trow" data-topic="${esc(k)}">
                <span class="hub-tmain"><b>${esc(topicName(k))}</b><small>${esc(meta)}</small></span>
                <span class="hub-tact">${esc(t("hubStart"))} ${ico("chevron-right", "ico")}</span>
              </button>`;
            }).join("")}
            <button class="hub-trow" data-topic="__img">
              <span class="hub-tmain"><b>${esc(t("imageDrill"))}</b><small>${esc(picCount + " " + t("mockQuestions"))}</small></span>
              <span class="hub-tact">${esc(t("hubStart"))} ${ico("chevron-right", "ico")}</span>
            </button>
            <button class="hub-trow" data-topic="all">
              <span class="hub-tmain"><b>${esc(t("allTopics"))}</b><small>${esc(pool.length + " " + t("mockQuestions"))}</small></span>
              <span class="hub-tact">${esc(t("hubStart"))} ${ico("chevron-right", "ico")}</span>
            </button>
          </div>
        </section>

        <button class="hub-saved" data-act="go-saved">
          <span class="hub-saved-ico">${ico("bookmark", "ico")}</span>
          <span class="hub-saved-title">${esc(t("savedQuestions"))}</span>
          <span class="hub-saved-count">${savedN}</span>
          ${ico("chevron-right", "ico")}
        </button>

        ${isFull() ? "" : `<div class="locked-note">
          ${ico("lock", "ico")}
          <span class="grow">${esc(t("paywallBank"))}</span>
          <button class="btn btn-sm btn-primary" style="width:auto" data-act="go-pay">${esc(t("unlockMore"))}</button>
        </div>`}
      </div>`;
  }

  function lessonRead(id) {
    return !!(state.lessons && state.lessons[id]);
  }

  // Lessons now live inside the learning hub; kept as a named entry for any
  // caller that still routes here.
  function renderLessons() {
    return renderPracticePicker();
  }

  function openLesson(id, anchor) {
    const idx = LESSONS.findIndex((l) => l.id === id);
    const lesson = idx >= 0 ? LESSONS[idx] : null;
    if (!lesson) return nav("practice");
    if (lessonLocked(idx)) {
      toast.warning(t("lockedLesson"));
      nav("pay");
      return;
    }
    activeLesson = id;
    lessonAnchor = anchor || null;
    activeLesson = id;
    if (!state.lessons) state.lessons = {};
    state.lessons[id] = Date.now();
    save();
    metric("lesson_open", { lesson: id });
    current = "lesson";
    render();
    window.scrollTo({ top: 0 });
  }

  function renderLesson() {
    const l = LESSONS.find((x) => x.id === activeLesson);
    if (!l) return nav("practice");
    const i = LESSONS.indexOf(l);
    const prev = LESSONS[i - 1];
    const next = LESSONS[i + 1];
    const hasTopic = !!TOPICS[l.topic];

    view.innerHTML = `
      <div class="stack">
        ${pgHead({ back: t("backLessons"), backAct: "back-lessons", eyebrow: t("lesson") + " " + l.n + " · " + topicName(l.topic), title: l.title[state.lang] || l.title.rw, sub: l.lede[state.lang] || l.lede.rw })}

        <div class="chips">
          ${l.articles.map((a) => `<span class="chip">Ingingo ${a}</span>`).join("")}
        </div>

        <div class="lesson-body">
          ${l.blocks.map((b) => `
            <div class="lesson-sec" id="l-${esc(l.id)}-${esc(b.id)}">
              <h3>${esc(b.t)}</h3>
              <div class="blk law">
                <span class="blk-label">${esc(t("lawSays"))}</span>
                <p>${esc(b.law)}</p>
              </div>
              <div class="blk do">
                <span class="blk-label">${esc(t("whatYouDo"))}</span>
                <p>${esc(b.do)}</p>
              </div>
              ${b.ex ? `<div class="blk ex">
                <span class="blk-label">${esc(t("example"))}</span>
                <p>${esc(b.ex)}</p>
              </div>` : ""}
              ${b.trap ? `<div class="blk trap">
                <span class="blk-label">${esc(t("trap"))}</span>
                <p>${esc(b.trap)}</p>
              </div>` : ""}
            </div>`).join("")}
        </div>

        <div class="keybox">
          <div class="eyebrow">${esc(t("keyPoints"))}</div>
          <ul>${l.key.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        </div>

        ${hasTopic ? `<button class="btn btn-primary" data-act="lesson-practice" data-topic="${esc(l.topic)}">${esc(t("practiceTopic"))}</button>` : ""}

        <div class="row-between">
          ${prev ? `<button class="btn btn-sm btn-ghost" style="width:auto" data-lesson="${esc(prev.id)}">${ico("arrow-left", "ico")} ${esc(prev.title[state.lang] || prev.title.rw)}</button>` : "<span></span>"}
          ${next ? `<button class="btn btn-sm btn-ghost" style="width:auto" data-lesson="${esc(next.id)}">${esc(next.title[state.lang] || next.title.rw)} ${ico("arrow-right", "ico")}</button>` : "<span></span>"}
        </div>
      </div>`;

    // Arriving from a wrong answer: jump to the block that explains it.
    if (lessonAnchor) {
      const target = document.getElementById("l-" + activeLesson + "-" + lessonAnchor);
      lessonAnchor = null;
      if (target) {
        setTimeout(() => target.scrollIntoView({ block: "start" }), 60);
        target.classList.add("flash");
      }
    }
  }

  function savedIds() {
    return Array.isArray(state.saved) ? state.saved : [];
  }
  function isSaved(id) { return savedIds().indexOf(id) >= 0; }
  function toggleSaved(id) {
    const s = savedIds().slice();
    const at = s.indexOf(id);
    if (at >= 0) s.splice(at, 1); else s.unshift(id);
    state.saved = s;
    save();
    if (at >= 0) toast.info(t("unsavedToast")); else toast.success(t("savedToast"));
  }

  const DRILL_SIZE = 10;   // questions per practice session

  function startPractice(topic) {
    if (topic === "__img" && !isFull()) { paywall("paywallBank"); return; }
    const base = practicePool();
    const ids = new Set(base.map((q) => q.id));
    let pool;
    if (topic === "saved") {
      const byId = bankById();
      pool = savedIds().map((id) => byId[id]).filter((q) => q && !hiddenQuestions.has(q.id));
    } else if (topic === "all") pool = base.slice();
    else if (topic === "__img") pool = BANK.filter((q) => q.img && ids.has(q.id));
    else pool = BANK.filter((q) => q.t === topic && ids.has(q.id));
    if (!pool.length) { toast.warning(t("noQuestions")); return; }
    const target = Math.min(DRILL_SIZE, pool.length);
    practice = {
      topic,
      pool: shuffle(pool).slice(0, target),
      idx: 0,
      answered: false,
      selected: null,
      correctCount: 0
    };
    metric("drill_start", { topic });
    current = "practice";
    render();
    window.scrollTo({ top: 0 });
  }

  function renderPractice() {
    if (!practice) return renderPracticePicker();
    if (practice.idx >= practice.pool.length) return renderPracticeSummary();

    const q = practice.pool[practice.idx];
    const prepared = practice.current && practice.current.id === q.id ? practice.current : (practice.current = prep(q));
    const picked = practice.picked;
    const total = practice.pool.length;
    const pct = ((practice.idx + 1) / total) * 100;
    const last = practice.idx === total - 1;

    view.innerHTML = `
      <div class="practice">
        <header class="practice-head">
          <button class="icon-btn" data-act="exit-practice" aria-label="${esc(t("back"))}" title="${esc(t("back"))}">${ico("arrow-left", "ico")}</button>
          <div class="practice-meta">
            <div class="practice-topic">${esc(topicName(q.t))}</div>
            <div class="practice-count">${esc(t("question"))} ${practice.idx + 1}/${total}</div>
          </div>
          <button class="icon-btn save-btn${isSaved(q.id) ? " on" : ""}" data-save="${esc(q.id)}" aria-label="${esc(isSaved(q.id) ? t("savedMark") : t("saveQuestion"))}" title="${esc(isSaved(q.id) ? t("savedMark") : t("saveQuestion"))}">
            ${ico(isSaved(q.id) ? "bookmark-check" : "bookmark", "ico")}
          </button>
        </header>

        <div class="progress"><i style="width:${pct}%"></i></div>

        <div class="qtext">${esc(prepared.q)}</div>
        ${prepared.img ? `<div class="qimg"><img src="${esc(imgSrc(prepared.img))}" alt="" loading="lazy"></div>` : ""}

        <div class="options" id="options">
          ${prepared.options.map((o, i) => {
            let cls = "";
            if (practice.answered) {
              if (o.correct) cls = "correct";
              else if (picked === i) cls = "wrong";
            } else if (practice.selected === i) {
              cls = "selected";
            }
            return `
              <button class="option ${cls}" data-popt="${i}" ${practice.answered ? "disabled" : ""} aria-pressed="${!practice.answered && practice.selected === i}">
                <span class="letter">${"abcd"[i]}</span>
                <span>${esc(o.text)}</span>
              </button>`;
          }).join("")}
        </div>

        ${practice.answered ? (() => {
          const ok = picked !== null && prepared.options[picked].correct;
          const right = prepared.options.filter((o) => o.correct)[0];
          // Only an administrator-approved association; nothing heuristic, and
          // nothing at all while the global materials switch is OFF.
          const rule = ruleFor(q);
          const hit = rule ? ruleBlock(rule) : null;
          const block = hit ? hit.block : null;
          const lesson = hit ? hit.lesson : null;
          const article = block ? (rule.a || hit.article) : (hit ? hit.article : "");
          const explainText = block ? block.law : (lesson ? (lesson.lede[state.lang] || lesson.lede.rw) : "");
          const label = block ? t("lawSays") : (lesson ? t("lessonCovers") : "");
          const blockTitle = block ? block.t : "";
          const signKey = (hit && q.img) ? signForQuestion(q.id) : null;
          const hasMaterial = !!(block || lesson || explainText);
          return `
          <div class="answer-box">
            <div class="answer-status ${ok ? "ok" : "bad"}">
              ${ico(ok ? "circle-check" : "x", "ico")}
              <span>${esc(ok ? t("correct") : t("wrong"))}</span>
            </div>
            ${!ok && right ? `<div class="answer-correct">
              <span>${esc(t("correctAnswer"))}</span>
              <b>${esc(right.text)}</b>
            </div>` : ""}
            ${hasMaterial ? `
              <div class="answer-why">
                <div class="lbl">${esc(label)}</div>
                <p>${esc(explainText)}</p>
                ${block ? `<p class="answer-do"><b>${esc(t("whatYouDo"))}:</b> ${esc(block.do)}</p>` : ""}
                ${article ? `<div class="answer-src">${esc(t("articles"))}: ${esc(article)}</div>` : ""}
              </div>` : ""}
            ${lesson || signKey ? `<div class="answer-links">
              ${lesson ? `<button class="btn btn-sm btn-soft" data-lesson="${esc(lesson.id)}"${block ? ` data-anchor="${esc(block.id)}"` : ""}>${esc(block ? t("readThis") : t("readLesson"))}${blockTitle ? ": " + esc(blockTitle) : ""}</button>` : ""}
              ${signKey ? `<button class="btn btn-sm btn-ghost" data-sign="${esc(signKey)}">${esc(t("signsTitle"))}</button>` : ""}
            </div>` : ""}
          </div>
          <button class="btn btn-primary practice-next" data-act="next-practice">${esc(last ? t("seeScore") : t("nextQ"))}</button>`;
        })() : `<button class="btn btn-primary practice-check" data-act="check-answer" ${practice.selected == null ? "disabled" : ""}>${esc(t("checkAnswer"))}</button>`}
      </div>`;
  }

  function renderPracticeSummary() {
    const total = practice ? practice.pool.length : 0;
    const score = practice ? practice.correctCount : 0;
    const pct = total ? Math.round((score / total) * 100) : 0;
    view.innerHTML = `
      <div class="stack">
        <div class="score-hero">
          <div class="grade ${pct >= 60 ? "pass" : "fail"}">
            <strong>${score}<span style="font-size:18px;color:var(--muted)">/${total}</span></strong>
            <span>${pct}%</span>
          </div>
          <h2>${esc(t("drillDone"))}</h2>
          <p>${esc(t("drillResult"))}: ${score}/${total}</p>
        </div>
        <div class="row" style="gap:10px;flex-wrap:wrap">
          <button class="btn btn-primary grow" data-act="restart-practice">${ico("rotate-ccw", "ico")} ${esc(t("restart"))}</button>
          <button class="btn btn-ghost grow" data-act="go-practice">${esc(t("chooseOther"))}</button>
        </div>
        ${savedIds().length
          ? `<button class="btn btn-soft" data-act="go-saved">${ico("bookmark-check", "ico")} ${esc(t("practiceSaved"))} (${savedIds().length})</button>`
          : ""}
      </div>`;
  }

  // Shared learner empty/error/state block (screen spec §49).
  function uiState(icon, title, body, action) {
    return `<div class="ui-state">${ico(icon, "ui-state-ico")}<strong>${esc(title)}</strong>${body ? `<p class="small muted">${esc(body)}</p>` : ""}${action || ""}</div>`;
  }

  /* ------------------------------------------------ editorial primitives (v3)
     Small markup helpers so every screen composes the same deliberate pieces:
     a banded page header, open sections, stat strips, list rows and tile grids.
     These shape the layout — they are not cosmetic wrappers. */
  function pgHead(o) {
    const back = o.back
      ? `<button class="back-link" data-act="${esc(o.backAct || "go-home")}"${o.backTab ? ` data-tab="${esc(o.backTab)}"` : ""} style="margin-bottom:8px">${ico("arrow-left", "ico")} ${esc(o.back)}</button>`
      : "";
    return `<header class="pg-head">
      <div class="pg-main">
        ${back}
        ${o.eyebrow ? `<div class="eyebrow">${esc(o.eyebrow)}</div>` : ""}
        <h1>${esc(o.title || "")}</h1>
        ${o.sub ? `<p>${esc(o.sub)}</p>` : ""}
      </div>
      ${o.aside ? `<div class="pg-aside">${o.aside}</div>` : ""}
    </header>`;
  }
  function sectionHead(title, link, sub) {
    return `<div class="section-head"><h2>${esc(title)}</h2>${link || ""}</div>${sub ? `<div class="section-sub">${esc(sub)}</div>` : ""}`;
  }
  function statTile(icon, value, label, tone, delta) {
    return `<div class="stat-tile"><span class="stat-ico ${tone || ""}">${ico(icon, "ico")}</span><span class="stat-main"><b>${value}</b><span>${esc(label)}</span>${delta ? `<em>${esc(delta)}</em>` : ""}</span></div>`;
  }
  function statStrip(tiles, cls) {
    return `<div class="stat-strip ${cls || ""}">${tiles.join("")}</div>`;
  }
  function lrow(o) {
    const tag = o.href ? "a" : "button";
    const cls = "lrow" + (o.primary ? " primary" : "");
    const lico = o.icon
      ? `<span class="lico ${o.plain ? "plain" : ""}"${o.tone ? ` style="--tc:${o.tone}"` : ""}>${ico(o.icon, "ico")}</span>`
      : "";
    const meta = o.meta ? `<span class="lmeta">${o.meta}</span>` : "";
    const bar = o.bar != null ? `<span class="lbar"><i style="width:${o.bar}%"></i></span>` : "";
    const chev = o.chevron === false ? "" : ico("chevron-right", "ico");
    const sub = o.sub ? `<small>${o.subHtml ? o.sub : esc(o.sub)}</small>` : "";
    const title = o.title ? `<b>${esc(o.title)}</b>` : "";
    const href = o.href ? ` href="${esc(o.href)}"` : "";
    return `<${tag} class="${cls}"${href} ${o.attrs || ""}>${lico}<span class="lmain">${title}${sub}</span>${meta}${bar}${chev}</${tag}>`;
  }

  function renderSaved() {
    const byId = bankById();
    const qs = savedIds().map((id) => byId[id]).filter((q) => q && !hiddenQuestions.has(q.id));
    view.innerHTML = `
      <div class="stack">
        ${pgHead({ back: t("drillTab"), backAct: "go-practice", title: t("savedQuestions"), sub: t("savedSub") })}
        ${qs.length ? `<button class="btn btn-primary" data-act="practice-saved">${ico("play", "ico")} ${esc(t("practiceSaved"))} (${qs.length})</button>` : ""}
        ${qs.length ? `<div class="saved-list">
          ${qs.map((q) => `
            <div class="saved-item">
              <div class="grow">
                <div class="tiny muted bold">${esc(topicName(q.t))}</div>
                <div class="saved-q">${esc(q.q)}</div>
              </div>
              <button class="icon-btn" data-unsave="${esc(q.id)}" aria-label="${esc(t("removeSaved"))}" title="${esc(t("removeSaved"))}">${ico("trash-2", "ico")}</button>
            </div>`).join("")}
        </div>` : uiState("bookmark", t("savedQuestions"), t("noSaved"),
          `<button class="btn btn-ghost btn-sm" data-act="go-practice">${esc(t("goPractice"))}</button>`)}
      </div>`;
  }

  function answerPractice(i) {
    if (!practice || practice.answered) return;
    practice.picked = i;
    practice.selected = i;
    practice.answered = true;
    const q = practice.current;
    const ok = q.options[i].correct;
    practice.correctCount += ok ? 1 : 0;
    const s = topicStat(q.t);
    s.seen++;
    s.correct += ok ? 1 : 0;
    state.answered++;
    state.correct += ok ? 1 : 0;
    state.seen[q.id] = (state.seen[q.id] || 0) + 1;
    touchStreak();
    save();
    renderPractice();
  }

  function nextPractice() {
    if (!practice) return;
    practice.idx++;
    practice.answered = false;
    practice.selected = null;
    practice.picked = null;
    practice.current = null;
    render();
    window.scrollTo({ top: 0 });
  }

  /* ----------------------------------------------------------------- signs */
  let signQuery = "";
  let signSeq = [];             // visible sign keys, for prev/next on the detail page
  const SIGN_FAMILIES = {
    all:         { rw: "Byose", en: "All", fr: "Tous" },
    warning:     { rw: "Ibyapa biburira", en: "Warning signs", fr: "Panneaux de danger" },
    prohibition: { rw: "Ibyapa bibuza", en: "Prohibition signs", fr: "Panneaux d'interdiction" },
    mandatory:   { rw: "Ibyapa bitegeka", en: "Mandatory signs", fr: "Panneaux d'obligation" },
    priority:    { rw: "Ibyapa by'uburenganzira", en: "Priority signs", fr: "Panneaux de priorité" },
    information: { rw: "Ibyapa biyobora", en: "Information signs", fr: "Panneaux d'information" },
    lights:      { rw: "Amatara", en: "Lights", fr: "Feux" }
  };
  // Detail-page chip wording (display only; derived from the sign's family).
  const SIGN_CHIP = {
    warning:     { rw: "Icyapa kiburira", en: "Warning sign", fr: "Panneau de danger" },
    prohibition: { rw: "Icyapa kibuza", en: "Prohibition sign", fr: "Panneau d'interdiction" },
    mandatory:   { rw: "Icyapa gitegeka", en: "Mandatory sign", fr: "Panneau d'obligation" },
    priority:    { rw: "Icyapa cy'uburenganzira", en: "Priority sign", fr: "Panneau de priorité" },
    information: { rw: "Icyapa kiyobora", en: "Information sign", fr: "Panneau d'information" },
    lights:      { rw: "Amatara", en: "Lights", fr: "Feux" }
  };
  // Existing verified lesson for each sign family (opened through the normal
  // lesson flow, so paywall rules still apply).
  const SIGN_LESSON = {
    warning: "ibyapa-iburira",
    prohibition: "ibyapa-bibuza",
    mandatory: "ibyapa-bibuza",
    priority: "ibyapa-amoko",
    information: "ibyapa-iyobora",
    lights: "amatara"
  };

  // Curated cards carry no `family`; derive one from their own type label.
  function signFamilyOf(key) {
    const s = SIGNS[key];
    if (!s) return "information";
    if (s.family) return s.family;
    if (key === "trafficlight") return "lights";
    const tr = (s.type && s.type.rw) || "";
    if (/Kubuza/.test(tr)) return "prohibition";
    if (/Iburira/.test(tr)) return "warning";
    if (/Itegeko|Gutegeka/.test(tr)) return "mandatory";
    if (/Uburenganzira/.test(tr)) return "priority";
    return "information";
  }
  function signTypeText(s) {
    return (s.type && (s.type[state.lang] || s.type.rw)) || "";
  }
  function signChipLabel(s, key) {
    const tr = (s.type && s.type.rw) || "";
    // Road markings and signals keep their own names; they are not "signs".
    if (/^Ikimenyetso/.test(tr)) return signTypeText(s);
    const c = SIGN_CHIP[signFamilyOf(key)];
    return c ? (c[state.lang] || c.rw) : signTypeText(s);
  }
  function signText(v) {
    if (!v) return "";
    if (typeof v === "string") return v;
    return v[state.lang] || v.rw || "";
  }
  function signNeighbors() {
    let seq = signSeq;
    if (!seq.includes(activeSign)) {
      const groups = signKeys();
      seq = SIGNS[activeSign] && SIGNS[activeSign].bank
        ? (isFull() ? groups.exam : [])
        : groups.cards.slice(0, isFull() ? groups.cards.length : FREE_SIGNS);
    }
    const i = seq.indexOf(activeSign);
    return {
      prev: i > 0 ? seq[i - 1] : null,
      next: i >= 0 && i < seq.length - 1 ? seq[i + 1] : null
    };
  }

  function signKeys() {
    const all = Object.keys(SIGNS);
    return {
      cards: all.filter((k) => !SIGNS[k].bank),
      exam: all.filter((k) => SIGNS[k].bank)
    };
  }

  function renderSigns() {
    const groups = signKeys();
    const full = isFull();
    const examLocked = !full;
    const cards = groups.cards.slice(0, full ? groups.cards.length : FREE_SIGNS);
    const base = signTab === "exam" ? groups.exam : cards;
    const available = ["all"].concat(Array.from(new Set(base.map((k) => signFamilyOf(k)))));
    const activeFamily = available.includes(signFamily) ? signFamily : "all";
    signFamily = activeFamily;
    const keys = base.filter((k) => activeFamily === "all" || signFamilyOf(k) === activeFamily);
    signSeq = keys;
    const showSearch = !(signTab === "exam" && examLocked);

    view.innerHTML = `
      <header class="signs-head">${ico("book-open", "ico")}<h1>${esc(t("signsHeading"))}</h1></header>

      <div class="seg seg-tabs" role="tablist" aria-label="${esc(t("signsTitle"))}">
        <button class="seg-btn ${signTab === "cards" ? "active" : ""}" data-sign-tab="cards" role="tab" aria-selected="${signTab === "cards"}" aria-label="${esc(t("signsCurated"))} (${cards.length})">${esc(t("signsTabCards"))} · ${cards.length}</button>
        <button class="seg-btn ${signTab === "exam" ? "active" : ""}" data-sign-tab="exam" role="tab" aria-selected="${signTab === "exam"}" aria-label="${esc(t("signsExam"))}${examLocked ? " 🔒" : " (" + groups.exam.length + ")"}">${esc(t("signsTabExam"))}${examLocked ? ` · ${ico("lock", "ico")}` : ` · ${groups.exam.length}`}</button>
      </div>

      ${showSearch ? `<div class="sign-search">
        ${ico("search", "search-ico")}
        <input id="sign_search" type="search" placeholder="${esc(t("signSearch"))}" value="${esc(signQuery)}" autocomplete="off" aria-label="${esc(t("signSearch"))}">
      </div>
      <div class="sign-chips" role="tablist" aria-label="${esc(t("signsHeading"))}">
        ${available.map((f) => `<button class="sign-chip-btn ${activeFamily === f ? "on" : ""}" data-family="${f}" role="tab" aria-selected="${activeFamily === f}">${esc(SIGN_FAMILIES[f][state.lang] || SIGN_FAMILIES[f].rw)}</button>`).join("")}
      </div>` : ""}

      ${signTab === "exam" && examLocked ? `<div class="card center locked-panel">
        ${ico("lock", "ico")}
        <div class="bold" style="margin-top:8px">${esc(t("lockedSign"))}</div>
        <button class="btn btn-primary" style="margin-top:12px" data-act="go-pay">${esc(t("unlockMore"))}</button>
      </div>` : (keys.length ? `
        <div class="sign-grid" id="sign_grid">
          ${keys.map((k) => {
            const s = SIGNS[k];
            const name = s.name[state.lang] || s.name.rw;
            const dn = [s.name.rw, s.name.en, s.name.fr, s.type.rw, s.type.en, s.type.fr].filter(Boolean).join(" ").toLowerCase();
            return `
              <button class="sign-card" data-sign="${k}" data-name="${esc(dn)}">
                <span class="sig">${s.svg}</span>
                <span class="sign-meta">
                  <strong>${esc(name)}</strong>
                  <span>${esc(signTypeText(s))}</span>
                </span>
              </button>`;
          }).join("")}
        </div>
        <div class="ui-state" id="sign_empty" hidden>${ico("search", "ui-state-ico")}<strong>${esc(t("signNoResults"))}</strong></div>`
        : uiState("search", t("signNoResults")))}

      ${signTab === "cards" && !full ? `<div class="locked-note" style="margin-top:14px">
        ${ico("lock", "ico")} <span class="grow">${groups.cards.length - cards.length} ${esc(t("signsCurated")).toLowerCase()}</span>
        <button class="btn btn-sm btn-primary" style="width:auto" data-act="go-pay">${esc(t("unlockMore"))}</button>
      </div>` : ""}`;

    const si = document.getElementById("sign_search");
    const applyFilter = () => {
      const q = signQuery.trim().toLowerCase();
      let visible = 0;
      document.querySelectorAll("#sign_grid .sign-card").forEach((c) => {
        const match = !q || (c.dataset.name || "").includes(q);
        c.hidden = !match;
        if (match) visible++;
      });
      const grid = document.getElementById("sign_grid");
      const em = document.getElementById("sign_empty");
      if (grid) grid.hidden = visible === 0;
      if (em) em.hidden = visible > 0;
    };
    if (si) si.oninput = () => { signQuery = si.value; applyFilter(); };
    if (si) applyFilter();
  }

  let activeSign = null;

  function renderSignDetail() {
    const s = SIGNS[activeSign];
    if (!s) return nav("signs");
    const backTab = s.bank ? "exam" : "cards";
    const lessonId = SIGN_LESSON[signFamilyOf(activeSign)];
    const lesson = lessonId ? LESSONS.filter((l) => l.id === lessonId)[0] : null;
    const { prev, next } = signNeighbors();
    // Optional fields: rendered only when the sign record actually carries
    // approved content for them. Nothing is invented on the client.
    const doItems = (Array.isArray(s.do) ? s.do : (s.do ? [s.do] : [])).map(signText).filter(Boolean);
    const example = signText(s.example);
    const src = [s.article ? t("articles") + ": " + s.article : "", s.ref || ""].filter(Boolean).join(" · ");
    view.innerHTML = `
      <div class="sign-detail-v4">
        <div class="sign-top">
          <button class="icon-btn" data-act="go-signs" data-tab="${backTab}" aria-label="${esc(t("back"))}" title="${esc(t("back"))}">${ico("arrow-left", "ico")}</button>
          <span class="sign-type-chip">${esc(signChipLabel(s, activeSign))}</span>
        </div>

        <div class="sign-hero">
          <div class="sign-big">${s.svg}</div>
          <h1>${esc(s.name[state.lang] || s.name.rw)}</h1>
        </div>

        <section class="sign-sec">
          <h2>${esc(t("signMeaning"))}</h2>
          <p>${esc(signText(s.meaning))}</p>
          ${src ? `<div class="sign-src">${esc(src)}</div>` : ""}
        </section>

        ${doItems.length ? `<section class="sign-sec">
          <h2>${esc(t("signWhatToDo"))}</h2>
          <ul class="sign-do">${doItems.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        </section>` : ""}

        ${example ? `<section class="sign-sec sign-example">
          <h2>${esc(t("signExample"))}</h2>
          <p>${esc(example)}</p>
        </section>` : ""}

        ${lesson ? `<section class="sign-sec">
          <button class="btn btn-soft sign-lesson" data-lesson="${esc(lesson.id)}">${ico("book-open", "ico")} <span>${esc(t("readLesson"))}: ${esc(lesson.title[state.lang] || lesson.title.rw)}</span></button>
        </section>` : ""}

        ${(prev || next) ? `<nav class="sign-nav" aria-label="${esc(t("signsTitle"))}">
          ${prev ? `<button class="sign-nav-btn" data-sign-nav="prev">${ico("arrow-left", "ico")} <span>${esc(t("signPrev"))}</span></button>` : "<span></span>"}
          ${next ? `<button class="sign-nav-btn next" data-sign-nav="next"><span>${esc(t("signNext"))}</span> ${ico("arrow-right", "ico")}</button>` : "<span></span>"}
        </nav>` : ""}
      </div>`;
  }

  /* ------------------------------------------------------- notifications */
  function updateNotifBadge() {
    const btn = document.getElementById("notifBtn");
    const badge = document.getElementById("notifBadge");
    const on = !!authUser();
    if (btn) btn.classList.toggle("hide", !on);
    if (badge) {
      const n = Number(notifUnread) || 0;
      badge.textContent = n > 99 ? "99+" : String(n);
      badge.classList.toggle("hide", !on || n <= 0);
    }
  }
  async function refreshNotifications() {
    if (!cloudReady() || !authUser()) { notifUnread = 0; updateNotifBadge(); return; }
    try { notifUnread = Number(await window.INZIRA_SYNC.notificationsUnreadCount()) || 0; }
    catch (e) { /* keep current */ }
    updateNotifBadge();
  }
  async function loadNotifications() {
    if (!cloudReady()) { notifData = []; return; }
    notifLoading = true;
    try { notifData = (await window.INZIRA_SYNC.notificationsList(30)) || []; }
    catch (e) { notifData = []; }
    notifLoading = false;
  }
  function notifText(n, field) {
    const v = n && n[field];
    return v ? (v[state.lang] || v.rw || v.en || "") : "";
  }
  function renderNotifications() {
    if (!authUser()) {
      view.innerHTML = `<div class="stack">${uiState("bell", t("notifSignIn"), t("notifSignInSub"), `<button class="btn btn-primary btn-sm" data-act="go-account">${esc(t("signIn"))}</button>`)}</div>`;
      return;
    }
    if (notifData === null) {
      if (!cloudReady()) { notifData = []; }
      else {
        loadNotifications().then(() => { if (current === "notifications") render(); });
        view.innerHTML = `<div class="stack">${adminLoadingCard()}</div>`;
        return;
      }
    }
    const rows = notifData || [];
    const body = rows.length ? rows.map((n) => `
      <button class="notif-row ${n.read ? "" : "unread"}" data-notif="${esc(n.id)}">
        <span class="notif-dot ${n.read ? "read" : ""}"></span>
        <span class="grow">
          <strong>${esc(notifText(n, "title"))}</strong>
          ${notifText(n, "body") ? `<span class="small muted">${esc(notifText(n, "body"))}</span>` : ""}
          <span class="tiny muted">${esc(faqCategoryLabel(n.category))} · ${esc(schoolDate(n.at))}</span>
        </span>
      </button>`).join("") : uiState("bell", t("notifEmpty"), t("notifEmptySub"));
    view.innerHTML = `<div class="stack">
      <button class="back-link" data-act="go-home">${ico("arrow-left", "ico")} ${esc(t("back"))}</button>
      <div class="screen-head"><h1>${esc(t("notifTitle"))}</h1><p>${esc(t("notifSub"))}</p></div>
      <div class="faq-list">${body}</div>
      ${rows.some((n) => !n.read) ? `<button class="btn btn-ghost" data-act="notif-read-all">${esc(t("notifMarkAll"))}</button>` : ""}
    </div>`;
  }
  async function openNotification(id) {
    const n = (notifData || []).filter((x) => String(x.id) === String(id))[0];
    if (!n) return;
    if (!n.read) {
      try {
        await window.INZIRA_SYNC.notificationMarkRead(n.id);
        n.read = true;
        notifUnread = Math.max(0, (Number(notifUnread) || 0) - 1);
        updateNotifBadge();
      } catch (e) { /* offline */ }
    }
    render();
  }
  async function markAllNotifications() {
    const unread = (notifData || []).filter((n) => !n.read);
    for (const n of unread) {
      try { await window.INZIRA_SYNC.notificationMarkRead(n.id); n.read = true; } catch (e) { /* skip */ }
    }
    notifUnread = 0; updateNotifBadge();
    if (current === "notifications") render();
  }

  /* --------------------------------------------------------------- receipts */
  async function loadReceipts() {
    if (!cloudReady()) { receiptsData = []; return; }
    try { receiptsData = (await window.INZIRA_SYNC.myReceipts()) || []; }
    catch (e) { receiptsData = []; }
  }
  function receiptPlanLabel(id) {
    const p = planById(id);
    return p ? (p.label[state.lang] || p.label.rw) : (id || "");
  }
  function receiptHtml(p) {
    const statusText = p.status === "approved" ? t("receiptPaid")
      : p.status === "pending" ? t("receiptPending") : t("receiptRejected");
    const u = authUser() || {};
    const who = u.name || u.email || "";
    const rows = [
      [t("receiptNo"), p.receiptNo],
      [t("receiptDate"), schoolDate(p.createdAt)],
      [t("receiptPlan"), receiptPlanLabel(p.plan)],
      [t("receiptAmount"), money(p.amount) + " " + (p.currency || "RWF")],
      [t("receiptMethod"), p.method || "MoMo"],
      [t("receiptRef"), p.ref || "—"],
      [t("receiptTxn"), p.txn || "—"],
      [t("adminStatus"), statusText]
    ];
    return `<!doctype html><html lang="${esc(state.lang)}"><head><meta charset="utf-8"><title>${esc(p.receiptNo)}</title>
<style>
body{font:14px/1.5 system-ui,"Segoe UI",sans-serif;color:#0f2233;max-width:640px;margin:40px auto;padding:0 20px}
h1{color:#0b4f8a;margin:0;font-size:20px}.muted{color:#5d7085}
.brand{display:flex;align-items:center;gap:10px;margin-bottom:22px}
.mark{width:36px;height:36px;border-radius:9px;background:#f7c600;display:grid;place-items:center;color:#0b4f8a;font-weight:800}
table{width:100%;border-collapse:collapse;margin-top:16px}td{padding:9px 0;border-bottom:1px solid #e2e8f0}
td:first-child{color:#5d7085}td:last-child{text-align:right;font-weight:600}
.status{margin-top:18px;padding:10px 14px;border-radius:10px;background:#eef4fb;border:1px solid #cfe0f5;font-weight:700}
.foot{margin-top:26px;font-size:12px;color:#5d7085}
</style></head><body>
<div class="brand"><span class="mark">IZ</span><div><h1>Inzira</h1><div class="muted">${esc(t("receiptDoc"))}</div></div></div>
${who ? `<div><b>${esc(who)}</b></div>` : ""}
<table>${rows.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(String(v))}</td></tr>`).join("")}</table>
<div class="status">${esc(statusText)}</div>
<div class="foot">${esc(t("receiptFoot"))}</div>
</body></html>`;
  }
  function downloadReceipt(id) {
    const p = (receiptsData || []).filter((x) => String(x.id) === String(id))[0];
    if (!p) return;
    const blob = new Blob([receiptHtml(p)], { type: "text/html;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "inzira-" + p.receiptNo + ".html";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  function renderReceipts() {
    if (!authUser()) {
      view.innerHTML = `<div class="stack">${uiState("lock", t("receiptSignIn"), t("receiptSignInSub"),
        `<button class="btn btn-primary btn-sm" data-act="go-account">${esc(t("signIn"))}</button>`)}</div>`;
      return;
    }
    if (receiptsData === null) {
      if (!cloudReady()) { receiptsData = []; }
      else {
        loadReceipts().then(() => { if (current === "receipts") render(); });
        view.innerHTML = `<div class="stack">${adminLoadingCard()}</div>`;
        return;
      }
    }
    const rows = receiptsData || [];
    const body = rows.length ? rows.map((p) => `
      <div class="faq-row" style="cursor:default">
        <span class="grow">
          <strong>${esc(money(p.amount))} ${esc(p.currency || "RWF")} · ${esc(receiptPlanLabel(p.plan))}</strong>
          <span class="tiny muted">${esc(p.receiptNo)} · ${esc(schoolDate(p.createdAt))}</span>
        </span>
        <span class="row" style="gap:6px;align-items:center">${statusChip(p.status)}
          <button class="btn btn-ghost btn-sm" data-act="receipt-download" data-id="${esc(p.id)}">${esc(t("receiptDownload"))}</button>
        </span>
      </div>`).join("") : uiState("credit-card", t("receiptNone"), t("receiptNoneSub"));
    view.innerHTML = `<div class="stack">
      <button class="back-link" data-act="go-settings">${ico("arrow-left", "ico")} ${esc(t("back"))}</button>
      <div class="screen-head"><h1>${esc(t("receiptsTitle"))}</h1><p>${esc(t("receiptsSub"))}</p></div>
      <div class="faq-list">${body}</div>
      <div>${adminNote(t("receiptNote"))}</div>
    </div>`;
  }

  /* -------------------------------------------------------------- renewal */
  function planExpiryMs() {
    const v = entitlement && entitlement.planExpires;
    return v ? Number(v) : 0;
  }
  async function maybeRenewalNotice() {
    if (!cloudReady() || !authUser() || !window.INZIRA_SYNC.renewalNotice) return;
    try {
      const r = await window.INZIRA_SYNC.renewalNotice();
      if (r && r.notice) refreshNotifications();
    } catch (e) { /* best effort */ }
  }
  function renderRenewal() {
    if (!authUser()) {
      view.innerHTML = `<div class="stack">${uiState("lock", t("receiptSignIn"), t("receiptSignInSub"),
        `<button class="btn btn-primary btn-sm" data-act="go-account">${esc(t("signIn"))}</button>`)}</div>`;
      return;
    }
    if (receiptsData === null && cloudReady()) {
      loadReceipts().then(() => { if (current === "renewal") render(); });
    }
    const exp = planExpiryMs();
    const now = Date.now();
    const active = isFull();
    const expired = exp && exp < now;
    const left = exp ? daysLeft(exp) : 0;
    const latest = (receiptsData || []).filter((p) => p.status === "approved")[0];
    const planName = latest ? receiptPlanLabel(latest.plan) : "";
    const statusHtml = active ? `<span class="pchip ok">${esc(t("renewalActive"))}</span>`
      : expired ? `<span class="pchip bad">${esc(t("renewalExpired"))}</span>`
      : `<span class="pchip wait">${esc(t("renewalFree"))}</span>`;
    const history = (receiptsData || []).slice(0, 5);
    view.innerHTML = `<div class="stack">
      <button class="back-link" data-act="go-settings">${ico("arrow-left", "ico")} ${esc(t("back"))}</button>
      <div class="screen-head"><h1>${esc(t("renewalTitle"))}</h1><p>${esc(t("renewalSub"))}</p></div>
      <div class="admin-block" style="padding:16px">
        <div class="admin-kv">
          <div class="admin-kv-row"><span>${esc(t("renewalStatus"))}</span><b>${statusHtml}</b></div>
          ${planName ? `<div class="admin-kv-row"><span>${esc(t("renewalPlan"))}</span><b>${esc(planName)}</b></div>` : ""}
          <div class="admin-kv-row"><span>${esc(t("renewalEnds"))}</span><b>${esc(exp ? fmtDate(exp) : "—")}</b></div>
          ${exp ? `<div class="admin-kv-row"><span>${esc(t("renewalDaysLeft"))}</span><b>${left}</b></div>` : ""}
        </div>
        <div class="admin-actions" style="margin-top:12px">
          <button class="btn btn-primary" data-act="go-pay">${ico("credit-card", "ico")} ${esc(t("renewalRenew"))}</button>
          <button class="btn btn-ghost" data-act="go-receipts">${esc(t("receiptsOpen"))}</button>
        </div>
        <div style="margin-top:12px">${adminNote(t("renewalManual"))}</div>
      </div>
      ${history.length ? `<div class="admin-block" style="padding:16px">
        <div class="admin-block-head"><h2>${esc(t("renewalHistory"))}</h2></div>
        ${history.map((p) => `<div class="row-between" style="padding:8px 0;border-bottom:1px solid var(--line)"><span>${esc(schoolDate(p.createdAt))} · ${esc(receiptPlanLabel(p.plan))}</span><span>${esc(money(p.amount))} Frw ${statusChip(p.status)}</span></div>`).join("")}
      </div>` : ""}
    </div>`;
  }

  /* -------------------------------------------------------------- support */
  function supportCatLabel(c) {
    const k = "supCat_" + c;
    const l = t(k);
    return l === k ? c : l;
  }
  async function loadSupportList() {
    if (!cloudReady()) { supportListData = []; return; }
    try { supportListData = (await window.INZIRA_SYNC.supportListMine()) || []; }
    catch (e) { supportListData = []; }
  }
  async function loadSupportThread(id) {
    if (!cloudReady()) { supportThreadData = null; return; }
    try { supportThreadData = await window.INZIRA_SYNC.supportThread(id); }
    catch (e) { supportThreadData = null; }
  }
  function supportMessagesHtml(msgs) {
    return (msgs || []).map((m) => `<div class="support-msg ${m.role === "staff" ? "staff" : "learner"}">
      <div class="tiny muted">${m.role === "staff" ? esc(t("supportStaff")) : esc(t("supportLearner"))} · ${esc(schoolDate(m.at))}</div>
      <div>${esc(m.body)}</div>
    </div>`).join("");
  }
  function renderSupport() {
    if (!authUser()) {
      view.innerHTML = `<div class="stack">${uiState("message-circle", t("supportSignIn"), t("supportSignInSub"), `<button class="btn btn-primary btn-sm" data-act="go-account">${esc(t("signIn"))}</button>`)}</div>`;
      return;
    }
    if (supportThreadId) return renderSupportThread();
    if (supportListData === null) {
      if (!cloudReady()) { supportListData = []; }
      else {
        loadSupportList().then(() => { if (current === "support" && !supportThreadId) render(); });
        view.innerHTML = `<div class="stack">${adminLoadingCard()}</div>`;
        return;
      }
    }
    const rows = supportListData || [];
    const cats = ["general", "learning", "exams", "payments", "account", "schools", "other"];
    const list = rows.length ? rows.map((c) => `
      <button class="faq-row" data-support="${esc(c.id)}">
        <span class="grow"><strong>${esc(c.subject)}</strong><span class="tiny muted">${esc(supportCatLabel(c.category))} · ${esc(schoolDate(c.updatedAt))} · ${c.status === "resolved" ? esc(t("supportStatusResolved")) : esc(t("supportStatusOpen"))}</span></span>
        ${ico("chevron-right", "ico")}
      </button>`).join("") : uiState("message-circle", t("supportEmpty"), t("supportEmptySub"));
    view.innerHTML = `<div class="stack">
      <button class="back-link" data-act="go-help">${ico("arrow-left", "ico")} ${esc(t("helpTitle"))}</button>
      <div class="screen-head"><h1>${esc(t("supportTitle"))}</h1><p>${esc(t("supportSub"))}</p></div>
      <div class="admin-block" style="padding:16px">
        <div class="admin-block-head"><h2>${esc(t("supportNew"))}</h2></div>
        <div class="admin-toolbar" style="align-items:flex-start">
          <label class="field-col" style="min-width:160px"><span>${esc(t("supportCategory"))}</span><select id="sup_cat">${cats.map((c) => `<option value="${c}">${esc(supportCatLabel(c))}</option>`).join("")}</select></label>
          <label class="field-col" style="flex:1;min-width:220px"><span>${esc(t("supportSubject"))}</span><input id="sup_subject"></label>
        </div>
        <label class="field-col" style="margin-top:8px"><span>${esc(t("supportBody"))}</span><textarea id="sup_body" rows="3"></textarea></label>
        <div class="admin-actions" style="margin-top:10px"><button class="btn btn-primary btn-sm" data-act="support-create" ${supportBusy ? "disabled" : ""}>${esc(t("supportSend"))}</button></div>
        <div style="margin-top:10px">${adminNote(t("supportAsyncNote"))}</div>
      </div>
      <div class="admin-block" style="padding:16px">
        <div class="admin-block-head"><h2>${esc(t("supportMine"))}</h2></div>
        <div class="faq-list">${list}</div>
      </div>
    </div>`;
  }
  function renderSupportThread() {
    if (supportThreadData === null) {
      loadSupportThread(supportThreadId).then(() => { if (current === "support" && supportThreadId) render(); });
      view.innerHTML = `<div class="stack">${adminLoadingCard()}</div>`;
      return;
    }
    const d = supportThreadData; const c = d.conversation || {};
    view.innerHTML = `<div class="stack">
      <button class="back-link" data-act="support-back">${ico("arrow-left", "ico")} ${esc(t("supportTitle"))}</button>
      <div class="screen-head"><h1>${esc(c.subject || "")}</h1><div class="tiny muted">${esc(supportCatLabel(c.category))} · ${c.status === "resolved" ? esc(t("supportStatusResolved")) : esc(t("supportStatusOpen"))}</div></div>
      <div class="support-thread">${supportMessagesHtml(d.messages)}</div>
      <div class="admin-block" style="padding:16px">
        <label class="field-col"><span>${esc(t("supportReply"))}</span><textarea id="sup_reply" rows="3" placeholder="${esc(t("supportReplyPh"))}"></textarea></label>
        <div class="admin-actions" style="margin-top:10px"><button class="btn btn-primary btn-sm" data-act="support-reply" ${supportBusy ? "disabled" : ""}>${esc(t("supportSend"))}</button></div>
      </div>
    </div>`;
  }
  async function supportCreateHandler() {
    if (supportBusy) return;
    const val = (id) => (document.getElementById(id) || {}).value || "";
    const subject = val("sup_subject").trim(); const body = val("sup_body").trim();
    if (!subject || !body) { toast.warning(t("supportNeedFields")); return; }
    supportBusy = true;
    try {
      await window.INZIRA_SYNC.supportCreate({ p_category: val("sup_cat") || "general", p_subject: subject, p_body: body });
      supportListData = null; await loadSupportList(); toast.success(t("supportSent"));
    } catch (e) { toast.error(t("payErr")); }
    supportBusy = false;
    if (current === "support") render();
  }
  async function supportReplyHandler() {
    if (supportBusy || !supportThreadId) return;
    const body = ((document.getElementById("sup_reply") || {}).value || "").trim();
    if (!body) { toast.warning(t("supportNeedFields")); return; }
    supportBusy = true;
    try {
      await window.INZIRA_SYNC.supportReply(supportThreadId, body);
      supportThreadData = null; supportListData = null;
      await loadSupportThread(supportThreadId); toast.success(t("supportSent"));
    } catch (e) { toast.error(t("payErr")); }
    supportBusy = false;
    if (current === "support") render();
  }
  function openSupportThread(id) { supportThreadId = id; supportThreadData = null; current = "support"; render(); }

  /* ------------------------------------------------------- admin · support */
  async function loadAdminSupport() {
    if (!cloudReady()) return;
    adminSupportLoading = true;
    try { adminSupportData = (await window.INZIRA_SYNC.adminSupportList(60)) || []; }
    catch (e) { adminSupportData = []; }
    adminSupportLoading = false;
  }
  async function loadAdminSupportThread(id) {
    if (!cloudReady()) return;
    adminSupportThreadLoading = true;
    try { adminSupportThreadData = await window.INZIRA_SYNC.supportThread(id); }
    catch (e) { adminSupportThreadData = null; }
    adminSupportThreadLoading = false;
  }
  function renderAdminSupport() {
    if (adminSupportThreadId) return renderAdminSupportThread();
    if (adminSupportData === null) return adminLoadingCard();
    const rows = adminSupportData || [];
    const list = rows.length ? rows.map((c) => `
      <div class="admin-trow">
        <div class="acell" data-l="${esc(t("supportSubject"))}"><b>${esc(c.subject)}</b><small>${esc(c.name || "")} · ${esc(supportCatLabel(c.category))}</small></div>
        <div class="acell" data-l="${esc(t("adminStatus"))}">${c.status === "resolved" ? `<span class="pchip ok">${esc(t("supportStatusResolved"))}</span>` : `<span class="pchip wait">${esc(t("supportStatusOpen"))}</span>`}</div>
        <div class="acell"><button class="btn btn-ghost btn-sm" data-act="admin-support-open" data-id="${esc(c.id)}">${esc(t("supportOpen"))}</button></div>
      </div>`).join("") : adminEmptyState("message-circle", t("supportNoThreads"));
    return `<div class="admin-block"><div class="admin-block-head"><h2>${esc(t("adminSupport"))}</h2></div><div class="admin-table">${list}</div></div>`;
  }
  function renderAdminSupportThread() {
    if (adminSupportThreadData === null) return adminLoadingCard();
    const d = adminSupportThreadData; const c = d.conversation || {};
    return `<div class="admin-stack">
      <button class="back-link" data-act="admin-support-back">${ico("arrow-left", "ico")} ${esc(t("adminSupport"))}</button>
      <div class="admin-block" style="padding:16px">
        <div class="admin-block-head"><h2>${esc(c.subject || "")}</h2>${c.status === "resolved" ? `<span class="pchip ok">${esc(t("supportStatusResolved"))}</span>` : `<span class="pchip wait">${esc(t("supportStatusOpen"))}</span>`}</div>
        <div class="support-thread">${supportMessagesHtml(d.messages)}</div>
        <label class="field-col" style="margin-top:12px"><span>${esc(t("supportReply"))}</span><textarea id="adm_reply" rows="3"></textarea></label>
        <div class="admin-actions" style="margin-top:10px">
          <button class="btn btn-primary btn-sm" data-act="admin-support-reply" ${adminSupportBusy ? "disabled" : ""}>${esc(t("supportSend"))}</button>
          ${c.status === "resolved"
            ? `<button class="btn btn-ghost btn-sm" data-act="admin-support-reopen">${esc(t("supportReopen"))}</button>`
            : `<button class="btn btn-ghost btn-sm" data-act="admin-support-resolve">${esc(t("supportResolve"))}</button>`}
        </div>
      </div>
    </div>`;
  }
  async function adminSupportReplyHandler() {
    if (adminSupportBusy || !adminSupportThreadId) return;
    const body = ((document.getElementById("adm_reply") || {}).value || "").trim();
    if (!body) { toast.warning(t("supportNeedFields")); return; }
    adminSupportBusy = true;
    try {
      await window.INZIRA_SYNC.adminSupportReply(adminSupportThreadId, body, null);
      adminSupportThreadData = null; adminSupportData = null;
      await loadAdminSupportThread(adminSupportThreadId);
      if (current === "admin") renderAdmin();
    } catch (e) { toast.error(t("payErr")); }
    adminSupportBusy = false;
  }
  async function adminSupportResolveHandler(status) {
    if (adminSupportBusy || !adminSupportThreadId) return;
    adminSupportBusy = true;
    try {
      await window.INZIRA_SYNC.adminSupportResolve(adminSupportThreadId, status);
      adminSupportThreadData = null; adminSupportData = null;
      await loadAdminSupportThread(adminSupportThreadId);
      if (current === "admin") renderAdmin();
    } catch (e) { toast.error(t("payErr")); }
    adminSupportBusy = false;
  }

  /* ---------------------------------------------------------- certificates */
  async function loadCertificates() {
    if (!cloudReady()) { certData = { mocks: 0, avg: 0, eligible: false, certificates: [] }; return; }
    try { certData = await window.INZIRA_SYNC.certificateStatus(); }
    catch (e) { certData = { mocks: 0, avg: 0, eligible: false, certificates: [] }; }
  }
  function certVerifyUrl(code) {
    return location.origin + location.pathname + "?verify=" + encodeURIComponent(code);
  }
  function certificateHtml(c) {
    const u = authUser() || {};
    const who = u.name || u.email || "";
    return `<!doctype html><html lang="${esc(state.lang)}"><head><meta charset="utf-8"><title>${esc(t("certTitle"))}</title>
<style>
body{font:15px/1.6 system-ui,"Segoe UI",sans-serif;color:#0f2233;max-width:720px;margin:40px auto;padding:0 24px;text-align:center}
.frame{border:3px double #0b4f8a;border-radius:16px;padding:40px 28px}
.mark{width:56px;height:56px;border-radius:14px;background:#f7c600;display:inline-grid;place-items:center;color:#0b4f8a;font-weight:800;font-size:22px}
h1{color:#0b4f8a;margin:14px 0 2px;font-size:26px}.muted{color:#5d7085}
.name{font-size:26px;font-weight:800;margin:18px 0 4px}
.ach{font-size:17px;margin-top:8px}.meta{margin-top:18px;font-size:13px;color:#5d7085}
.code{margin-top:16px;font-family:ui-monospace,Consolas,monospace;font-size:14px}
.foot{margin-top:22px;font-size:12px;color:#5d7085}
</style></head><body><div class="frame">
<span class="mark">IZ</span>
<h1>Inzira</h1><div class="muted">${esc(t("certDocTitle"))}</div>
<div class="name">${esc(who)}</div>
<div class="ach">${esc(t("certPracticeReady"))}</div>
<div class="meta">${esc(t("certIssuedAt"))}: ${esc(schoolDate(c.issuedAt))} · ${esc(t("certMocks"))}: ${Number(c.mocks) || 0} · ${esc(t("certAvg"))}: ${Number(c.avg) || 0}%</div>
<div class="code">${esc(t("certCode"))}: ${esc(c.code)}</div>
<div class="code">${esc(certVerifyUrl(c.code))}</div>
<div class="foot">${esc(t("certDisclaimer"))}</div>
</div></body></html>`;
  }
  function downloadCertificate(id) {
    const c = ((certData && certData.certificates) || []).filter((x) => String(x.id) === String(id))[0];
    if (!c) return;
    const blob = new Blob([certificateHtml(c)], { type: "text/html;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "inzira-certificate-" + c.code + ".html";
    document.body.appendChild(a); a.click(); a.remove();
  }
  function renderCertificates() {
    if (!authUser()) {
      view.innerHTML = `<div class="stack">${uiState("lock", t("certSignIn"), t("receiptSignInSub"), `<button class="btn btn-primary btn-sm" data-act="go-account">${esc(t("signIn"))}</button>`)}</div>`;
      return;
    }
    if (certData === null) {
      loadCertificates().then(() => { if (current === "certificates") render(); });
      view.innerHTML = `<div class="stack">${adminLoadingCard()}</div>`;
      return;
    }
    const d = certData || {};
    const mocks = Number(d.mocks) || 0; const avg = Number(d.avg) || 0;
    const certs = d.certificates || [];
    const issued = certs.filter((c) => c.status === "issued")[0];
    const revoked = certs.filter((c) => c.status === "revoked")[0];
    const u = authUser() || {}; const who = u.name || u.email || "";
    const eligible = !!d.eligible;
    let certCard = "";
    if (issued) {
      certCard = `<div class="admin-block" style="padding:16px">
        <div class="admin-block-head"><h2>${esc(t("certTitle"))}</h2><span class="pchip ok">${esc(t("certIssued"))}</span></div>
        <div class="admin-kv">
          <div class="admin-kv-row"><span>${esc(t("adminName"))}</span><b>${esc(who)}</b></div>
          <div class="admin-kv-row"><span>${esc(t("certAchievement"))}</span><b>${esc(t("certPracticeReady"))}</b></div>
          <div class="admin-kv-row"><span>${esc(t("certIssuedAt"))}</span><b>${esc(schoolDate(issued.issuedAt))}</b></div>
          <div class="admin-kv-row"><span>${esc(t("certCode"))}</span><b class="mono">${esc(issued.code)}</b></div>
        </div>
        <div class="admin-actions" style="margin-top:12px">
          <button class="btn btn-primary" data-act="cert-download" data-id="${esc(issued.id)}">${esc(t("certDownload"))}</button>
          <button class="btn btn-ghost" data-copy="${esc(certVerifyUrl(issued.code))}">${esc(t("certCopyVerify"))}</button>
        </div>
        <div style="margin-top:12px">${adminNote(t("certDisclaimer"))}</div>
      </div>`;
    } else if (revoked) {
      certCard = `<div class="banner">${ico("info", "bico")}<div>${esc(t("certRevokedNote"))}</div></div>`;
    }
    view.innerHTML = `<div class="stack">
      <button class="back-link" data-act="go-settings">${ico("arrow-left", "ico")} ${esc(t("back"))}</button>
      <div class="screen-head"><h1>${esc(t("certTitle"))}</h1><p>${esc(t("certSub"))}</p></div>
      <div class="admin-block" style="padding:16px">
        <div class="admin-block-head"><h2>${esc(t("certProgress"))}</h2></div>
        <div class="admin-kv">
          <div class="admin-kv-row"><span>${esc(t("certMocks"))}</span><b>${Math.min(mocks, 99)} / 3</b></div>
          <div class="admin-kv-row"><span>${esc(t("certAvg"))}</span><b>${avg}% / 70%</b></div>
          <div class="admin-kv-row"><span>${esc(t("certEligible"))}</span><b>${eligible ? `<span class="pchip ok">${esc(t("certYes"))}</span>` : `<span class="pchip wait">${esc(t("certNo"))}</span>`}</b></div>
        </div>
        ${eligible && !issued ? `<div class="admin-actions" style="margin-top:12px"><button class="btn btn-primary" data-act="cert-issue" ${certBusy ? "disabled" : ""}>${ico("trophy", "ico")} ${esc(t("certGet"))}</button></div>` : ""}
        ${!eligible && !issued && !revoked ? `<div style="margin-top:12px">${adminNote(t("certNotEligible"))}</div>` : ""}
      </div>
      ${certCard}
      <div>${adminNote(t("certDisclaimer"))}</div>
    </div>`;
  }
  async function issueCertificateHandler() {
    if (certBusy) return;
    certBusy = true;
    const busy = toast.loading(t("payBusy"));
    try {
      const r = await window.INZIRA_SYNC.issueCertificate();
      busy.close();
      if (r && r.ok) { certData = null; await loadCertificates(); toast.success(t("certIssuedToast")); }
      else toast.warning(t("certNotEligible"));
    } catch (e) { busy.close(); toast.error(t("payErr")); }
    certBusy = false;
    if (current === "certificates") render();
  }
  function renderVerify() {
    if (verifyResult === null) {
      if (!verifyLoading) {
        verifyLoading = true;
        window.INZIRA_SYNC.verifyCertificate(verifyCode)
          .then((r) => { verifyResult = r || { found: false, valid: false }; })
          .catch(() => { verifyResult = { found: false, valid: false }; })
          .finally(() => { verifyLoading = false; if (current === "verify") render(); });
      }
      view.innerHTML = `<div class="stack"><div class="screen-head"><h1>${esc(t("verifyTitle"))}</h1><p>${esc(t("verifySub"))}</p></div>${adminLoadingCard()}</div>`;
      return;
    }
    const v = verifyResult || {};
    let body;
    if (!v.found) {
      body = uiState("circle-x", t("verifyInvalid"), t("verifyInvalidSub"));
    } else if (v.valid) {
      body = `<div class="admin-block" style="padding:16px">
        <div class="admin-block-head"><h2>${esc(t("verifyValid"))}</h2><span class="pchip ok">${esc(t("certIssued"))}</span></div>
        <div class="admin-kv">
          <div class="admin-kv-row"><span>${esc(t("adminName"))}</span><b>${esc(v.name || "")}</b></div>
          <div class="admin-kv-row"><span>${esc(t("certAchievement"))}</span><b>${esc(t("certPracticeReady"))}</b></div>
          <div class="admin-kv-row"><span>${esc(t("certIssuedAt"))}</span><b>${esc(schoolDate(v.issuedAt))}</b></div>
        </div>
        <div style="margin-top:12px">${adminNote(t("certDisclaimer"))}</div>
      </div>`;
    } else {
      body = `<div class="admin-block" style="padding:16px">
        <div class="admin-block-head"><h2>${esc(t("verifyRevoked"))}</h2><span class="pchip bad">${esc(t("certRevoked"))}</span></div>
        <div style="margin-top:8px">${adminNote(t("certRevokedNote"))}</div>
      </div>`;
    }
    view.innerHTML = `<div class="stack">
      <div class="screen-head"><h1>${esc(t("verifyTitle"))}</h1><p>${esc(t("verifySub"))}</p></div>
      ${body}
    </div>`;
  }

  /* ------------------------------------------------------- admin · certs */
  async function loadAdminCertificates() {
    if (!cloudReady()) return;
    adminCertLoading = true;
    try { adminCertData = (await window.INZIRA_SYNC.adminCertificatesList(60)) || []; }
    catch (e) { adminCertData = []; }
    adminCertLoading = false;
  }
  function renderAdminCertificates() {
    if (adminCertData === null) return adminLoadingCard();
    const rows = adminCertData || [];
    const list = rows.length ? rows.map((c) => `
      <div class="admin-trow">
        <div class="acell" data-l="${esc(t("adminName"))}"><b>${esc(c.name || "")}</b><small class="mono">${esc(c.code)}</small></div>
        <div class="acell" data-l="${esc(t("certAvg"))}">${Number(c.avg) || 0}% · ${Number(c.mocks) || 0}</div>
        <div class="acell" data-l="${esc(t("adminStatus"))}">${c.status === "revoked" ? `<span class="pchip bad">${esc(t("certRevoked"))}</span>` : `<span class="pchip ok">${esc(t("certIssued"))}</span>`}</div>
        <div class="acell">${c.status !== "revoked" ? `<button class="btn btn-ghost btn-sm" data-act="admin-cert-revoke" data-id="${esc(c.id)}">${esc(t("certRevoke"))}</button>` : ""}</div>
      </div>`).join("") : adminEmptyState("trophy", t("certNoCerts"));
    return `<div class="admin-block"><div class="admin-block-head"><h2>${esc(t("adminCertificates"))}</h2></div><div class="admin-table">${list}</div><div style="margin-top:12px">${adminNote(t("certAdminNote"))}</div></div>`;
  }
  async function adminCertRevokeHandler(id) {
    if (!id) return;
    const reason = await promptDialog({
      title: t("certRevoke"), message: t("certRevokeReason"),
      confirmText: t("certRevoke"), cancelText: t("cancel"), danger: true,
      icon: "alert-triangle",
      input: { required: false, placeholder: t("certRevokeReason"), multiline: true }
    });
    if (reason === null) return;
    try {
      await window.INZIRA_SYNC.adminCertificateRevoke(id, (reason || "").trim() || null);
      adminCertData = null;
      await loadAdminCertificates();
      if (current === "admin") renderAdmin();
      toast.success(t("certRevoked"));
    } catch (e) { toast.error(t("payErr")); }
  }

  /* ----------------------------------------------------------------- help */
  async function loadFaq() {
    if (!cloudReady()) { faqData = []; return; }
    try { faqData = (await window.INZIRA_SYNC.faqList()) || []; }
    catch (e) { faqData = []; }
  }
  function faqText(a, field) {
    const v = a && a[field];
    if (!v) return "";
    return v[state.lang] || v.rw || v.en || "";
  }
  function faqCategoryLabel(c) {
    const key = "faqCat_" + c;
    const label = t(key);
    return label === key ? c : label;
  }
  function renderHelp() {
    if (faqData === null) {
      if (!cloudReady()) { faqData = []; }
      else {
        loadFaq().then(() => { if (current === "help") render(); });
        view.innerHTML = `<div class="stack">${adminLoadingCard()}</div>`;
        return;
      }
    }
    if (activeFaqId) {
      const a = (faqData || []).filter((x) => String(x.id) === String(activeFaqId))[0];
      if (a) {
        view.innerHTML = `<div class="stack">
          <button class="back-link" data-act="faq-back">${ico("arrow-left", "ico")} ${esc(t("helpTitle"))}</button>
          <div class="screen-head"><h1>${esc(faqText(a, "title"))}</h1><div class="tiny muted">${esc(faqCategoryLabel(a.category))}</div></div>
          <div class="card"><p class="prose" style="margin:0;white-space:pre-line">${esc(faqText(a, "body"))}</p></div>
        </div>`;
        return;
      }
      activeFaqId = null;
    }
    const rows = faqData || [];
    const body = rows.length ? rows.map((a) => {
      const title = faqText(a, "title");
      const bodyText = faqText(a, "body");
      const snippet = bodyText.length > 110 ? bodyText.slice(0, 110) + "…" : bodyText;
      const hay = (title + " " + bodyText).toLowerCase();
      return `<button class="faq-row" data-faq="${esc(a.id)}" data-search="${esc(hay)}">
        <span class="grow"><strong>${esc(title)}</strong><span class="tiny muted">${esc(faqCategoryLabel(a.category))} · ${esc(snippet)}</span></span>
        ${ico("chevron-right", "ico")}
      </button>`;
    }).join("") : uiState("book-open", t("faqEmpty"), t("faqEmptySub"));
    view.innerHTML = `<div class="stack">
      <button class="back-link" data-act="go-settings">${ico("arrow-left", "ico")} ${esc(t("back"))}</button>
      <div class="screen-head"><h1>${esc(t("helpTitle"))}</h1><p>${esc(t("helpSub"))}</p></div>
      <button class="btn btn-primary" data-act="open-tour" style="margin-bottom:10px">${ico("play", "ico")} ${esc(t("tourReplayTitle"))}</button>
      <div class="tiny muted" style="margin-bottom:14px">${esc(t("tourReplaySub"))}</div>
      ${rows.length ? `<div class="sign-tools"><div class="input-affix" style="max-width:420px"><input id="faq_search" type="search" placeholder="${esc(t("faqSearch"))}" value="${esc(faqQuery)}" autocomplete="off" aria-label="${esc(t("faqSearch"))}"></div></div>` : ""}
      <button class="btn btn-ghost" data-act="go-support" style="margin-bottom:12px">${ico("message-circle", "ico")} ${esc(t("supportOpen"))}</button>
      <div class="faq-list">${body}</div>
      <div class="ui-state" id="faq_empty" hidden>${ico("search", "ui-state-ico")}<strong>${esc(t("faqNoResults"))}</strong></div>
    </div>`;
    const si = document.getElementById("faq_search");
    if (si) si.oninput = () => {
      faqQuery = si.value;
      const q = faqQuery.trim().toLowerCase();
      let vis = 0;
      document.querySelectorAll(".faq-row").forEach((row) => {
        const show = !q || (row.dataset.search || "").includes(q);
        row.hidden = !show;
        if (show) vis++;
      });
      const em = document.getElementById("faq_empty");
      if (em) em.hidden = vis > 0;
    };
  }

  /* ----------------------------------------------------------------- stats */
  function renderStats() {
    const exams = state.exams;
    const avg = exams.length ? (exams.reduce((s, e) => s + e.score, 0) / exams.length) : 0;
    const acc = state.answered ? Math.round((state.correct / state.answered) * 100) : 0;
    const hasData = exams.length > 0 || state.answered > 0;
    const r = readiness();
    const totalQ = (exams.length && exams[exams.length - 1].total) || EXAM_SIZE;
    const passRate = exams.length ? Math.round((exams.filter((e) => e.pass).length / exams.length) * 100) : 0;

    // Topic strength across practice and mocks, strongest first; unseen last.
    const topicRows = Object.keys(TOPICS).map((k) => {
      const s = state.topics[k] || { seen: 0, correct: 0 };
      return { key: k, seen: s.seen, pct: s.seen ? Math.round((s.correct / s.seen) * 100) : 0 };
    }).sort((a, b) => (b.seen ? b.pct : -1) - (a.seen ? a.pct : -1));

    // Prefer a topic with enough evidence; fall back to any seen topic.
    const rated = topicRows.filter((x) => x.seen >= 3);
    const weakest = (rated.length ? rated : topicRows.filter((x) => x.seen > 0))
      .slice().sort((a, b) => a.pct - b.pct)[0] || null;

    const hist = exams.map((e, i) => ({ e, i })).reverse();
    const shown = statsHistoryAll ? hist : hist.slice(0, 4);
    const dayLabel = (value) => {
      const ms = typeof value === "number" ? value : Date.parse(value);
      if (!ms) return shortDate(value);
      const d = new Date(ms);
      const now = new Date();
      const start = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
      const diff = Math.round((start(now) - start(d)) / 86400000);
      if (diff === 0) return t("today");
      if (diff === 1) return t("yesterday");
      return shortDate(value);
    };

    view.innerHTML = `
      ${pgHead({ title: t("statsTitle"), sub: t("statsSub") })}

      ${!hasData ? uiState("bar-chart-3", t("noData"), t("statsFirstHint"),
        `<div class="btn-row"><button class="btn btn-primary" data-act="go-lessons">${esc(t("startLearning"))}</button><button class="btn btn-ghost" data-act="go-practice">${esc(t("goPractice"))}</button></div>`) : ""}

      ${hasData ? `
      <section class="ready-band" aria-label="${esc(t("readinessTitle"))}">
        <div class="ready-top">
          <span class="ready-label">${esc(t("readinessTitle"))}</span>
          <strong class="ready-pct">${r}%</strong>
        </div>
        <div class="ready-bar" role="img" aria-label="${esc(t("readinessTitle"))}: ${r}%"><i style="width:${r}%"></i></div>
        <p class="ready-note">${esc(t("readinessNote"))}</p>
        <p class="ready-how">${esc(t("readinessHow"))}</p>
      </section>

      <div class="stats-strip">
        <div class="ss-cell"><strong>${exams.length ? avg.toFixed(1) + "/" + totalQ : "—"}</strong><span>${esc(t("average"))}</span></div>
        <div class="ss-cell"><strong>${exams.length ? passRate + "%" : "—"}</strong><span>${esc(t("statPassRate"))}</span></div>
        <div class="ss-cell"><strong>${state.answered}</strong><span>${esc(t("statQuestions"))}</span></div>
      </div>
      <div class="stats-practice">
        <span>${esc(t("practiceAccuracy"))}: <b>${state.answered ? acc + "%" : "—"}</b></span>
        <span aria-hidden="true">·</span>
        <span>${esc(t("streak"))}: <b>${state.streak || 0}</b></span>
      </div>

      <section class="stats-sec">
        <h2 class="stats-h2">${esc(t("topicsStand"))}</h2>
        <div class="stats-topics">
          ${topicRows.map((x) => `
            <div class="stats-topic">
              <div class="stats-topic-top"><span>${esc(topicName(x.key))}</span><span>${x.seen ? x.pct + "%" : "—"}</span></div>
              <div class="stats-topic-track"><i class="${x.pct >= 60 ? "blue" : "yellow"}" style="width:${x.seen ? x.pct : 0}%"></i></div>
            </div>`).join("")}
        </div>
      </section>

      ${weakest ? `<section class="stats-sec stats-weak">
        <h2 class="stats-h2">${esc(t("weakArea"))}</h2>
        <div class="weak-name">${esc(topicName(weakest.key))} <span>(${weakest.pct}%)</span></div>
        <p class="weak-hint">${esc(t("weakHint"))}</p>
        <button class="btn btn-primary stats-weak-btn" data-topic="${esc(weakest.key)}">${esc(t("practiceAction"))}</button>
      </section>` : ""}

      ${exams.length ? `<section class="stats-sec">
        <h2 class="stats-h2">${esc(t("recentExams"))}</h2>
        <div class="hist-list">
          ${shown.map(({ e, i }) => `
            <button class="hist-row" data-exam="${i}">
              <span class="hist-main">
                <strong>${esc(e.mock ? t("examTitle") + " #" + String(e.mock).padStart(2, "0") : t("examTitle"))}</strong>
                <small>${esc(dayLabel(e.date))}</small>
              </span>
              <span class="hist-side">
                <strong>${e.score}/${e.total}</strong>
                <small class="${e.pass ? "ok" : "bad"}">${esc(e.pass ? t("histPass") : t("histFail"))}</small>
              </span>
            </button>`).join("")}
        </div>
        ${hist.length > 4 ? `<button class="link hist-toggle" data-act="toggle-stats-history">${esc(statsHistoryAll ? t("showLess") : t("showAll") + " (" + hist.length + ")")}</button>` : ""}
      </section>` : ""}

      ${exams.length < 3 ? `<div class="banner" style="margin-top:16px">
        ${ico("info", "bico")}
        <div>${esc(t("needMore"))}</div>
      </div>` : ""}` : ""}`;
  }

  // A single stored attempt. Only fields the record actually contains are shown:
  // date, score, pass/fail and the per-topic breakdown saved at submission.
  function renderExamDetail() {
    const r = state.exams[activeExamIndex];
    if (!r) return nav("stats");
    const pct = r.total ? Math.round((r.score / r.total) * 100) : 0;
    const topics = Object.keys(r.byTopic || {}).map((k) => ({
      key: k,
      ...r.byTopic[k],
      pct: r.byTopic[k].total ? Math.round((r.byTopic[k].correct / r.byTopic[k].total) * 100) : 0
    })).sort((a, b) => a.pct - b.pct);
    view.innerHTML = `
      <div class="stack">
        ${pgHead({
          back: t("navStats"), backAct: "go-stats",
          eyebrow: r.mock ? t("mockLabel") + " " + String(r.mock).padStart(2, "0") : t("examHistory"),
          title: shortDate(r.date),
          sub: r.pass ? t("passMsg") : t("failMsg")
        })}

        <section class="band result-dark">
          <div class="score-ring ${r.pass ? "pass" : "fail"}">
            <strong>${r.score}<span>/${r.total}</span></strong>
            <span class="sc-pct">${pct}%</span>
          </div>
          <div style="text-align:center">
            <h2>${esc(r.pass ? t("pass") : t("fail"))}</h2>
            <p>${esc(r.pass ? t("passMsg") : t("failMsg"))}</p>
          </div>
        </section>

        <section class="section exam-detail">
          ${sectionHead(t("breakdown"), `<span class="tiny muted">${r.score}/${r.total}</span>`)}
          ${topics.length ? `<div class="bars">
            ${topics.map((x) => `
              <div class="bar-row">
                <div class="bar-top"><span>${esc(topicName(x.key))}</span><span>${x.correct}/${x.total} · ${x.pct}%</span></div>
                <div class="bar-track"><i class="${x.pct >= 60 ? "ok" : "bad"}" style="width:${x.pct}%"></i></div>
              </div>`).join("")}
          </div>` : uiState("clipboard-check", t("noData"), t("statsFirstHint"))}
        </section>

        <button class="btn btn-ghost" data-act="go-stats">${ico("arrow-left", "ico")} ${esc(t("navStats"))}</button>
      </div>`;
  }

  /* -------------------------------------------------------------- accounts */
  let authTab = "signin";   // "signin" | "register"
  let authBusy = false;
  let profileEditing = false;   // inline edit form on the profile screen

  function renderAuth() {
    const u = authUser();
    if (u) return renderProfile();
    if (window.INZIRA_AUTH && window.INZIRA_AUTH.recoveryPending && window.INZIRA_AUTH.recoveryPending()) return renderRecovery();

    const isRegister = authTab === "register";
    view.innerHTML = `
      ${pgHead({ title: t("account"), sub: t("accountSub") })}

      <div class="seg" id="authSeg" style="margin-bottom:14px">
        <button data-atab="signin" class="${!isRegister ? "active" : ""}">${esc(t("signIn"))}</button>
        <button data-atab="register" class="${isRegister ? "active" : ""}">${esc(t("register"))}</button>
      </div>

      ${pendingRefCode && cloudReady() ? `<div class="ref-invite-note" id="refInviteNote">
        ${ico("user-plus", "ico")}
        <div>
          <strong>${esc(t("refInvitePending"))}</strong>
          <p class="small muted"><span class="mono">${esc(pendingRefCode)}</span> — ${esc(t("refInviteNote"))}</p>
        </div>
      </div>` : ""}

      <div class="panel">
        ${isRegister ? `
          <div class="field-col"><label>${esc(t("name"))}</label><input id="a_name" autocomplete="name"></div>` : ""}
        <div class="field-col">
          <label>${esc(t("email"))}${authMode() === "cloud" ? " *" : ""}</label>
          <input id="a_email" type="email" autocomplete="email" placeholder="you@example.com"${authMode() === "cloud" ? " required" : ""}>
        </div>
        ${isRegister ? `
          <div class="field-col"><label>${esc(t("phoneOptional"))}</label><input id="a_phone" type="tel" autocomplete="tel" placeholder="+2507..."></div>` : `
          <div class="tiny muted" style="margin-bottom:10px">${esc(authMode() === "cloud" ? t("signInWithEmail") : t("email") + " / " + t("phone"))}</div>`}
        <div class="field-col">
          <label>${esc(t("password"))}</label>
          <div class="input-affix">
            <input id="a_pass" type="password" autocomplete="${isRegister ? "new-password" : "current-password"}">
            <button type="button" class="affix-btn" data-act="toggle-pass" aria-label="${esc(t("showPassword"))}" aria-pressed="false" title="${esc(t("showPassword"))}">${ico("eye", "ico")}</button>
          </div>
        </div>
        <button class="btn btn-primary" data-act="auth-submit" style="margin-top:6px">${esc(isRegister ? t("register") : t("signIn"))}</button>
        ${authMode() === "cloud" ? `
          <div class="auth-or"><span>${esc(t("googleOr"))}</span></div>
          <button class="btn btn-ghost" data-act="auth-google">${ico("user", "ico")} ${esc(t("googleSignIn"))}</button>` : ""}
        ${!isRegister && authMode() === "cloud" ? `<button class="link" data-act="auth-forgot" style="margin-top:10px">${esc(t("forgotPassword"))}</button>` : ""}
        <div class="tiny muted" style="margin-top:10px">${esc(authMode() === "cloud" ? "Cloud accounts (Supabase)" : "Local accounts (this device only)")}</div>
      </div>

      <div class="staff-note">
        <span class="staff-note-ico">${ico("graduation-cap", "ico")}</span>
        <div class="staff-note-main">
          <strong>${esc(t("staffNoteTitle"))}</strong>
          <p>${esc(t("welcomeRoleStaffSub"))}</p>
          <p class="tiny muted">${esc(t("welcomeRoleNote"))}</p>
        </div>
      </div>`;

    document.querySelectorAll("[data-atab]").forEach((b) => {
      b.onclick = () => { authTab = b.dataset.atab; renderAuth(); };
    });
  }

  function renderRecovery() {
    view.innerHTML = `
      ${pgHead({ title: t("recoverTitle"), sub: t("recoverSub") })}
      <div class="panel">
        <div class="field-col"><label>${esc(t("newPassword"))}</label><input id="r_pass" type="password" autocomplete="new-password"></div>
        <button class="btn btn-primary" data-act="recover-save" style="margin-top:6px">${esc(t("recoverSave"))}</button>
        <button class="link" data-act="recover-cancel" style="margin-top:10px">${esc(t("recoverCancel"))}</button>
      </div>`;
  }

  async function requestReset() {
    const A = window.INZIRA_AUTH;
    if (!A || !A.requestPasswordReset) { toast.warning(t("notSignedIn")); return; }
    const email = ($("#a_email") && $("#a_email").value || "").trim();
    if (!email) { toast.warning(t("resetNeedEmail")); return; }
    const res = await A.requestPasswordReset(email);
    if (res.ok) toast.success(t("resetSent"));
    else toast.error(t(res.error === "network" ? "authNetwork" : res.error === "rate_limit" ? "authRateLimit" : "authFailed"));
  }

  async function saveRecoveredPassword() {
    const A = window.INZIRA_AUTH;
    if (!A || !A.updatePassword) return;
    const pass = ($("#r_pass") && $("#r_pass").value) || "";
    const res = await A.updatePassword(pass);
    if (!res.ok) {
      if (res.error === "weak_password") toast.warning(t("weakPassword"));
      else toast.error(t(res.error === "network" ? "authNetwork" : "authFailed"));
      return;
    }
    toast.success(t("recoverDone"));
    current = "account";
    render();
    updateAccountBtn();
    pullSync();
  }

  function cancelRecovery() {
    if (window.INZIRA_AUTH) window.INZIRA_AUTH.signOut();
    current = "account";
    render();
  }

  // Password visibility toggle on the auth screen (spec 16).
  function togglePassword() {
    const el = document.getElementById("a_pass");
    if (!el) return;
    const show = el.type === "password";
    el.type = show ? "text" : "password";
    const btn = document.querySelector('[data-act="toggle-pass"]');
    if (btn) {
      btn.innerHTML = ico(show ? "eye-off" : "eye", "ico");
      btn.setAttribute("aria-pressed", show ? "true" : "false");
      const label = show ? t("hidePassword") : t("showPassword");
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
    }
  }

  function renderProfile() {
    const u = authUser();
    if (!u) return;
    const full = isFull();
    const active = entitlementActive();
    const name = String(u.name || "").trim();
    const email = String(u.email || "").trim();
    const phone = String(u.phone || "").trim();
    const display = name || email || phone || t("account");
    const parts = name.split(/\s+/).filter(Boolean);
    const initials = (parts.length > 1 ? parts[0].charAt(0) + parts[parts.length - 1].charAt(0) : display.slice(0, 2)).toUpperCase();
    const unread = Number(notifUnread) || 0;
    if (cloudReady() && window.INZIRA_SYNC && window.INZIRA_SYNC.referralStatus) {
      if (referralUserId && referralUserId !== u.id) { referralState = null; referralLoadedAt = 0; referralError = false; }
      if (!referralLoading && Date.now() - referralLoadedAt > 15000) loadReferralStatus(true);
    }

    // Plan block: driven only by the verified entitlement (never by local flags).
    let planTag = t("planFree");
    let planTitle = t("profFreeTitle");
    let planSub = t("profFreeSub");
    let planCta = t("payUnlock");
    let planIcon = "unlock";
    if (active) {
      planIcon = "refresh-cw";
      planCta = t("profRenew");
      if (entitlement.source === "school") {
        planTag = t("profPlanSchool");
        planTitle = entitlement.schoolName || t("planFull");
        planSub = entitlement.schoolExpires ? t("profExpires") + ": " + fmtDate(entitlement.schoolExpires) : t("planFull");
      } else if (entitlement.source === "referral") {
        planIcon = "clock";
        planTag = t("profPlanTrial");
        planTitle = t("trialPlanTitle");
        planSub = t("trialPlanSub") + ": " + fmtTime(Math.max(0, trialEndAt() - Date.now()));
        planCta = t("trialKeep");
      } else {
        planTag = t("profPlanPremium");
        const pid = entitlement.plan === "day" ? "planTitleDay" : entitlement.plan === "week" ? "planTitleWeek" : "planTitleMonth";
        planTitle = t(pid);
        planSub = paidExpiry() ? t("profExpires") + ": " + fmtDate(paidExpiry()) : "";
      }
      if (!full) planSub = t("premiumNeedOnline");
    }

    view.innerHTML = `
      <div class="prof">
        <div class="prof-top">
          <header class="prof-head">
            ${ico("book-open", "ico")}<h1>${esc(t("profTitle"))}</h1>
            <button class="prof-edit-btn" data-act="profile-edit" aria-label="${esc(t("profEdit"))}" title="${esc(t("profEdit"))}" aria-expanded="${profileEditing ? "true" : "false"}">${ico("pencil", "ico")}</button>
          </header>

          <section class="prof-id">
            <span class="prof-avatar" aria-hidden="true">${esc(initials)}</span>
            <div class="prof-id-main">
              <div class="prof-name-row">
                <strong>${esc(display)}</strong>
                <span class="prof-chip">${ico("circle-check", "ico")} ${esc(t("profActive"))}</span>
              </div>
              ${phone ? `<span class="prof-contact">${esc(phone)}</span>` : ""}
              ${email ? `<span class="prof-contact">${esc(email)}</span>` : ""}
            </div>
          </section>

          ${profileEditing ? `<section class="prof-edit">
            <div class="field-col"><label for="p_name">${esc(t("name"))}</label><input id="p_name" autocomplete="name" value="${esc(name)}"></div>
            <div class="field-col"><label for="p_email">${esc(t("email"))}</label><input id="p_email" type="email" autocomplete="email" value="${esc(email)}"></div>
            <div class="field-col"><label for="p_phone">${esc(t("phone"))}</label><input id="p_phone" type="tel" autocomplete="tel" value="${esc(phone)}"></div>
            <div class="prof-edit-actions">
              <button class="btn btn-primary" data-act="save-profile">${esc(t("saveProfile"))}</button>
              <button class="btn btn-ghost" data-act="profile-cancel">${esc(t("profCancel"))}</button>
            </div>
          </section>` : ""}

          <section class="prof-plan">
            <div class="prof-label-row">
              <span class="prof-label">${esc(t("profPlanEyebrow"))}</span>
              <span class="prof-plan-tag">${esc(planTag)}</span>
            </div>
            <h2 class="prof-plan-title">${esc(planTitle)}</h2>
            ${planSub ? `<p class="prof-plan-sub">${esc(planSub)}</p>` : ""}
            <button class="btn btn-primary prof-plan-cta" data-act="go-pay">${ico(planIcon, "ico")} ${esc(planCta)}</button>
            ${active && !full ? `<button class="link prof-refresh" data-act="refresh-access">${esc(t("refreshAccess"))}</button>` : ""}
          </section>
        </div>

        ${renderReferralCard()}

        <div class="prof-band-label">${esc(t("profDocs"))}</div>
        <div class="prof-group">
          <button class="prof-row" data-act="go-certificates">${ico("trophy", "pico")}<span class="prof-row-t">${esc(t("profCerts"))}</span>${ico("chevron-right", "chev")}</button>
          <button class="prof-row" data-act="go-receipts">${ico("credit-card", "pico")}<span class="prof-row-t">${esc(t("profReceipts"))}</span>${ico("chevron-right", "chev")}</button>
        </div>

        <div class="prof-band-label">${esc(t("profPrefs"))}</div>
        <div class="prof-group">
          <div class="prof-lang">
            <div class="prof-row prof-row-static">${ico("flag", "pico")}<span class="prof-row-t">${esc(t("language"))}</span></div>
            <div class="prof-chips" role="group" aria-label="${esc(t("language"))}">
              ${[["rw", "Kinyarwanda"], ["en", "English"], ["fr", "Français"]].map(([code, label]) => `<button class="prof-chip-btn ${state.lang === code ? "on" : ""}" data-lang="${code}" lang="${code}" aria-pressed="${state.lang === code}">${esc(label)}</button>`).join("")}
            </div>
          </div>
          <button class="prof-row" data-act="go-notifications">${ico("bell", "pico")}<span class="prof-row-t">${esc(t("profNotif"))}</span>${unread ? `<span class="prof-count" title="${unread} ${esc(t("profNewNotif"))}">${unread}</span>` : ""}${ico("chevron-right", "chev")}</button>
          <button class="prof-row" data-act="go-settings">${ico("settings", "pico")}<span class="prof-row-t">${esc(t("settings"))}</span>${ico("chevron-right", "chev")}</button>
          <button class="prof-row" data-act="go-help">${ico("message-circle", "pico")}<span class="prof-row-t">${esc(t("helpTitle"))}</span>${ico("chevron-right", "chev")}</button>
        </div>

        <div class="prof-out">
          <button class="prof-signout" data-act="sign-out">${ico("arrow-right", "pico")} ${esc(t("profSignOut"))}</button>
        </div>
      </div>`;
  }

  async function submitAuth() {
    if (authBusy) return;
    const A = window.INZIRA_AUTH;
    if (!A) { toast.warning(t("notSignedIn")); return; }
    const email = ($("#a_email") && $("#a_email").value) || "";
    const phone = ($("#a_phone") && $("#a_phone").value) || "";
    const pass = ($("#a_pass") && $("#a_pass").value) || "";
    const name = ($("#a_name") && $("#a_name").value) || "";
    authBusy = true;
    const res = authTab === "register"
      ? await A.signUp({ name, email, phone, password: pass })
      : await A.signIn({ identifier: email || phone, password: pass });
    authBusy = false;
    if (!res.ok) {
      const map = { exists: "acctExists", weak_password: "weakPassword", no_identity: "needIdentity",
                    need_email: "needEmail", bad_email: "badEmail", use_email: "useEmail",
                    no_user: "wrongCreds", bad_password: "wrongCreds", missing: "wrongCreds",
                    invalid_credentials: "wrongCreds", email_not_confirmed: "emailNotConfirmed",
                    rate_limit: "authRateLimit", network: "authNetwork" };
      const err = String(res.error || "");
      const key = map[err] || (err.indexOf("server:") === 0 ? "authFailed" : "wrongCreds");
      toast.error(t(key));
      return;
    }
    metric(authTab === "register" ? "signup" : "login", { method: email ? "email" : "phone" });
    if (res.pending) { toast.info(t("checkEmail")); return; }
    toast.success(t("profileSaved"));
    current = "account";
    render();
    updateAccountBtn();
    pullSync();
    if (!cloudReady()) maybeAutoTour();
  }

  async function googleAuthHandler() {
    if (authBusy) return;
    const A = window.INZIRA_AUTH;
    if (!A || !A.signInWithGoogle) { toast.warning(t("notSignedIn")); return; }
    authBusy = true;
    const r = await A.signInWithGoogle();
    authBusy = false;
    if (r && r.error) { toast.error(t("googleError")); return; }
    // Success redirects the browser to Google; the callback screen finishes it.
  }

  async function saveProfile() {
    const A = window.INZIRA_AUTH;
    if (!A) return;
    const name = ($("#p_name") && $("#p_name").value || "").trim();
    const phone = ($("#p_phone") && $("#p_phone").value || "").trim();
    const email = ($("#p_email") && $("#p_email").value || "").trim();
    const res = await A.update({ name, email, phone });
    if (res.ok) {
      if (cloudReady()) {
        try { await window.INZIRA_SYNC.updateProfile({ name, phone }); } catch (e) { /* offline */ }
      }
      profileEditing = false;
      toast.success(t("profileSaved"));
      if (current === "account") render();
    }
  }

  function signOut() {
    if (window.INZIRA_AUTH) window.INZIRA_AUTH.signOut();
    applyRole(null);
    clearReferralLocal();
    clearEntitlement();
    clearPremiumCache();
    schoolContext = null;
    learnerSchoolData = null;
    schoolRosterData = null;
    schoolRequestsData = null;
    updateSchoolEntry();
    setPendingSchool(null);
    resetAdminCache();
    adminTab = "overview";
    profileEditing = false;
    toast.success(t("signOut"));
    current = "home";
    render();
    updateAccountBtn();
  }

  function updateAccountBtn() {
    const btn = document.getElementById("accountBtn");
    if (!btn) return;
    btn.classList.toggle("on", !!authUser());
  }

  // Shown when a free account hits a limit. Sends them to the account screen,
  // where the school code / future MoMo payment unlocks the full bank.
  async function startRewardedMock() {
    const n = pendingMock || 1;
    if (n <= FREE_MOCKS || isFull()) return;
    if (!rewardedAdsReady() || !window.INZIRA_ADS || typeof window.INZIRA_ADS.showRewarded !== "function") {
      paywall("paywallMock");
      return;
    }
    const loading = toast.loading(t("adRewardLoading"));
    const out = await obtainAdReward(n).catch(() => ({ ok: false, reason: "error" }));
    try { if (loading && loading.close) loading.close(); } catch (e) {}
    if (out && out.ok) {
      toast.success(t("adRewardDone"));
      openMock(n);
    } else if (out && out.reason === "unverified") {
      toast.warning(t("adRewardUnverified"));
    } else if (out && out.pending) {
      toast.warning(t("adRewardPending"));
    } else {
      toast.warning(t("adRewardFail"));
    }
  }

  function paywall(reasonKey) {
    const rewardOk = reasonKey === "paywallMock" && (pendingMock || 1) > FREE_MOCKS && rewardedAdsReady() && !entitlementActive();
    view.innerHTML = `
      <div class="stack">
        <div class="panel center locked-panel">
          ${ico("lock", "ico")}
          <h2 style="margin:12px 0 6px">${esc(t("paywallTitle"))}</h2>
          <p class="muted small" style="margin:0 0 16px">${esc(t(reasonKey))}</p>
          <button class="btn btn-primary" data-act="go-pay">${esc(t("payUnlock"))}</button>
          ${rewardOk ? `<button class="btn btn-soft" style="margin-top:10px" data-act="reward-mock">${ico("play", "ico")} ${esc(t("adRewardBtn"))}</button>` : ""}
          <button class="btn btn-ghost" style="margin-top:10px" data-act="go-home">${esc(t("backHome"))}</button>
        </div>
      </div>`;
    current = "paywall";
    view.dataset.screen = current;
    document.querySelectorAll(".tab").forEach((b) => b.classList.remove("active"));
    if (window.INZIRA_ADS) requestAnimationFrame(() => { try { window.INZIRA_ADS.sync(); } catch (e) {} });
    window.scrollTo({ top: 0 });
  }

  // Active plan, but the premium bundle is still downloading / failed to load.
  // Never show the payment screen to someone who has already paid.
  function premiumPending(reasonKey) {
    premiumPendingReason = reasonKey || "premiumPendingBody";
    current = "premium";
    render();
    window.scrollTo({ top: 0 });
  }
  function renderPremiumPending() {
    document.querySelectorAll(".tab").forEach((b) => b.classList.remove("active"));
    view.innerHTML = `
      <div class="stack">
        <div class="panel center locked-panel">
          ${ico("refresh-cw", "ico")}
          <h2 style="margin:12px 0 6px">${esc(t("premiumPendingTitle"))}</h2>
          <p class="muted small" style="margin:0 0 16px">${esc(t(premiumPendingReason))}</p>
          <button class="btn btn-primary" data-act="retry-premium">${esc(t("refreshAccess"))}</button>
          <button class="btn btn-soft" style="margin-top:10px" data-act="reload-app">${esc(t("premiumReload"))}</button>
          <button class="btn btn-ghost" style="margin-top:10px" data-act="go-home">${esc(t("backHome"))}</button>
        </div>
      </div>`;
  }
  async function retryPremiumAccess(n) {
    if (premiumRetryBusy) return;
    premiumRetryBusy = true;
    if (n) pendingMock = n;
    const loading = toast.loading(t("premiumNeedOnline"));
    let ok = false;
    try {
      ok = await ensurePremium();
      if (!ok) { await refreshEntitlement(); ok = isFull(); }
    } catch (e) { ok = false; }
    try { if (loading && loading.close) loading.close(); } catch (e) {}
    premiumRetryBusy = false;
    if (isFull()) {
      if (pendingMock && mockUnlocked(pendingMock)) openMock(pendingMock);
      else { current = "mocks"; render(); }
      return;
    }
    if (entitlementActive()) premiumPending("premiumPendingBody");
    else paywall("paywallMock");
  }

  /* --------------------------------------------------------------- schools */
  // School access is membership-based: learners request a seat with the school
  // code (or a ?school=CODE link that prefills the request) and an owner
  // approves it; get_entitlement() on the server is the only authority.

  /* -------------------------------------------------------------- settings */
  const REVIEWER_CODES = { "UMWARIMU": true, "REVIEW2026": true };

  function renderSettings() {
    const installed = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone;
    view.innerHTML = `
      ${pgHead({ title: t("settings"), sub: t("about") })}

      <div class="lrow primary" data-act="go-account">
        <span class="lico plain">${ico("user", "ico")}</span>
        <span class="lmain"><b>${esc(authUser() ? t("account") : t("signIn"))}</b><small>${esc(authUser() ? (authUser().name || authUser().email || authUser().phone) : t("notSignedIn"))}</small></span>
        <span class="pchip ${isFull() ? "ok" : ""}">${esc(isFull() ? t("planFull") : t("planFree"))}</span>
        ${ico("chevron-right", "ico")}
      </div>

      <section class="section">
        ${sectionHead(t("language"))}
        <div class="seg" id="langSeg">
          <button data-lang="rw" class="${state.lang === "rw" ? "active" : ""}">Kinyarwanda</button>
          <button data-lang="en" class="${state.lang === "en" ? "active" : ""}">English</button>
          <button data-lang="fr" class="${state.lang === "fr" ? "active" : ""}">Français</button>
        </div>
      </section>

      <section class="section">
        ${sectionHead(t("theme"))}
        <div class="seg" id="themeSeg">
          <button data-theme-set="auto" class="${(state.theme || "auto") === "auto" ? "active" : ""}">${esc(t("themeAuto"))}</button>
          <button data-theme-set="light" class="${state.theme === "light" ? "active" : ""}">${esc(t("themeLight"))}</button>
          <button data-theme-set="dark" class="${state.theme === "dark" ? "active" : ""}">${esc(t("themeDark"))}</button>
        </div>
      </section>

      <section class="section">
        ${sectionHead(t("helpTitle"))}
        <div class="section-group">
          ${lrow({ icon: "play", plain: true, title: t("tourReplayTitle"), sub: t("tourReplaySub"), attrs: 'data-act="open-tour"' })}
          ${lrow({ icon: "book-open", plain: true, title: t("helpOpen"), sub: t("helpSub"), attrs: 'data-act="go-help"' })}
          ${lrow({ icon: "external-link", plain: true, title: t("iremboEntryTitle"), sub: t("iremboEntrySub"), attrs: 'data-act="go-irembo"' })}
          ${lrow({ icon: "lock", plain: true, title: t("privacyTitle"), sub: t("privacySub"), href: PRIVACY_URL, attrs: 'target="_blank" rel="noopener noreferrer"', meta: ico("external-link", "ico") })}
          ${window.INZIRA_ADS && window.INZIRA_ADS.privacyOptionsRequired && window.INZIRA_ADS.privacyOptionsRequired()
            ? lrow({ icon: "shield-check", plain: true, title: t("adPrivacyOptions"), sub: t("adPrivacySub"), attrs: 'data-act="ad-privacy-options"' })
            : ""}
          ${lrow({ icon: "credit-card", plain: true, title: t("receiptsOpen"), sub: t("receiptsSub"), attrs: 'data-act="go-receipts"' })}
          ${lrow({ icon: "refresh-cw", plain: true, title: t("renewalOpen"), sub: t("renewalSub"), attrs: 'data-act="go-renewal"' })}
          ${lrow({ icon: "trophy", plain: true, title: t("certOpen"), sub: t("certSub"), attrs: 'data-act="go-certificates"' })}
          ${isAdmin() ? lrow({ icon: "shield-check", plain: true, title: t("adminTitle"), sub: t("adminSub"), attrs: 'data-act="go-admin"' }) : ""}
        </div>
      </section>

      <section class="section">
        ${sectionHead(t("communityTitle"))}
        <div class="section-group">
          ${lrow({ icon: "whatsapp", tone: "#1da851", title: t("waHomeTitle"), sub: t("waSettingsSub"), href: WHATSAPP_URL, attrs: 'target="_blank" rel="noopener noreferrer"', meta: ico("external-link", "ico") })}
          ${lrow({ icon: "smartphone", title: t("androidTitle"), sub: t("androidSub"), href: ANDROID_PAGE_URL, attrs: 'target="_blank" rel="noopener noreferrer"', meta: ico("external-link", "ico") })}
        </div>
      </section>

      <section class="section">
        ${sectionHead(t("payTitle"))}
        <div class="panel">
          <div class="row-between" style="margin-bottom:10px">
            <span class="bold">${esc(isFull() ? accessLabel() : t("planFree"))}</span>
            ${isFull() ? `<span class="pchip ok">✓ ${esc(t("payApproved"))}</span>` : ""}
          </div>
          <div class="small muted">${isFull() ? esc(accessLabel()) + (paidExpiry() ? " · " + daysLeft(paidExpiry()) + " " + esc(t("payDaysLeft")) : "") : esc(t("paySub"))}</div>
          <div class="btn-row" style="margin-top:12px">
            <button class="btn ${isFull() ? "btn-soft" : "btn-primary"}" data-act="go-pay">${esc(isFull() ? t("payRenew") : t("payUnlock"))}</button>
            <button class="btn btn-ghost" data-act="refresh-access">${esc(t("refreshAccess"))}</button>
          </div>
          ${entitlementActive() && !premiumReady ? `<div class="tiny muted" style="margin-top:8px">${esc(t("premiumNeedOnline"))}</div>` : ""}
        </div>
      </section>

      <section class="section">
        ${sectionHead(t("reviewer"))}
        <div class="panel">
          ${state.reviewer ? `
            <a class="btn btn-primary" href="tools/review.html" target="_blank" rel="noopener">${esc(t("openReviewer"))}</a>
            <div class="tiny muted" style="margin-top:8px">${esc(t("reviewerNote"))}</div>` : `
            <div class="field">
              <input id="reviewerInput" type="text" inputmode="text" autocapitalize="characters" placeholder="${esc(t("reviewerCode"))}">
              <button class="btn btn-primary" style="width:auto;min-width:110px" data-act="unlock-reviewer">${esc(t("unlock"))}</button>
            </div>`}
        </div>
      </section>

      <section class="section">
        ${sectionHead(t("about"))}
        <div class="panel">
          <div class="small muted">${esc(installed ? t("installed") : (state.lang === "rw" ? "Koresha menu ya browser: 'Add to Home screen'." : "Use your browser menu: 'Add to Home screen'."))}</div>
          <div class="disclaimer" style="margin-top:10px">${esc(t("disclaimer"))}</div>
          <div class="divider"></div>
          <div class="tiny muted">
            <b>${esc(window.INZIRA_BANK ? window.INZIRA_BANK.version : "")}</b> · ${totalQuestions()} ${esc(state.lang === "rw" ? "ibibazo" : "questions")} ·
            <b>${totalImages()}</b> ${esc(t("withImages"))} · ${totalSigns()} ${esc(state.lang === "rw" ? "bimenyetso" : "signs")}<br>
            ${esc(window.INZIRA_BANK ? window.INZIRA_BANK.updated : "")}
          </div>
          <button class="btn btn-ghost btn-sm" style="margin-top:12px" data-act="check-updates">${esc(t("checkUpdates"))}</button>
        </div>
      </section>

      <button class="btn btn-danger" data-act="reset">${esc(t("reset"))}</button>`;
  }

  /* --------------------------------------------------------------- pay */
  const STATUS_KEY = { pending: "payPendingTag", approved: "payApproved", rejected: "payRejected" };

  async function loadPayments(force) {
    if (!cloudReady()) { payRows = []; return; }
    if (payRows && !force) return;
    try { payRows = await window.INZIRA_SYNC.listPayments(30) || []; }
    catch (e) { if (!payRows) payRows = []; }
  }
  function resetAdminCache() {
    adminRows = null;
    adminProfiles = null;
    adminProfilesError = false;
    adminCacheKeys = null;
    adminStorage = null;
    adminLastLoaded = null;
    adminSchools = null;
    adminSchoolsError = false;
    adminSchoolsLoading = false;
    adminSchoolId = null;
    adminSchool = null;
    adminSchoolError = false;
    adminSchoolLoading = false;
    adminSchoolBusy = false;
    adminSchoolNew = false;
    adminInsightsData = null;
    adminInsightsLoading = false;
    adminExamStatsData = null;
    adminFaqData = null;
    adminFaqEditing = null;
    adminFaqLoading = false;
    adminNotifData = null;
    adminNotifLoading = false;
    adminNotifSending = false;
    adminSupportData = null;
    adminSupportThreadId = null;
    adminSupportThreadData = null;
    adminSupportBusy = false;
    adminSupportLoading = false;
    adminSupportThreadLoading = false;
    adminCertData = null;
    adminCertLoading = false;
    adminQuestionData = null;
    adminQuestionLoading = false;
    adminQuestionId = null;
    adminQuestionBusy = false;
    adminQuestionEvents = [];
    adminIremboRows = null;
    adminIremboJobs = null;
    adminIremboLoading = false;
    adminIremboError = false;
    adminIremboFilter = "pending";
    adminReferralData = null;
    adminReferralLoading = false;
    adminReferralBusy = false;
    adminReferralError = false;
  }

  async function loadAdminReferrals(force) {
    if (!cloudReady() || !window.INZIRA_SYNC.referralAdminState) {
      adminReferralData = null; adminReferralError = true; adminReferralLoading = false; return;
    }
    if (adminReferralLoading) return;
    if (adminReferralData && !force) return;
    adminReferralLoading = true;
    adminReferralError = false;
    try {
      adminReferralData = await window.INZIRA_SYNC.referralAdminState();
    } catch (e) {
      adminReferralError = true;
      if (!adminReferralData) adminReferralData = null;
    }
    adminReferralLoading = false;
  }

  async function loadAdmin(force) {
    if (!cloudReady()) {
      adminRows = [];
      adminProfiles = [];
      adminProfilesError = false;
      return;
    }
    if (adminRows && adminProfiles && !force) return;
    if (adminLoading) return;
    adminLoading = true;
    try {
      const payments = window.INZIRA_SYNC.listPayments(200)
        .then((r) => { adminRows = r || []; })
        .catch(() => { if (!adminRows) adminRows = []; });
      const profiles = (window.INZIRA_SYNC.listProfiles ? window.INZIRA_SYNC.listProfiles(300) : Promise.resolve([]))
        .then((r) => { adminProfiles = r || []; adminProfilesError = false; })
        .catch(() => { adminProfiles = []; adminProfilesError = true; });
      await Promise.all([payments, profiles, loadAdminIrembo()]);
      adminLastLoaded = Date.now();
    } finally {
      adminLoading = false;
    }
  }

  async function loadAdminIrembo(force) {
    if (!cloudReady() || navigator.onLine === false) {
      adminIremboRows = []; adminIremboJobs = []; adminIremboLoading = false; adminIremboError = true; return;
    }
    if (adminIremboRows && adminIremboJobs && !force) return;
    if (adminIremboLoading) return;
    adminIremboLoading = true;
    adminIremboError = false;
    try {
      const servicesP = iremboServices ? Promise.resolve(iremboServices) : window.INZIRA_SYNC.listIremboServices();
      const [reqs, jobs, svcs] = await Promise.all([
        window.INZIRA_SYNC.listIremboRequests(200),
        window.INZIRA_SYNC.listIremboJobs(200),
        servicesP
      ]);
      adminIremboRows = reqs || [];
      adminIremboJobs = jobs || [];
      if (svcs) iremboServices = svcs;
    } catch (e) {
      adminIremboRows = []; adminIremboJobs = []; adminIremboError = true;
    }
    adminIremboLoading = false;
  }
  function adminIremboPendingCount() {
    return (adminIremboRows || []).filter((r) => r.status === "pending").length;
  }

  // Cache keys and storage are async; the System tab asks for them once.
  async function loadAdminSystem() {
    try { adminCacheKeys = await caches.keys(); } catch (e) { adminCacheKeys = []; }
    try {
      if (navigator.storage && navigator.storage.estimate) {
        const est = await navigator.storage.estimate();
        adminStorage = est && est.usage ? est.usage : 0;
      }
    } catch (e) { adminStorage = null; }
  }

  async function loadAdminSchools(force) {
    if (!cloudReady()) { adminSchools = []; adminSchoolsError = false; return; }
    if (adminSchools && !force) return;
    if (adminSchoolsLoading) return;
    adminSchoolsLoading = true;
    try {
      adminSchools = await window.INZIRA_SYNC.adminSchools() || [];
      adminSchoolsError = false;
    } catch (e) {
      adminSchools = [];
      adminSchoolsError = true;
    } finally {
      adminSchoolsLoading = false;
    }
  }

  async function loadAdminSchool(id) {
    if (!cloudReady()) { adminSchool = null; adminSchoolError = true; return; }
    if (adminSchoolLoading) return;
    adminSchoolLoading = true;
    adminSchoolError = false;
    try {
      adminSchool = await window.INZIRA_SYNC.adminSchoolDetail(id);
      if (!adminSchool) adminSchoolError = true;
    } catch (e) {
      adminSchool = null;
      adminSchoolError = true;
    } finally {
      adminSchoolLoading = false;
    }
  }

  function schoolStatusLabel(status) {
    const key = { pilot: "adminStatusPilot", active: "adminStatusActive", suspended: "adminStatusSuspended", expired: "adminStatusExpired" }[status];
    return t(key || "adminStatus");
  }
  function schoolStatusChip(status) {
    const cls = status === "active" ? "ok" : status === "suspended" || status === "expired" ? "no" : "wait";
    return `<span class="pchip ${cls}">${esc(schoolStatusLabel(status))}</span>`;
  }
  function dateToIso(value) {
    if (!value) return null;
    const d = new Date(value + "T00:00:00Z");
    return isNaN(d.getTime()) ? null : d.toISOString();
  }
  function schoolDate(value) {
    if (!value) return "—";
    const d = new Date(value);
    if (isNaN(d.getTime())) return esc(String(value).slice(0, 10));
    const p2 = (n) => String(n).padStart(2, "0");
    return p2(d.getDate()) + "/" + p2(d.getMonth() + 1) + "/" + d.getFullYear();
  }

  function fmtBytes(n) {
    if (!n && n !== 0) return "—";
    const u = ["B", "KB", "MB", "GB"];
    let i = 0, v = Number(n) || 0;
    while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; }
    return v.toFixed(v < 10 && i > 0 ? 1 : 0) + " " + u[i];
  }

  function statusChip(status) {
    const cls = status === "approved" ? "ok" : status === "rejected" ? "no" : "wait";
    return `<span class="pchip ${cls}">${esc(t(STATUS_KEY[status] || "payPendingTag"))}</span>`;
  }
  function paymentRow(p) {
    const pl = planById(p.plan);
    return `<div class="pay-row">
      <div class="grow">
        <div class="bold">${esc(pl.label[state.lang] || pl.label.rw)} · ${money(p.amount)} Frw</div>
        <div class="tiny muted">${esc(p.ref || "")}${p.txn ? " · " + esc(p.txn) : ""}${p.phone ? " · " + esc(p.phone) : ""}</div>
        <div class="tiny muted">${esc(String(p.created_at || "").slice(0, 10))}${p.note ? " · " + esc(p.note) : ""}</div>
      </div>
      ${statusChip(p.status)}
    </div>`;
  }
  function copyRow(label, value) {
    return `<div class="copy-row">
      <div class="grow"><span class="tiny muted bold">${esc(label)}</span><div class="mono">${esc(value)}</div></div>
      <button class="btn btn-ghost btn-sm" style="width:auto" data-copy="${esc(value)}">${esc(t("payCopy"))}</button>
    </div>`;
  }

  /* ------------------------------------------ Irembo services + automation */
  const IREMBO_STATUS = {
    pending: "iremboStatusPending", in_progress: "iremboStatusInProgress",
    completed: "iremboStatusCompleted", rejected: "iremboStatusRejected"
  };
  const IREMBO_JOB_STATUS = {
    queued: "iremboJobQueued", claimed: "iremboJobClaimed", running: "iremboJobRunning",
    awaiting_payment: "iremboJobAwaitingPayment", awaiting_learner: "iremboJobAwaitingLearner",
    completed: "iremboJobCompleted", failed: "iremboJobFailed", cancelled: "iremboJobCancelled"
  };
  const IREMBO_ADAPTER_KEY = {
    automation: "iremboAdapterAutomation", api: "iremboAdapterApi", handoff: "iremboAdapterHandoff"
  };
  function iremboStatusChip(s) {
    const cls = s === "completed" ? "ok" : s === "rejected" ? "no" : "wait";
    return `<span class="pchip ${cls}">${esc(t(IREMBO_STATUS[s] || "iremboStatusPending"))}</span>`;
  }
  function iremboFormat(key, vars) {
    let out = t(key);
    Object.keys(vars || {}).forEach((k) => { out = out.split("{" + k + "}").join(String(vars[k])); });
    return out;
  }
  function iremboFee(n) { return money(Number(n) || 0) + " Frw"; }
  function iremboServiceText(svc, base) {
    if (!svc) return "";
    const lang = state.lang;
    return svc[base + "_" + lang] || svc[base + "_rw"] || svc[base + "_en"] || "";
  }
  function iremboServiceByCode(code) {
    return (iremboServices || []).filter((s) => s.code === code)[0] || null;
  }
  function iremboAdapter(svc) {
    if (window.INZIRA_IREMBO && window.INZIRA_IREMBO.forService) return window.INZIRA_IREMBO.forService(svc);
    const mode = (svc && svc.adapter_mode) || "automation";
    return { mode, needsNationalId: mode !== "handoff", usesJobQueue: mode !== "handoff" };
  }
  function iremboAdapterLabel(mode) { return t(IREMBO_ADAPTER_KEY[mode] || "iremboAdapterAutomation"); }
  function iremboLangName(code) { return code === "en" ? "English" : code === "fr" ? "Français" : "Kinyarwanda"; }
  function iremboModeName(code) { return code === "paper" ? t("iremboModePaper") : t("iremboModeComputer"); }
  function iremboTimeName(code) {
    if (code === "morning") return t("iremboTimeMorning");
    if (code === "afternoon") return t("iremboTimeAfternoon");
    return t("iremboTimeAny");
  }
  function maskNationalId(id) {
    const s = String(id || "");
    if (!s) return "";
    return s.length > 4 ? "••••••••" + s.slice(-4) : "••••";
  }
  function iremboDateStr(v) { return v ? esc(String(v).slice(0, 10)) : "—"; }

  function iremboJobHtml(r, job, admin) {
    if (!job) {
      if (r.status === "in_progress" && r.adapter_mode !== "handoff") {
        return `<div class="admin-note" style="margin-top:10px"><div><b>${esc(t("iremboAutomationTitle"))}:</b> ${esc(t("iremboJobQueued"))}</div></div>`;
      }
      return "";
    }
    let inner = `<b>${esc(t("iremboAutomationTitle"))}:</b> ${esc(t(IREMBO_JOB_STATUS[job.status] || "iremboJobQueued"))}`;
    if (admin) {
      inner += ` <span class="tiny muted">(${esc(iremboAdapterLabel(job.adapter_mode))}${job.attempts ? ` · ${esc(t("iremboJobAttempts"))}: ${job.attempts}` : ""})</span>`;
    }
    if (job.status === "awaiting_payment") {
      inner += `<div class="small" style="margin-top:6px">${esc(t("iremboOfficialFee"))}: <b>${esc(iremboFee(r.official_fee_rwf))}</b> — ${esc(t("iremboPayOnIrembo"))}</div>`;
      if (job.billing_ref) inner += copyRow(t("iremboBillingRef"), job.billing_ref);
      inner += `<div class="tiny muted" style="margin-top:4px">${esc(job.payment_instructions || t("iremboPaymentNote"))}</div>`;
      if (!admin) inner += `<div class="tiny muted" style="margin-top:4px">${esc(t("iremboPaymentNote"))}</div>`;
    }
    if ((job.status === "failed" || job.status === "awaiting_learner") && job.error_message) {
      inner += `<div class="small" style="margin-top:6px">${esc(job.error_message)}</div>`;
    }
    return `<div class="admin-note" style="margin-top:10px;display:block"><div>${inner}</div></div>`;
  }

  function iremboRequestHtml(r, opts) {
    opts = opts || {};
    const admin = !!opts.admin;
    const job = opts.job || null;
    const svc = iremboServiceByCode(r.service_code) || {
      code: r.service_code || "", adapter_mode: r.adapter_mode,
      title_rw: r.service_code || "", title_en: r.service_code || "", title_fr: r.service_code || ""
    };
    const rows = [
      [t("iremboService"), esc(iremboServiceText(svc, "title") || r.service_code || "—")],
      [t("iremboOfficialFee"), `${esc(iremboFee(r.official_fee_rwf))} — ${esc(t("iremboPayOnIrembo"))}`],
      [t("iremboServiceFee"), `${esc(iremboFee(r.amount))} — ${esc(t("iremboPayInInzira"))}`]
    ];
    if (admin) rows.push([t("adminIremboJob"), esc(iremboAdapterLabel(r.adapter_mode))]);
    if (r.national_id) rows.push([t("iremboNationalId"), `<span class="mono">${esc(admin ? r.national_id : maskNationalId(r.national_id))}</span>`]);
    rows.push(
      [t("iremboLangLabel"), esc(iremboLangName(r.exam_language))],
      [t("iremboModeLabel"), esc(iremboModeName(r.test_mode))],
      [t("iremboDistrict"), esc(r.district || "—")],
      [t("iremboCenter"), esc(r.test_center || "—")],
      [t("iremboDate"), iremboDateStr(r.preferred_date) + (r.preferred_time ? " · " + esc(iremboTimeName(r.preferred_time)) : "")],
      [t("iremboAltDate"), iremboDateStr(r.alt_date)],
      [t("iremboPhone"), esc(r.contact_phone || "—")],
      [t("iremboEmail"), esc(r.contact_email || "—")],
      [t("iremboNotes"), esc(r.notes || "—")],
      [t("payTxn"), `<span class="mono">${esc(r.txn || "—")}</span>`],
      [t("payPhone"), esc(r.pay_phone || "—")]
    );
    const canRetry = admin && job && job.status === "failed" && r.status === "in_progress";
    const actions = admin && (r.status === "pending" || r.status === "in_progress") ? `
      <div class="field-col" style="margin-top:12px">
        <label for="iremboNote-${esc(r.id)}">${esc(t("adminIremboNotePh"))}</label>
        <input id="iremboNote-${esc(r.id)}" type="text" maxlength="500" autocomplete="off" placeholder="${esc(t("adminIremboNotePh"))}">
      </div>
      <div class="btn-row" style="margin-top:4px">
        ${canRetry ? `<button class="btn btn-soft btn-sm" data-irembo-action="retry_job" data-irembo-id="${esc(r.id)}" ${adminBusy ? "disabled" : ""}>${esc(t("adminIremboRetryJob"))}</button>` : ""}
        ${r.status === "pending"
          ? `<button class="btn btn-primary btn-sm" data-irembo-action="in_progress" data-irembo-id="${esc(r.id)}" ${adminBusy ? "disabled" : ""}>${esc(t("adminIremboConfirm"))}</button>`
          : `<button class="btn btn-primary btn-sm" data-irembo-action="completed" data-irembo-id="${esc(r.id)}" ${adminBusy ? "disabled" : ""}>${esc(t("adminIremboComplete"))}</button>`}
        <button class="btn btn-danger btn-sm" data-irembo-action="rejected" data-irembo-id="${esc(r.id)}" ${adminBusy ? "disabled" : ""}>${esc(t("adminIremboReject"))}</button>
      </div>` : "";
    return `<div class="panel" data-irembo-card="${esc(r.id)}">
      <div class="row-between" style="gap:10px;flex-wrap:wrap">
        <div>
          <div class="eyebrow">${esc(t("iremboRef"))}</div>
          <b class="mono">${esc(r.ref || "—")}</b>
          <div class="tiny muted" style="margin-top:2px">${esc(shortDate(r.created_at))}${opts.learner ? ` · ${esc(t("adminLearner"))}: <b>${esc(opts.learner)}</b>` : ""}</div>
        </div>
        ${iremboStatusChip(r.status)}
      </div>
      <div class="admin-kv" style="margin-top:10px">
        ${rows.map(([k, v]) => `<div class="admin-kv-row"><span>${esc(k)}</span><b>${v}</b></div>`).join("")}
      </div>
      ${r.admin_note ? `<div class="admin-note" style="margin-top:10px"><div><b>${esc(t("iremboAdminNote"))}:</b> ${esc(r.admin_note)}</div></div>` : ""}
      ${iremboJobHtml(r, job, admin)}
      ${actions}
    </div>`;
  }

  function iremboServiceCard(svc) {
    const active = svc.status === "active";
    return `<div class="panel" data-irembo-service-card="${esc(svc.code)}">
      <div class="row-between" style="gap:10px;flex-wrap:wrap">
        <div class="bold">${esc(iremboServiceText(svc, "title"))}</div>
        ${active ? "" : `<span class="pchip wait">${esc(t("iremboComingSoon"))}</span>`}
      </div>
      <p class="small muted" style="margin:8px 0 10px">${esc(iremboServiceText(svc, "description"))}</p>
      <div class="admin-kv">
        <div class="admin-kv-row"><span>${esc(t("iremboOfficialFee"))}</span><b>${esc(iremboFee(svc.official_fee_rwf))} · ${esc(t("iremboPayOnIrembo"))}</b></div>
        ${svc.service_fee_rwf != null ? `<div class="admin-kv-row"><span>${esc(t("iremboServiceFee"))}</span><b>${esc(iremboFee(svc.service_fee_rwf))} · ${esc(t("iremboPayInInzira"))}</b></div>` : ""}
      </div>
      <div class="tiny muted" style="margin-top:8px">${esc(t("iremboFeeSplitNote"))}</div>
      ${active
        ? `<button class="btn btn-primary" style="margin-top:12px" data-irembo-service="${esc(svc.code)}">${esc(t("iremboStart"))}</button>`
        : `<button class="btn btn-soft" style="margin-top:12px" disabled>${esc(t("iremboComingSoon"))}</button>`}
    </div>`;
  }

  async function loadIremboData(force) {
    if (!cloudReady() || !authUser() || navigator.onLine === false) {
      iremboRows = null; iremboJobs = null; iremboError = true; return;
    }
    if (iremboServices && iremboRows && iremboJobs && !force) return;
    iremboError = false;
    try {
      const [svcs, reqs, jobs] = await Promise.all([
        window.INZIRA_SYNC.listIremboServices(),
        window.INZIRA_SYNC.listIremboRequests(30),
        window.INZIRA_SYNC.listIremboJobs(50)
      ]);
      iremboServices = svcs || [];
      iremboRows = reqs || [];
      iremboJobs = jobs || [];
    } catch (e) {
      iremboRows = null; iremboJobs = null; iremboError = true;
    }
  }

  function renderIrembo() {
    const u = authUser();
    const online = navigator.onLine !== false;
    const cloud = cloudReady() && online;
    if (u && cloud && iremboRows === null && !iremboError) {
      loadIremboData(true).then(() => { if (current === "irembo") render(); });
    }
    const services = iremboServices || [];
    const rows = iremboRows || [];
    const jobs = iremboJobs || [];
    const jobsByRequest = {};
    jobs.forEach((j) => { jobsByRequest[j.request_id] = j; });
    const active = rows.filter((r) => r.status === "pending" || r.status === "in_progress")[0] || null;
    const history = active ? rows.filter((r) => r.id !== active.id) : rows;
    const selected = iremboServiceCode ? services.filter((s) => s.code === iremboServiceCode)[0] || null : null;
    if (iremboServiceCode && !selected) iremboServiceCode = null;
    const head = pgHead({ back: t("back"), backAct: "go-home", eyebrow: t("iremboEntryTitle"), title: t("iremboTitle"), sub: t("iremboSub") });
    const notices = `<div class="admin-note"><div><b>${esc(t("iremboOfficialTitle"))}:</b> ${esc(t("iremboOfficialBody"))}</div></div>
      <div class="admin-note"><div><b>${esc(t("iremboFeeTitle"))}:</b> ${esc(t("iremboFeeBody"))}</div></div>`;

    if (!u || !cloud || iremboError) {
      view.innerHTML = `<div class="stack">${head}${notices}
        <div class="panel">
          <div class="bold">${esc(!u ? t("iremboSignIn") : t("iremboOffline"))}</div>
          ${!u
            ? `<button class="btn btn-primary" style="margin-top:12px" data-act="go-account">${esc(t("signIn"))}</button>`
            : `<button class="btn btn-primary" style="margin-top:12px" data-act="irembo-retry">${esc(t("iremboRetry"))}</button>`}
        </div>
      </div>`;
      return;
    }
    if (iremboRows === null || iremboJobs === null || iremboServices === null) {
      view.innerHTML = `<div class="stack">${head}${notices}${adminLoadingCard()}</div>`;
      return;
    }

    const refreshBar = `<div style="display:flex;justify-content:flex-end"><button class="btn btn-ghost btn-sm" style="width:auto" data-act="irembo-refresh">${ico("refresh-cw", "ico")} ${esc(t("iremboRefresh"))}</button></div>`;
    let body = "";
    if (active) {
      body = `${iremboRequestHtml(active, { job: jobsByRequest[active.id] || null })}<div class="tiny muted" style="margin-top:6px">${esc(t("iremboOpenNote"))}</div>`;
    } else if (selected) {
      const adapter = iremboAdapter(selected);
      const officialFee = iremboFee(selected.official_fee_rwf);
      const serviceFee = iremboFee(selected.service_fee_rwf);
      const now = new Date();
      const today = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
      const phonePrefill = esc((u.phone || "").trim());
      const nidField = adapter.needsNationalId ? `
          <div class="field-col"><label for="ir_nid">${esc(t("iremboNationalId"))}</label>
            <input id="ir_nid" type="text" inputmode="numeric" autocomplete="off" maxlength="16" aria-describedby="ir_nid_hint">
            <div class="tiny muted" id="ir_nid_hint" style="margin-top:4px">${esc(t("iremboNationalIdHint"))}</div>
          </div>` : "";
      body = `<button class="back-link" data-act="irembo-back" style="margin-bottom:8px">${ico("arrow-left", "ico")} ${esc(t("iremboBackServices"))}</button>
        <div class="panel">
          <div class="bold">${esc(iremboServiceText(selected, "title"))}</div>
          <p class="small muted" style="margin:6px 0 10px">${esc(iremboServiceText(selected, "description"))}</p>
          <div class="admin-kv">
            <div class="admin-kv-row"><span>${esc(t("iremboOfficialFee"))}</span><b>${esc(officialFee)} · ${esc(t("iremboPayOnIrembo"))}</b></div>
            <div class="admin-kv-row"><span>${esc(t("iremboServiceFee"))}</span><b>${esc(serviceFee)} · ${esc(t("iremboPayInInzira"))}</b></div>
          </div>
          <div class="tiny muted" style="margin-top:8px">${esc(t("iremboFeeSplitNote"))}</div>
        </div>
        <div class="panel">
          <div class="bold">${esc(t("iremboNewTitle"))}</div>
          <p class="small muted" style="margin:6px 0 12px">${esc(t("iremboNewSub"))}</p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:0 14px">
            ${nidField}
            <div class="field-col"><label for="ir_lang">${esc(t("iremboLangLabel"))}</label>
              <select id="ir_lang"><option value="rw">Kinyarwanda</option><option value="en">English</option><option value="fr">Français</option></select>
            </div>
            <div class="field-col"><label for="ir_mode">${esc(t("iremboModeLabel"))}</label>
              <select id="ir_mode"><option value="computer">${esc(t("iremboModeComputer"))}</option><option value="paper">${esc(t("iremboModePaper"))}</option></select>
            </div>
            <div class="field-col"><label for="ir_district">${esc(t("iremboDistrict"))}</label>
              <input id="ir_district" type="text" maxlength="80" autocomplete="off" placeholder="${esc(t("iremboDistrictPh"))}">
            </div>
            <div class="field-col"><label for="ir_center">${esc(t("iremboCenter"))}</label>
              <input id="ir_center" type="text" maxlength="120" autocomplete="off" placeholder="${esc(t("iremboCenterPh"))}">
            </div>
            <div class="field-col"><label for="ir_date">${esc(t("iremboDate"))}</label>
              <input id="ir_date" type="date" min="${today}">
            </div>
            <div class="field-col"><label for="ir_time">${esc(t("iremboTime"))}</label>
              <select id="ir_time"><option value="any">${esc(t("iremboTimeAny"))}</option><option value="morning">${esc(t("iremboTimeMorning"))}</option><option value="afternoon">${esc(t("iremboTimeAfternoon"))}</option></select>
            </div>
            <div class="field-col"><label for="ir_alt">${esc(t("iremboAltDate"))}</label>
              <input id="ir_alt" type="date" min="${today}">
            </div>
            <div class="field-col"><label for="ir_phone">${esc(t("iremboPhone"))}</label>
              <input id="ir_phone" type="tel" inputmode="tel" autocomplete="off" value="${phonePrefill}" placeholder="07xx xxx xxx">
            </div>
            <div class="field-col"><label for="ir_email">${esc(t("iremboEmail"))}</label>
              <input id="ir_email" type="email" autocomplete="off" value="${esc((u.email || "").trim())}">
            </div>
            <div class="field-col" style="grid-column:1/-1"><label for="ir_notes">${esc(t("iremboNotes"))}</label>
              <input id="ir_notes" type="text" maxlength="500" autocomplete="off">
            </div>
          </div>
          <div class="panel paybox" style="margin-top:4px">
            <div class="bold" style="margin-bottom:8px">${esc(t("iremboPayTitle"))}</div>
            ${copyRow(t("payNumber"), MOMO.number)}
            ${copyRow(t("payCode"), MOMO.code)}
            ${copyRow(t("payName"), MOMO.name)}
            <div class="copy-row"><div class="grow"><span class="tiny muted bold">${esc(t("iremboServiceFee"))}</span><div class="mono">${esc(serviceFee)} · ${esc(t("iremboPayInInzira"))}</div></div></div>
            <div class="field-col" style="margin-top:12px"><label for="ir_txn">${esc(t("payTxn"))}</label>
              <input id="ir_txn" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${esc(t("payTxnPh"))}">
            </div>
            <div class="tiny muted" style="margin:-6px 0 12px">${esc(t("payTxnHint"))}</div>
            <div class="field-col"><label for="ir_payphone">${esc(t("payPhone"))}</label>
              <input id="ir_payphone" type="tel" inputmode="tel" autocomplete="off" value="${phonePrefill}" placeholder="${esc(t("payPhonePh"))}">
            </div>
          </div>
          <label style="display:flex;align-items:flex-start;gap:9px;margin:4px 0 14px;font-size:13px;line-height:1.5;color:var(--muted)">
            <input id="ir_ack" type="checkbox" style="width:18px;height:18px;min-height:0;flex:0 0 auto;margin-top:2px">
            <span>${esc(iremboFormat("iremboAckLabel", { official: officialFee, service: serviceFee }))}</span>
          </label>
          <button class="btn btn-primary" data-act="irembo-submit" ${iremboBusy ? "disabled" : ""}>${esc(iremboBusy ? t("iremboSending") : t("iremboSubmit"))}</button>
        </div>`;
    } else {
      body = `<section class="section">${sectionHead(t("iremboServicesTitle"))}
        <div class="stack">${services.length ? services.map(iremboServiceCard).join("") : `<div class="panel">${esc(t("iremboNoServices"))}</div>`}</div>
      </section>`;
    }

    view.innerHTML = `<div class="stack">${head}${notices}${refreshBar}${body}
      ${history.length ? `<section class="section">${sectionHead(t("iremboHistory"))}<div class="stack">${history.map((r) => iremboRequestHtml(r, { job: jobsByRequest[r.id] || null })).join("")}</div></section>` : ""}
    </div>`;
  }

  async function submitIrembo() {
    if (iremboBusy) return;
    const svc = iremboServiceByCode(iremboServiceCode);
    if (!svc || svc.status !== "active") { toast.error(t("iremboErr")); return; }
    const adapter = iremboAdapter(svc);
    const needsNid = !!adapter.needsNationalId;
    const nid = needsNid ? val("ir_nid").replace(/\D/g, "") : null;
    const lang = val("ir_lang");
    const mode = val("ir_mode");
    const district = val("ir_district").trim();
    const center = val("ir_center").trim();
    const date = val("ir_date");
    const time = val("ir_time") || "any";
    const alt = val("ir_alt");
    const phone = val("ir_phone").trim();
    const email = val("ir_email").trim();
    const notes = val("ir_notes").trim();
    const txn = normTxn(val("ir_txn"));
    const payphone = val("ir_payphone").trim();
    const ack = document.getElementById("ir_ack");
    const now = new Date();
    const today = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
    const phoneOk = (x) => x.replace(/\D/g, "").length >= 7;
    if (!["rw", "en", "fr"].includes(lang) || !["computer", "paper"].includes(mode) ||
        district.length < 2 || !date || date < today || (needsNid && nid.length !== 16) ||
        !phoneOk(phone) || !phoneOk(payphone) || txn.length < 6 || !ack || !ack.checked ||
        (alt && (alt < today || alt < date))) {
      toast.warning(t("iremboFillAll"));
      return;
    }
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { toast.warning(t("badEmail")); return; }

    iremboBusy = true;
    const btn = document.querySelector('[data-act="irembo-submit"]');
    if (btn) { btn.disabled = true; btn.textContent = t("iremboSending"); }
    try {
      await window.INZIRA_SYNC.submitIremboRequest({
        ref: newRef(), service_code: svc.code, exam_language: lang, test_mode: mode, district,
        test_center: center || null, preferred_date: date, preferred_time: time,
        alt_date: alt || null, national_id: nid, contact_phone: phone,
        contact_email: email || null, notes: notes || null, txn, pay_phone: payphone,
        service_fee_rwf: svc.service_fee_rwf, official_fee_rwf: svc.official_fee_rwf
      });
      iremboBusy = false;
      iremboServiceCode = null;
      iremboRows = null;
      iremboJobs = null;
      await loadIremboData(true);
      toast.success(t("iremboSent"));
      if (current === "irembo") render();
    } catch (e) {
      iremboBusy = false;
      if (btn) { btn.disabled = false; btn.textContent = t("iremboSubmit"); }
      toast.error(t("iremboErr"));
    }
  }

  function renderPay() {
    const u = authUser();
    const cloud = cloudReady();
    const full = isFull();
    const exp = paidExpiry();
    const chosen = planById(pay.plan);

    if (cloud && u && (!state.payRef || state.payPlan !== pay.plan)) {
      state.payRef = newRef();
      state.payPlan = pay.plan;
      save();
    }
    if (cloud && u && payRows === null) {
      loadPayments(true).then(() => { if (current === "pay") renderPay(); });
    }
    const rows = payRows || [];
    const pending = rows.filter((p) => p.status === "pending")[0] || null;

    const plans = `<div class="plan-grid">
      ${PLANS.map((p) => `<button class="plan ${pay.plan === p.id ? "on" : ""}" data-plan="${esc(p.id)}">
        <span class="pdays">${esc(p.label[state.lang] || p.label.rw)}</span>
        <span class="pamt">${money(p.amount)} <small>Frw</small></span>
        <span class="tiny muted">${Math.round(p.amount / p.days)} Frw ${esc(t("payPerDay"))}</span>
        ${p.popular ? `<span class="ptag">${esc(t("payPopular"))}</span>` : ""}
      </button>`).join("")}
    </div>`;

    view.innerHTML = `
      <div class="stack">
        ${pgHead({ back: t("back"), backAct: "go-home", eyebrow: t("payTitle"), title: t("payTitle"), sub: t("paySub") })}

        ${full ? `<div class="panel unlocked">
          <div class="bold">✓ ${esc(accessLabel())}</div>
          <div class="small muted" style="margin-top:4px">${exp ? esc(t("payDaysLeft")) + ": " + daysLeft(exp) : ""}</div>
          <button class="btn btn-soft btn-sm" style="margin-top:12px;width:auto" data-act="toggle-renew">${esc(t("payRenew"))}</button>
        </div>` : ""}

        ${!u ? `<div class="panel">
          <div class="bold">${esc(t("paySignIn"))}</div>
          <div class="small muted" style="margin-top:6px">${esc(t("paySignInSub"))}</div>
          <button class="btn btn-primary" style="margin-top:12px" data-act="go-account">${esc(t("payGoAccount"))}</button>
        </div>` : ""}

        ${u && !cloud ? `<div class="panel">
          <div class="bold">${esc(t("payOffline"))}</div>
        </div>` : ""}

        ${u && cloud && (!full || state.renew) ? `
          <div>
            <div class="eyebrow" style="margin-bottom:8px">${esc(t("payChoose"))}</div>
            ${plans}
          </div>

          <div class="panel paybox">
            <div class="bold" style="margin-bottom:10px">${esc(t("payHow"))}</div>
            <ol class="steps">
              <li>${esc(t("payStepPay"))} <b>${money(chosen.amount)} Frw</b> ${esc(t("payStepPay2"))}</li>
              <li>${esc(t("payStepTxn"))}</li>
              <li>${esc(t("payStepWait"))}</li>
            </ol>
            ${copyRow(t("payNumber"), MOMO.number)}
            ${copyRow(t("payCode"), MOMO.code)}
            <div class="copy-row">
              <div class="grow"><span class="tiny muted bold">${esc(t("payName"))}</span><div class="mono">${esc(MOMO.name)}</div></div>
            </div>
            <div class="refbox">
              <span class="tiny muted bold">${esc(t("payRef"))}</span>
              <div class="row-between" style="gap:8px">
                <span class="mono big">${esc(state.payRef || "—")}</span>
                <button class="btn btn-ghost btn-sm" style="width:auto" data-copy="${esc(state.payRef || "")}">${esc(t("payCopy"))}</button>
              </div>
              <div class="tiny muted">${esc(t("payRefNote"))}</div>
            </div>
          </div>

          ${pending ? `<div class="panel">
            <div class="row-between"><span class="bold">${esc(t("payPending"))}</span>${statusChip("pending")}</div>
            <div class="small muted" style="margin-top:6px">${esc(t("payPendingSub"))}</div>
            <div class="divider"></div>
            ${paymentRow(pending)}
          </div>` : `<div class="panel">
            <div class="bold" style="margin-bottom:10px">${esc(t("payPaid"))}</div>
            <div class="field">
              <input id="payTxn" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${esc(t("payTxnPh"))}">
            </div>
            <div class="tiny muted" style="margin:-4px 0 4px">${esc(t("payTxn"))}</div>
            <div class="tiny muted" style="margin:0 0 12px">${esc(t("payTxnHint"))}</div>
            <div class="field">
              <input id="payAmount" type="text" inputmode="numeric" autocomplete="off" value="${esc(String(chosen.amount))}" aria-label="${esc(t("payAmtSent"))}">
            </div>
            <div class="tiny muted" style="margin:-4px 0 12px">${esc(t("payAmtSent"))}</div>
            <div class="field">
              <input id="payPhone" type="tel" inputmode="tel" autocomplete="off" placeholder="${esc(t("payPhonePh"))}" value="${esc((u && u.phone) || "")}">
            </div>
            <div class="tiny muted" style="margin:-4px 0 12px">${esc(t("payPhone"))}</div>
            <button class="btn btn-primary" data-act="pay-submit" ${pay.busy ? "disabled" : ""}>${esc(pay.busy ? t("payBusy") : t("paySend"))}</button>
          </div>`}
        ` : ""}

        ${u && cloud && rows.length ? `<div class="panel">
          <div class="bold" style="margin-bottom:10px">${esc(t("payMine"))}</div>
          ${rows.slice(0, 8).map(paymentRow).join("")}
        </div>` : ""}
      </div>`;
  }

  // MoMo shows the FT Id as 10–11 digits; some people paste the CMZ external id.
  // We accept either but tell the learner to use the FT Id, the one that also
  // appears on their own SMS and in the merchant statement.
  function normTxn(s) {
    return String(s || "").trim().replace(/\s+/g, "").toUpperCase();
  }

  async function submitPay() {
    if (pay.busy) return;
    const txn = normTxn($("#payTxn") ? $("#payTxn").value : "");
    const amtRaw = ($("#payAmount") ? $("#payAmount").value : "").replace(/[^\d]/g, "");
    const phoneEl = $("#payPhone");
    const phone = phoneEl ? phoneEl.value.trim() : "";
    if (txn.length < 6) { toast.warning(t("payNeedTxn")); return; }
    const amount = Number(amtRaw || 0);
    if (!amount) { toast.warning(t("payNeedAmt")); return; }
    const chosen = planById(pay.plan);
    pay.busy = true;
    renderPay();
    try {
      await window.INZIRA_SYNC.submitPayment({
        plan: chosen.id, amount,
        ref: state.payRef || newRef(), txn, phone
      });
      metric("pay_submit", { plan: chosen.id, amount });
      state.payRef = null;
      state.payPlan = null;
      save();
      pay.busy = false;
      await loadPayments(true);
      toast.success(t("payPending"));
    } catch (e) {
      pay.busy = false;
      toast.error(t("payErr"));
    }
    if (current === "pay") renderPay();
  }

  /* ------------------------------------------------- MoMo SMS verification */
  // A learner's FT Id is only a claim. The admin pastes the SMS that arrived on
  // the receiving phone; we pull out the FT Id and every amount in it, then show
  // whether they match a pending claim. Nothing here approves by itself.
  function parseSms(text) {
    const s = String(text || "");
    const ft = s.match(/(?:Financial\s+Transaction\s+Id|Transaction\s+Id|FT\s*Id|Tx\s*Id)\s*[:.]?\s*([A-Za-z0-9]+)/i);
    const amounts = [];
    const re = /([\d][\d,. ]{0,12})RWF/gi;
    let m;
    while ((m = re.exec(s))) {
      const n = Number(m[1].replace(/[^\d]/g, ""));
      if (n && amounts.indexOf(n) < 0) amounts.push(n);
    }
    const when = s.match(/(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}(?::\d{2})?)/);
    return {
      raw: s,
      ftId: ft ? ft[1].toUpperCase() : null,
      amounts,
      when: when ? when[1] + " " + when[2] : null
    };
  }

  let smsCheck = null;

  function runVerify() {
    const box = $("#smsBox");
    const text = box ? box.value : "";
    if (!text.trim()) { toast.warning(t("verifyNeedInput")); return; }
    const p = parseSms(text);
    const pending = (adminRows || []).filter((r) => r.status === "pending");
    const hit = p.ftId ? pending.filter((r) => normTxn(r.txn) === p.ftId)[0] : null;
    const amountOk = hit ? p.amounts.indexOf(Number(hit.amount)) >= 0 : false;
    const sameAmount = hit ? [] : pending.filter((r) => p.amounts.indexOf(Number(r.amount)) >= 0);
    smsCheck = Object.assign({}, p, {
      hitId: hit ? hit.id : null,
      amountOk: amountOk,
      sameAmount: sameAmount,
      state: !p.ftId ? "nofid" : hit ? (amountOk ? "ok" : "amount") : "none"
    });
    renderAdmin();
  }

  function verifyCard() {
    if (!smsCheck) return "";
    const v = smsCheck;
    const parsed = `<div class="tiny muted" style="margin-top:10px">
      ${esc(t("verifyParsed"))}: FT Id <b>${esc(v.ftId || "—")}</b>
      · ${esc(v.amounts.length ? v.amounts.join(" / ") + " Frw" : "—")}
      ${v.when ? " · " + esc(v.when) : ""}
    </div>`;

    if (v.state === "nofid") {
      return `<div class="vcard none"><div class="bold">${esc(t("verifyNoFt"))}</div></div>`;
    }
    if (v.state === "ok") {
      const p = (adminRows || []).filter((r) => r.id === v.hitId)[0];
      return `<div class="vcard ok">
        <div class="bold">✓ ${esc(t("verifyOk"))}</div>
        <div class="small" style="margin-top:4px">${esc(t("verifyOkSub"))}</div>
        ${p ? `<div class="small" style="margin-top:6px">${money(p.amount)} Frw · ${esc(planById(p.plan).label.rw)} · ${esc(p.phone || "")}</div>` : ""}
        <button class="btn btn-primary btn-sm" style="margin-top:10px;width:auto" data-approve="${esc(v.hitId)}" ${adminBusy ? "disabled" : ""}>${esc(t("adminApprove"))}</button>
        ${parsed}
      </div>`;
    }
    if (v.state === "amount") {
      const p = (adminRows || []).filter((r) => r.id === v.hitId)[0];
      return `<div class="vcard amount">
        <div class="bold">${esc(t("verifyAmount"))}</div>
        <div class="small" style="margin-top:4px">${esc(t("verifyAmountSub"))}</div>
        ${p ? `<div class="small" style="margin-top:6px">SMS: <b>${esc(v.amounts.join(" / "))} Frw</b> · ${esc(t("payMine"))}: <b>${money(p.amount)} Frw</b></div>` : ""}
        <button class="btn btn-danger btn-sm" style="margin-top:10px;width:auto" data-reject="${esc(v.hitId)}" ${adminBusy ? "disabled" : ""}>${esc(t("adminReject"))}</button>
        ${parsed}
      </div>`;
    }
    return `<div class="vcard none">
      <div class="bold">${esc(t("verifyNone"))}</div>
      <div class="small" style="margin-top:4px">${esc(t("verifyNoneSub"))}</div>
      ${v.sameAmount.length ? `<div class="divider"></div>
        ${v.sameAmount.map((p) => `<div class="small" style="margin-bottom:8px">
          <b>${money(p.amount)} Frw</b> · FT Id ${esc(p.txn || "—")} · ${esc(p.phone || "")}
          <button class="btn btn-danger btn-sm" style="width:auto;margin-left:6px" data-reject="${esc(p.id)}" ${adminBusy ? "disabled" : ""}>${esc(t("adminReject"))}</button>
        </div>`).join("")}` : ""}
      ${parsed}
    </div>`;
  }

  /* --------------------------------------------------------- admin console */
  // One source of truth for the numbers the console shows. Everything here is
  // derived from the rows already loaded, so a refresh never leaves a stale KPI.
  function learnerIsPaid(p) {
    if (!p || p.plan !== "full") return false;
    if (!p.plan_expires) return true;
    const ms = Date.parse(p.plan_expires);
    return !ms || ms > Date.now();
  }
  function learnerPaidExpiry(p) {
    if (!p || p.plan !== "full") return 0;
    const ms = p.plan_expires ? Date.parse(p.plan_expires) : 0;
    return ms || 0;
  }
  function adminStats() {
    const rows = adminRows || [];
    const pending = rows.filter((p) => p.status === "pending");
    const approved = rows.filter((p) => p.status === "approved");
    const rejected = rows.filter((p) => p.status === "rejected");
    const now = new Date();
    const monthSum = approved.reduce((sum, p) => {
      const d = new Date(p.created_at || 0);
      const same = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
      return same ? sum + (Number(p.amount) || 0) : sum;
    }, 0);
    const approvedSum = approved.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    const profiles = adminProfiles || [];
    const paid = profiles.filter(learnerIsPaid);
    const free = profiles.filter((p) => !learnerIsPaid(p));
    const schools = new Set(profiles.map((p) => p.school_code).filter(Boolean));
    const pendingValue = pending.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    return { rows, pending, approved, rejected, monthSum, approvedSum, profiles, paid, free, schools, pendingValue };
  }
  function adminSchoolPendingTotal() {
    return (adminSchools || []).reduce((n, s) => n + (Number(s.pendingPayments) || 0), 0);
  }
  function adminSupportOpenCount() {
    return (adminSupportData || []).filter((c) => c.status !== "resolved").length;
  }
  function adminQuestionPendingCount() {
    return ((adminQuestionData && adminQuestionData.corrections) || [])
      .filter((c) => c.status === "pending" || c.status === "under_review").length;
  }
  function learnerById() {
    const map = {};
    (adminProfiles || []).forEach((p) => { map[p.id] = p; });
    return map;
  }
  function shortDate(value) {
    if (!value) return "—";
    const ms = typeof value === "number" ? value : Date.parse(value);
    if (!ms) return String(value).slice(0, 10);
    return fmtDate(ms);
  }
  function shortTime(ms) {
    if (!ms) return "—";
    const d = new Date(ms);
    const p2 = (n) => String(n).padStart(2, "0");
    return p2(d.getDate()) + "/" + p2(d.getMonth() + 1) + "/" + d.getFullYear() + " " +
      p2(d.getHours()) + ":" + p2(d.getMinutes());
  }
  function linkCoverage() {
    const totals = FREE_BANK_META && FREE_BANK_META.totals;
    const total = (totals && totals.questions) || BANK.length;
    const fullLoaded = BANK.length >= total;
    const byTopic = {};
    let linked = 0;
    let images = 0;
    let linkedImages = 0;
    if (fullLoaded) {
      Object.keys(TOPICS).forEach((k) => {
        const list = BANK.filter((q) => q.t === k);
        const ok = list.filter((q) => LINKS[q.id]).length;
        byTopic[k] = { total: list.length, linked: ok };
        linked += ok;
        images += list.filter((q) => q.img).length;
        linkedImages += list.filter((q) => q.img && LINKS[q.id]).length;
      });
    } else if (totals) {
      Object.keys(TOPICS).forEach((k) => {
        const t = (totals.byTopic && totals.byTopic[k]) || 0;
        const l = (totals.linkedByTopic && totals.linkedByTopic[k]) || 0;
        byTopic[k] = { total: t, linked: l };
        linked += l;
      });
      images = totals.images || 0;
      linkedImages = totals.linkedImages || 0;
    }
    return {
      total, linked, byTopic, images, linkedImages,
      pct: total ? Math.round((linked / total) * 100) : 0,
      unlinked: total - linked, unlinkedImages: images - linkedImages
    };
  }

  function adminHeader() {
    const live = cloudReady();
    const u = authUser() || {};
    const who = u.name || u.email || u.phone || "";
    return `<div class="admin-head">
      <div class="admin-head-main">
        <div class="eyebrow admin-eyebrow">${ico("shield-check", "ico")} Inzira · Admin</div>
        <h1>${esc(t("adminTitle"))}</h1>
        <p>${esc(t("adminSub"))}</p>
      </div>
      <div class="admin-head-actions">
        ${who ? `<span class="admin-who" title="${esc(who)}">${ico("user", "ico")}<span class="admin-who-name">${esc(who)}</span><b class="pchip ok">${esc(t("adminRoleAdmin"))}</b></span>` : ""}
        <span class="admin-live ${live ? "on" : ""}"><i></i>${esc(live ? t("adminLive") : t("adminOffline"))}</span>
        <button class="btn btn-ghost btn-sm admin-refresh" data-act="admin-refresh">${ico("refresh-cw", "ico")} ${esc(t("adminRefresh"))}</button>
      </div>
    </div>`;
  }

  function adminTabs(stats) {
    // Pending queues first, then reference/tools tabs.
    const tabs = [
      ["overview", "adminOverview", "layers", 0],
      ["payments", "adminPayments", "credit-card", stats.pending.length],
      ["irembo", "adminIrembo", "list-checks", adminIremboPendingCount()],
      ["schools", "adminSchools", "map", adminSchoolPendingTotal()],
      ["support", "adminSupport", "message-circle", adminSupportOpenCount()],
      ["questions", "adminQuestionsTab", "clipboard-check", adminQuestionPendingCount()],
      ["content", "adminContent", "book-open", 0],
      ["learners", "adminLearners", "user", 0],
      ["certificates", "adminCertificates", "trophy", 0],
      ["notifications", "adminNotifications", "bell", 0],
      ["insights", "adminInsights", "bar-chart-3", 0],
      ["help", "adminHelp", "book-marked", 0],
      ["system", "adminSystem", "settings", 0]
    ];
    return `<nav class="admin-tabs" role="tablist" aria-label="${esc(t("adminConsole"))}">${tabs.map(([id, label, icon, badge]) => `
      <button class="admin-tab ${adminTab === id ? "active" : ""}" role="tab" aria-selected="${adminTab === id}" data-admin-tab="${id}">
        ${ico(icon, "ico")}<span>${esc(t(label))}</span>${badge ? `<b class="admin-badge">${badge}</b>` : ""}
      </button>`).join("")}</nav>`;
  }

  function adminLoadingCard() {
    return `<div class="card admin-loading"><span class="spinner"></span><span>${esc(t("adminRefresh"))}…</span></div>`;
  }
  function adminNote(text, warn) {
    return `<div class="admin-note ${warn ? "warn" : ""}">${ico("info", "ico")}<div>${esc(text)}</div></div>`;
  }
  function adminEmptyState(icon, title, body) {
    return `<div class="admin-empty">${ico(icon, "ico")}<b>${esc(title)}</b>${body ? `<span>${esc(body)}</span>` : ""}</div>`;
  }
  function kpiCard(icon, value, label, sub, tone) {
    return `<div class="admin-kpi ${tone || ""}">
      <span class="admin-kpi-ico">${ico(icon, "ico")}</span>
      <div class="admin-kpi-main">
        <strong>${value}</strong>
        <span>${esc(label)}</span>
        ${sub ? `<em>${esc(sub)}</em>` : ""}
      </div>
    </div>`;
  }

  function renderAdminOverview() {
    const cov = linkCoverage();
    if (!cloudReady()) {
      return `<div class="admin-stack">
        ${adminNote(t("adminOfflineNote"), true)}
        <div class="admin-kpis">
          ${kpiCard("book-open", totalQuestions(), t("adminQuestions"), null, "brand")}
          ${kpiCard("layers", totalLessons(), t("adminLessons"), null, "")}
          ${kpiCard("map", totalSigns(), t("adminSigns"), null, "")}
          ${kpiCard("target", cov.pct + "%", t("adminLinkCoverage"), cov.linked + " / " + cov.total, "accent")}
        </div>
        ${adminNote(t("adminNeedsNote"))}
      </div>`;
    }
    if (adminRows === null || adminProfiles === null) return adminLoadingCard();
    const stats = adminStats();
    const byId = learnerById();
    const schoolPending = adminSchoolPendingTotal();
    const supportOpen = adminSupportOpenCount();
    const questionPending = adminQuestionPendingCount();
    const pendingPayments = stats.pending;

    // Work queue: pending actions first, each with a direct route (or the
    // approve/reject buttons for learner payments).
    const queue = [];
    if (schoolPending) {
      queue.push({ icon: "map", tab: "schools", label: t("adminKpiSchoolPending"), sub: t("adminWorkSchoolsSub"), count: schoolPending, tone: "warn" });
    }
    if (supportOpen) {
      queue.push({ icon: "message-circle", tab: "support", label: t("adminSupport"), sub: t("adminWorkSupportSub"), count: supportOpen, tone: "warn" });
    }
    if (questionPending) {
      queue.push({ icon: "clipboard-check", tab: "questions", label: t("adminQuestionsTab"), sub: t("adminWorkQuestionsSub"), count: questionPending, tone: "warn" });
    }
    if (cov.unlinked) {
      queue.push({ icon: "book-open", tab: "content", label: t("adminLinkCoverage"), sub: cov.unlinked + " / " + cov.total, count: cov.unlinked, tone: "accent" });
    }
    if (adminProfilesError) {
      queue.push({ icon: "lock", tab: "learners", label: t("adminDirectoryLocked"), count: "!", tone: "warn" });
    }
    const queueHtml = queue.length ? queue.map((a) => `
      <button class="admin-attention-item" data-admin-tab="${a.tab}">
        <span class="aai-ico ${a.tone}">${ico(a.icon, "ico")}</span>
        <span class="aai-text"><b>${esc(a.label)}</b>${a.sub ? `<small>${esc(a.sub)}</small>` : ""}</span>
        <span class="aai-count">${esc(String(a.count))}</span>
        ${ico("chevron-right", "ico")}
      </button>`).join("") : "";

    const payQueue = pendingPayments.slice(0, 4).map((p) => {
      const l = byId[p.user_id];
      const name = l ? (l.name || l.phone || "—") : (p.phone || "—");
      const plan = planById(p.plan).label[state.lang] || planById(p.plan).label.rw;
      return `<div class="admin-qpay">
        <span class="aai-ico small warn">${ico("credit-card", "ico")}</span>
        <span class="aai-text"><b>${esc(name)} · ${money(p.amount)} Frw</b><small>${esc(plan)} · ${esc(shortDate(p.created_at))}${p.txn ? " · FT " + esc(p.txn) : ""}</small></span>
        <span class="admin-qpay-acts">
          <button class="btn btn-primary btn-sm" data-approve="${esc(p.id)}" ${adminBusy ? "disabled" : ""}>${esc(t("adminApprove"))}</button>
          <button class="btn btn-danger btn-sm" data-reject="${esc(p.id)}" ${adminBusy ? "disabled" : ""}>${esc(t("adminRejectShort"))}</button>
        </span>
      </div>`;
    }).join("");
    const payMore = pendingPayments.length > 4
      ? `<button class="admin-attention-item admin-qmore" data-admin-tab="payments">
          <span class="aai-ico small warn">${ico("credit-card", "ico")}</span>
          <span class="aai-text"><b>${esc(t("adminKpiPending"))}</b><small>${esc(t("adminMorePending"))}</small></span>
          <span class="aai-count">+${pendingPayments.length - 4}</span>
          ${ico("chevron-right", "ico")}
        </button>`
      : "";
    const payQueueHtml = pendingPayments.length ? `
      <div class="admin-qsec">
        <div class="admin-qsec-head"><span>${esc(t("adminKpiPending"))}</span><b>${pendingPayments.length}</b></div>
        ${payQueue}
        ${payMore}
      </div>` : "";
    const hasQueue = pendingPayments.length > 0 || queue.length > 0;

    const recent = stats.rows.slice(0, 6);
    const recentHtml = recent.length ? recent.map((p) => {
      const l = byId[p.user_id];
      const name = l ? (l.name || l.phone || "—") : (p.phone || "—");
      return `<div class="admin-recent-row">
        <span class="aai-ico small">${ico(p.status === "approved" ? "check" : p.status === "rejected" ? "x" : "clock", "ico")}</span>
        <div class="grow"><b>${esc(name)}</b><small>${esc(shortDate(p.created_at))} · ${esc(planById(p.plan).label[state.lang] || planById(p.plan).label.rw)}</small></div>
        <b class="nowrap">${money(p.amount)} Frw</b>
        ${statusChip(p.status)}
      </div>`;
    }).join("") : adminEmptyState("credit-card", t("adminNoPending"));

    return `<div class="admin-stack">
      <div class="admin-block admin-queue">
        <div class="admin-block-head">
          <h2>${esc(t("adminWorkQueue"))}</h2>
          ${pendingPayments.length ? `<button class="link" data-admin-tab="payments">${esc(t("adminOpen"))} · ${pendingPayments.length} ${ico("chevron-right", "ico")}</button>` : ""}
        </div>
        ${hasQueue ? `${payQueueHtml}${queueHtml ? `<div class="admin-attention-list">${queueHtml}</div>` : ""}`
          : `<div class="admin-clear">${ico("circle-check", "ico")}${esc(t("adminAllClear"))}</div>`}
      </div>

      <div class="admin-kpis">
        ${kpiCard("credit-card", stats.pending.length, t("adminKpiPending"), money(stats.pendingValue) + " Frw", stats.pending.length ? "warn" : "")}
        ${kpiCard("trophy", money(stats.approvedSum) + " Frw", t("adminKpiRevenue"), money(stats.monthSum) + " Frw " + t("adminThisMonth"), "ok")}
        ${kpiCard("user", stats.profiles.length, t("adminKpiLearners"), stats.paid.length + " " + t("adminPaidShort"), "brand")}
        ${kpiCard("target", cov.pct + "%", t("adminKpiCoverage"), cov.linked + " / " + cov.total, "accent")}
      </div>

      <div class="admin-block">
        <div class="admin-block-head">
          <h2>${esc(t("adminRecent"))}</h2>
          <button class="link" data-admin-tab="payments">${esc(t("adminOpen"))}</button>
        </div>
        ${recentHtml}
      </div>
    </div>`;
  }

  function renderAdminPayments() {
    if (!cloudReady()) return adminNote(t("adminOfflineNote"), true);
    if (adminRows === null) return adminLoadingCard();
    const stats = adminStats();
    const filter = adminPayFilter;
    const list = filter === "all" ? stats.rows : stats.rows.filter((p) => p.status === filter);
    const filters = [
      ["pending", t("payPendingTag"), stats.pending.length],
      ["approved", t("payApproved"), stats.approved.length],
      ["rejected", t("payRejected"), stats.rejected.length],
      ["all", t("adminAll"), stats.rows.length]
    ];
    const byId = learnerById();
    const rowsHtml = list.length ? list.map((p) => {
      const l = byId[p.user_id];
      const name = l ? (l.name || "—") : "—";
      const phone = (l && l.phone) || p.phone || "";
      const search = [name, phone, p.txn || "", p.ref || "", planById(p.plan).label.rw, p.amount].join(" ").toLowerCase();
      const actions = p.status === "pending"
        ? `<button class="btn btn-primary btn-sm" data-approve="${esc(p.id)}" ${adminBusy ? "disabled" : ""}>${esc(t("adminApprove"))}</button>
           <button class="btn btn-danger btn-sm" data-reject="${esc(p.id)}" ${adminBusy ? "disabled" : ""}>${esc(t("adminRejectShort"))}</button>`
        : `<span class="tiny muted">${esc(p.note || shortDate(p.reviewed_at))}</span>`;
      return `<div class="admin-trow pay ${smsCheck && smsCheck.hitId === p.id ? "hit" : ""}" data-search="${esc(search)}">
        <div class="acell" data-l="${esc(t("adminDate"))}"><b>${esc(shortDate(p.created_at))}</b></div>
        <div class="acell" data-l="${esc(t("adminLearner"))}"><b>${esc(name)}</b>${phone ? `<small>${esc(phone)}</small>` : ""}</div>
        <div class="acell" data-l="${esc(t("adminAmount"))}"><b>${money(p.amount)} Frw</b><small>${esc(planById(p.plan).label[state.lang] || planById(p.plan).label.rw)}</small></div>
        <div class="acell" data-l="FT Id"><b class="mono">${esc(p.txn || "—")}</b><small>${esc(p.ref || "")}</small></div>
        <div class="acell" data-l="${esc(t("adminStatus"))}">${statusChip(p.status)}</div>
        <div class="acell aacts">${actions}</div>
      </div>`;
    }).join("") : adminEmptyState("credit-card", t("adminEmpty"), t("adminNoMatch"));

    return `<div class="admin-stack">
      <div class="card admin-tool">
        <div class="admin-tool-head">${ico("smartphone", "ico")}<div><b>${esc(t("verifyTitle"))}</b><small>${esc(t("verifySub"))}</small></div></div>
        <textarea id="smsBox" class="smsbox" rows="3" placeholder="${esc(t("verifyPh"))}">${esc(smsCheck ? smsCheck.raw : "")}</textarea>
        <div class="row" style="margin-top:10px;gap:8px">
          <button class="btn btn-primary btn-sm" style="width:auto" data-act="verify-sms">${esc(t("verifyBtn"))}</button>
          <button class="btn btn-ghost btn-sm" style="width:auto" data-act="verify-clear">${esc(t("verifyClear"))}</button>
        </div>
        ${verifyCard()}
      </div>

      <div class="admin-block">
        <div class="admin-block-head">
          <h2>${esc(t("adminPayments"))}</h2>
          <button class="btn btn-ghost btn-sm" data-act="admin-export-payments">${ico("arrow-right", "ico")} ${esc(t("adminExportPayments"))}</button>
        </div>
        <div class="admin-toolbar">
          <div class="admin-filters">${filters.map(([id, label, n]) => `
            <button class="admin-filter ${filter === id ? "active" : ""}" data-pay-filter="${id}">${esc(label)} <b>${n}</b></button>`).join("")}</div>
          <label class="admin-search">${ico("search", "ico")}<input id="adminPaySearch" type="search" aria-label="${esc(t("adminSearchPayments"))}" placeholder="${esc(t("adminSearchPayments"))}" autocomplete="off"></label>
        </div>
        <div class="admin-table">
          <div class="admin-thead pay">
            <span>${esc(t("adminDate"))}</span><span>${esc(t("adminLearner"))}</span><span>${esc(t("adminAmount"))}</span>
            <span>FT Id</span><span>${esc(t("adminStatus"))}</span><span>${esc(t("adminActions"))}</span>
          </div>
          ${rowsHtml}
          <div class="admin-no-match hide" id="adminPayNoMatch">${esc(t("adminNoMatch"))}</div>
        </div>
      </div>
    </div>`;
  }

  function renderAdminIrembo() {
    if (!cloudReady() || adminIremboError) return adminNote(t("adminOfflineNote"), true);
    if (adminIremboRows === null || adminIremboJobs === null) return adminLoadingCard();
    const rows = adminIremboRows || [];
    const jobsByRequest = {};
    (adminIremboJobs || []).forEach((j) => { jobsByRequest[j.request_id] = j; });
    const counts = { pending: 0, in_progress: 0, completed: 0, rejected: 0 };
    rows.forEach((r) => { if (counts[r.status] != null) counts[r.status]++; });
    const filters = [
      ["pending", t("iremboStatusPending"), counts.pending],
      ["in_progress", t("iremboStatusInProgress"), counts.in_progress],
      ["completed", t("iremboStatusCompleted"), counts.completed],
      ["rejected", t("iremboStatusRejected"), counts.rejected],
      ["all", t("adminAll"), rows.length]
    ];
    const filter = adminIremboFilter;
    const list = filter === "all" ? rows : rows.filter((r) => r.status === filter);
    const byId = learnerById();
    const cards = list.length ? list.map((r) => {
      const l = byId[r.user_id];
      const learner = l ? (l.name || l.phone || String(r.user_id).slice(0, 8)) : String(r.user_id || "").slice(0, 8);
      return iremboRequestHtml(r, { admin: true, learner, job: jobsByRequest[r.id] || null });
    }).join("") : adminEmptyState("list-checks", t("adminIremboEmpty"), t("adminNoMatch"));
    return `<div class="admin-stack">
      ${adminNote(t("adminIremboSafety"))}
      <div class="admin-block">
        <div class="admin-block-head"><h2>${esc(t("adminIrembo"))}</h2><span class="tiny muted">${esc(t("adminIremboSub"))}</span></div>
        <div class="admin-filters">${filters.map(([id, label, n]) => `
          <button class="admin-filter ${filter === id ? "active" : ""}" data-irembo-filter="${id}">${esc(label)} <b>${n}</b></button>`).join("")}</div>
        <div class="stack" style="margin-top:12px">${cards}</div>
      </div>
    </div>`;
  }

  function renderAdminLearners() {
    if (!cloudReady()) return adminNote(t("adminOfflineNote"), true);
    if (adminProfiles === null) return adminLoadingCard();
    if (adminProfilesError) return adminNote(t("adminDirectoryLocked"), true);
    const stats = adminStats();
    const filter = adminLearnerFilter;
    const list = stats.profiles.filter((p) => filter === "all" || (filter === "full" ? learnerIsPaid(p) : !learnerIsPaid(p)));
    const filters = [
      ["all", t("adminAll"), stats.profiles.length],
      ["full", t("adminPaidShort"), stats.paid.length],
      ["free", t("adminFree"), stats.free.length]
    ];
    const rowsHtml = !stats.profiles.length
      ? adminEmptyState("user", t("adminNoLearners"))
      : (list.length ? list.map((p) => {
        const paid = learnerIsPaid(p);
        const exp = learnerPaidExpiry(p);
        const search = [p.name, p.phone, p.school_code, p.role, p.plan].join(" ").toLowerCase();
        const planChip = paid
          ? `<span class="pchip ok">${esc(t("adminPaidShort"))}</span>`
          : `<span class="pchip wait">${esc(t("adminFree"))}</span>`;
        const expHtml = paid
          ? (exp ? `<b>${esc(fmtDate(exp))}</b><small class="${exp < Date.now() ? "bad" : "muted"}">${esc(exp < Date.now() ? t("adminExpired") : daysLeft(exp) + " " + t("payDaysLeft"))}</small>` : "—")
          : `<span class="muted">—</span>`;
        const role = p.role === "admin"
          ? `<span class="pchip info">admin</span>`
          : `<span class="muted">${esc(p.role || "learner")}</span>`;
        return `<div class="admin-trow learner" data-search="${esc(search)}">
          <div class="acell" data-l="${esc(t("adminLearner"))}"><b>${esc(p.name || "—")}</b><small>${esc(p.phone || "")}</small></div>
          <div class="acell" data-l="${esc(t("adminPlan"))}">${planChip}</div>
          <div class="acell" data-l="${esc(t("adminExpires"))}">${expHtml}</div>
          <div class="acell" data-l="${esc(t("adminSchool"))}">${esc(p.school_code || "—")}</div>
          <div class="acell" data-l="${esc(t("adminRole"))}">${role}</div>
          <div class="acell" data-l="${esc(t("adminJoined"))}">${esc(shortDate(p.created_at))}</div>
        </div>`;
      }).join("") : adminEmptyState("user", t("adminNoLearners"), t("adminNoMatch")));

    return `<div class="admin-stack">
      <div class="admin-block">
        <div class="admin-block-head">
          <h2>${esc(t("adminLearners"))}</h2>
          <button class="btn btn-ghost btn-sm" data-act="admin-export-learners">${ico("arrow-right", "ico")} ${esc(t("adminExportLearners"))}</button>
        </div>
        <div class="admin-toolbar">
          <div class="admin-filters">${filters.map(([id, label, n]) => `
            <button class="admin-filter ${filter === id ? "active" : ""}" data-learner-filter="${id}">${esc(label)} <b>${n}</b></button>`).join("")}</div>
          <label class="admin-search">${ico("search", "ico")}<input id="adminLearnerSearch" type="search" aria-label="${esc(t("adminSearchLearners"))}" placeholder="${esc(t("adminSearchLearners"))}" autocomplete="off"></label>
        </div>
        <div class="admin-table">
          <div class="admin-thead learner">
            <span>${esc(t("adminLearner"))}</span><span>${esc(t("adminPlan"))}</span><span>${esc(t("adminExpires"))}</span>
            <span>${esc(t("adminSchool"))}</span><span>${esc(t("adminRole"))}</span><span>${esc(t("adminJoined"))}</span>
          </div>
          ${rowsHtml}
          <div class="admin-no-match hide" id="adminLearnerNoMatch">${esc(t("adminNoMatch"))}</div>
        </div>
      </div>
    </div>`;
  }

  function renderAdminContent() {
    const cov = linkCoverage();
    const inv = [
      ["book-open", totalQuestions(), t("adminQuestions")],
      ["image", totalImages(), t("adminImages")],
      ["layers", totalLessons(), t("adminLessons")],
      ["map", totalSigns(), t("adminSigns")],
      ["clipboard-check", mockItems().length, t("adminMocks")]
    ];
    const topics = Object.keys(TOPICS).map((k) => {
      const d = cov.byTopic[k] || { total: 0, linked: 0 };
      const pct = d.total ? Math.round((d.linked / d.total) * 100) : 0;
      return `<div class="admin-topic-row">
        <span class="admin-topic-name">${ico(TOPIC_ICON[k] || "book-open", "ico")}${esc(topicName(k))}</span>
        <div class="abar ${pct >= 90 ? "ok" : pct >= 50 ? "" : "warn"}"><i style="width:${pct}%"></i></div>
        <b>${d.linked}/${d.total}</b>
      </div>`;
    }).join("");
    return `<div class="admin-stack">
      <div class="admin-block">
        <div class="admin-block-head"><h2>${esc(t("adminContentInventory"))}</h2></div>
        <div class="admin-inv">${inv.map(([icon, value, label]) => `
          <div class="admin-inv-item">${ico(icon, "ico")}<strong>${value}</strong><span>${esc(label)}</span></div>`).join("")}</div>
      </div>
      <div class="admin-block">
        <div class="admin-block-head"><h2>${esc(t("adminLinkCoverage"))}</h2><span class="tiny muted">${esc(t("adminLinkNote"))}</span></div>
        <div class="admin-coverage">
          <div class="admin-cov-top">
            <div><strong>${cov.pct}%</strong><span>${cov.linked} / ${cov.total} ${esc(t("adminLinked"))}</span></div>
            <span class="tiny muted">${cov.unlinked} ${esc(t("adminUnlinked"))} · ${cov.unlinkedImages} ${esc(t("adminUnlinkedPictures"))}</span>
          </div>
          <div class="abar ${cov.pct >= 90 ? "ok" : cov.pct >= 50 ? "" : "warn"}"><i style="width:${cov.pct}%"></i></div>
        </div>
        <div class="admin-topic-list">${topics}</div>
        <div style="margin-top:14px">${adminNote(t("adminNeedsNote"))}</div>
      </div>
    </div>`;
  }

  /* ============================================= admin · question bank (6A) */
  const Q_TOPICS = ["signs", "priority", "speed", "lights", "safety", "docs"];

  function qStatusChip(status) {
    const map = {
      pending: ["wait", "qStatusPending"], under_review: ["", "qStatusUnderReview"],
      approved: ["ok", "qStatusApproved"], needs_correction: ["no", "qStatusNeedsCorrection"]
    };
    const [cls, key] = map[status] || ["wait", "qStatusPending"];
    return `<span class="pchip ${cls}">${esc(t(key))}</span>`;
  }
  function qMatChip(status) {
    const map = {
      unverified: ["wait", "qMatUnverified"], pending: ["wait", "qMatPending"],
      approved: ["ok", "qMatApproved"], rejected: ["no", "qMatRejected"]
    };
    const [cls, key] = map[status] || ["wait", "qMatUnverified"];
    return `<span class="pchip ${cls}">${esc(t(key))}</span>`;
  }

  async function loadAdminQuestions() {
    if (!cloudReady()) {
      adminQuestionData = { materialsEnabled: false, reviews: [], corrections: [] };
      return;
    }
    adminQuestionLoading = true;
    try {
      adminQuestionData = (await window.INZIRA_SYNC.adminQuestionBankState())
        || { materialsEnabled: false, reviews: [], corrections: [] };
    } catch (e) {
      adminQuestionData = { materialsEnabled: false, reviews: [], corrections: [], error: true };
    }
    try {
      const b = await ensureAdminBank();
      adminQuestionBankArr = (b && b.bank && b.bank.questions) ? b.bank.questions : BANK.slice();
    } catch (e) {
      adminQuestionBankArr = BANK.slice();
    }
    adminQuestionLoading = false;
  }

  function adminQuestionRows() {
    const reviews = {};
    (adminQuestionData && adminQuestionData.reviews || []).forEach((r) => { reviews[r.question_id] = r; });
    const corr = {};
    (adminQuestionData && adminQuestionData.corrections || []).forEach((c) => {
      (corr[c.question_id] = corr[c.question_id] || []).push(c);
    });
    return (adminQuestionBankArr || []).map((q) => {
      const r = reviews[q.id] || { question_id: q.id, question_status: "pending", material_status: "unverified" };
      const cs = corr[q.id] || [];
      return { q, review: r, corrections: cs, approved: cs.filter((c) => c.status === "approved")[0] || null };
    });
  }

  function applyFieldsTo(q, f) {
    if (!q || !f) return q;
    if (typeof f.question === "string") q.q = f.question;
    if (Array.isArray(f.options) && f.options.length) q.o = f.options.slice();
    if (typeof f.answer === "number") q.a = f.answer;
    else if (typeof f.answer === "string" && "abcd".indexOf(f.answer.toLowerCase()) >= 0) q.a = "abcd".indexOf(f.answer.toLowerCase());
    if (typeof f.topic === "string") q.t = f.topic;
    if ("image" in f) q.img = f.image || undefined;
    if (typeof f.explanation === "string") q.e = f.explanation;
    return q;
  }

  // Some questions key the answer as a meta-option ("both a and b are correct",
  // "none of the above"). Keying "both/none" is exactly where an answer key goes
  // wrong, so flag any question whose CORRECT option is such a meta-option for a
  // human to confirm before the bank is trusted.
  function qSuspect(q) {
    const opts = q.o || [];
    const correct = String(opts[q.a] == null ? "" : opts[q.a]).toLowerCase();
    return /(a na b ni ibisubizo|ibisubizo byombi|both a and b|all of the above|nta gisubizo cy'ukuri|nta gisubizo kirimo|none of the above|aucune (des|de)|ibisubizo byose)/.test(correct);
  }

  function adminQuestionRowHtml(entry) {
    const q = entry.q;
    const search = (q.id + " " + (q.q || "") + " " + (q.t || "")).toLowerCase().replace(/"/g, "");
    const suspect = qSuspect(q) && entry.review.question_status !== "approved";
    return `<button class="admin-trow q-row" data-act="admin-q-open" data-id="${esc(q.id)}"
      data-qtopic="${esc(q.t || "")}" data-qstatus="${esc(entry.review.question_status)}"
      data-suspect="${suspect ? "1" : "0"}"
      data-search="${esc(search)}">
      <div class="acell" data-l="ID"><b class="mono">${esc(q.id)}</b></div>
      <div class="acell" data-l="${esc(t("qQuestionText"))}"><b>${esc((q.q || "").slice(0, 70))}</b><small>${esc(topicName(q.t))}</small></div>
      <div class="acell" data-l="${esc(t("qFilterStatus"))}">${qStatusChip(entry.review.question_status)}${suspect ? ` <span class="pchip wait">${ico("alert-triangle", "ico")} ${esc(t("qKeySuspect"))}</span>` : ""}${(entry.review.hidden && entry.review.question_status !== "approved") ? ` <span class="pchip no">${esc(t("qHidden"))}</span>` : ""}</div>
      <div class="acell" data-l="${esc(t("qMaterialTitle"))}">${qMatChip(entry.review.material_status)}</div>
    </button>`;
  }

  function renderAdminQuestions() {
    if (adminQuestionData === null) return adminLoadingCard();
    if (adminQuestionId) return renderAdminQuestionDetail();
    if (!cloudReady()) return adminEmptyState("wifi-off", t("qOffline"));
    if (!adminQuestionBankArr || !adminQuestionBankArr.length) {
      return `<div class="admin-stack">${adminNote(t("qOffline"), true)}</div>`;
    }
    const rows = adminQuestionRows().slice().sort((a, b) => {
      const rank = (r) => (qSuspect(r.q) && r.review.question_status !== "approved") ? 0 : (r.review.question_status === "approved" ? 2 : 1);
      return rank(a) - rank(b);
    });
    const reviewed = rows.filter((r) => r.review.question_status === "approved").length;
    const materials = rows.filter((r) => r.review.material_status === "approved").length;
    const suspectCount = rows.filter((r) => qSuspect(r.q) && r.review.question_status !== "approved").length;
    const on = !!(adminQuestionData && adminQuestionData.materialsEnabled);
    return `<div class="admin-stack">
      <div class="admin-block">
        <div class="admin-block-head">
          <h2>${esc(t("adminQuestionsTab"))}</h2>
          <button class="btn btn-sm ${on ? "btn-primary" : "btn-ghost"}" data-act="admin-q-toggle-materials">
            ${ico(on ? "eye" : "eye-off", "ico")} ${esc(on ? t("qMaterialsOn") : t("qMaterialsOff"))}
          </button>
        </div>
        <div class="tiny muted" style="margin-bottom:10px">${esc(t("qMaterialsHint"))}</div>
        <div class="admin-kpis">
          ${kpiCard("clipboard-check", rows.length, t("adminQuestions"), null, "brand")}
          ${kpiCard("alert-triangle", suspectCount, t("qKeySuspect"), null, suspectCount ? "warn" : "")}
          ${kpiCard("check", reviewed, t("qStatusApproved"), reviewed + " / " + rows.length, "accent")}
          ${kpiCard("book-open", materials, t("qMatApproved"), materials + " / " + rows.length, "")}
        </div>
        <div class="admin-actions" style="gap:8px;flex-wrap:wrap;margin-bottom:10px">
          <input id="adminQSearch" class="admin-search" type="text" placeholder="${esc(t("qSearch"))}" value="${esc(adminQSearch)}" style="flex:1;min-width:180px">
          <select id="adminQTopic" class="admin-search" style="width:auto">
            <option value="all">${esc(t("qFilterTopic"))}: ${esc(t("qAll"))}</option>
            ${Q_TOPICS.map((k) => `<option value="${k}" ${adminQTopicFilter === k ? "selected" : ""}>${esc(topicName(k))}</option>`).join("")}
          </select>
          <select id="adminQStatus" class="admin-search" style="width:auto">
            <option value="all">${esc(t("qFilterStatus"))}: ${esc(t("qAll"))}</option>
            <option value="suspect" ${adminQStatusFilter === "suspect" ? "selected" : ""}>${esc(t("qKeySuspect"))} (${suspectCount})</option>
            ${["pending", "under_review", "approved", "needs_correction"].map((k) => `<option value="${k}" ${adminQStatusFilter === k ? "selected" : ""}>${esc(t(qStatusKey(k)))}</option>`).join("")}
          </select>
        </div>
        ${suspectCount ? `<div class="admin-note warn">${ico("alert-triangle", "ico")}<div>${esc(t("qKeySuspect"))}: ${suspectCount}. ${esc(t("qNeedsVerification"))}</div></div>` : ""}
        <div class="admin-table q-table" id="adminQTable">${rows.map(adminQuestionRowHtml).join("")}</div>
        <div class="admin-no-match hide" id="adminQNoMatch">${esc(t("adminNoMatch"))}</div>
      </div>
    </div>`;
  }

  function qStatusKey(k) {
    return { pending: "qStatusPending", under_review: "qStatusUnderReview", approved: "qStatusApproved", needs_correction: "qStatusNeedsCorrection" }[k] || "qStatusPending";
  }

  function renderAdminQuestionDetail() {
    const id = adminQuestionId;
    const q = (adminQuestionBankArr || []).filter((x) => x.id === id)[0];
    if (!q) { adminQuestionId = null; return renderAdminQuestions(); }
    const entry = adminQuestionRows().filter((r) => r.q.id === id)[0] || { corrections: [], review: {} };
    const approvedCorr = entry.corrections.filter((c) => c.status === "approved")[0] || null;
    const pendingCorr = entry.corrections.filter((c) => c.status === "pending" || c.status === "under_review")[0] || null;
    const effective = applyFieldsTo(Object.assign({}, q), approvedCorr && approvedCorr.fields);
    const proposed = pendingCorr ? applyFieldsTo(Object.assign({}, q), pendingCorr.fields) : null;
    const suggested = suggestMaterial(q) || {};
    const rev = entry.review || {};
    const approvedMat = rev.material_status === "approved" ? { l: rev.material_lesson, b: rev.material_block, a: rev.material_article } : null;

    const optionsHtml = (effective.o || []).map((o, i) => `
      <div class="qedit-opt">
        <input type="radio" name="qedit_answer" id="qedit_a${i}" value="${i}" ${effective.a === i ? "checked" : ""}>
        <label for="qedit_a${i}" class="qedit-letter">${"abcd"[i]}</label>
        <input id="qedit_o${i}" type="text" class="modal-input" value="${esc(o)}">
      </div>`).join("");

    const corrNote = pendingCorr && pendingCorr.note ? `<div class="tiny muted">${esc(pendingCorr.note)}</div>` : "";
    const eventsHtml = adminQuestionEvents.length
      ? adminQuestionEvents.map((e) => `<div class="qaudit-row"><span class="tiny muted">${esc(shortTime(Date.parse(e.created_at)))}</span><b>${esc(e.entity)}: ${esc(e.action)}</b></div>`).join("")
      : `<div class="tiny muted">${esc(t("qNoEvents"))}</div>`;

    return `<div class="admin-stack q-detail">
      <button class="back-link" data-act="admin-q-back">${ico("arrow-left", "ico")} ${esc(t("adminQuestionsTab"))}</button>
      <div class="admin-block">
        <div class="admin-block-head">
          <h2 class="mono">${esc(q.id)}</h2>
          <div class="row" style="gap:6px;flex-wrap:wrap">
            ${rev.hidden ? `<span class="pchip no">${esc(t("qHidden"))}</span>` : ""}
            ${qStatusChip(rev.question_status)}${qMatChip(rev.material_status)}
            <button class="btn btn-ghost btn-sm" data-act="admin-q-hide" data-hide="${rev.hidden ? "0" : "1"}">${ico(rev.hidden ? "eye" : "eye-off", "ico")} ${esc(rev.hidden ? t("qUnhide") : t("qHideUntilVerified"))}</button>
          </div>
        </div>
        <div class="q-three">
          <div class="q-panel"><div class="eyebrow">${esc(t("qOriginal"))}</div>
            <div class="q-panel-q">${esc(q.q)}</div>
            <ol class="q-panel-opts">${(q.o || []).map((o, i) => `<li class="${q.a === i ? "ok" : ""}">${esc(o)}</li>`).join("")}</ol>
          </div>
          <div class="q-panel"><div class="eyebrow">${esc(t("qProposed"))}</div>
            ${proposed ? `<div class="q-panel-q">${esc(proposed.q)}</div>
              <ol class="q-panel-opts">${(proposed.o || []).map((o, i) => `<li class="${proposed.a === i ? "ok" : ""}">${esc(o)}</li>`).join("")}</ol>
              ${corrNote}` : `<div class="tiny muted">${esc(t("qNoCorrections"))}</div>`}
          </div>
          <div class="q-panel"><div class="eyebrow">${esc(t("qApprovedVersion"))}</div>
            ${approvedCorr ? `<div class="q-panel-q">${esc(effective.q)}</div>
              <ol class="q-panel-opts">${(effective.o || []).map((o, i) => `<li class="${effective.a === i ? "ok" : ""}">${esc(o)}</li>`).join("")}</ol>`
            : `<div class="tiny muted">${esc(t("qNoCorrections"))}</div>`}
          </div>
        </div>

        ${pendingCorr ? `<div class="admin-actions" style="gap:8px;margin:8px 0">
          <button class="btn btn-primary btn-sm" data-act="admin-q-approve" data-id="${esc(pendingCorr.id)}">${ico("check", "ico")} ${esc(t("qApprove"))}</button>
          <button class="btn btn-danger btn-sm" data-act="admin-q-reject" data-id="${esc(pendingCorr.id)}">${ico("x", "ico")} ${esc(t("qReject"))}</button>
        </div>` : ""}

        <div class="q-edit">
          <label class="field-col"><span>${esc(t("qQuestionText"))}</span>
            <textarea id="qedit_text" class="modal-input" rows="2">${esc(effective.q)}</textarea></label>
          <div class="field-col"><span>${esc(t("qOptions"))}</span>${optionsHtml}</div>
          <div class="row" style="gap:10px;flex-wrap:wrap">
            <label class="field-col" style="flex:1;min-width:140px"><span>${esc(t("qTopic"))}</span>
              <select id="qedit_topic" class="modal-input">${Q_TOPICS.map((k) => `<option value="${k}" ${effective.t === k ? "selected" : ""}>${esc(topicName(k))}</option>`).join("")}</select></label>
            <label class="field-col" style="flex:1;min-width:140px"><span>${esc(t("adminImages"))}</span>
              <input id="qedit_image" type="text" class="modal-input" value="${esc(effective.img || "")}"></label>
          </div>
          <label class="field-col"><span>${esc(t("qNote"))}</span>
            <input id="qedit_note" type="text" class="modal-input" placeholder="${esc(t("qNote"))}"></label>
          <div class="admin-actions" style="gap:8px;flex-wrap:wrap">
            <button class="btn btn-primary btn-sm" data-act="admin-q-submit">${ico("pencil", "ico")} ${esc(t("qSubmitCorrection"))}</button>
            <button class="btn btn-ghost btn-sm" data-act="admin-q-noverify">${ico("check", "ico")} ${esc(t("qNoChange"))}</button>
            <button class="btn btn-ghost btn-sm" data-act="admin-q-needs">${ico("flag", "ico")} ${esc(t("qNeedsCorrection"))}</button>
          </div>
        </div>
      </div>

      <div class="admin-block">
        <div class="admin-block-head"><h2>${esc(t("qMaterialTitle"))}</h2>${qMatChip(rev.material_status)}</div>
        ${approvedMat && approvedMat.l ? `<div class="tiny muted">${esc(t("qApprovedVersion"))}: <b>${esc(approvedMat.l)}${approvedMat.b ? " / " + esc(approvedMat.b) : ""}</b>${approvedMat.a ? " · " + esc(t("qMaterialArticle")) + " " + esc(approvedMat.a) : ""}</div>` : ""}
        ${suggested.l ? `<div class="tiny muted">${esc(t("qMaterialSuggested"))}: <b>${esc(suggested.l)}${suggested.b ? " / " + esc(suggested.b) : ""}</b></div>` : ""}
        <div class="row" style="gap:10px;flex-wrap:wrap;margin-top:8px">
          <label class="field-col" style="flex:1;min-width:120px"><span>${esc(t("qMaterialLesson"))}</span>
            <input id="qmat_lesson" type="text" class="modal-input" value="${esc((approvedMat && approvedMat.l) || suggested.l || "")}"></label>
          <label class="field-col" style="flex:1;min-width:120px"><span>${esc(t("qMaterialBlock"))}</span>
            <input id="qmat_block" type="text" class="modal-input" value="${esc((approvedMat && approvedMat.b) || suggested.b || "")}"></label>
          <label class="field-col" style="flex:1;min-width:100px"><span>${esc(t("qMaterialArticle"))}</span>
            <input id="qmat_article" type="text" class="modal-input" value="${esc((approvedMat && approvedMat.a) || suggested.a || "")}"></label>
        </div>
        <label class="field-col"><span>${esc(t("qNote"))}</span>
          <input id="qmat_note" type="text" class="modal-input"></label>
        <div class="admin-actions" style="gap:8px;flex-wrap:wrap">
          <button class="btn btn-primary btn-sm" data-act="admin-q-mat-approve">${ico("check", "ico")} ${esc(t("qMaterialApprove"))}</button>
          <button class="btn btn-danger btn-sm" data-act="admin-q-mat-reject">${ico("x", "ico")} ${esc(t("qMaterialReject"))}</button>
        </div>
      </div>

      <div class="admin-block">
        <div class="admin-block-head"><h2>${esc(t("qAudit"))}</h2></div>
        <div class="q-audit">${eventsHtml}</div>
      </div>
    </div>`;
  }

  async function adminQuestionSubmitHandler() {
    if (adminQuestionBusy || !adminQuestionId) return;
    const val = (id) => (document.getElementById(id) || {}).value || "";
    const options = [0, 1, 2, 3].map((i) => val("qedit_o" + i).trim());
    const answer = (document.querySelector('input[name="qedit_answer"]:checked') || {}).value;
    const base = (adminQuestionBankArr || []).filter((x) => x.id === adminQuestionId)[0] || {};
    const fields = {
      question: val("qedit_text").trim(),
      options: options.filter(Boolean),
      answer: answer != null ? Number(answer) : base.a,
      topic: val("qedit_topic") || base.t,
      image: val("qedit_image").trim()
    };
    const before = { question: base.q, options: base.o, answer: base.a, topic: base.t, image: base.img || null };
    const after = Object.assign({}, before, { question: fields.question, options: fields.options, answer: fields.answer, topic: fields.topic, image: fields.image || null });
    if (!fields.question || fields.options.length < 2) { toast.warning(t("faqNeedRw")); return; }
    adminQuestionBusy = true;
    try {
      await window.INZIRA_SYNC.adminQuestionSubmit({
        p_question_id: adminQuestionId, p_fields: fields, p_before: before, p_after: after,
        p_status: "pending", p_note: val("qedit_note") || null
      });
      toast.success(t("qToastSubmitted"));
      await loadAdminQuestions();
      await loadAdminQuestionEvents();
    } catch (e) { toast.error(t("payErr")); }
    adminQuestionBusy = false;
    if (current === "admin") renderAdmin();
  }

  async function adminQuestionDecideHandler(correctionId, approve) {
    if (adminQuestionBusy || !correctionId) return;
    adminQuestionBusy = true;
    try {
      await window.INZIRA_SYNC.adminQuestionCorrectionDecide(correctionId, approve, null);
      toast.success(t("qToastDecided"));
      await loadAdminQuestions();
      await loadAdminQuestionEvents();
    } catch (e) { toast.error(t("payErr")); }
    adminQuestionBusy = false;
    if (current === "admin") renderAdmin();
  }

  async function adminQuestionReviewSetHandler(status) {
    if (adminQuestionBusy || !adminQuestionId) return;
    adminQuestionBusy = true;
    try {
      await window.INZIRA_SYNC.adminQuestionReviewSet(adminQuestionId, status, null);
      toast.success(t("qToastDecided"));
      await loadAdminQuestions();
      await loadAdminQuestionEvents();
    } catch (e) { toast.error(t("payErr")); }
    adminQuestionBusy = false;
    if (current === "admin") renderAdmin();
  }

  async function adminQuestionHideHandler(hide) {
    if (adminQuestionBusy || !adminQuestionId) return;
    adminQuestionBusy = true;
    try {
      await window.INZIRA_SYNC.adminQuestionHide(adminQuestionId, hide);
      toast.success(t("qToastDecided"));
      await loadAdminQuestions();
      await loadAdminQuestionEvents();
    } catch (e) { toast.error(t("payErr")); }
    adminQuestionBusy = false;
    if (current === "admin") renderAdmin();
  }

  async function adminMaterialDecideHandler(approve) {    if (adminQuestionBusy || !adminQuestionId) return;
    const val = (id) => (document.getElementById(id) || {}).value || "";
    const lesson = val("qmat_lesson").trim();
    if (approve && !lesson) { toast.warning(t("qMaterialLesson")); return; }
    adminQuestionBusy = true;
    try {
      await window.INZIRA_SYNC.adminMaterialDecide({
        p_question_id: adminQuestionId, p_approve: !!approve,
        p_lesson: lesson || null, p_block: val("qmat_block").trim() || null,
        p_article: val("qmat_article").trim() || null, p_note: val("qmat_note").trim() || null
      });
      toast.success(t("qToastDecided"));
      await loadAdminQuestions();
      await loadAdminQuestionEvents();
    } catch (e) { toast.error(t("payErr")); }
    adminQuestionBusy = false;
    if (current === "admin") renderAdmin();
  }

  async function adminToggleMaterialsHandler() {
    if (adminQuestionBusy) return;
    const on = !(adminQuestionData && adminQuestionData.materialsEnabled);
    adminQuestionBusy = true;
    try {
      await window.INZIRA_SYNC.adminLearningMaterialsSet(on);
      if (adminQuestionData) adminQuestionData.materialsEnabled = on;
      toast.success(t("qToastSetting"));
      await refreshCorrections();
    } catch (e) { toast.error(t("payErr")); }
    adminQuestionBusy = false;
    if (current === "admin") renderAdmin();
  }

  async function loadAdminQuestionEvents() {
    if (!cloudReady() || !adminQuestionId) { adminQuestionEvents = []; return; }
    try { adminQuestionEvents = (await window.INZIRA_SYNC.adminQuestionEvents(adminQuestionId, 50)) || []; }
    catch (e) { adminQuestionEvents = []; }
  }

  function applyAdminQFilters() {
    const search = (document.getElementById("adminQSearch") || {}).value;
    const topic = (document.getElementById("adminQTopic") || {}).value || "all";
    const status = (document.getElementById("adminQStatus") || {}).value || "all";
    adminQSearch = search || "";
    adminQTopicFilter = topic;
    adminQStatusFilter = status;
    const q = String(search || "").trim().toLowerCase();
    let vis = 0;
    document.querySelectorAll("#adminQTable .q-row").forEach((row) => {
      const ok =
        (!q || (row.dataset.search || "").includes(q)) &&
        (topic === "all" || row.dataset.qtopic === topic) &&
        (status === "all" ||
          (status === "suspect" ? row.dataset.suspect === "1" : row.dataset.qstatus === status));
      row.hidden = !ok;
      if (ok) vis++;
    });
    const empty = document.getElementById("adminQNoMatch");
    if (empty) empty.hidden = vis > 0;
  }

  function renderAdminReferrals() {
    if (!cloudReady()) return "";
    const d = adminReferralData;
    const head = `<div class="admin-block-head"><h2>${esc(t("adminRefTitle"))}</h2>
      <div class="admin-actions">
        ${d ? `<button class="btn btn-sm ${d.enabled ? "btn-primary" : "btn-ghost"}" data-act="admin-ref-toggle-master" ${adminReferralBusy ? "disabled" : ""}>${ico(d.enabled ? "circle-check" : "circle-x", "ico")} ${esc(d.enabled ? t("adminRefMasterOn") : t("adminRefMasterOff"))}</button>
        <button class="btn btn-sm ${d.trialsEnabled ? "btn-primary" : "btn-ghost"}" data-act="admin-ref-toggle-trials" ${adminReferralBusy ? "disabled" : ""}>${ico(d.trialsEnabled ? "clock" : "x", "ico")} ${esc(d.trialsEnabled ? t("adminRefTrialsOn") : t("adminRefTrialsOff"))}</button>` : ""}
      </div></div>`;
    if (!d) {
      return `<div class="admin-block">${head}
        <div class="tiny muted" style="margin-bottom:10px">${esc(t("adminRefHint"))}</div>
        ${adminReferralError
          ? adminNote(t("refLoadErr"), true) + `<div class="admin-actions" style="margin-top:10px"><button class="btn btn-ghost btn-sm" data-act="admin-ref-retry">${ico("refresh-cw", "ico")} ${esc(t("refLoad"))}</button></div>`
          : adminLoadingCard()}
      </div>`;
    }
    const st = d.stats || {};
    const rows = d.recent || [];
    const recent = rows.length ? rows.map((r) => {
      const done = r.status === "qualified";
      return `<div class="admin-recent-row">
        <div style="flex:1;min-width:0"><b>${esc(r.referrer || "—")} → ${esc(r.referred || "—")}</b><small>${esc(shortTime(msOf(r.createdAt))) || "—"}</small></div>
        <span class="pchip ${done ? "ok" : "wait"}">${esc(t(done ? "adminRefStatusQualified" : "adminRefStatusPending"))}</span>
      </div>`;
    }).join("") : `<div class="tiny muted">${esc(t("adminRefNoRecent"))}</div>`;
    const warn = !d.enabled ? t("adminRefMasterOff") : !d.trialsEnabled ? t("adminRefTrialsOff") : "";
    return `<div class="admin-block" id="adminRefBlock">
      ${head}
      <div class="tiny muted" style="margin-bottom:10px">${esc(t("adminRefHint"))}</div>
      ${warn ? adminNote(warn + " — " + t("adminRefOffWarn"), true) : ""}
      <div class="admin-kpis" style="margin-top:10px">
        ${kpiCard("user-plus", Number(st.pending) || 0, t("adminRefKpiPending"), null, "")}
        ${kpiCard("circle-check", Number(st.qualified) || 0, t("adminRefKpiQualified"), null, "brand")}
        ${kpiCard("clock", Number(st.trialsActive) || 0, t("adminRefKpiActive"), null, Number(st.trialsActive) ? "warn" : "")}
        ${kpiCard("layers", Number(st.bankedMinutes) || 0, t("adminRefKpiBanked"), "/ " + (Number(d.maxBankedMinutes) || 0) + " " + t("refMinUnit"), "")}
        ${kpiCard("credit-card", Number(st.creditedMinutes) || 0, t("adminRefKpiCredited"), null, "accent")}
        ${kpiCard("gauge", Number(st.trialMinutes) || 0, t("adminRefKpiTrialMin"), null, "")}
      </div>
      <div class="tiny muted" style="margin-top:10px">${esc(t("adminRefReward"))}: ${esc(String(Number(d.rewardMinutes) || 0))} ${esc(t("refMinUnit"))} · ${esc(t("adminRefCap"))}: ${esc(String(Number(d.maxBankedMinutes) || 0))} ${esc(t("refMinUnit"))} (${esc(String(Number(d.maxBankedPasses) || 0))}) · ${esc(t("adminRefAge"))}: ${esc(String(Number(d.redeemMaxAgeDays) || 0))}</div>
      <div class="admin-block-head" style="margin:14px 0 4px"><h2>${esc(t("adminRefRecent"))}</h2></div>
      <div class="admin-recent-list">${recent}</div>
    </div>`;
  }

  async function adminReferralToggleHandler(which) {
    if (adminReferralBusy) return;
    const d = adminReferralData;
    if (!d) return;
    const isMaster = which === "master";
    const next = isMaster ? !d.enabled : !d.trialsEnabled;
    if (!next) {
      const ok = await confirmDialog({
        title: t("adminRefConfirmOffTitle"),
        message: t("adminRefOffWarn") + " " + t("adminRefConfirmOffMsg"),
        confirmText: t(isMaster ? "adminRefToggleMaster" : "adminRefToggleTrials"),
        cancelText: t("cancel"), danger: true
      });
      if (!ok) return;
    }
    adminReferralBusy = true;
    if (current === "admin") renderAdmin();
    try {
      await window.INZIRA_SYNC.adminReferralsSet(isMaster ? next : null, isMaster ? null : next);
      adminReferralData = await window.INZIRA_SYNC.referralAdminState();
      toast.success(t("adminRefToastSaved"));
      // Apply a kill switch to this device's own session immediately too.
      refreshEntitlement().catch(() => {});
    } catch (e) { toast.error(t("adminRefToastErr")); }
    adminReferralBusy = false;
    if (current === "admin") renderAdmin();
  }

  function renderAdminSystem() {
    if (adminCacheKeys === null) {
      loadAdminSystem().then(() => { if (current === "admin" && adminTab === "system") renderAdmin(); });
    }
    const u = authUser();
    const cache = adminCacheKeys === null ? "…" : (adminCacheKeys.length ? adminCacheKeys.join(", ") : t("adminNotLoaded"));
    const rows = [
      [t("adminVersion"), (window.INZIRA_BANK && window.INZIRA_BANK.version) || "—"],
      [t("adminUpdated"), (window.INZIRA_BANK && window.INZIRA_BANK.updated) || "—"],
      [t("adminCache"), cache],
      [t("adminStorage"), adminStorage === null ? "…" : fmtBytes(adminStorage)],
      [t("adminCloud"), cloudReady() ? t("adminDataLive") : t("adminDataLocal")],
      [t("adminOnline"), navigator.onLine ? t("adminLive") : t("adminOffline")],
      [t("adminSignedIn"), u ? (u.name || u.email || u.phone || "—") : t("notSignedIn")],
      [t("adminRole"), isAdmin() ? "admin" : "—"],
      [t("adminLastRefresh"), adminLastLoaded ? shortTime(adminLastLoaded) : t("adminNotLoaded")]
    ];
    return `<div class="admin-stack">
      <div class="admin-block">
        <div class="admin-block-head">
          <h2>${esc(t("adminSystemTitle"))}</h2>
          <div class="admin-actions">
            <button class="btn btn-ghost btn-sm" data-act="admin-refresh">${ico("refresh-cw", "ico")} ${esc(t("adminRefresh"))}</button>
            <button class="btn btn-ghost btn-sm" data-act="check-updates">${ico("rotate-ccw", "ico")} ${esc(t("checkUpdates"))}</button>
          </div>
        </div>
        <div class="admin-kv">${rows.map(([k, v]) => `<div class="admin-kv-row"><span>${esc(k)}</span><b>${esc(String(v))}</b></div>`).join("")}</div>
      </div>
      ${renderAdminReferrals()}
      ${adminNote(t("adminSecurityNote"))}
      ${adminNote(t("adminNeedsNote"))}
    </div>`;
  }

  function schoolStatusOptions(selected) {
    return ["pilot", "active", "suspended", "expired"].map((s) =>
      `<option value="${s}" ${selected === s ? "selected" : ""}>${esc(schoolStatusLabel(s))}</option>`).join("");
  }
  function memberRoleOptions(selected) {
    return [["owner", "adminRoleOwner"], ["instructor", "adminRoleInstructor"]].map(([v, k]) =>
      `<option value="${v}" ${selected === v ? "selected" : ""}>${esc(t(k))}</option>`).join("");
  }
  function reviewStatusOptions(selected) {
    return [["pending", "adminReviewPending"], ["published", "adminReviewPublished"], ["hidden", "adminReviewHidden"]].map(([v, k]) =>
      `<option value="${v}" ${selected === v ? "selected" : ""}>${esc(t(k))}</option>`).join("");
  }
  function userOptions(selected) {
    const list = adminProfiles || [];
    if (!list.length) return `<option value="">—</option>`;
    return list.map((p) => {
      const label = (p.name || p.phone || String(p.id).slice(0, 8)) + (p.phone ? " · " + p.phone : "");
      return `<option value="${esc(p.id)}" ${selected === p.id ? "selected" : ""}>${esc(label)}</option>`;
    }).join("");
  }
  function memberStatusChip(status) {
    const cls = status === "active" ? "ok" : "no";
    return `<span class="pchip ${cls}">${esc(status === "active" ? t("adminStatusActive") : t("adminMemberRevoke"))}</span>`;
  }
  function reviewStatusChip(status) {
    const cls = status === "published" ? "ok" : status === "hidden" ? "no" : "wait";
    const key = { pending: "adminReviewPending", published: "adminReviewPublished", hidden: "adminReviewHidden" }[status] || "adminReviewPending";
    return `<span class="pchip ${cls}">${esc(t(key))}</span>`;
  }

  function renderAdminSchoolCreateForm() {
    return `<div class="admin-block" style="margin-bottom:12px">
      <div class="admin-block-head"><h2>${esc(t("adminSchoolNew"))}</h2></div>
      <div class="admin-toolbar">
        <label class="field-col" style="flex:1;min-width:140px"><span>${esc(t("adminSchoolCode"))}</span><input id="ns_code" type="text" autocapitalize="characters" placeholder="KIGALI01"></label>
        <label class="field-col" style="flex:2;min-width:180px"><span>${esc(t("adminName"))}</span><input id="ns_name" type="text" placeholder=""></label>
        <label class="field-col" style="flex:1;min-width:160px"><span>${esc(t("adminRoleOwner"))}</span><select id="ns_owner">${userOptions(null)}</select></label>
      </div>
      <div class="admin-toolbar">
        <label class="field-col" style="flex:1;min-width:150px"><span>${esc(t("adminSchoolContacts"))}</span><input id="ns_contact_name" type="text"></label>
        <label class="field-col" style="flex:1;min-width:150px"><span>${esc(t("adminPhone"))}</span><input id="ns_contact_phone" type="text"></label>
        <label class="field-col" style="flex:1;min-width:120px"><span>${esc(t("adminStatus"))}</span><select id="ns_status">${schoolStatusOptions("pilot")}</select></label>
        <label class="field-col" style="flex:1;min-width:100px"><span>${esc(t("adminSchoolSeats"))}</span><input id="ns_seats" type="number" min="0" value="0"></label>
      </div>
      <div class="admin-toolbar">
        <label class="field-col" style="flex:1;min-width:140px"><span>${esc(t("adminSchoolStarts"))}</span><input id="ns_starts" type="date"></label>
        <label class="field-col" style="flex:1;min-width:140px"><span>${esc(t("adminExpires"))}</span><input id="ns_expires" type="date"></label>
      </div>
      <label class="field-col"><span>${esc(t("adminSchoolNotes"))}</span><input id="ns_notes" type="text"></label>
      <div class="admin-actions">
        <button class="btn btn-primary btn-sm" data-admin-school-create ${adminSchoolBusy ? "disabled" : ""}>${ico("check", "ico")} ${esc(t("adminSchoolSave"))}</button>
        <button class="btn btn-ghost btn-sm" data-admin-school-cancel>${esc(t("adminCancel"))}</button>
      </div>
    </div>`;
  }

  function renderAdminSchools() {
    if (!cloudReady()) return adminNote(t("adminOfflineNote"), true);
    if (adminSchools === null) return adminLoadingCard();
    if (adminSchoolsError) return adminNote(t("adminDirectoryLocked"), true);
    // Work queue first: schools waiting for payment approval come to the top.
    const list = (adminSchools || []).slice().sort((a, b) =>
      (Number(b.pendingPayments) || 0) - (Number(a.pendingPayments) || 0) ||
      String(a.name || "").localeCompare(String(b.name || "")));
    const pending = list.reduce((n, s) => n + (Number(s.pendingPayments) || 0), 0);
    const active = list.filter((s) => s.status === "active").length;
    const seats = list.reduce((n, s) => n + (Number(s.seats) || 0), 0);
    const rows = list.length ? list.map((s) => {
      const sp = Number(s.pendingPayments) || 0;
      return `
      <div class="admin-trow school${sp ? " has-pending" : ""}" data-admin-school-open="${esc(s.id)}" data-search="${esc([s.code, s.name, s.status, s.contactName, s.contactPhone].join(" ").toLowerCase())}">
        <div class="acell" data-l="${esc(t("adminName"))}"><b>${esc(s.name || "—")}</b><small>${esc(s.code || "")}</small></div>
        <div class="acell" data-l="${esc(t("adminStatus"))}">${schoolStatusChip(s.status)}</div>
        <div class="acell" data-l="${esc(t("adminSchoolSeats"))}"><b>${Number(s.seats) || 0}</b></div>
        <div class="acell" data-l="${esc(t("adminSchoolMembers"))}"><b>${Number(s.staff) || 0}</b></div>
        <div class="acell" data-l="${esc(t("adminPayments"))}">${sp ? `<span class="pchip wait">${ico("credit-card", "ico")} ${sp}</span>` : `<span class="tiny muted">0</span>`}</div>
        <div class="acell" data-l="${esc(t("adminReviewCreate"))}"><b>${Number(s.reviews) || 0}</b></div>
        <div class="acell" data-l="${esc(t("adminExpires"))}">${esc(schoolDate(s.expiresAt || s.expires_at))}</div>
        <div class="acell aacts">${ico("chevron-right", "ico")}</div>
      </div>`;
    }).join("") : adminEmptyState("map", t("adminSchoolNoData"));

    return `<div class="admin-stack">
      <div class="admin-kpis">
        ${kpiCard("map", list.length, t("adminKpiSchools"), null, "brand")}
        ${kpiCard("check", active, t("adminStatusActive"), null, "")}
        ${kpiCard("credit-card", pending, t("adminKpiSchoolPending"), null, pending ? "warn" : "")}
        ${kpiCard("target", seats, t("adminKpiSeats"), null, "accent")}
      </div>
      <div class="admin-block">
        <div class="admin-block-head">
          <h2>${esc(t("adminSchools"))}</h2>
          <div class="admin-actions">
            <button class="btn btn-ghost btn-sm" data-act="admin-export-schools">${ico("arrow-right", "ico")} ${esc(t("adminExportSchools"))}</button>
            <button class="btn btn-primary btn-sm" data-admin-school-new>${ico("flag", "ico")} ${esc(t("adminSchoolNew"))}</button>
          </div>
        </div>
        ${adminSchoolNew ? renderAdminSchoolCreateForm() : ""}
        <div class="admin-toolbar">
          <label class="admin-search">${ico("search", "ico")}<input id="adminSchoolSearch" type="search" aria-label="${esc(t("adminSearchSchools"))}" placeholder="${esc(t("adminSearchSchools"))}"></label>
        </div>
        <div class="admin-table">
          <div class="admin-thead school">
            <span>${esc(t("adminName"))}</span><span>${esc(t("adminStatus"))}</span><span>${esc(t("adminSchoolSeats"))}</span>
            <span>${esc(t("adminSchoolMembers"))}</span><span>${esc(t("adminPayments"))}</span><span>${esc(t("adminReviewCreate"))}</span>
            <span>${esc(t("adminExpires"))}</span><span></span>
          </div>
          ${rows}
          <div class="admin-no-match hide" id="adminSchoolNoMatch">${esc(t("adminNoMatch"))}</div>
        </div>
        <div style="margin-top:14px">${adminNote(t("adminSchoolBridgeNote"))}</div>
      </div>
    </div>`;
  }

  function renderAdminSchoolDetail() {
    if (!cloudReady()) return adminNote(t("adminOfflineNote"), true);
    const back = `<button class="back-link" data-admin-school-back>${ico("arrow-left", "ico")} ${esc(t("back"))}</button>`;
    if (adminSchoolError) return `<div class="admin-stack">${back}${adminNote(t("adminDirectoryLocked"), true)}</div>`;
    if (!adminSchool) return `<div class="admin-stack">${back}${adminLoadingCard()}</div>`;

    const s = adminSchool.school || {};
    const members = adminSchool.members || [];
    const payments = adminSchool.payments || [];
    const reviews = adminSchool.reviews || [];

    const memberRows = members.length ? members.map((m) => `
      <div class="admin-trow members" data-search="${esc([m.name, m.phone, m.role, m.status].join(" ").toLowerCase())}">
        <div class="acell" data-l="${esc(t("adminName"))}"><b>${esc(m.name || "—")}</b><small>${esc(m.phone || "")}</small></div>
        <div class="acell" data-l="${esc(t("adminMemberRole"))}">${esc(m.role === "owner" ? t("adminRoleOwner") : t("adminRoleInstructor"))}</div>
        <div class="acell" data-l="${esc(t("adminStatus"))}">${memberStatusChip(m.status)}</div>
        <div class="acell aacts">${m.status === "active" ? `<button class="btn btn-danger btn-sm" data-admin-member-revoke="${esc(m.id)}" ${adminSchoolBusy ? "disabled" : ""}>${esc(t("adminMemberRevoke"))}</button>` : ""}</div>
      </div>`).join("") : adminEmptyState("user", t("adminSchoolNoData"));

    const paymentRows = payments.length ? payments.map((p) => `
      <div class="admin-trow payments" data-search="${esc([p.ref, p.txn, p.method, p.status].join(" ").toLowerCase())}">
        <div class="acell" data-l="${esc(t("adminAmount"))}"><b>${money(p.amount)} Frw</b><small>${esc(t("adminPaySeats"))}: ${Number(p.seats) || 0}</small></div>
        <div class="acell" data-l="${esc(t("adminPayMethod"))}">${esc(p.method || "")}<small>${esc(p.ref || "")}${p.txn ? " · " + esc(p.txn) : ""}</small></div>
        <div class="acell" data-l="${esc(t("adminDate"))}">${esc(schoolDate(p.created_at))}${p.expires_at ? `<small>${esc(t("adminExpires"))}: ${esc(schoolDate(p.expires_at))}</small>` : ""}</div>
        <div class="acell" data-l="${esc(t("adminStatus"))}">${statusChip(p.status)}</div>
        <div class="acell aacts">${p.status === "pending" ? `
          <button class="btn btn-primary btn-sm" data-admin-pay-approve="${esc(p.id)}" ${adminSchoolBusy ? "disabled" : ""}>${esc(t("adminApprove"))}</button>
          <button class="btn btn-danger btn-sm" data-admin-pay-reject="${esc(p.id)}" ${adminSchoolBusy ? "disabled" : ""}>${esc(t("adminReject"))}</button>` : ""}</div>
      </div>`).join("") : adminEmptyState("credit-card", t("adminEmpty"));

    const reviewRows = reviews.length ? reviews.map((r) => `
      <div class="admin-trow reviews" data-search="${esc([r.body, r.status, r.review_period].join(" ").toLowerCase())}">
        <div class="acell" data-l="${esc(t("adminReviewRating"))}"><b>${Number(r.rating) || 0}/5</b><small>${esc(r.review_period || "")}</small></div>
        <div class="acell" data-l="${esc(t("adminReviewBody"))}"><b>${esc((r.body || "").slice(0, 90))}</b><small>${r.publish_name ? esc(t("adminReviewPublishName")) : ""}</small></div>
        <div class="acell" data-l="${esc(t("adminStatus"))}">${reviewStatusChip(r.status)}</div>
        <div class="acell aacts">
          ${r.status !== "published" ? `<button class="btn btn-primary btn-sm" data-admin-review-status="published" data-review-id="${esc(r.id)}" ${adminSchoolBusy ? "disabled" : ""}>${esc(t("adminReviewPublish"))}</button>` : ""}
          ${r.status !== "hidden" ? `<button class="btn btn-danger btn-sm" data-admin-review-status="hidden" data-review-id="${esc(r.id)}" ${adminSchoolBusy ? "disabled" : ""}>${esc(t("adminReviewHide"))}</button>` : ""}
        </div>
      </div>`).join("") : adminEmptyState("trophy", t("adminEmpty"));

    return `<div class="admin-stack">
      ${back}
      <div class="admin-head">
        <div class="admin-head-main">
          <div class="eyebrow admin-eyebrow">${ico("map", "ico")} ${esc(s.code || "")}</div>
          <h1>${esc(s.name || "—")}</h1>
          <p>${schoolStatusChip(s.status)} · ${esc(t("adminSchoolSeats"))}: ${Number(s.seats) || 0} · ${esc(t("adminExpires"))}: ${esc(schoolDate(s.expiresAt || s.expires_at))}</p>
        </div>
      </div>

      <div class="admin-block">
        <div class="admin-block-head"><h2>${esc(t("adminSchoolProfile"))}</h2></div>
        <div class="admin-toolbar">
          <label class="field-col" style="flex:2;min-width:170px"><span>${esc(t("adminName"))}</span><input id="s_name" type="text" value="${esc(s.name || "")}"></label>
          <label class="field-col" style="flex:1;min-width:140px"><span>${esc(t("adminSchoolContacts"))}</span><input id="s_contact_name" type="text" value="${esc(s.contact_name || "")}"></label>
          <label class="field-col" style="flex:1;min-width:140px"><span>${esc(t("adminPhone"))}</span><input id="s_contact_phone" type="text" value="${esc(s.contact_phone || "")}"></label>
          <label class="field-col" style="flex:1;min-width:120px"><span>${esc(t("adminStatus"))}</span><select id="s_status">${schoolStatusOptions(s.status)}</select></label>
          <label class="field-col" style="flex:1;min-width:100px"><span>${esc(t("adminSchoolSeats"))}</span><input id="s_seats" type="number" min="0" value="${Number(s.seats) || 0}"></label>
          <label class="field-col" style="flex:1;min-width:140px"><span>${esc(t("adminExpires"))}</span><input id="s_expires" type="date" value="${s.expires_at ? esc(String(s.expires_at).slice(0, 10)) : ""}"></label>
        </div>
        <label class="field-col"><span>${esc(t("adminSchoolNotes"))}</span><input id="s_notes" type="text" value="${esc(s.notes || "")}"></label>
        <div class="admin-actions">
          <button class="btn btn-primary btn-sm" data-admin-school-save="${esc(s.id)}" ${adminSchoolBusy ? "disabled" : ""}>${ico("check", "ico")} ${esc(t("adminSchoolSave"))}</button>
          <button class="btn btn-ghost btn-sm" data-act="admin-export-school-members">${ico("arrow-right", "ico")} ${esc(t("adminSchoolMembers"))}</button>
        </div>
        <div style="margin-top:12px">${adminNote(t("adminSchoolBridgeNote"))}</div>
      </div>

      <div class="admin-block">
        <div class="admin-block-head"><h2>${esc(t("adminSchoolPayments"))}</h2><button class="btn btn-ghost btn-sm" data-act="admin-export-school-payments">${ico("arrow-right", "ico")} ${esc(t("adminExportSchoolPayments"))}</button></div>
        <div class="admin-table">
          <div class="admin-thead payments">
            <span>${esc(t("adminAmount"))}</span><span>${esc(t("adminPayMethod"))}</span><span>${esc(t("adminDate"))}</span><span>${esc(t("adminStatus"))}</span><span></span>
          </div>
          ${paymentRows}
        </div>
        <div class="admin-toolbar" style="margin-top:12px">
          <label class="field-col" style="flex:1;min-width:100px"><span>${esc(t("adminPaySeats"))}</span><input id="pay_seats" type="number" min="0" value="30"></label>
          <label class="field-col" style="flex:1;min-width:110px"><span>${esc(t("adminAmount"))}</span><input id="pay_amount" type="number" min="1" value="0"></label>
          <label class="field-col" style="flex:1;min-width:100px"><span>${esc(t("adminPayMethod"))}</span><select id="pay_method"><option value="momo">MoMo</option><option value="bank">Bank</option><option value="cash">Cash</option><option value="other">Other</option></select></label>
          <label class="field-col" style="flex:1;min-width:120px"><span>${esc(t("adminPayRef"))}</span><input id="pay_ref" type="text"></label>
          <label class="field-col" style="flex:1;min-width:120px"><span>FT Id</span><input id="pay_txn" type="text"></label>
        </div>
        <div class="admin-toolbar">
          <label class="field-col" style="flex:1;min-width:140px"><span>${esc(t("adminSchoolStarts"))}</span><input id="pay_starts" type="date"></label>
          <label class="field-col" style="flex:1;min-width:140px"><span>${esc(t("adminExpires"))}</span><input id="pay_expires" type="date"></label>
          <label class="field-col" style="flex:2;min-width:180px"><span>${esc(t("adminSchoolNotes"))}</span><input id="pay_note" type="text"></label>
          <button class="btn btn-primary btn-sm" data-admin-pay-create="${esc(s.id)}" ${adminSchoolBusy ? "disabled" : ""}>${ico("credit-card", "ico")} ${esc(t("adminPayCreate"))}</button>
        </div>
      </div>

      <div class="admin-block">
        <div class="admin-block-head"><h2>${esc(t("adminSchoolMembers"))}</h2><span class="tiny muted">${esc(t("adminMemberOnlyStaff"))}</span></div>
        <div class="admin-table">
          <div class="admin-thead members">
            <span>${esc(t("adminName"))}</span><span>${esc(t("adminMemberRole"))}</span><span>${esc(t("adminStatus"))}</span><span></span>
          </div>
          ${memberRows}
        </div>
        <div class="admin-toolbar" style="margin-top:12px">
          <label class="field-col" style="flex:2;min-width:180px"><span>${esc(t("adminMemberChoose"))}</span><select id="m_user">${userOptions(null)}</select></label>
          <label class="field-col" style="flex:1;min-width:120px"><span>${esc(t("adminMemberRole"))}</span><select id="m_role">${memberRoleOptions("instructor")}</select></label>
          <label class="field-col" style="flex:1;min-width:110px"><span>${esc(t("adminStatus"))}</span><select id="m_status"><option value="active" selected>${esc(t("adminStatusActive"))}</option><option value="revoked">${esc(t("adminMemberRevoke"))}</option></select></label>
          <label class="field-col" style="flex:1;min-width:90px"><span>${esc(t("adminMemberSeat"))}</span><input id="m_seat" type="number" min="0"></label>
          <button class="btn btn-primary btn-sm" data-admin-member-save="${esc(s.id)}" ${adminSchoolBusy ? "disabled" : ""}>${ico("check", "ico")} ${esc(t("adminMemberAdd"))}</button>
        </div>
      </div>

      <div class="admin-block">
        <div class="admin-block-head"><h2>${esc(t("adminSchoolReviews"))}</h2><button class="btn btn-ghost btn-sm" data-act="admin-export-school-reviews">${ico("arrow-right", "ico")} ${esc(t("adminExportSchoolReviews"))}</button></div>
        <div class="admin-table">
          <div class="admin-thead reviews">
            <span>${esc(t("adminReviewRating"))}</span><span>${esc(t("adminReviewBody"))}</span><span>${esc(t("adminStatus"))}</span><span></span>
          </div>
          ${reviewRows}
        </div>
        <div class="admin-toolbar" style="margin-top:12px">
          <label class="field-col" style="flex:1;min-width:110px"><span>${esc(t("adminReviewRating"))}</span><input id="rev_rating" type="number" min="1" max="5" value="5"></label>
          <label class="field-col" style="flex:3;min-width:200px"><span>${esc(t("adminReviewBody"))}</span><input id="rev_body" type="text"></label>
          <label class="field-col" style="flex:1;min-width:120px"><span>${esc(t("adminReviewPeriod"))}</span><input id="rev_period" type="text" placeholder="2026-12"></label>
          <label class="field-col" style="flex:1;min-width:120px"><span>${esc(t("adminStatus"))}</span><select id="rev_status">${reviewStatusOptions("pending")}</select></label>
          <label class="field-col" style="flex:0 0 auto;min-width:auto"><span>${esc(t("adminReviewPublishName"))}</span><input id="rev_publish" type="checkbox"></label>
          <button class="btn btn-primary btn-sm" data-admin-review-create="${esc(s.id)}" ${adminSchoolBusy ? "disabled" : ""}>${ico("trophy", "ico")} ${esc(t("adminReviewCreate"))}</button>
        </div>
      </div>
    </div>`;
  }

  function val(id) {
    const el = $("#" + id);
    return el ? String(el.value || "").trim() : "";
  }
  function num(id) {
    const n = Number(val(id));
    return isNaN(n) ? 0 : n;
  }
  async function adminAfterSchoolChange(msg) {
    adminSchoolBusy = false;
    adminSchools = null;
    await loadAdminSchools(true);
    if (adminSchoolId) {
      adminSchool = null;
      await loadAdminSchool(adminSchoolId);
    }
    renderAdmin();
    toast.success(msg);
  }
  async function adminSchoolCreate() {
    if (adminSchoolBusy) return;
    const row = {
      p_code: val("ns_code").toUpperCase(),
      p_name: val("ns_name"),
      p_owner_user_id: val("ns_owner") || null,
      p_contact_name: val("ns_contact_name") || null,
      p_contact_phone: val("ns_contact_phone") || null,
      p_status: val("ns_status") || "pilot",
      p_seats: num("ns_seats"),
      p_starts_at: dateToIso(val("ns_starts")),
      p_expires_at: dateToIso(val("ns_expires")),
      p_notes: val("ns_notes") || null
    };
    if (!row.p_code || !row.p_name) { toast.warning(t("invalidCode")); return; }
    adminSchoolBusy = true;
    renderAdmin();
    try {
      await window.INZIRA_SYNC.adminCreateSchool(row);
      adminSchoolNew = false;
      await adminAfterSchoolChange(t("adminSchoolCreated"));
    } catch (e) { toast.error(t("payErr")); }
    adminSchoolBusy = false;
  }
  async function adminSchoolSave(id) {
    if (adminSchoolBusy) return;
    const row = {
      p_school_id: id,
      p_name: val("s_name"),
      p_contact_name: val("s_contact_name") || null,
      p_contact_phone: val("s_contact_phone") || null,
      p_status: val("s_status"),
      p_seats: num("s_seats"),
      p_expires_at: dateToIso(val("s_expires")),
      p_notes: val("s_notes") || null
    };
    adminSchoolBusy = true;
    renderAdmin();
    try {
      await window.INZIRA_SYNC.adminUpdateSchool(row);
      await adminAfterSchoolChange(t("adminSchoolUpdated"));
    } catch (e) { toast.error(t("payErr")); }
    adminSchoolBusy = false;
  }
  async function adminMemberSave(schoolId) {
    if (adminSchoolBusy) return;
    const userId = val("m_user");
    if (!userId) { toast.warning(t("adminMemberChoose")); return; }
    const row = {
      p_school_id: schoolId,
      p_user_id: userId,
      p_role: val("m_role") || "instructor",
      p_status: val("m_status") || "active",
      p_seat_no: val("m_seat") === "" ? null : num("m_seat")
    };
    adminSchoolBusy = true;
    renderAdmin();
    try {
      await window.INZIRA_SYNC.adminUpsertSchoolMember(row);
      await adminAfterSchoolChange(t("adminMemberSaved"));
    } catch (e) { toast.error(t("payErr")); }
    adminSchoolBusy = false;
  }
  async function adminMemberRevoke(id) {
    if (adminSchoolBusy) return;
    adminSchoolBusy = true;
    renderAdmin();
    try {
      await window.INZIRA_SYNC.adminRevokeSchoolMember(id);
      await adminAfterSchoolChange(t("adminMemberSaved"));
    } catch (e) { toast.error(t("payErr")); }
    adminSchoolBusy = false;
  }
  async function adminPayCreate(schoolId) {
    if (adminSchoolBusy) return;
    const amount = num("pay_amount");
    if (amount <= 0) { toast.warning(t("adminLess")); return; }
    const row = {
      p_school_id: schoolId,
      p_seats: num("pay_seats"),
      p_amount: amount,
      p_method: val("pay_method") || "momo",
      p_ref: val("pay_ref") || null,
      p_txn: val("pay_txn") || null,
      p_starts_at: dateToIso(val("pay_starts")),
      p_expires_at: dateToIso(val("pay_expires")),
      p_note: val("pay_note") || null
    };
    adminSchoolBusy = true;
    renderAdmin();
    try {
      await window.INZIRA_SYNC.adminCreateSchoolPayment(row);
      await adminAfterSchoolChange(t("adminPaySaved"));
    } catch (e) { toast.error(t("payErr")); }
    adminSchoolBusy = false;
  }
  async function adminPayDecide(id, approve) {
    if (adminSchoolBusy) return;
    adminSchoolBusy = true;
    renderAdmin();
    try {
      await window.INZIRA_SYNC.adminDecideSchoolPayment(id, approve, null);
      await adminAfterSchoolChange(approve ? t("adminPayApproved") : t("adminPayRejected"));
    } catch (e) { toast.error(t("payErr")); }
    adminSchoolBusy = false;
  }
  async function adminReviewCreate(schoolId) {
    if (adminSchoolBusy) return;
    const rating = num("rev_rating");
    if (rating < 1 || rating > 5) { toast.warning(t("adminReviewRating")); return; }
    const row = {
      p_school_id: schoolId,
      p_user_id: null,
      p_rating: rating,
      p_body: val("rev_body") || null,
      p_publish_name: !!($("#rev_publish") && $("#rev_publish").checked),
      p_status: val("rev_status") || "pending",
      p_review_period: val("rev_period") || null
    };
    adminSchoolBusy = true;
    renderAdmin();
    try {
      await window.INZIRA_SYNC.adminCreateSchoolReview(row);
      await adminAfterSchoolChange(t("adminReviewSaved"));
    } catch (e) { toast.error(t("payErr")); }
    adminSchoolBusy = false;
  }
  async function adminReviewStatus(id, status) {
    if (adminSchoolBusy) return;
    adminSchoolBusy = true;
    renderAdmin();
    try {
      await window.INZIRA_SYNC.adminDecideSchoolReview(id, status);
      await adminAfterSchoolChange(t("adminReviewSaved"));
    } catch (e) { toast.error(t("payErr")); }
    adminSchoolBusy = false;
  }
  function exportSchools() {
    const rows = adminSchools || [];
    if (!rows.length) { toast.warning(t("adminSchoolNoData")); return; }
    downloadCsv("inzira-schools.csv",
      ["code", "name", "status", "seats", "staff", "active_learners", "pending_payments", "reviews", "expires"],
      rows.map((s) => [s.code, s.name, s.status, s.seats, s.staff, s.activeLearners, s.pendingPayments, s.reviews, s.expiresAt ? String(s.expiresAt).slice(0, 10) : ""]));
  }
  function exportSchoolMembers() {
    const members = (adminSchool && adminSchool.members) || [];
    if (!members.length) { toast.warning(t("adminEmpty")); return; }
    downloadCsv("inzira-school-members.csv",
      ["name", "phone", "role", "status", "seat_no", "joined"],
      members.map((m) => [m.name || "", m.phone || "", m.role || "", m.status || "", m.seatNo || "", m.joinedAt ? String(m.joinedAt).slice(0, 10) : ""]));
  }
  function exportSchoolPayments() {
    const rows = (adminSchool && adminSchool.payments) || [];
    if (!rows.length) { toast.warning(t("adminEmpty")); return; }
    downloadCsv("inzira-school-payments.csv",
      ["date", "amount", "seats", "method", "ref", "ft_id", "status", "starts", "expires", "note"],
      rows.map((p) => [p.created_at ? String(p.created_at).slice(0, 10) : "", p.amount || "", p.seats || "", p.method || "", p.ref || "", p.txn || "", p.status || "", p.starts_at ? String(p.starts_at).slice(0, 10) : "", p.expires_at ? String(p.expires_at).slice(0, 10) : "", p.note || ""]));
  }
  function exportSchoolReviews() {
    const rows = (adminSchool && adminSchool.reviews) || [];
    if (!rows.length) { toast.warning(t("adminEmpty")); return; }
    downloadCsv("inzira-school-reviews.csv",
      ["date", "rating", "body", "publish_name", "status", "period"],
      rows.map((r) => [r.created_at ? String(r.created_at).slice(0, 10) : "", r.rating || "", r.body || "", r.publish_name ? "yes" : "no", r.status || "", r.review_period || ""]));
  }

  function schoolPendingBadge(o) {
    const n = Number(o && o.pendingPayments) || 0;
    if (n >= 5) return n;
    return n > 0 ? "•" : 0;
  }
  function schoolTabs(o) {
    const oo = o || schoolOverviewData || {};
    const role = oo.role || (schoolContext && schoolContext.role);
    const reqN = Array.isArray(schoolRequestsData) ? schoolRequestsData.length : 0;
    const tabs = [["overview", "adminOverview", "layers", 0], ["roster", "schoolRoster", "users", 0]];
    if (role === "owner") {
      tabs.push(["requests", "schoolRequests", "user-plus", reqN]);
      tabs.push(["payments", "adminSchoolPayments", "credit-card", schoolPendingBadge(oo)]);
      tabs.push(["review", "adminSchoolReviews", "trophy", 0]);
    }
    return `<nav class="admin-tabs school-tabs" role="tablist" aria-label="${esc(t("schoolTitle"))}">${tabs.map(([id, label, icon, badge]) => `
      <button class="admin-tab ${schoolTab === id ? "active" : ""}" data-school-tab="${id}" role="tab" aria-selected="${schoolTab === id}">
        ${ico(icon, "ico")}<span>${esc(t(label))}</span>${badge ? `<b class="admin-badge">${esc(String(badge))}</b>` : ""}
      </button>`).join("")}</nav>`;
  }
  function renderSchoolQueue(o) {
    const reqCount = Array.isArray(schoolRequestsData) ? schoolRequestsData.length : null;
    const pendingPay = Number(o.pendingPayments) || 0;
    const items = [];
    if (reqCount > 0) {
      items.push({ icon: "user-plus", tab: "requests", label: t("schoolRequests"), sub: t("schoolWorkRequestsSub"), count: reqCount, tone: "warn" });
    }
    if (pendingPay > 0) {
      items.push({ icon: "credit-card", tab: "payments", label: t("adminKpiSchoolPending"), sub: t("schoolWorkPaymentsSub"), count: pendingPay >= 5 ? pendingPay : t("schoolFewerThan5"), tone: "warn" });
    }
    if (!o.review) {
      items.push({ icon: "trophy", tab: "review", label: t("adminSchoolReviews"), sub: t("schoolWorkReviewSub"), count: "+", tone: "accent" });
    }
    const loading = reqCount === null;
    return `<div class="admin-block admin-queue">
      <div class="admin-block-head"><h2>${esc(t("adminWorkQueue"))}</h2></div>
      ${items.length ? `<div class="admin-attention-list">${items.map((a) => `
        <button class="admin-attention-item" data-school-tab="${a.tab}">
          <span class="aai-ico ${a.tone}">${ico(a.icon, "ico")}</span>
          <span class="aai-text"><b>${esc(a.label)}</b><small>${esc(a.sub)}</small></span>
          <span class="aai-count">${esc(String(a.count))}</span>
          ${ico("chevron-right", "ico")}
        </button>`).join("")}</div>`
        : loading ? `<div class="admin-loading" style="padding:8px 0;justify-content:flex-start"><span class="spinner"></span><span>${esc(t("adminRefresh"))}…</span></div>`
        : `<div class="admin-clear">${ico("circle-check", "ico")}${esc(t("adminAllClear"))}</div>`}
    </div>`;
  }
  function schoolRoleChip(role) {
    return `<span class="pchip ${role === "owner" ? "ok" : "wait"}">${esc(role === "owner" ? t("adminRoleOwner") : t("adminRoleInstructor"))}</span>`;
  }
  function renderSchoolOverview(queueHtml) {
    const o = schoolOverviewData;
    const s = o.school || {};
    const review = o.review;
    const reviewLine = review
      ? `<div class="small muted">${esc(t("adminReviewPeriod"))}: ${esc(review.period || o.period)} · ${esc(t(review.status === "published" ? "adminReviewPublished" : review.status === "hidden" ? "adminReviewHidden" : "adminReviewPending"))}</div>`
      : "";
    return `<div class="admin-stack">
      ${queueHtml || ""}
      <div class="admin-kpis">
        ${kpiCard("target", Number(s.seats) || 0, t("adminSchoolSeats"), null, "brand")}
        ${kpiCard("users", schoolCountText(o.verifiedLearners), t("schoolVerifiedLearners"), null, "brand")}
      </div>
      <div class="admin-block">
        <div class="admin-block-head"><h2>${esc(t("adminSchoolProfile"))}</h2></div>
        <div class="admin-kv">
          <div class="admin-kv-row"><span>${esc(t("adminStatus"))}</span><b>${schoolStatusChip(s.status)}</b></div>
          <div class="admin-kv-row"><span>${esc(t("adminSchoolStarts"))}</span><b>${esc(schoolDate(s.startsAt))}</b></div>
          <div class="admin-kv-row"><span>${esc(t("adminExpires"))}</span><b>${esc(schoolDate(s.expiresAt || s.expires_at))}</b></div>
          ${s.contactName ? `<div class="admin-kv-row"><span>${esc(t("adminSchoolContacts"))}</span><b>${esc(s.contactName)}${s.contactPhone ? " · " + esc(s.contactPhone) : ""}</b></div>` : ""}
          ${o.role === "owner" && o.pendingPayments !== null && o.pendingPayments !== undefined ? `<div class="admin-kv-row"><span>${esc(t("adminKpiSchoolPending"))}</span><b>${schoolCountText({ suppressed: o.pendingPayments > 0 && o.pendingPayments < 5, value: o.pendingPayments })}</b></div>` : ""}
        </div>
        ${reviewLine}
        <div style="margin-top:12px">${adminNote(t("schoolPhase3Note"))}</div>
      </div>
    </div>`;
  }
  function renderSchoolPayments() {
    if (schoolPaymentsData === null) {
      if (!schoolLoading) loadSchoolPayments().then(() => { if (current === "school") render(); });
      return adminLoadingCard();
    }
    const rows = schoolPaymentsData || [];
    const body = rows.length ? rows.map((p) => `
      <div class="admin-trow payments">
        <div class="acell" data-l="${esc(t("adminAmount"))}"><b>${money(p.amount)} Frw</b><small>${esc(t("adminPaySeats"))}: ${Number(p.seats) || 0}</small></div>
        <div class="acell" data-l="${esc(t("adminPayMethod"))}">${esc(p.method || "")}<small>${esc(p.ref || "")}${p.txn ? " · " + esc(p.txn) : ""}</small></div>
        <div class="acell" data-l="${esc(t("adminDate"))}">${esc(schoolDate(p.created_at))}</div>
        <div class="acell" data-l="${esc(t("adminStatus"))}">${statusChip(p.status)}</div>
      </div>`).join("") : adminEmptyState("credit-card", t("adminEmpty"));
    return `<div class="admin-block">
      <div class="admin-block-head">
        <h2>${esc(t("adminSchoolPayments"))}</h2>
        <button class="btn btn-ghost btn-sm" data-act="school-export-payments">${ico("arrow-right", "ico")} ${esc(t("adminExportSchoolPayments"))}</button>
      </div>
      <div class="admin-table">
        <div class="admin-thead payments"><span>${esc(t("adminAmount"))}</span><span>${esc(t("adminPayMethod"))}</span><span>${esc(t("adminDate"))}</span><span>${esc(t("adminStatus"))}</span></div>
        ${body}
      </div>
      <div style="margin-top:12px">${adminNote(t("schoolPaymentsReadOnly"))}</div>
    </div>`;
  }
  function renderSchoolReview() {
    const o = schoolOverviewData || {};
    const review = o.review;
    if (review) {
      return `<div class="admin-block">
        <div class="admin-block-head"><h2>${esc(t("adminSchoolReviews"))}</h2></div>
        <div class="admin-kv">
          <div class="admin-kv-row"><span>${esc(t("adminReviewPeriod"))}</span><b>${esc(review.period || o.period)}</b></div>
          <div class="admin-kv-row"><span>${esc(t("adminReviewRating"))}</span><b>${Number(review.rating) || 0}/5</b></div>
          <div class="admin-kv-row"><span>${esc(t("adminStatus"))}</span><b>${reviewStatusChip(review.status)}</b></div>
        </div>
      </div>`;
    }
    return `<div class="admin-block">
      <div class="admin-block-head"><h2>${esc(t("adminSchoolReviews"))}</h2><span class="tiny muted">${esc(t("adminReviewPeriod"))}: ${esc(o.period || "")}</span></div>
      <div class="admin-toolbar">
        <label class="field-col" style="flex:1;min-width:110px"><span>${esc(t("adminReviewRating"))}</span><input id="sch_rev_rating" type="number" min="1" max="5" value="5"></label>
        <label class="field-col" style="flex:3;min-width:200px"><span>${esc(t("adminReviewBody"))}</span><input id="sch_rev_body" type="text"></label>
        <label class="field-col" style="flex:0 0 auto;min-width:auto"><span>${esc(t("adminReviewPublishName"))}</span><input id="sch_rev_publish" type="checkbox"></label>
        <button class="btn btn-primary btn-sm" data-act="school-review-submit" ${schoolLoading ? "disabled" : ""}>${ico("trophy", "ico")} ${esc(t("schoolReviewSubmit"))}</button>
      </div>
      <div style="margin-top:12px">${adminNote(t("schoolReviewMonthly"))}</div>
    </div>`;
  }
  function renderSchool() {
    if (schoolContext && schoolContext.schoolId) return renderSchoolStaff();
    return renderSchoolLearner();
  }
  function renderSchoolStaff() {
    if (!schoolOverviewData) {
      if (!schoolLoading) loadSchoolOverview().then(() => { if (current === "school") render(); });
      view.innerHTML = `<div class="stack">${adminLoadingCard()}</div>`;
      return;
    }
    const o = schoolOverviewData;
    const s = o.school || {};
    const isOwner = o.role === "owner";
    if (isOwner && schoolTab === "overview" && schoolRequestsData === null && !schoolLoading) {
      loadSchoolRequests().then(() => { if (current === "school" && schoolTab === "overview") render(); });
    }
    let body;
    if (schoolTab === "payments" && isOwner) body = renderSchoolPayments();
    else if (schoolTab === "review" && isOwner) body = renderSchoolReview();
    else if (schoolTab === "roster") body = renderSchoolRoster();
    else if (schoolTab === "requests" && isOwner) body = renderSchoolRequests();
    else body = renderSchoolOverview(isOwner ? renderSchoolQueue(o) : "");
    view.innerHTML = `<div class="stack">
      <div class="screen-head">
        <div class="row-between">
          <div>
            <div class="eyebrow">${ico("graduation-cap", "ico")} ${esc(t("schoolTitle"))}</div>
            <h1>${esc(s.name || "")}</h1>
            <p>${esc(s.code || "")} · ${schoolRoleChip(o.role)}</p>
          </div>
        </div>
      </div>
      ${schoolTabs(o)}
      ${o.licenceActive === false ? adminNote(t("schoolLicenceInactiveStaff"), true) : ""}
      ${body}
    </div>`;
    if (schoolTab === "roster") {
      const si = document.getElementById("roster_search");
      if (si) si.oninput = () => {
        schoolRosterQuery = si.value;
        const q = schoolRosterQuery.trim().toLowerCase();
        let vis = 0;
        document.querySelectorAll(".roster-row").forEach((b) => {
          const nameEl = b.querySelector("b");
          const name = ((nameEl && nameEl.textContent) || "").toLowerCase();
          const show = !q || name.includes(q);
          b.hidden = !show;
          if (show) vis++;
        });
        const em = document.getElementById("roster_empty");
        if (em) em.hidden = vis > 0;
      };
    }
  }
  async function schoolSubmitReview() {
    if (schoolLoading) return;
    const rating = Number(val("sch_rev_rating"));
    if (rating < 1 || rating > 5) { toast.warning(t("adminReviewRating")); return; }
    const body = val("sch_rev_body") || null;
    const publish = !!(document.getElementById("sch_rev_publish") || {}).checked;
    schoolLoading = true;
    render();
    try {
      await window.INZIRA_SYNC.schoolSubmitReview({
        p_rating: rating,
        p_body: body,
        p_publish_name: publish,
        p_review_period: null
      });
      schoolOverviewData = null;
      await loadSchoolOverview();
      toast.success(t("schoolReviewDone"));
    } catch (e) { toast.error(t("payErr")); }
    schoolLoading = false;
    if (current === "school") render();
  }
  function exportMySchoolPayments() {
    const rows = schoolPaymentsData || [];
    if (!rows.length) { toast.warning(t("adminEmpty")); return; }
    downloadCsv("inzira-school-payments.csv",
      ["date", "amount", "seats", "method", "ref", "status"],
      rows.map((p) => [p.created_at ? String(p.created_at).slice(0, 10) : "", p.amount || "", p.seats || "", p.method || "", p.ref || "", p.status || ""]));
  }

  function schoolBandLabel(band) {
    const map = {
      no_data: "schoolBandNoData", at_risk: "schoolBandAtRisk",
      insufficient: "schoolBandInsufficient", borderline: "schoolBandBorderline", ready: "schoolBandReady"
    };
    return t(map[band] || "schoolBandNoData");
  }
  function schoolTopicName(k) {
    try { return typeof topicName === "function" ? topicName(k) : k; } catch (e) { return k; }
  }
  function renderSchoolLearner() {
    if (!cloudReady()) {
      view.innerHTML = `<div class="stack">
        <button class="back-link" data-act="go-home">${ico("arrow-left", "ico")} ${esc(t("back"))}</button>
        <div class="card admin-denied">${ico("wifi-off", "ico")}<div><b>${esc(t("schoolOfflineTitle"))}</b><p class="small muted">${esc(t("schoolOfflineSub"))}</p></div></div>
      </div>`;
      return;
    }
    const d = learnerSchoolData;
    let body;
    if (!d || !d.schoolId) {
      body = `<div class="admin-block" data-tour="school-join">
        <div class="admin-block-head"><h2>${esc(t("schoolJoinTitle"))}</h2></div>
        <p class="small muted">${esc(t("schoolJoinNote"))}</p>
        <div class="admin-toolbar">
          <label class="field-col" style="flex:1;min-width:180px"><span>${esc(t("schoolCode"))}</span>
            <input id="school_join_code" placeholder="KIGALI01" autocapitalize="characters" value="${esc(schoolJoinPrefill || "")}"></label>
          <button class="btn btn-primary btn-sm" data-act="school-join" ${schoolLoading ? "disabled" : ""}>${ico("graduation-cap", "ico")} ${esc(t("schoolJoin"))}</button>
        </div>
        <div class="panel school-join-sees" style="margin-top:14px;text-align:left">
          <div class="bold" style="margin-bottom:6px">${ico("eye", "ico")} ${esc(t("schoolJoinSeesTitle"))}</div>
          <p class="small muted" style="margin:0">${esc(t("schoolJoinSeesBody"))}</p>
        </div>
      </div>`;
    } else if (d.status === "pending") {
      body = `<div class="admin-block" data-tour="school-pending">
        <div class="admin-block-head"><h2>${esc(d.schoolName || "")}</h2></div>
        <div style="margin-top:4px">${adminNote(t("schoolPendingNote"), true)}</div>
        <button class="btn btn-ghost btn-sm" data-act="school-cancel" style="margin-top:12px" ${schoolLoading ? "disabled" : ""}>${esc(t("schoolCancel"))}</button>
      </div>`;
    } else {
      const licenceOff = d.licenceActive === false;
      const see = licenceOff ? null : d.schoolSees;
      body = `<div class="admin-stack">
        <div class="admin-block">
          <div class="admin-block-head"><h2>${esc(d.schoolName || "")}</h2><span class="tiny muted">${esc(t("schoolSeat"))} ${d.seatNo ? Number(d.seatNo) : "—"}</span></div>
          <div class="admin-kv"><div class="admin-kv-row"><span>${esc(t("adminStatus"))}</span><b>${licenceOff ? `<span class="pchip wait">${esc(t("schoolLicenceInactiveTitle"))}</span>` : d.verified ? `<span class="pchip ok">${esc(t("schoolVerified"))}</span>` : `<span class="pchip wait">${esc(t("schoolUnverifiedShort"))}</span>`}</b></div></div>
        </div>
        ${licenceOff
          ? `<div class="admin-block" data-tour="school-paused">
          <div class="admin-block-head"><h2>${esc(t("schoolLicenceInactiveTitle"))}</h2></div>
          <p class="small muted">${esc(t("schoolLicenceInactiveLearner"))}</p>
          <div class="admin-actions" style="margin-top:12px">
            <button class="btn btn-danger btn-sm" data-act="school-leave" ${schoolLoading ? "disabled" : ""}>${ico("arrow-right", "ico")} ${esc(t("schoolLeave"))}</button>
          </div>
        </div>`
          : `<div class="admin-block" data-tour="school-sees">
          <div class="admin-block-head"><h2>${esc(t("schoolSeesTitle"))}</h2></div>
          ${see ? `<div class="admin-kv">
            <div class="admin-kv-row"><span>${esc(t("adminName"))}</span><b>${esc(see.name || "")}</b></div>
            <div class="admin-kv-row"><span>${esc(t("attempts"))}</span><b>${Number(see.mocks) || 0}</b></div>
            <div class="admin-kv-row"><span>${esc(t("best"))}</span><b>${see.best != null ? Number(see.best) : "—"}</b></div>
            <div class="admin-kv-row"><span>${esc(t("average"))}</span><b>${see.avg != null ? Number(see.avg) + "%" : "—"}</b></div>
            <div class="admin-kv-row"><span>${esc(t("schoolBand"))}</span><b>${esc(schoolBandLabel(see.band))}</b></div>
            <div class="admin-kv-row"><span>${esc(t("schoolWeakTopics"))}</span><b>${(see.weakTopics && see.weakTopics.length) ? see.weakTopics.map(schoolTopicName).map(esc).join(", ") : esc(t("schoolNone"))}</b></div>
            <div class="admin-kv-row"><span>${esc(schoolActivityLabel(see))}</span><b>${esc(schoolDate(see.lastActive))}</b></div>
          </div>` : ""}
          <div style="margin-top:12px">${adminNote(t("schoolSeesNote"))}</div>
          <div class="admin-actions" style="margin-top:12px">
            <button class="btn btn-danger btn-sm" data-act="school-leave" ${schoolLoading ? "disabled" : ""}>${ico("arrow-right", "ico")} ${esc(t("schoolLeave"))}</button>
          </div>
        </div>`}
      </div>`;
    }
    view.innerHTML = `<div class="stack">
      <div class="screen-head">
        <div class="row-between"><div>
          <div class="eyebrow">${ico("graduation-cap", "ico")} ${esc(t("schoolTitle"))}</div>
          <h1>${esc((d && d.schoolName) || t("schoolJoinTitle"))}</h1>
        </div></div>
      </div>
      ${body}
    </div>`;
  }
  function schoolActivityLabel(r) {
    return r && r.lastActiveKind === "mock" ? t("schoolLastMock") : t("schoolLastActive");
  }
  function schoolActivityCell(r) {
    if (!r || !r.lastActive) return "-";
    const d = esc(schoolDate(r.lastActive));
    return r.lastActiveKind === "mock" ? `<span class="tiny muted">${esc(t("schoolLastMock"))}</span> ${d}` : d;
  }
  function renderSchoolRosterList(rows) {
    const body = rows.length ? rows.map((r) => {
      const st = r.stats || {};
      return `<button type="button" class="admin-trow roster-row" data-act="school-roster-open" data-id="${esc(r.memberId)}">
        <div class="acell" data-l="${esc(t("adminName"))}"><b>${esc(r.name || "")}</b><small>${esc(t("schoolSeat"))} ${Number(r.seatNo) || "-"}</small></div>
        <div class="acell" data-l="${esc(t("attempts"))}">${Number(st.mocks) || 0}</div>
        <div class="acell" data-l="${esc(t("average"))}">${st.avg != null ? Number(st.avg) + "%" : "-"}</div>
        <div class="acell" data-l="${esc(t("schoolBand"))}">${esc(schoolBandLabel(st.band))}</div>
        <div class="acell" data-l="${esc(t("schoolLastActive"))}">${schoolActivityCell(r)}</div>
      </button>`;
    }).join("") : adminEmptyState("users", t("schoolNoLearners"));
    return `<div class="admin-block">
      <div class="admin-block-head"><h2>${esc(t("schoolRoster"))}</h2><span class="tiny muted">${esc(t("schoolReportUnverified"))}</span></div>
      ${rows.length ? `<div class="sign-tools"><div class="input-affix" style="max-width:360px"><input id="roster_search" type="search" placeholder="${esc(t("schoolSearchLearners"))}" value="${esc(schoolRosterQuery)}" autocomplete="off" aria-label="${esc(t("schoolSearchLearners"))}"></div></div>` : ""}
      <div class="admin-table">${body}</div>
      <div id="roster_empty" hidden>${adminEmptyState("search", t("schoolNoMatch"))}</div>
      <div style="margin-top:12px">${adminNote(t("schoolRosterNote"))}</div>
    </div>`;
  }
  function renderSchoolRosterDetail(rows) {
    const r = rows.filter((x) => x.memberId === schoolLearnerId)[0];
    if (!r) return renderSchoolRosterList(rows);
    const st = r.stats || {};
    const o = schoolOverviewData || {};
    const isOwner = o.role === "owner";
    return `<div class="admin-stack">
      <button class="back-link" data-act="school-roster-back">${ico("arrow-left", "ico")} ${esc(t("schoolRoster"))}</button>
      <div class="admin-block">
        <div class="admin-block-head"><h2>${esc(r.name || "")}</h2><span class="tiny muted">${esc(t("schoolSeat"))} ${Number(r.seatNo) || "-"}</span></div>
        <div class="admin-kv">
          <div class="admin-kv-row"><span>${esc(t("attempts"))}</span><b>${Number(st.mocks) || 0}</b></div>
          <div class="admin-kv-row"><span>${esc(t("best"))}</span><b>${st.best != null ? Number(st.best) : "-"}</b></div>
          <div class="admin-kv-row"><span>${esc(t("average"))}</span><b>${st.avg != null ? Number(st.avg) + "%" : "-"}</b></div>
          <div class="admin-kv-row"><span>${esc(t("schoolBand"))}</span><b>${esc(schoolBandLabel(st.band))}</b></div>
          <div class="admin-kv-row"><span>${esc(t("schoolWeakTopics"))}</span><b>${(st.weakTopics && st.weakTopics.length) ? st.weakTopics.map(schoolTopicName).map(esc).join(", ") : esc(t("schoolNone"))}</b></div>
          <div class="admin-kv-row"><span>${esc(schoolActivityLabel(r))}</span><b>${esc(schoolDate(r.lastActive))}</b></div>
        </div>
        <div style="margin-top:12px">${adminNote(t("schoolLearnerPeriod"))}</div>
        <div style="margin-top:10px">${adminNote(t("schoolLearnerSupport"))}</div>
        ${isOwner ? `<div class="admin-actions" style="margin-top:14px">
          <button class="btn btn-danger btn-sm" data-act="school-revoke" data-id="${esc(r.memberId)}" ${schoolLoading ? "disabled" : ""}>${ico("trash-2", "ico")} ${esc(t("schoolRevoke"))}</button>
        </div>` : ""}
      </div>
    </div>`;
  }
  function renderSchoolRoster() {
    if (schoolRosterData === null) {
      if (!schoolLoading) loadSchoolRoster().then(() => { if (current === "school") render(); });
      return adminLoadingCard();
    }
    const rows = schoolRosterData || [];
    return schoolLearnerId ? renderSchoolRosterDetail(rows) : renderSchoolRosterList(rows);
  }
  function renderSchoolRequests() {
    if (schoolRequestsData === null) {
      if (!schoolLoading) loadSchoolRequests().then(() => { if (current === "school") render(); });
      return adminLoadingCard();
    }
    const rows = schoolRequestsData || [];
    const body = rows.length ? rows.map((r) => `
      <div class="admin-trow">
        <div class="acell" data-l="${esc(t("adminName"))}"><b>${esc(r.name || "")}</b></div>
        <div class="acell" data-l="${esc(t("adminDate"))}">${esc(schoolDate(r.joinedAt))}</div>
        <div class="acell" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <button class="btn btn-primary btn-sm" data-act="school-approve" data-id="${esc(r.memberId)}" ${schoolLoading ? "disabled" : ""}>${esc(t("schoolApprove"))}</button>
          <button class="btn btn-danger btn-sm" data-act="school-decline" data-id="${esc(r.memberId)}" ${schoolLoading ? "disabled" : ""}>${esc(t("schoolDecline"))}</button>
        </div>
      </div>`).join("") : adminEmptyState("user-plus", t("schoolNoRequests"));
    return `<div class="admin-block">
      <div class="admin-block-head"><h2>${esc(t("schoolRequests"))}</h2></div>
      <div class="admin-table">${body}</div>
      <div style="margin-top:12px">${adminNote(t("schoolRequestsNote"))}</div>
    </div>`;
  }
  async function schoolJoin() {
    if (schoolLoading) return;
    const code = (val("school_join_code") || "").trim();
    if (!code) { toast.warning(t("schoolCode")); return; }
    schoolLoading = true;
    try {
      await window.INZIRA_SYNC.schoolJoin(code);
      schoolJoinPrefill = null;
      setPendingSchool(null);
      metric("school_join", {});
      await refreshSchoolContext();
      toast.success(t("schoolJoinSent"));
    } catch (e) { toast.error(t("schoolJoinErr")); }
    schoolLoading = false;
    if (current === "school") render();
  }
  async function schoolCancelRequest() {
    if (schoolLoading) return;
    schoolLoading = true;
    try { await window.INZIRA_SYNC.schoolCancelRequest(); await refreshSchoolContext(); toast.success(t("schoolCancelled")); }
    catch (e) { toast.error(t("payErr")); }
    schoolLoading = false;
    if (current === "school") render();
  }
  function confirmSchoolLeave() {
    if (schoolLoading) return;
    confirmDialog({
      title: t("schoolLeaveConfirmTitle"), message: t("schoolLeaveConfirmBody"),
      confirmText: t("schoolLeave"), cancelText: t("cancel"), danger: true
    }).then((ok) => { if (ok) leaveSchoolSeat(); });
  }
  async function leaveSchoolSeat() {
    if (schoolLoading) return;
    schoolLoading = true;
    try {
      await window.INZIRA_SYNC.schoolLeaveSeat();
      metric("school_leave", {});
      await refreshSchoolContext();
      toast.success(t("schoolLeft"));
    } catch (e) { toast.error(t("payErr")); }
    schoolLoading = false;
    if (current === "school") render();
  }
  async function schoolApproveLearner(id) {
    if (schoolLoading || !id) return;
    schoolLoading = true;
    try {
      await window.INZIRA_SYNC.schoolApproveLearner(id);
      schoolRequestsData = null;
      schoolRosterData = null;
      await loadSchoolOverview();
      toast.success(t("schoolApproved"));
    } catch (e) { toast.error(t("payErr")); }
    schoolLoading = false;
    if (current === "school") render();
  }
  function confirmSchoolRevoke(id) {
    if (schoolLoading || !id) return;
    confirmDialog({
      title: t("schoolRemoveConfirmTitle"), message: t("schoolRemoveConfirmBody"),
      confirmText: t("schoolRevoke"), cancelText: t("cancel"), danger: true
    }).then((ok) => { if (ok) schoolRevokeLearner(id); });
  }
  async function schoolRevokeLearner(id) {
    if (schoolLoading || !id) return;
    schoolLoading = true;
    try {
      await window.INZIRA_SYNC.schoolRevokeLearner(id);
      schoolRosterData = null;
      schoolRequestsData = null;
      schoolLearnerId = null;
      await loadSchoolOverview();
      toast.success(t("schoolRevoked"));
    } catch (e) { toast.error(t("payErr")); }
    schoolLoading = false;
    if (current === "school") render();
  }
  function confirmSchoolDecline(id) {
    if (schoolLoading || !id) return;
    confirmDialog({
      title: t("schoolDeclineConfirmTitle"), message: t("schoolDeclineConfirmBody"),
      confirmText: t("schoolDecline"), cancelText: t("cancel"), danger: true
    }).then((ok) => { if (ok) schoolDeclineRequest(id); });
  }
  async function schoolDeclineRequest(id) {
    if (schoolLoading || !id) return;
    schoolLoading = true;
    try {
      await window.INZIRA_SYNC.schoolDeclineRequest(id);
      schoolRequestsData = null;
      schoolRosterData = null;
      await loadSchoolOverview();
      toast.success(t("schoolDeclined"));
    } catch (e) { toast.error(t("payErr")); }
    schoolLoading = false;
    if (current === "school") render();
  }

  async function loadAdminInsights() {
    if (!cloudReady()) return;
    adminInsightsLoading = true;
    try { adminInsightsData = await window.INZIRA_SYNC.adminInsights(14); }
    catch (e) { adminInsightsData = {}; }
    try { adminExamStatsData = await window.INZIRA_SYNC.adminExamStats(10); }
    catch (e) { adminExamStatsData = null; }
    adminInsightsLoading = false;
  }
  function renderAdminInsights() {
    const d = adminInsightsData;
    if (d === null) return adminLoadingCard();
    const f = d.funnel || {};
    const base = Math.max(1, Number(f.signup) || 0);
    const maxDaily = Math.max(1, ...((d.daily || []).map((x) => Number(x.events) || 0)));
    const funnelRows = [
      ["adminInSignup", f.signup], ["adminInLesson", f.lesson], ["adminInMock", f.mock],
      ["adminInPass", f.pass], ["adminInPay", f.pay]
    ].map(([k, v]) => `<div class="admin-kv-row"><span>${esc(t(k))}</span><b>${Number(v) || 0}</b><span class="ins-bar"><i style="width:${Math.round((Number(v) || 0) / base * 100)}%"></i></span></div>`).join("");
    const dailyRows = (d.daily || []).length
      ? d.daily.map((x) => `<div class="admin-kv-row"><span>${esc(x.d)}</span><b>${Number(x.events) || 0}</b><span class="ins-bar"><i style="width:${Math.round((Number(x.events) || 0) / maxDaily * 100)}%"></i></span></div>`).join("")
      : adminEmptyState("bar-chart-3", t("adminInsNoData"));
    const eventRows = (d.by_event || []).length
      ? d.by_event.map((x) => `<div class="admin-kv-row"><span>${esc(x.name)}</span><b>${Number(x.n) || 0}</b></div>`).join("")
      : adminEmptyState("bar-chart-3", t("adminInsNoData"));
    return `<div class="admin-stack">
      <div class="admin-kpis">
        ${kpiCard("bar-chart-3", Number(d.events) || 0, t("adminInsEvents"), null, "brand")}
        ${kpiCard("user", Number(d.users) || 0, t("adminInsUsers"), null, "")}
        ${kpiCard("credit-card", Number(d.paid) || 0, t("adminInsPaid"), null, "accent")}
        ${kpiCard("trophy", Number(f.pass) || 0, t("adminInsPassed"), null, "")}
      </div>
      <div class="admin-block">
        <div class="admin-block-head"><h2>${esc(t("adminInsFunnel"))}</h2><span class="tiny muted">${esc(t("adminInsWindow"))}: ${Number(d.days) || 14}</span></div>
        ${funnelRows}
      </div>
      <div class="admin-block">
        <div class="admin-block-head"><h2>${esc(t("adminInsDaily"))}</h2></div>
        ${dailyRows}
      </div>
      <div class="admin-block">
        <div class="admin-block-head"><h2>${esc(t("adminInsByEvent"))}</h2></div>
        ${eventRows}
      </div>
      ${(() => {
        const es = adminExamStatsData;
        if (!es) return `<div class="admin-block"><div class="admin-block-head"><h2>${esc(t("adminGenStats"))}</h2></div>${adminEmptyState("bar-chart-3", t("adminNotEnoughData"))}</div>`;
        const esExams = Number(es.exams) || 0;
        const esPass = Number(es.passed) || 0;
        const esFail = Number(es.failed) || 0;
        const passRate = esExams ? Math.round(esPass / esExams * 100) : 0;
        const failRate = esExams ? Math.round(esFail / esExams * 100) : 0;
        const topicPerf = Object.keys(es.byTopic || {}).map((k) => {
          const x = es.byTopic[k] || {};
          const a = Number(x.attempts) || 0;
          const pct = a ? Math.round((Number(x.correct) || 0) / a * 100) : 0;
          return `<div class="bar-row"><div class="bar-top"><span>${esc(topicName(k))}</span><span>${pct}%</span></div><div class="bar-track"><i class="${pct >= 70 ? "ok" : "bad"}" style="width:${pct}%"></i></div></div>`;
        }).join("");
        const missRow = (m) => `<div class="admin-kv-row"><span class="mono">${esc(m.questionId)}</span><b>${esc(String(m.missRate))}%</b><span class="tiny muted">${esc(String(m.incorrect))}/${esc(String(m.attempts))}</span></div>`;
        const missList = (es.mostMissed || []).length ? es.mostMissed.map(missRow).join("") : `<div class="tiny muted">${esc(t("adminNotEnoughData"))}</div>`;
        const diffList = (es.difficulty || []).length ? es.difficulty.map((m) => `<div class="admin-kv-row"><span class="mono">${esc(m.questionId)}</span><b>${esc(String(m.accuracy))}%</b><span class="tiny muted">${esc(String(m.attempts))}</span></div>`).join("") : `<div class="tiny muted">${esc(t("adminNotEnoughData"))}</div>`;
        const esTrend = (es.trend || []).length
          ? es.trend.map((x) => `<div class="admin-kv-row"><span>${esc(x.day)}</span><b>${Number(x.exams) || 0}</b></div>`).join("")
          : `<div class="tiny muted">${esc(t("adminNotEnoughData"))}</div>`;
        return `
        <div class="admin-block">
          <div class="admin-block-head"><h2>${esc(t("adminGenStats"))}</h2><span class="tiny muted">${esc(t("adminAnswerRecords"))}: ${Number(es.answerCount) || 0}</span></div>
          <div class="admin-kpis">
            ${kpiCard("user", Number(es.learners) || 0, t("adminLearners"), null, "")}
            ${kpiCard("user", Number(es.activeLearners) || 0, t("adminActiveLearners"), null, "brand")}
            ${kpiCard("clipboard-check", esExams, t("adminCompletedExams"), null, "")}
            ${kpiCard("target", esExams ? passRate + "%" : "—", t("adminPassRate"), null, "accent")}
            ${kpiCard("x", esExams ? failRate + "%" : "—", t("adminFailRate"), null, "")}
            ${kpiCard("bar-chart-3", (Number(es.avgPct) || 0) + "%", t("adminAvgPerf"), null, "")}
          </div>
        </div>
        ${topicPerf ? `<div class="admin-block"><div class="admin-block-head"><h2>${esc(t("adminTopicPerf"))}</h2></div><div class="bars">${topicPerf}</div></div>` : ""}
        <div class="admin-block"><div class="admin-block-head"><h2>${esc(t("adminMostMissed"))}</h2><span class="tiny muted">${esc(t("adminDifficulty"))}: ${Number(es.difficultyMin) || 10}+</span></div>${missList}</div>
        <div class="admin-block"><div class="admin-block-head"><h2>${esc(t("adminDifficulty"))}</h2></div>${diffList}</div>
        <div class="admin-block"><div class="admin-block-head"><h2>${esc(t("adminTrend"))}</h2></div>${esTrend}</div>`;
      })()}
      <div class="admin-note"><div>${esc(t("adminInsPrivacy"))}</div></div>
    </div>`;
  }

  /* ------------------------------------------------------- admin · help */
  async function loadAdminFaq() {
    if (!cloudReady()) return;
    adminFaqLoading = true;
    try { adminFaqData = (await window.INZIRA_SYNC.adminFaqList()) || []; }
    catch (e) { adminFaqData = []; }
    adminFaqLoading = false;
  }
  function faqStatusChip(status) {
    return status === "published"
      ? `<span class="pchip ok">${esc(t("faqPublished"))}</span>`
      : `<span class="pchip wait">${esc(t("faqDraft"))}</span>`;
  }
  function renderAdminFaqEditor() {
    const a = (adminFaqEditing && adminFaqEditing.id) ? adminFaqEditing : {};
    const cats = ["general", "learning", "exams", "payments", "account", "schools"];
    return `<div class="admin-block">
      <div class="admin-block-head"><h2>${esc(a.id ? t("faqEdit") : t("faqNew"))}</h2></div>
      <div class="admin-toolbar" style="align-items:flex-start">
        <label class="field-col" style="min-width:170px"><span>${esc(t("faqCategory"))}</span>
          <select id="faq_cat">${cats.map((c) => `<option value="${c}" ${a.category === c ? "selected" : ""}>${esc(faqCategoryLabel(c))}</option>`).join("")}</select></label>
        <label class="field-col" style="min-width:130px"><span>${esc(t("faqStatus"))}</span>
          <select id="faq_status"><option value="draft" ${a.status !== "published" ? "selected" : ""}>${esc(t("faqDraft"))}</option><option value="published" ${a.status === "published" ? "selected" : ""}>${esc(t("faqPublished"))}</option></select></label>
        <label class="field-col" style="min-width:90px"><span>${esc(t("faqSort"))}</span><input id="faq_sort" type="number" value="${Number(a.sort) || 0}"></label>
      </div>
      <div class="admin-toolbar" style="align-items:flex-start;margin-top:8px">
        <label class="field-col" style="flex:1;min-width:200px"><span>${esc(t("faqTitleRw"))}</span><input id="faq_trw" value="${esc(a.title_rw || "")}"></label>
        <label class="field-col" style="flex:1;min-width:200px"><span>${esc(t("faqTitleEn"))}</span><input id="faq_ten" value="${esc(a.title_en || "")}"></label>
        <label class="field-col" style="flex:1;min-width:200px"><span>${esc(t("faqTitleFr"))}</span><input id="faq_tfr" value="${esc(a.title_fr || "")}"></label>
      </div>
      <div class="admin-toolbar" style="align-items:flex-start;margin-top:8px">
        <label class="field-col" style="flex:1;min-width:220px"><span>${esc(t("faqBodyRw"))}</span><textarea id="faq_brw" rows="4">${esc(a.body_rw || "")}</textarea></label>
        <label class="field-col" style="flex:1;min-width:220px"><span>${esc(t("faqBodyEn"))}</span><textarea id="faq_ben" rows="4">${esc(a.body_en || "")}</textarea></label>
        <label class="field-col" style="flex:1;min-width:220px"><span>${esc(t("faqBodyFr"))}</span><textarea id="faq_bfr" rows="4">${esc(a.body_fr || "")}</textarea></label>
      </div>
      <div class="admin-actions" style="margin-top:12px">
        <button class="btn btn-primary btn-sm" data-act="admin-faq-save" ${adminBusy ? "disabled" : ""}>${esc(t("faqSave"))}</button>
        <button class="btn btn-ghost btn-sm" data-act="admin-faq-cancel">${esc(t("cancel"))}</button>
        ${a.id ? `<button class="btn btn-ghost btn-sm" data-act="admin-faq-delete" data-id="${esc(a.id)}">${esc(t("faqDelete"))}</button>` : ""}
      </div>
      <div style="margin-top:12px">${adminNote(t("faqReviewNote"))}</div>
    </div>`;
  }
  function renderAdminFaq() {
    if (adminFaqEditing) return renderAdminFaqEditor();
    if (adminFaqData === null) return adminLoadingCard();
    const rows = adminFaqData || [];
    const body = rows.length ? rows.map((a) => `
      <div class="admin-trow">
        <div class="acell" data-l="${esc(t("faqTitle"))}"><b>${esc(a.title_rw || "")}</b><small>${esc(faqCategoryLabel(a.category))} · #${Number(a.sort) || 0}</small></div>
        <div class="acell" data-l="${esc(t("faqStatus"))}">${faqStatusChip(a.status)}</div>
        <div class="acell"><button class="btn btn-ghost btn-sm" data-act="admin-faq-edit" data-id="${esc(a.id)}">${esc(t("faqEdit"))}</button></div>
      </div>`).join("") : adminEmptyState("book-open", t("faqEmpty"));
    return `<div class="admin-block">
      <div class="admin-block-head"><h2>${esc(t("adminHelp"))}</h2><button class="btn btn-primary btn-sm" data-act="admin-faq-new">${esc(t("faqNew"))}</button></div>
      <div class="admin-table">${body}</div>
      <div style="margin-top:12px">${adminNote(t("faqAdminNote"))}</div>
    </div>`;
  }
  async function adminFaqSaveHandler() {
    if (adminBusy) return;
    const a = (adminFaqEditing && adminFaqEditing.id) ? adminFaqEditing : {};
    const val = (id) => (document.getElementById(id) || {}).value || "";
    const row = {
      p_id: a.id || null,
      p_category: val("faq_cat") || "general",
      p_title_rw: val("faq_trw"),
      p_title_en: val("faq_ten") || null,
      p_title_fr: val("faq_tfr") || null,
      p_body_rw: val("faq_brw"),
      p_body_en: val("faq_ben") || null,
      p_body_fr: val("faq_bfr") || null,
      p_status: val("faq_status") || "draft",
      p_sort: Number(val("faq_sort")) || 0
    };
    if (!row.p_title_rw.trim() || !row.p_body_rw.trim()) { toast.warning(t("faqNeedRw")); return; }
    adminBusy = true;
    try {
      await window.INZIRA_SYNC.adminFaqSave(row);
      adminFaqData = null; adminFaqEditing = null; faqData = null;
      await loadAdminFaq();
      toast.success(t("faqSaved"));
    } catch (e) { toast.error(t("payErr")); }
    adminBusy = false;
    if (current === "admin") renderAdmin();
  }
  async function adminFaqDeleteHandler(id) {
    if (!id || adminBusy) return;
    const ok = await confirmDialog({
      title: t("faqDelete"), message: t("faqDeleteConfirm"),
      confirmText: t("faqDelete"), cancelText: t("cancel"), danger: true
    });
    if (!ok) return;
    adminBusy = true;
    try {
      await window.INZIRA_SYNC.adminFaqDelete(id);
      adminFaqData = null; adminFaqEditing = null; faqData = null;
      await loadAdminFaq();
      toast.success(t("ok"));
    } catch (e) { toast.error(t("payErr")); }
    adminBusy = false;
    if (current === "admin") renderAdmin();
  }

  /* ------------------------------------------------- admin · notifications */
  async function loadAdminNotifications() {
    if (!cloudReady()) return;
    adminNotifLoading = true;
    try { adminNotifData = (await window.INZIRA_SYNC.adminNotificationsList(40)) || []; }
    catch (e) { adminNotifData = []; }
    adminNotifLoading = false;
  }
  function renderAdminNotifications() {
    if (adminNotifData === null) return adminLoadingCard();
    const rows = adminNotifData || [];
    const cats = ["general", "learning", "exams", "payments", "account", "schools", "support"];
    const list = rows.length ? rows.map((n) => `
      <div class="admin-trow">
        <div class="acell" data-l="${esc(t("notifTitle"))}"><b>${esc(n.title || "")}</b><small>${esc(faqCategoryLabel(n.category))} · ${n.userId ? esc(t("notifToOne")) : esc(t("notifBroadcast"))}</small></div>
        <div class="acell" data-l="${esc(t("adminDate"))}">${esc(schoolDate(n.at))}</div>
        <div class="acell" data-l="${esc(t("notifReads"))}">${Number(n.reads) || 0}</div>
      </div>`).join("") : adminEmptyState("bell", t("notifEmpty"));
    return `<div class="admin-stack">
      <div class="admin-block">
        <div class="admin-block-head"><h2>${esc(t("notifSendTitle"))}</h2></div>
        <div class="admin-toolbar" style="align-items:flex-start">
          <label class="field-col" style="min-width:160px"><span>${esc(t("faqCategory"))}</span><select id="notif_cat">${cats.map((c) => `<option value="${c}">${esc(faqCategoryLabel(c))}</option>`).join("")}</select></label>
          <label class="field-col" style="flex:1;min-width:240px"><span>${esc(t("notifUserId"))}</span><input id="notif_user" placeholder="${esc(t("notifUserIdPh"))}"></label>
        </div>
        <div class="admin-toolbar" style="align-items:flex-start;margin-top:8px">
          <label class="field-col" style="flex:1;min-width:200px"><span>${esc(t("faqTitleRw"))}</span><input id="notif_trw"></label>
          <label class="field-col" style="flex:1;min-width:200px"><span>${esc(t("faqTitleEn"))}</span><input id="notif_ten"></label>
          <label class="field-col" style="flex:1;min-width:200px"><span>${esc(t("faqTitleFr"))}</span><input id="notif_tfr"></label>
        </div>
        <div class="admin-toolbar" style="align-items:flex-start;margin-top:8px">
          <label class="field-col" style="flex:1;min-width:220px"><span>${esc(t("faqBodyRw"))}</span><textarea id="notif_brw" rows="2"></textarea></label>
          <label class="field-col" style="flex:1;min-width:220px"><span>${esc(t("faqBodyEn"))}</span><textarea id="notif_ben" rows="2"></textarea></label>
          <label class="field-col" style="flex:1;min-width:220px"><span>${esc(t("faqBodyFr"))}</span><textarea id="notif_bfr" rows="2"></textarea></label>
        </div>
        <div class="admin-actions" style="margin-top:12px"><button class="btn btn-primary btn-sm" data-act="admin-notif-send" ${adminNotifSending ? "disabled" : ""}>${esc(t("notifSend"))}</button></div>
        <div style="margin-top:12px">${adminNote(t("notifSendNote"))}</div>
      </div>
      <div class="admin-block">
        <div class="admin-block-head"><h2>${esc(t("notifRecent"))}</h2></div>
        <div class="admin-table">${list}</div>
      </div>
    </div>`;
  }
  async function adminNotifSendHandler() {
    if (adminNotifSending) return;
    const val = (id) => (document.getElementById(id) || {}).value || "";
    const row = {
      p_user_id: val("notif_user").trim() || null,
      p_category: val("notif_cat") || "general",
      p_title_rw: val("notif_trw"),
      p_title_en: val("notif_ten") || null,
      p_title_fr: val("notif_tfr") || null,
      p_body_rw: val("notif_brw") || null,
      p_body_en: val("notif_ben") || null,
      p_body_fr: val("notif_bfr") || null,
      p_link: null
    };
    if (!row.p_title_rw.trim()) { toast.warning(t("notifNeedTitle")); return; }
    if (!row.p_user_id) {
      const ok = await confirmDialog({
        title: t("notifSendTitle"), message: t("notifBroadcastConfirm"),
        confirmText: t("ok"), cancelText: t("cancel")
      });
      if (!ok) return;
    }
    adminNotifSending = true;
    try {
      await window.INZIRA_SYNC.adminNotificationSend(row);
      adminNotifData = null;
      await loadAdminNotifications();
      toast.success(t("notifSent"));
      refreshNotifications();
    } catch (e) { toast.error(t("payErr")); }
    adminNotifSending = false;
    if (current === "admin") renderAdmin();
  }

  function renderAdmin() {
    if (!isAdmin()) {
      view.innerHTML = `<div class="stack">
        <button class="back-link" data-act="go-settings">${ico("arrow-left", "ico")} ${esc(t("back"))}</button>
        <div class="card admin-denied">${ico("lock", "ico")}<div><b>${esc(t("adminNeedAdmin"))}</b><p class="small muted">${esc(t("adminSignInFirst"))}</p></div></div>
      </div>`;
      return;
    }
    if (!["overview", "insights", "notifications", "payments", "irembo", "learners", "schools", "content", "questions", "help", "support", "certificates", "system"].includes(adminTab)) adminTab = "overview";
    const stats = adminStats();
    // Never re-render from a load already in flight: the original load's
    // .then will re-render. Without these guards a slow admin request can
    // create a render/microtask loop and freeze the page.
    if (cloudReady() && (adminRows === null || adminProfiles === null) && !adminLoading) {
      loadAdmin().then(() => { if (current === "admin") renderAdmin(); });
    }
    if (cloudReady() && adminSchools === null && !adminSchoolsLoading) {
      loadAdminSchools().then(() => { if (current === "admin") renderAdmin(); });
    }
    if (cloudReady() && adminTab === "schools" && adminSchoolId && adminSchool === null && !adminSchoolError && !adminSchoolLoading) {
      loadAdminSchool(adminSchoolId).then(() => { if (current === "admin") renderAdmin(); });
    }
    if (cloudReady() && adminTab === "insights" && adminInsightsData === null && !adminInsightsLoading) {
      loadAdminInsights().then(() => { if (current === "admin" && adminTab === "insights") renderAdmin(); });
    }
    if (cloudReady() && adminTab === "help" && adminFaqData === null && !adminFaqLoading) {
      loadAdminFaq().then(() => { if (current === "admin" && adminTab === "help") renderAdmin(); });
    }
    if (cloudReady() && adminTab === "notifications" && adminNotifData === null && !adminNotifLoading) {
      loadAdminNotifications().then(() => { if (current === "admin" && adminTab === "notifications") renderAdmin(); });
    }
    if (cloudReady() && (adminTab === "overview" || adminTab === "support") && adminSupportData === null && !adminSupportLoading) {
      loadAdminSupport().then(() => { if (current === "admin" && (adminTab === "overview" || adminTab === "support")) renderAdmin(); });
    }
    if (cloudReady() && adminTab === "support" && adminSupportThreadId && adminSupportThreadData === null && !adminSupportThreadLoading) {
      loadAdminSupportThread(adminSupportThreadId).then(() => { if (current === "admin" && adminTab === "support") renderAdmin(); });
    }
    if (cloudReady() && adminTab === "certificates" && adminCertData === null && !adminCertLoading) {
      loadAdminCertificates().then(() => { if (current === "admin" && adminTab === "certificates") renderAdmin(); });
    }
    if (cloudReady() && adminTab === "questions" && adminQuestionData === null && !adminQuestionLoading) {
      loadAdminQuestions().then(() => { if (current === "admin" && adminTab === "questions") renderAdmin(); });
    }
    if (cloudReady() && adminTab === "irembo" && adminIremboRows === null && !adminIremboLoading) {
      loadAdminIrembo().then(() => { if (current === "admin" && adminTab === "irembo") renderAdmin(); });
    }
    if (cloudReady() && adminTab === "system" && adminReferralData === null && !adminReferralLoading && !adminReferralError) {
      loadAdminReferrals().then(() => { if (current === "admin" && adminTab === "system") renderAdmin(); });
    }
    let body;
    if (adminTab === "insights") body = renderAdminInsights();
    else if (adminTab === "notifications") body = renderAdminNotifications();
    else if (adminTab === "support") body = renderAdminSupport();
    else if (adminTab === "certificates") body = renderAdminCertificates();
    else if (adminTab === "help") body = renderAdminFaq();
    else if (adminTab === "payments") body = renderAdminPayments();
    else if (adminTab === "irembo") body = renderAdminIrembo();
    else if (adminTab === "learners") body = renderAdminLearners();
    else if (adminTab === "schools") body = adminSchoolId ? renderAdminSchoolDetail() : renderAdminSchools();
    else if (adminTab === "content") body = renderAdminContent();
    else if (adminTab === "questions") body = renderAdminQuestions();
    else if (adminTab === "system") body = renderAdminSystem();
    else body = renderAdminOverview();
    view.innerHTML = `<div class="admin">
      ${adminHeader()}
      ${adminTabs(stats)}
      <div class="admin-body">${body}</div>
    </div>`;
  }

  function csvCell(value) {
    let s = value === null || value === undefined ? "" : String(value);
    // Spreadsheet formula injection guard.
    if (/^[=+\-@]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function downloadCsv(name, header, rows) {
    const csv = "\uFEFF" + [header].concat(rows).map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
    try {
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success(t("ok"));
    } catch (e) { toast.error(t("payErr")); }
  }
  function exportLearners() {
    const profiles = adminProfiles || [];
    if (!profiles.length) { toast.warning(t("adminNoLearners")); return; }
    downloadCsv("inzira-learners.csv",
      ["name", "phone", "plan", "expires", "school", "role", "joined"],
      profiles.map((p) => [
        p.name || "", p.phone || "", p.plan || "",
        p.plan_expires ? String(p.plan_expires).slice(0, 10) : "",
        p.school_code || "", p.role || "",
        p.created_at ? String(p.created_at).slice(0, 10) : ""
      ]));
  }
  function exportPayments() {
    const rows = adminRows || [];
    if (!rows.length) { toast.warning(t("adminEmpty")); return; }
    const byId = learnerById();
    downloadCsv("inzira-payments.csv",
      ["date", "learner", "phone", "plan", "amount_rwf", "ft_id", "ref", "status", "note"],
      rows.map((p) => {
        const l = byId[p.user_id] || {};
        return [
          p.created_at ? String(p.created_at).slice(0, 10) : "",
          l.name || "", (l.phone || p.phone || ""), p.plan || "",
          p.amount || "", p.txn || "", p.ref || "", p.status || "", p.note || ""
        ];
      }));
  }

  // Filtering in place keeps the caret in the search box: no re-render per key.
  function filterAdminRows(input, emptyId) {
    const q = (input.value || "").trim().toLowerCase();
    const panel = input.closest(".admin-body") || document;
    const rows = panel.querySelectorAll(".admin-trow");
    let shown = 0;
    rows.forEach((row) => {
      const hit = !q || (row.dataset.search || "").indexOf(q) >= 0;
      row.classList.toggle("hide", !hit);
      if (hit) shown++;
    });
    const empty = emptyId ? document.getElementById(emptyId) : null;
    if (empty) empty.classList.toggle("hide", shown > 0 || !rows.length);
  }

  async function adminIremboDecide(id, status) {
    if (!id || adminBusy) return;
    if (status === "retry_job") {
      adminBusy = true;
      try {
        await window.INZIRA_SYNC.adminRequeueIremboJob(id);
        toast.success(t("adminIremboRequeued"));
        adminIremboRows = null;
        adminIremboJobs = null;
        await loadAdminIrembo(true);
      } catch (e) { toast.error(t("payErr")); }
      adminBusy = false;
      if (current === "admin") renderAdmin();
      return;
    }
    const noteEl = document.getElementById("iremboNote-" + id);
    const note = noteEl ? noteEl.value.trim() : "";
    if (status === "rejected" && !note) { toast.warning(t("adminIremboNoteRequired")); return; }
    adminBusy = true;
    try {
      await window.INZIRA_SYNC.adminDecideIremboRequest({ id, status, note });
      toast.success(t("adminIremboUpdated"));
      adminIremboRows = null;
      adminIremboJobs = null;
      await loadAdminIrembo(true);
    } catch (e) { toast.error(t("payErr")); }
    adminBusy = false;
    if (current === "admin") renderAdmin();
  }

  async function adminDecide(id, ok) {
    if (adminBusy) return;
    adminBusy = true;
    renderAdmin();
    try {
      if (ok) {
        await window.INZIRA_SYNC.approvePayment(id);
        toast.success(t("adminDone"));
        if (authUser()) pullSync();
      } else {
        await window.INZIRA_SYNC.rejectPayment(id, null);
        toast.info(t("adminRejected"));
      }
      smsCheck = null;
      await loadAdmin(true);
    } catch (e) {
      toast.error(t("payErr"));
    }
    adminBusy = false;
    if (current === "admin") renderAdmin();
  }

  function copyText(value) {
    if (!value) return;
    const done = () => toast.success(t("payCopied"));
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(done, () => {});
        return;
      }
    } catch (e) { /* fall through */ }
    try {
      const ta = document.createElement("textarea");
      ta.value = value;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      done();
    } catch (e) { /* nothing more we can do */ }
  }

  function unlockReviewer() {
    const input = $("#reviewerInput");
    const code = (input.value || "").trim().toUpperCase();
    if (REVIEWER_CODES[code]) {
      state.reviewer = true;
      save();
      toast.success(t("reviewerUnlocked"));
      renderSettings();
    } else {
      toast.warning(t("invalidCode"));
    }
  }

  // Force the newest content: drop the offline cache and any installed worker,
  // then reload. This is the cure for a device stuck on an old bundle.
  async function checkUpdates() {
    const busy = toast.loading(t("checkUpdates"));
    try {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister()));
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    } catch (e) { /* ignore */ }
    busy.close();
    toast.success(t("updatesDone"));
    setTimeout(() => location.reload(), 600);
  }

  /* ------------------------------------------------------------------ wire */
  // Navigation is delegated so the sidebar, the bottom bar and the cloned
  // mobile drawer all share one handler.
  document.addEventListener("click", (e) => {
    const navBtn = e.target.closest(".tab[data-nav], .side-item[data-nav]");
    if (!navBtn) return;
    nav(navBtn.dataset.nav);
    closeDrawer();
  });

  // Language cycle, shared by the (desktop) topbar button and the drawer row.
  document.addEventListener("click", (e) => {
    const lb = e.target.closest("[data-lang-cycle]");
    if (!lb) return;
    const order = ["rw", "en", "fr"];
    setLang(order[(order.indexOf(state.lang) + 1) % order.length]);
    document.querySelectorAll("[data-lang-label]").forEach((el) => { el.textContent = state.lang.toUpperCase(); });
  });

  /* --------------------------------------------------------------- drawer */
  const drawerEl = document.getElementById("drawer");
  const drawerScrim = document.getElementById("drawerScrim");
  const drawerPanel = document.getElementById("drawerPanel");
  const menuBtn = document.getElementById("menuBtn");
  let drawerTimer = null;

  function openDrawer() {
    if (!drawerEl || !drawerPanel) return;
    const src = document.querySelector(".sidebar");
    drawerPanel.innerHTML = src ? src.innerHTML : "";
    drawerPanel.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    hydrateIcons(drawerPanel);
    clearTimeout(drawerTimer);
    drawerScrim.hidden = false;
    requestAnimationFrame(() => drawerScrim.classList.add("show"));
    drawerEl.classList.add("open");
    drawerEl.setAttribute("aria-hidden", "false");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "true");
    document.body.classList.add("drawer-open");
    const closeBtn = document.getElementById("drawerClose");
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }
  function closeDrawer() {
    if (!drawerEl || !drawerEl.classList.contains("open")) return;
    drawerEl.classList.remove("open");
    drawerEl.setAttribute("aria-hidden", "true");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
    document.body.classList.remove("drawer-open");
    drawerScrim.classList.remove("show");
    clearTimeout(drawerTimer);
    drawerTimer = setTimeout(() => {
      if (drawerEl.classList.contains("open")) return;
      drawerScrim.hidden = true;
      if (drawerPanel) drawerPanel.innerHTML = "";
    }, 240);
  }
  if (menuBtn) menuBtn.addEventListener("click", openDrawer);
  document.getElementById("drawerClose")?.addEventListener("click", closeDrawer);
  if (drawerScrim) drawerScrim.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    setExamNav(false); closeDrawer();
    if (current === "sign") {
      const s = SIGNS[activeSign];
      signTab = s && s.bank ? "exam" : "cards";
      nav("signs");
    }
  });

  $("#langBtn").addEventListener("click", () => {
    const order = ["rw", "en", "fr"];
    setLang(order[(order.indexOf(state.lang) + 1) % order.length]);
  });

  view.addEventListener("click", (e) => {
    const opt = e.target.closest("[data-opt]");
    if (opt) { selectOption(Number(opt.dataset.opt)); return; }

    const qnav = e.target.closest("[data-q]");
    if (qnav) {
      if (exam) {
        const q = Number(qnav.dataset.q);
        if (q >= 0 && q < exam.questions.length) {
          exam.idx = q;
          document.body.classList.remove("exam-sheet-open");
          render();
          window.scrollTo({ top: 0 });
        }
      }
      return;
    }

    const examRow = e.target.closest("[data-exam]");
    if (examRow) {
      activeExamIndex = Number(examRow.dataset.exam);
      current = "exam-detail";
      render();
      window.scrollTo({ top: 0 });
      return;
    }

    const popt = e.target.closest("[data-popt]");
    if (popt) {
      if (practice && !practice.answered) {
        practice.selected = Number(popt.dataset.popt);
        renderPractice();
      }
      return;
    }

    const snav = e.target.closest("[data-sign-nav]");
    if (snav) {
      const nb = signNeighbors();
      const target = snav.dataset.signNav === "prev" ? nb.prev : nb.next;
      if (target) { activeSign = target; render(); window.scrollTo({ top: 0 }); }
      return;
    }

    const sign = e.target.closest("[data-sign]");
    if (sign) { activeSign = sign.dataset.sign; current = "sign"; render(); window.scrollTo({ top: 0 }); return; }

    const fq = e.target.closest("[data-faq]");
    if (fq) { activeFaqId = fq.dataset.faq; render(); window.scrollTo({ top: 0 }); return; }

    const nt = e.target.closest("[data-notif]");
    if (nt) { openNotification(nt.dataset.notif); return; }

    const sup = e.target.closest("[data-support]");
    if (sup) { openSupportThread(sup.dataset.support); return; }

    const lesson = e.target.closest("[data-lesson]");
    if (lesson) { openLesson(lesson.dataset.lesson, lesson.dataset.anchor || null); return; }

    const signTabBtn = e.target.closest("[data-sign-tab]");
    if (signTabBtn) { signTab = signTabBtn.dataset.signTab; signFamily = "all"; render(); return; }

    const family = e.target.closest("[data-family]");
    if (family) { signFamily = family.dataset.family; render(); return; }

    const planBtn = e.target.closest("[data-plan]");
    if (planBtn) { pay.plan = planBtn.dataset.plan; state.renew = true; renderPay(); return; }

    const copy = e.target.closest("[data-copy]");
    if (copy) { copyText(copy.dataset.copy); return; }

    const sOpen = e.target.closest("[data-admin-school-open]");
    if (sOpen) { adminSchoolId = sOpen.dataset.adminSchoolOpen; adminSchool = null; adminSchoolError = false; renderAdmin(); return; }
    const sBack = e.target.closest("[data-admin-school-back]");
    if (sBack) { adminSchoolId = null; adminSchool = null; adminSchoolError = false; renderAdmin(); return; }
    const sNew = e.target.closest("[data-admin-school-new]");
    if (sNew) { adminSchoolNew = true; renderAdmin(); return; }
    const sCancel = e.target.closest("[data-admin-school-cancel]");
    if (sCancel) { adminSchoolNew = false; renderAdmin(); return; }
    const sCreate = e.target.closest("[data-admin-school-create]");
    if (sCreate) { adminSchoolCreate(); return; }
    const sSave = e.target.closest("[data-admin-school-save]");
    if (sSave) { adminSchoolSave(sSave.dataset.adminSchoolSave); return; }
    const mSave = e.target.closest("[data-admin-member-save]");
    if (mSave) { adminMemberSave(mSave.dataset.adminMemberSave); return; }
    const mRevoke = e.target.closest("[data-admin-member-revoke]");
    if (mRevoke) { adminMemberRevoke(mRevoke.dataset.adminMemberRevoke); return; }
    const pCreate = e.target.closest("[data-admin-pay-create]");
    if (pCreate) { adminPayCreate(pCreate.dataset.adminPayCreate); return; }
    const pApprove = e.target.closest("[data-admin-pay-approve]");
    if (pApprove) { adminPayDecide(pApprove.dataset.adminPayApprove, true); return; }
    const pReject = e.target.closest("[data-admin-pay-reject]");
    if (pReject) { adminPayDecide(pReject.dataset.adminPayReject, false); return; }
    const rCreate = e.target.closest("[data-admin-review-create]");
    if (rCreate) { adminReviewCreate(rCreate.dataset.adminReviewCreate); return; }
    const rStatus = e.target.closest("[data-admin-review-status]");
    if (rStatus) { adminReviewStatus(rStatus.dataset.reviewId, rStatus.dataset.adminReviewStatus); return; }

    const isvc = e.target.closest("[data-irembo-service]");
    if (isvc) {
      iremboServiceCode = isvc.dataset.iremboService;
      if (current === "irembo") { render(); window.scrollTo({ top: 0 }); }
      return;
    }

    const iact = e.target.closest("[data-irembo-action]");
    if (iact) { adminIremboDecide(iact.dataset.iremboId, iact.dataset.iremboAction); return; }

    const ifilter = e.target.closest("[data-irembo-filter]");
    if (ifilter) { adminIremboFilter = ifilter.dataset.iremboFilter; renderAdmin(); return; }

    const atab = e.target.closest("[data-admin-tab]");
    if (atab) { adminTab = atab.dataset.adminTab; renderAdmin(); return; }

    const stab = e.target.closest("[data-school-tab]");
    if (stab) { schoolTab = stab.dataset.schoolTab; schoolLearnerId = null; render(); return; }

    const pfilter = e.target.closest("[data-pay-filter]");
    if (pfilter) { adminPayFilter = pfilter.dataset.payFilter; renderAdmin(); return; }

    const lfilter = e.target.closest("[data-learner-filter]");
    if (lfilter) { adminLearnerFilter = lfilter.dataset.learnerFilter; renderAdmin(); return; }

    const approve = e.target.closest("[data-approve]");
    if (approve) { adminDecide(approve.dataset.approve, true); return; }

    const reject = e.target.closest("[data-reject]");
    if (reject) { adminDecide(reject.dataset.reject, false); return; }

    const topic = e.target.closest("[data-topic]");
    if (topic) { startPractice(topic.dataset.topic); return; }

    const mockBtn = e.target.closest("[data-mock]");
    if (mockBtn) { openMock(Number(mockBtn.dataset.mock)); return; }

    const saveBtn = e.target.closest("[data-save]");
    if (saveBtn) {
      toggleSaved(saveBtn.dataset.save);
      if (current === "practice") renderPractice();
      return;
    }

    const unsaveBtn = e.target.closest("[data-unsave]");
    if (unsaveBtn) {
      toggleSaved(unsaveBtn.dataset.unsave);
      if (current === "saved") renderSaved();
      return;
    }

    const lang = e.target.closest("[data-lang]");
    if (lang) { setLang(lang.dataset.lang); return; }

    const themeBtn = e.target.closest("[data-theme-set]");
    if (themeBtn) {
      state.theme = themeBtn.dataset.themeSet;
      save();
      applyTheme();
      renderSettings();
      return;
    }

    const act = e.target.closest("[data-act]");
    if (!act) return;

    switch (act.dataset.act) {
      case "start-exam": nav("mocks"); break;
      case "go-mocks": nav("mocks"); break;
      case "go-saved": nav("saved"); break;
      case "practice-saved": startPractice("saved"); break;
      case "restart-practice": startPractice(practice ? practice.topic : "all"); break;
      case "retry-mock": openMock((exam && exam.result && exam.result.mock) || pendingMock || 1); break;
      case "begin-exam": startExam(); break;
      case "welcome-next":
        if (welcomeStep < 2) { welcomeStep++; renderWelcome(); }
        else { finishWelcome(); }
        break;
      case "welcome-skip": finishWelcome(); break;
      case "welcome-signin": finishWelcome("account"); break;
      case "open-tour": {
        const back = current === "help" ? "help" : current === "settings" ? "settings" : "home";
        openTour(null, { returnTo: back });
        break;
      }
      case "go-irembo": nav("irembo"); break;
      case "irembo-submit": submitIrembo(); break;
      case "irembo-back": iremboServiceCode = null; render(); window.scrollTo({ top: 0 }); break;
      case "irembo-retry": iremboError = false; iremboServices = null; iremboRows = null; iremboJobs = null; render(); break;
      case "irembo-refresh":
        iremboError = false; iremboServices = null; iremboRows = null; iremboJobs = null;
        render();
        break;
      case "go-practice": nav("practice"); break;
      case "go-stats": nav("stats"); break;
      case "go-lessons":
        nav("practice");
        setTimeout(() => {
          const el = document.getElementById("hub-lessons");
          if (el && current === "practice") el.scrollIntoView({ block: "start", behavior: "smooth" });
        }, 60);
        break;
      case "lesson-next": {
        const idx = LESSONS.findIndex((l, i) => !lessonLocked(i) && !lessonRead(l.id));
        if (idx >= 0) openLesson(LESSONS[idx].id);
        else nav("practice");
        break;
      }
      case "go-signs": if (act.dataset.tab) signTab = act.dataset.tab; nav("signs"); break;
      case "back-lessons": nav("practice"); break;
      case "go-pay": nav("pay"); break;
      case "retry-premium": retryPremiumAccess(pendingMock || null); break;
      case "reload-app": try { location.reload(); } catch (e) {} break;
      case "reward-mock": startRewardedMock(); break;
      case "ad-privacy-options":
        if (window.INZIRA_ADS && window.INZIRA_ADS.showPrivacyOptions) {
          window.INZIRA_ADS.showPrivacyOptions().then(() => { if (current === "settings") renderSettings(); });
        }
        break;
      case "refresh-access":
        refreshEntitlement().then((ok) => {
          if (ok) { render(); toast.success(t("adminRefreshDone")); }
          else toast.error(t("payErr"));
        });
        break;
      case "pay-submit": submitPay(); break;
      case "toggle-renew": state.renew = true; renderPay(); break;
      case "go-admin": nav("admin"); break;
      case "ref-copy-code": refCopyHandler("code"); break;
      case "ref-copy-link": refCopyHandler("link"); break;
      case "ref-redeem": refRedeemHandler(); break;
      case "ref-start": startReferralTrialHandler(); break;
      case "ref-retry":
        referralError = false;
        loadReferralStatus(true).then(() => { if (current === "account") render(); });
        break;
      case "admin-ref-toggle-master": adminReferralToggleHandler("master"); break;
      case "admin-ref-toggle-trials": adminReferralToggleHandler("trials"); break;
      case "admin-ref-retry":
        adminReferralError = false;
        adminReferralData = null;
        loadAdminReferrals(true).then(() => { if (current === "admin" && adminTab === "system") renderAdmin(); });
        break;
      case "admin-refresh":
        resetAdminCache();
        if (current === "admin") renderAdmin();
        loadAdmin(true).then(() => {
          if (current === "admin") { toast.success(t("adminRefreshDone")); renderAdmin(); }
        });
        break;
      case "admin-export-learners": exportLearners(); break;
      case "admin-export-payments": exportPayments(); break;
      case "admin-export-schools": exportSchools(); break;
      case "admin-export-school-members": exportSchoolMembers(); break;
      case "admin-export-school-payments": exportSchoolPayments(); break;
      case "admin-export-school-reviews": exportSchoolReviews(); break;
      case "verify-sms": runVerify(); break;
      case "verify-clear": smsCheck = null; renderAdmin(); break;
      case "go-weak": {
        const w = weakTopics();
        if (w.length) startPractice(w[0].key);
        break;
      }
      case "go-settings": nav("settings"); break;
      case "go-help": nav("help"); break;
      case "go-support": nav("support"); break;
      case "support-back": supportThreadId = null; supportThreadData = null; render(); break;
      case "support-create": supportCreateHandler(); break;
      case "support-reply": supportReplyHandler(); break;
      case "admin-support-open": adminSupportThreadId = act.dataset.id; adminSupportThreadData = null; renderAdmin(); break;
      case "admin-support-back": adminSupportThreadId = null; adminSupportThreadData = null; renderAdmin(); break;
      case "admin-support-reply": adminSupportReplyHandler(); break;
      case "admin-support-resolve": adminSupportResolveHandler("resolved"); break;
      case "admin-support-reopen": adminSupportResolveHandler("open"); break;
      case "go-receipts": nav("receipts"); break;
      case "go-renewal": nav("renewal"); break;
      case "go-certificates": nav("certificates"); break;
      case "cert-issue": issueCertificateHandler(); break;
      case "cert-download": downloadCertificate(act.dataset.id); break;
      case "admin-cert-revoke": adminCertRevokeHandler(act.dataset.id); break;
      case "receipt-download": downloadReceipt(act.dataset.id); break;
      case "notif-read-all": markAllNotifications(); break;
      case "faq-back": activeFaqId = null; render(); break;
      case "go-home": nav("home"); break;
      case "go-school": nav("school"); break;
      case "school-export-payments": exportMySchoolPayments(); break;
      case "school-roster-open": schoolLearnerId = act.dataset.id; render(); break;
      case "school-roster-back": schoolLearnerId = null; render(); break;
      case "school-review-submit": schoolSubmitReview(); break;
      case "admin-faq-new": adminFaqEditing = {}; renderAdmin(); break;
      case "admin-faq-edit": adminFaqEditing = (adminFaqData || []).filter((x) => String(x.id) === String(act.dataset.id))[0] || {}; renderAdmin(); break;
      case "admin-faq-cancel": adminFaqEditing = null; renderAdmin(); break;
      case "admin-faq-save": adminFaqSaveHandler(); break;
      case "admin-faq-delete": adminFaqDeleteHandler(act.dataset.id); break;
      case "admin-notif-send": adminNotifSendHandler(); break;
      case "admin-q-open":
        adminQuestionId = act.dataset.id; adminQuestionEvents = [];
        renderAdmin(); loadAdminQuestionEvents().then(() => { if (current === "admin" && adminQuestionId) renderAdmin(); });
        window.scrollTo({ top: 0 });
        break;
      case "admin-q-back": adminQuestionId = null; adminQuestionEvents = []; renderAdmin(); break;
      case "admin-q-submit": adminQuestionSubmitHandler(); break;
      case "admin-q-approve": adminQuestionDecideHandler(act.dataset.id, true); break;
      case "admin-q-reject": adminQuestionDecideHandler(act.dataset.id, false); break;
      case "admin-q-noverify": adminQuestionReviewSetHandler("approved"); break;
      case "admin-q-needs": adminQuestionReviewSetHandler("needs_correction"); break;
      case "admin-q-mat-approve": adminMaterialDecideHandler(true); break;
      case "admin-q-mat-reject": adminMaterialDecideHandler(false); break;
      case "admin-q-toggle-materials": adminToggleMaterialsHandler(); break;
      case "admin-q-hide": adminQuestionHideHandler(act.dataset.hide === "1"); break;
      case "school-join": schoolJoin(); break;
      case "school-cancel": schoolCancelRequest(); break;
      case "school-leave": confirmSchoolLeave(); break;
      case "school-approve": schoolApproveLearner(act.dataset.id); break;
      case "school-decline": confirmSchoolDecline(act.dataset.id); break;
      case "school-revoke": confirmSchoolRevoke(act.dataset.id); break;
      case "next-q": nextQuestion(); break;
      case "prev-q": if (exam && exam.idx > 0) { exam.idx--; render(); window.scrollTo({ top: 0 }); } break;
      case "exam-nav": setExamNav(!$("#examSheet")?.classList.contains("open")); break;
      case "exam-nav-close": setExamNav(false); break;
      case "submit-exam": submitExamPrompt(); break;
      case "toggle-review": resultReviewOpen = !resultReviewOpen; { const y = window.scrollY; render(); window.scrollTo({ top: y }); } break;
      case "toggle-stats-history": statsHistoryAll = !statsHistoryAll; { const y = window.scrollY; render(); window.scrollTo({ top: y }); } break;
      case "toggle-row": {
        const i = Number(act.dataset.i);
        resultOpenRow = resultOpenRow === i ? -1 : i;
        const y = window.scrollY;
        render();
        window.scrollTo({ top: y });
        break;
      }
      case "quit-exam":
        confirmDialog({
          title: t("quit"), message: t("quitConfirm"),
          confirmText: t("quit"), cancelText: t("cancel"), danger: true
        }).then((ok) => { if (ok) { stopTimer(); exam = null; nav("home"); } });
        break;
      case "next-practice": nextPractice(); break;
      case "check-answer":
        if (practice && !practice.answered && practice.selected != null) answerPractice(practice.selected);
        break;
      case "exit-practice": practice = null; nav("practice"); break;
      case "unlock-reviewer": unlockReviewer(); break;
      case "check-updates": checkUpdates(); break;
      case "go-account": nav("account"); break;
      case "auth-submit": submitAuth(); break;
      case "auth-forgot": requestReset(); break;
      case "auth-google": googleAuthHandler(); break;
      case "recover-save": saveRecoveredPassword(); break;
      case "recover-cancel": cancelRecovery(); break;
      case "toggle-pass": togglePassword(); break;
      case "save-profile": saveProfile(); break;
      case "profile-edit":
        profileEditing = true;
        render();
        { const el = document.getElementById("p_name"); if (el) { el.focus(); el.select(); } }
        break;
      case "profile-cancel": profileEditing = false; render(); break;
      case "go-notifications": nav("notifications"); break;
      case "sign-out": signOut(); break;
      case "reset":
        confirmDialog({
          title: t("reset"), message: t("resetConfirm"),
          confirmText: t("reset"), cancelText: t("cancel"), danger: true
        }).then((ok) => {
          if (!ok) return;
          state = defaults();
          save();
          clearReferralLocal();
          setPendingRef(null);
          clearEntitlement();
          clearPremiumCache();
          resetCorrections();
          clearCorrectionsCache();
          adminBankData = null;
          schoolContext = null;
          learnerSchoolData = null;
          schoolRosterData = null;
          schoolRequestsData = null;
          updateSchoolEntry();
          setPendingSchool(null);
          applyRole(null);
          toast.success(t("ok"));
          nav("home");
        });
        break;
    }
  });

  view.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target && e.target.id === "refCodeInput") {
      e.preventDefault();
      refRedeemHandler();
    }
  });

  view.addEventListener("input", (e) => {
    if (e.target.id === "adminPaySearch") filterAdminRows(e.target, "adminPayNoMatch");
    else if (e.target.id === "adminLearnerSearch") filterAdminRows(e.target, "adminLearnerNoMatch");
    else if (e.target.id === "adminSchoolSearch") filterAdminRows(e.target, "adminSchoolNoMatch");
    else if (e.target.id === "adminQSearch" || e.target.id === "adminQTopic" || e.target.id === "adminQStatus") applyAdminQFilters();
  });

  window.addEventListener("scroll", () => {
    const bar = $(".topbar");
    if (bar) bar.classList.toggle("scrolled", window.scrollY > 6);
  }, { passive: true });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      touchSchoolPresence();
      if (authUser() && cloudReady()) {
        if (trialGuardOn || trialRunning() || (entitlement && entitlement.referralTrial)) refreshEntitlement().catch(() => {});
        if (current === "account" && !refInputBusy() && Date.now() - referralLoadedAt > 10000) loadReferralStatus(true);
      }
      updateTrialBanner();
    }
  });
  window.addEventListener("online", () => {
    if (authUser() && cloudReady()) {
      touchSchoolPresence();
      if (trialGuardOn || trialRunning() || (entitlement && entitlement.referralTrial)) refreshEntitlement().catch(() => {});
      if (pendingRefCode || referralError) loadReferralStatus(true);
    }
    if (current === "irembo") { iremboError = false; iremboServices = null; iremboRows = null; iremboJobs = null; render(); }
  });

  /* --------------------------------------------------------------- startup */
  load();
  loadPendingSchool();
  capturePendingRef();
  if (!state.onboarded) current = "welcome";
  render();
  updateAccountBtn();

  // Finish a returning Google OAuth redirect (or surface a cancelled attempt).
  if (window.INZIRA_AUTH && window.INZIRA_AUTH.consumeOAuth) {
    window.INZIRA_AUTH.consumeOAuth().then((r) => {
      if (r && r.error) { toast.error(t("googleError")); render(); }
      else if (r && r.ok) { render(); updateAccountBtn(); }
    });
  }

  $("#langBtn").textContent = state.lang.toUpperCase();
  $("#brandSub").textContent = t("tagline");
  syncChrome();
  if (state.lang !== "rw") document.documentElement.lang = state.lang;
  applyTheme();
  hydrateIcons();

  function hideSplash() {
    const el = document.getElementById("splash");
    if (!el || el.classList.contains("hide")) return;
    el.classList.add("hide");
    setTimeout(() => { if (el.parentNode) el.remove(); }, 500);
  }
  // Leave the splash only once the first screen has actually rendered. A short
  // minimum keeps it from flashing; the long fallback guarantees an escape.
  requestAnimationFrame(() => setTimeout(hideSplash, 500));
  setTimeout(hideSplash, 2800);
  if (window.matchMedia) {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    if (mq.addEventListener) mq.addEventListener("change", () => {
      if ((state.theme || "auto") === "auto") applyTheme();
    });
  }

  const acctBtn = document.getElementById("accountBtn");
  if (acctBtn) acctBtn.addEventListener("click", () => nav("account"));
  const adminTop = document.getElementById("adminTopBtn");
  if (adminTop) adminTop.addEventListener("click", () => nav("admin"));
  const notifTop = document.getElementById("notifBtn");
  if (notifTop) notifTop.addEventListener("click", () => nav("notifications"));
  updateNotifBadge();
  updateAdminEntry();
  if (window.INZIRA_AUTH) {
    window.INZIRA_AUTH.onChange(() => {
      resetAdminCache();
      updateAccountBtn();
      if (authUser() && cloudReady()) {
        pullSync();
        refreshNotifications();
        maybeRenewalNotice();
        refreshCorrections();
      } else {
        if (!authUser()) {
          const hadTour = tourOpen;
          if (hadTour) closeTour({ restore: false });
          clearReferralLocal();
          clearEntitlement();
          clearPremiumCache();
          resetCorrections();
          clearCorrectionsCache();
          adminBankData = null;
          schoolContext = null;
          schoolContextSynced = false;
          learnerSchoolData = null;
          schoolRosterData = null;
          schoolRequestsData = null;
          notifUnread = 0;
          notifData = null;
          supportListData = null;
          supportThreadId = null;
          supportThreadData = null;
          iremboServices = null;
          iremboRows = null;
          iremboJobs = null;
          iremboServiceCode = null;
          iremboBusy = false;
          iremboError = false;
          updateNotifBadge();
          updateSchoolEntry();
          if (hadTour) { current = "home"; render(); }
        }
        if (current === "account" || current === "admin") render();
      }
    });
  }

  (async function bootEntitlement() {
    await loadEntitlementCache();
    // A referral pass that ran out while the app was closed must be purged
    // before any premium content can be read.
    await bootReferralSweep();
    // Apply any cached approved corrections immediately (offline-safe),
    // then refresh from the server when online.
    const cachedOverlay = loadCorrectionsCache();
    if (cachedOverlay) applyCorrections(cachedOverlay);
    // School join link: prefill the join-request screen after sign-in.
    // A code no longer unlocks a device by itself.
    try {
      const params = new URLSearchParams(location.search);
      const code = params.get("school") || params.get("s");
      if (code) {
        setPendingSchool(String(code).trim().toUpperCase());
        if (!authUser()) toast.warning(t("schoolSignIn"));
        else if (!cloudReady()) toast.warning(t("schoolOffline"));
      }
    } catch (err) { /* malformed URL: ignore */ }

    try { const vv = new URLSearchParams(location.search).get("verify"); if (vv) { verifyCode = vv.trim().toUpperCase(); current = "verify"; } } catch (e) {}
    render();
    metric("app_open", { mode: authMode() });
    refreshNotifications();
    maybeRenewalNotice();
    if (cloudReady()) {
      const synced = await pullSync();
      if (!synced && entitlementActive()) {
        const loaded = await ensurePremium();
        if (loaded) render();
      }
      if (await refreshCorrections()) render();
    } else if (entitlementActive()) {
      const ok = await ensurePremium();
      if (ok) render();
    }
  })();

  var inNativeShell = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  if ("serviceWorker" in navigator && location.protocol !== "file:" && !inNativeShell) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }

  /* ------------------------------------------------- native shell bridge */
  // Used by native.js (Android/Capacitor) for the hardware back button and
  // to know which screen is active. Never meant for the public web build.
  window.addEventListener("inzira:ads-state", () => {
    try { if (current === "settings") renderSettings(); } catch (e) {}
  });

  window.__inzira = {
    get screen() { return current; },
    adFree() { return entitlementActive(); },
    back() {
      try {
        if (current === "exam") {
          if (exam) {
            confirmDialog({
              title: t("quit"), message: t("quitConfirm"),
              confirmText: t("quit"), cancelText: t("cancel"), danger: true
            }).then((ok) => { if (ok) { stopTimer(); exam = null; nav("home"); } });
          }
          return true; // never drop the user straight out of a paper
        }
        if (current === "paywall") { nav("home"); return true; }
        if (current === "practice" && practice) { practice = null; nav("practice"); return true; }
        if (current === "saved") { nav("practice"); return true; }
        if (current === "lesson") { nav("practice"); return true; }
        if (current === "sign") { nav("signs"); return true; }
        if (current === "result") { nav("mocks"); return true; }
        if (current === "exam-intro") { nav("mocks"); return true; }
        if (current === "welcome") { finishWelcome(); return true; }
        if (current === "irembo") { nav("home"); return true; }
        if (current === "home") return false; // let Android close the app
        nav("home");
        return true;
      } catch (e) { return false; }
    },
    refresh() { try { render(); } catch (e) {} },
    referral() { return referralState; },
    oauthResult(r) {
      try {
        if (r && r.error) { toast.error(t("googleError")); render(); }
        else if (r && r.ok) { render(); updateAccountBtn(); }
      } catch (e) {}
    }
  };
})();
