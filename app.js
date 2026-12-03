/* Inzira - offline driving-theory trainer (pilot build)
 * Vanilla JS, no build step. All progress stays on the device.
 */
(function () {
  "use strict";

  const BANK = (window.INZIRA_BANK && window.INZIRA_BANK.questions) || [];
  const SIGNS = window.SIGNS || {};
  const LESSONS = window.INZIRA_LESSONS || [];
  const RULES = window.INZIRA_RULES || [];
  const LINKS = window.INZIRA_LINKS || {};
  const RULEMAP = window.INZIRA_RULEMAP || {};
  const SCHOOLS = window.INZIRA_SCHOOLS || {};
  const STORE = "inzira.v1";
  const EXAM_SIZE = 20;
  const EXAM_MINUTES = 20;
  const PASS_MARK = 12;

  /* ------------------------------------------------------------------ i18n */
  const I18N = {
    rw: {
      tagline: "Menya amategeko. Tsinda ikizamini.",
      navHome: "Ahabanza", navPractice: "Kwiga", navMocks: "Ibizamini", navSigns: "Ibyapa", navStats: "Amanota",
      greeting: "Muraho", heroTitle: "Witegure ikizamini cyo gutwara",
      readiness: "Uko witeguye", ready: "Witeguye",
      almost: "Uragera", notReady: "Ugikeneye kwiga",
      startExam: "Tangira ikizamini", startExamSub: "Ibibazo 20 · iminota 20 · 12/20 ni byo bisabwa",
      mocksTitle: "Ibizamini by'imyitozo",
      mocksSub: "Hitamo ikizamini. Ikizamini cya mbere ni ubuntu; ibindi bisaba ifatabuguzi.",
      mockFree: "Ubuntu", mockLocked: "Bifunze",
      mockStart: "Tangira", mockBest: "Amanota menshi", mockAttempts: "Byakozwe",
      mockQuestions: "ibibazo", mockUnlockAll: "Fungura ibizamini byose",
      mockNote: "Ikizamini cya 01 ni ubuntu. Ibindi bisaba ifatabuguzi.",
      mockLabel: "Ikizamini cya", mockOf: "kuri",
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
      signsTitle: "Ibyapa", signsSub: "Reba ibyapa byose n'ibisobanuro byabyo.",
      weak: "Ibyo ugomba gusubiramo", weakSub: "Subiramo ibibazo bikugora",
      streak: "Iminsi ikurikiranye", answered: "Ibibazo byasubijwe", best: "Amanota menshi",
      pilot: "Verisiyo y'igerageza",
      pilotNote: "Iri gerageza ni ubuntu. Kode y'ishuri irafungura ibintu byose.",
      continue: "Komeza",
      examTitle: "Ikizamini", question: "Ikibazo", of: "kuri", timeLeft: "Igihe gisigaye",
      questionCount: "Umubare w'ibibazo", passMark: "Amanota yo gutsinda",
      next: "Ibikurikira", submit: "Ohereza ikizamini", confirmSubmit: "Wemeza ko wohereje ikizamini?",
      quit: "Hagarika", quitConfirm: "Gusohoka bizakura amanota. Wemeza?",
      answeredCount: "Byasubijwe",
      pass: "Watsinze!", fail: "Ntibyagenze neza",
      passMsg: "Ufite amanota ahagije yo gutsinda ikizamini nyakuri.",
      failMsg: "Ukeneye 12/20. Subiramo ibibazo wacitse, hanyuma ugerageze ukundi.",
      yourScore: "Amanota yawe", correctAnswers: "Ibisubizo byiza",
      review: "Reba ibisubizo", retry: "Gerageza ukundi", backHome: "Subira ahabanza",
      breakdown: "Amanota ku ngingo",
      chooseTopic: "Hitamo ikiganiro", allTopics: "Ingingo zose",
      imageDrill: "Ibibazo bifite amafoto", imageDrillSub: "Ibibazo bikoresha ifoto y'ikimenyetso",
      contentInfo: "Uburyo bw'ibiri muri porogaramu", withImages: "bifite amafoto",
      checkUpdates: "Reba niba hari ibishya", updatesDone: "Byongeye kugaruka.",
      guide: "Icyo wakwiye kumenya", nextQ: "Ikibazo gikurikira",
      correct: "Ni byo!", wrong: "Si byo",
      signsHeading: "Ibyapa by'umuhanda", signsHeadingSub: "Kanda ku cyapa urebe icyo gisobanura.",
      statsTitle: "Amanota yawe", attempts: "Ikizamini cyakozwe", average: "Impuzandengo",
      accuracy: "Umusaruro w'ibibazo", weakTopics: "Ingingo zigikeneye imbaraga",
      noData: "Nta makuru arahari. Tangira ikizamini.",
      settings: "Igenamiterere", language: "Ururimi", schoolCode: "Kode y'ishuri",
      reviewer: "Umwarimu (reviewer)", reviewerCode: "Kode y'umwarimu",
      reviewerNote: "Aha ni ho umwarimu yagenzura ibibazo: agakosora igisubizo, amagambo, cyangwa ifoto, akanongeraho ibibazo bishya.",
      openReviewer: "Fungura ikibaho cy'umwarimu", reviewerUnlocked: "Umwarimu yafunguwe", invalidCode: "Kode ntibyemewe",
      account: "Konti", signIn: "Injira", register: "Fungura konti", signOut: "Sohoka",
      name: "Amazina", email: "Imeyili", phone: "Telefone", password: "Ijambo ry'ibanga",
      accountSub: "Injira kugira ngo amanota yawe aboneke kuri telefone zose, kandi ufungure ikizamini cyose.",
      haveAccount: "Usanzwe ufite konti? Injira", noAccount: "Nta konti ufite? Fungura",
      saveProfile: "Bika", profileSaved: "Byabitswe.", planFree: "Ubuntu", planFull: "Byuzuye",
      upgrade: "Bona byose", paywallTitle: "Bisaba kwishyura",
      paywallMock: "Konti y'ubuntu ifite ikizamini kimwe. Bona byose kugira ukore ibizamini byinshi.",
      paywallBank: "Konti y'ubuntu ibona ibibazo 10 n'amasomo 2. Bona byose kugira ubone ibibazo 394.",
      notSignedIn: "Ntiwinjiye", wrongCreds: "Imeyili/telefone cyangwa ijambo ry'ibanga sibyo.",
      acctExists: "Iyi konti isanzweho.", weakPassword: "Ijambo ry'ibanga rigomba nibura inyuguti 6.",
      needIdentity: "Shyiramo imeyili cyangwa telefone.", checkEmail: "Reba imeyili yawe wemeze konti.",
      unlock: "Fungura", unlocked: "Byafunguwe", schoolWelcome: "Wafunguriwe n'ishuri", reset: "Siba amakuru yose",
      resetConfirm: "Siba amanota n'amakuru yose? Ntibishobora gusubizwa.",
      about: "Ibyerekeye Inzira",
      disclaimer: "Inzira ni igikoresho cyo kwigisha. Ntabwo ihagarariye Polisi y'Igihugu (RNP). Ibibazo bigomba kugenzurwa n'umwarimu w'ubushoferi mbere yo gukoreshwa mu buryo bwemewe.",
      install: "Shyira kuri telefone",
      installed: "Inzira iri kuri telefone yawe.",
      ok: "Sawa", cancel: "Hagarika", back: "Subira",
      noQuestions: "Nta bibazo birahari.",
      examIntro: "Ikizamini kimeze nk'icy'ukuri: ibibazo 20, iminota 20, nta bisobanuro kugeza birangiye.",
      startNow: "Tangira", topicAll: "Byose",
      lastExam: "Ikizamini giheruka", noExam: "Nta kizamini kirakorwa",
      needMore: "Kora ibizamini byinshi kugira ngo ubone ishusho nyayo.",
      weekGoal: "Intego y'iki cyumweru",
      lessons: "Amasomo", lessonsSub: "Soma, reba urugero, hanyuma ukore ibibazo.",
      lesson: "Isomo", lessonsRead: "Amasomo yasomye", articles: "Ingingo z'itegeko",
      keyPoints: "Ibyo wibuka", practiceTopic: "Kora ibibazo kuri iyi ngingo",
      nextLesson: "Isomo rikurikira", prevLesson: "Isomo ribanza",
      contentRw: "Ibisobanuro biri mu Kinyarwanda.",
      signsCurated: "Amasomo y'ibyapa", signsExam: "Ibyapa by'ikizamini",
      correctAnswer: "Igisubizo cy'ukuri", readLesson: "Soma isomo",
      lessonsProgress: "wasomye", backLessons: "Amasomo",
      theme: "Isura", themeAuto: "Nk'uko telefone iri", themeLight: "Umucyo", themeDark: "Umwijima",
      nextStep: "Kora iki ubu", nextFirst: "Tangira ikizamini cya mbere",
      nextWeak: "Komeza kwiga", nextMock: "Kora ikizamini",
      nextReady: "Witeguye — kora ikizamini cya nyuma", nextContinue: "Komeza",
      welcome1Title: "Iki ni Inzira", welcome1Body: "Ni imyitozo y'ikizamini cyo gutwara mu Rwanda. Ntabwo ari ikizamini nyakuri.",
      welcome2Title: "Uko ikora", welcome2Body: "Kora ikizamini, ubone aho ugwa, soma isomo, hanyuma ugerageze ukundi.",
      welcome3Title: "Ibyo ufite ubuntu", welcome3Body: "Ibibazo 10, amasomo 2, ibyapa 10 n'ikizamini kimwe. Ibindi ubibona wishyuye.",
      welcomeStart: "Tangira", welcomeSkip: "Simbuka", welcomeNext: "Komeza",
      pathTitle: "Aho uri mu masomo", pathSub: "Soma isomo, hanyuma ukore ibibazo byaryo.",
      lawSays: "Icyo itegeko rivuga", whatYouDo: "Icyo ukora", example: "Urugero",
      lessonCovers: "Isomo rikwiye", topicCovers: "Icyo wakwiye kumenya",
      trap: "Icyitonderwa", whyWrong: "Icyatumye ukora ikosa", readThis: "Soma aha",
      lessonCovers: "Isomo rikwiye", topicCovers: "Icyo wakwiye kumenya",
      practiseRule: "Kora ibindi bibazo kuri iyi ntegeko",
      lockedLesson: "Isomo rizafunguka nyuma y'iribanza", lockedSign: "Reba ibyapa byose",
      unlockMore: "Bona ibindi", freeNote: "Ubu uri ku buntu buke.",
      payTitle: "Bona ibibazo byose", paySub: "Ibibazo 394, ibyapa 69, n'ibizamini bitagira aho birangira.",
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
      payRenew: "Ongeraho igihe", payErr: "Ntibyakunze. Ongera ugerageze.",
      adminTitle: "Kwemeza ubwishyu", adminSub: "Reba nomero ya transaction mu SMS ya MoMo mbere yo kwemeza.",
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
      adminPending: "Bitegereje", adminHistory: "Amateka", adminNeedAdmin: "Iyi paje ni iy'abayobozi gusa."
    },
    en: {
      tagline: "Learn the rules. Pass the test.",
      navHome: "Home", navPractice: "Learn", navMocks: "Mocks", navSigns: "Signs", navStats: "Stats",
      greeting: "Hello", heroTitle: "Get ready for your driving theory test",
      readiness: "Test readiness", ready: "Ready",
      almost: "Almost ready", notReady: "Keep studying",
      startExam: "Start a mock exam", startExamSub: "20 questions · 20 minutes · 12/20 to pass",
      mocksTitle: "Practice mock exams",
      mocksSub: "Choose an exam. The first one is free; the rest need a subscription.",
      mockFree: "Free", mockLocked: "Locked",
      mockStart: "Start", mockBest: "Best score", mockAttempts: "Taken",
      mockQuestions: "questions", mockUnlockAll: "Unlock all mocks",
      mockNote: "Mock 01 is free. The rest need a subscription.",
      mockLabel: "Mock", mockOf: "of",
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
      signsTitle: "Road signs", signsSub: "Learn every sign",
      weak: "Weak spots", weakSub: "Repeat what trips you up",
      streak: "Day streak", answered: "Questions answered", best: "Best score",
      pilot: "Pilot build",
      pilotNote: "Free during the pilot. A school code unlocks everything.",
      continue: "Continue",
      examTitle: "Mock exam", question: "Question", of: "of", timeLeft: "Time left",
      questionCount: "Questions", passMark: "Pass mark",
      next: "Next", submit: "Submit exam", confirmSubmit: "Submit your exam now?",
      quit: "Quit", quitConfirm: "Leaving will discard your score. Continue?",
      answeredCount: "Answered",
      pass: "You passed!", fail: "Not this time",
      passMsg: "Your score is in the passing range for the real test.",
      failMsg: "You need 12/20. Review the ones you missed, then try again.",
      yourScore: "Your score", correctAnswers: "Correct answers",
      review: "Review answers", retry: "Try again", backHome: "Back home",
      breakdown: "Score by topic",
      chooseTopic: "Choose a topic", allTopics: "All topics",
      imageDrill: "Questions with pictures", imageDrillSub: "Questions that use a sign photo",
      contentInfo: "Content in this app", withImages: "with pictures",
      checkUpdates: "Check for updates", updatesDone: "Reloaded.",
      guide: "Remember this", nextQ: "Next question",
      correct: "Correct", wrong: "Not quite",
      signsHeading: "Road signs", signsHeadingSub: "Tap a sign to see what it means.",
      statsTitle: "Your numbers", attempts: "Mock exams taken", average: "Average score",
      accuracy: "Question accuracy", weakTopics: "Topics that need work",
      noData: "No data yet. Take a mock exam.",
      settings: "Settings", language: "Language", schoolCode: "School code",
      reviewer: "Instructor (reviewer)", reviewerCode: "Reviewer code",
      reviewerNote: "Where an instructor fixes a question's answer, wording or picture, and adds new questions.",
      openReviewer: "Open the review page", reviewerUnlocked: "Reviewer unlocked", invalidCode: "Invalid code",
      account: "Account", signIn: "Sign in", register: "Create account", signOut: "Sign out",
      name: "Name", email: "Email", phone: "Phone", password: "Password",
      accountSub: "Sign in to keep your results on every phone, and to unlock the full exam.",
      haveAccount: "Already have an account? Sign in", noAccount: "No account? Create one",
      saveProfile: "Save", profileSaved: "Saved.", planFree: "Free", planFull: "Full",
      upgrade: "Unlock full", paywallTitle: "Free limit reached",
      paywallMock: "A free account gets one mock exam. Unlock full to practise without limits.",
      paywallBank: "A free account sees 10 questions and 2 lessons. Unlock full to get all 394.",
      notSignedIn: "Not signed in", wrongCreds: "Wrong email/phone or password.",
      acctExists: "That account already exists.", weakPassword: "Password must be at least 6 characters.",
      needIdentity: "Add an email or a phone number.", checkEmail: "Check your email to confirm the account.",
      unlock: "Unlock", unlocked: "Unlocked", schoolWelcome: "Unlocked by your school", reset: "Erase all data",
      resetConfirm: "Erase all scores and data? This cannot be undone.",
      about: "About Inzira",
      disclaimer: "Inzira is a study aid. It is not endorsed by the Rwanda National Police (RNP). Questions must be reviewed by a qualified driving instructor before official use.",
      install: "Install on your phone",
      installed: "Inzira is installed on this device.",
      ok: "OK", cancel: "Cancel", back: "Back",
      noQuestions: "No questions available.",
      examIntro: "Same format as the real test: 20 questions, 20 minutes, no feedback until the end.",
      startNow: "Start", topicAll: "All",
      lastExam: "Last mock", noExam: "No mock yet",
      needMore: "Take a few more mocks to get a reliable picture.",
      weekGoal: "This week's goal",
      lessons: "Lessons", lessonsSub: "Read the law, not just the questions.",
      lesson: "Lesson", lessonsRead: "Lessons read", articles: "Law articles",
      keyPoints: "Key points", practiceTopic: "Practise this topic",
      nextLesson: "Next lesson", prevLesson: "Previous lesson",
      contentRw: "Lesson text is in Kinyarwanda.",
      signsCurated: "Teaching cards", signsExam: "Exam signs",
      correctAnswer: "Correct answer", readLesson: "Read the lesson",
      lessonsProgress: "read", backLessons: "Lessons",
      theme: "Appearance", themeAuto: "Follow device", themeLight: "Light", themeDark: "Dark",
      nextStep: "Do this now", nextFirst: "Take your first mock exam",
      nextWeak: "Keep studying", nextMock: "Take a mock exam",
      nextReady: "You look ready — take a final mock", nextContinue: "Continue",
      welcome1Title: "This is Inzira", welcome1Body: "Practice for Rwanda's driving-theory exam. It is not the real exam.",
      welcome2Title: "How it works", welcome2Body: "Take a mock, see where you lose marks, read the lesson, then try again.",
      welcome3Title: "What is free", welcome3Body: "10 questions, 2 lessons, 10 signs and one mock. The rest unlocks when you pay.",
      welcomeStart: "Start", welcomeSkip: "Skip", welcomeNext: "Continue",
      pathTitle: "Learning path", pathSub: "Read a lesson, then practise its questions.",
      lawSays: "What the law says", whatYouDo: "What you do", example: "Example",
      lessonCovers: "Lesson to read", topicCovers: "What to know",
      trap: "Watch out", whyWrong: "What went wrong", readThis: "Read this",
      lessonCovers: "Lesson to read", topicCovers: "What to know",
      practiseRule: "Practise this rule",
      lockedLesson: "Unlocks after the previous lesson", lockedSign: "Unlock all signs",
      unlockMore: "Unlock more", freeNote: "You are on the limited free plan.",
      payTitle: "Unlock every question", paySub: "394 questions, every sign, and unlimited mocks.",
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
      payRenew: "Add time", payErr: "That did not work. Please try again.",
      adminTitle: "Approve payments", adminSub: "Match the transaction number against the MoMo SMS before approving.",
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
      adminPending: "Waiting", adminHistory: "History", adminNeedAdmin: "This page is for administrators."
    },
    fr: {
      tagline: "Apprenez le code. Réussissez l'examen.",
      navHome: "Accueil", navPractice: "Apprendre", navMocks: "Examens", navSigns: "Panneaux", navStats: "Stats",
      greeting: "Bonjour", heroTitle: "Préparez votre examen du code",
      readiness: "Préparation à l'examen", ready: "Prêt",
      almost: "Presque prêt", notReady: "Continuez à étudier",
      startExam: "Lancer un examen blanc", startExamSub: "20 questions · 20 minutes · 12/20 pour réussir",
      mocksTitle: "Examens blancs d'entraînement",
      mocksSub: "Choisissez un examen. Le premier est gratuit ; les autres nécessitent un abonnement.",
      mockFree: "Gratuit", mockLocked: "Verrouillé",
      mockStart: "Commencer", mockBest: "Meilleur score", mockAttempts: "Effectués",
      mockQuestions: "questions", mockUnlockAll: "Débloquer tous les examens",
      mockNote: "L'examen 01 est gratuit. Les autres nécessitent un abonnement.",
      mockLabel: "Examen", mockOf: "sur",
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
      signsTitle: "Panneaux", signsSub: "Apprenez tous les panneaux",
      weak: "Points faibles", weakSub: "Révisez ce qui vous bloque",
      streak: "Jours d'affilée", answered: "Questions répondues", best: "Meilleur score",
      pilot: "Version pilote",
      pilotNote: "Gratuit pendant le pilote. Un code école débloque tout.",
      continue: "Continuer",
      examTitle: "Examen blanc", question: "Question", of: "sur", timeLeft: "Temps restant",
      questionCount: "Questions", passMark: "Note de réussite",
      next: "Suivant", submit: "Envoyer l'examen", confirmSubmit: "Envoyer l'examen maintenant ?",
      quit: "Quitter", quitConfirm: "Quitter effacera votre score. Continuer ?",
      answeredCount: "Répondues",
      pass: "Réussi !", fail: "Pas cette fois",
      passMsg: "Votre score est dans la zone de réussite de l'examen réel.",
      failMsg: "Il faut 12/20. Révisez vos erreurs puis réessayez.",
      yourScore: "Votre score", correctAnswers: "Bonnes réponses",
      review: "Voir les réponses", retry: "Réessayer", backHome: "Accueil",
      breakdown: "Score par thème",
      chooseTopic: "Choisir un thème", allTopics: "Tous les thèmes",
      imageDrill: "Questions avec images", imageDrillSub: "Questions qui utilisent une image de panneau",
      contentInfo: "Contenu de l'application", withImages: "avec images",
      checkUpdates: "Vérifier les mises à jour", updatesDone: "Rechargé.",
      guide: "À retenir", nextQ: "Question suivante",
      correct: "Correct", wrong: "Incorrect",
      signsHeading: "Panneaux routiers", signsHeadingSub: "Touchez un panneau pour voir sa signification.",
      statsTitle: "Vos chiffres", attempts: "Examens blancs", average: "Moyenne",
      accuracy: "Précision", weakTopics: "Thèmes à travailler",
      noData: "Pas encore de données. Faites un examen blanc.",
      settings: "Réglages", language: "Langue", schoolCode: "Code école",
      reviewer: "Moniteur (révision)", reviewerCode: "Code moniteur",
      reviewerNote: "Où un moniteur corrige la réponse, le texte ou l'image d'une question, et en ajoute de nouvelles.",
      openReviewer: "Ouvrir la page de révision", reviewerUnlocked: "Moniteur déverrouillé", invalidCode: "Code invalide",
      account: "Compte", signIn: "Se connecter", register: "Créer un compte", signOut: "Se déconnecter",
      name: "Nom", email: "E-mail", phone: "Téléphone", password: "Mot de passe",
      accountSub: "Connectez-vous pour garder vos résultats sur tous les téléphones, et débloquer l'examen complet.",
      haveAccount: "Déjà un compte ? Se connecter", noAccount: "Pas de compte ? Créer",
      saveProfile: "Enregistrer", profileSaved: "Enregistré.", planFree: "Gratuit", planFull: "Complet",
      upgrade: "Débloquer complet", paywallTitle: "Limite gratuite atteinte",
      paywallMock: "Un compte gratuit a un examen blanc. Débloquez le complet pour un accès illimité.",
      paywallBank: "Un compte gratuit voit 10 questions et 2 leçons. Débloquez le complet pour les 394.",
      notSignedIn: "Non connecté", wrongCreds: "E-mail/téléphone ou mot de passe incorrect.",
      acctExists: "Ce compte existe déjà.", weakPassword: "Le mot de passe doit faire au moins 6 caractères.",
      needIdentity: "Ajoutez un e-mail ou un téléphone.", checkEmail: "Vérifiez votre e-mail pour confirmer le compte.",
      unlock: "Débloquer", unlocked: "Débloqué", schoolWelcome: "Débloqué par votre école", reset: "Effacer toutes les données",
      resetConfirm: "Effacer tous les scores et données ? Action irréversible.",
      about: "À propos d'Inzira",
      disclaimer: "Inzira est un outil d'étude. Il n'est pas approuvé par la Police Nationale (RNP). Les questions doivent être vérifiées par un moniteur qualifié avant tout usage officiel.",
      install: "Installer sur le téléphone",
      installed: "Inzira est installée sur cet appareil.",
      ok: "OK", cancel: "Annuler", back: "Retour",
      noQuestions: "Aucune question disponible.",
      examIntro: "Même format que l'examen réel : 20 questions, 20 minutes, pas de correction avant la fin.",
      startNow: "Commencer", topicAll: "Tout",
      lastExam: "Dernier examen", noExam: "Aucun examen",
      needMore: "Faites encore quelques examens pour une vision fiable.",
      weekGoal: "Objectif de la semaine",
      lessons: "Leçons", lessonsSub: "Lisez la loi, pas seulement les questions.",
      lesson: "Leçon", lessonsRead: "Leçons lues", articles: "Articles de loi",
      keyPoints: "À retenir", practiceTopic: "S'entraîner sur ce thème",
      nextLesson: "Leçon suivante", prevLesson: "Leçon précédente",
      contentRw: "Le texte de la leçon est en kinyarwanda.",
      signsCurated: "Fiches", signsExam: "Panneaux de l'examen",
      correctAnswer: "Bonne réponse", readLesson: "Lire la leçon",
      lessonsProgress: "lues", backLessons: "Leçons",
      theme: "Apparence", themeAuto: "Suivre l'appareil", themeLight: "Clair", themeDark: "Sombre",
      nextStep: "À faire maintenant", nextFirst: "Passez votre premier examen blanc",
      nextWeak: "Continuez à étudier", nextMock: "Passez un examen blanc",
      nextReady: "Vous semblez prêt — passez un dernier examen", nextContinue: "Continuer",
      welcome1Title: "Voici Inzira", welcome1Body: "Un entraînement à l'examen théorique rwandais. Ce n'est pas l'examen réel.",
      welcome2Title: "Comment ça marche", welcome2Body: "Passez un examen, voyez vos erreurs, lisez la leçon, puis recommencez.",
      welcome3Title: "Ce qui est gratuit", welcome3Body: "10 questions, 2 leçons, 10 panneaux et un examen. Le reste se débloque en payant.",
      welcomeStart: "Commencer", welcomeSkip: "Passer", welcomeNext: "Continuer",
      pathTitle: "Parcours d'apprentissage", pathSub: "Lisez une leçon, puis entraînez-vous sur ses questions.",
      lawSays: "Ce que dit la loi", whatYouDo: "Ce que vous faites", example: "Exemple",
      lessonCovers: "Leçon à lire", topicCovers: "À savoir",
      trap: "Attention", whyWrong: "Ce qui n'a pas marché", readThis: "Lisez ceci",
      practiseRule: "S'entraîner sur cette règle",
      lockedLesson: "Se débloque après la leçon précédente", lockedSign: "Débloquer tous les panneaux",
      unlockMore: "Débloquer plus", freeNote: "Vous êtes sur le plan gratuit limité.",
      payTitle: "Débloquer toutes les questions", paySub: "394 questions, tous les panneaux et des examens illimités.",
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
      payRenew: "Ajouter du temps", payErr: "Cela n'a pas fonctionné. Réessayez.",
      adminTitle: "Valider les paiements", adminSub: "Vérifiez le numéro de transaction avec le SMS MoMo avant de valider.",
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
      adminPending: "En attente", adminHistory: "Historique", adminNeedAdmin: "Cette page est réservée aux administrateurs."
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

  /* Topic rules quoted from the Official Gazette (Livre du Maître — Code de la
   * Route). `art` is the article the rule comes from, so the answer panel can
   * show the source instead of an invented explanation. The bank has no
   * per-question explanations; this is the honest fallback. */
  const GUIDE = {
    signs: {
      art: "91–93",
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
      art: "26, 28, 31",
      rw: "Hanze y'umujyi: 80 km/h ku mapikipiki n'imodoka ≤ 3500 kg; 70 ku mavatiri na tagisi ≤ 3500 kg; 60 ku modoka 3500–12500 kg n'izitwara abantu hamwe; 50 ku biremereye > 12500 kg na velomoteri; 25 ku buhinzi n'ibindi byihariye. Mu nsisiro: 50 ku modoka z'abantu, 40 ku bindi. Umuvuduko ugomba kandi guhura n'ibihe n'aho ubona.",
      en: "Outside built-up areas: 80 km/h for motorcycles and cars ≤ 3500 kg; 70 for taxis ≤ 3500 kg; 60 for 3500–12500 kg and public transport; 50 for over 12500 kg and mopeds; 25 for agricultural and special vehicles. In built-up areas: 50 for passenger cars, 40 for everything else. The limit is also capped by conditions and visibility.",
      fr: "Hors agglomération : 80 km/h pour motos et voitures ≤ 3500 kg ; 70 pour taxis ≤ 3500 kg ; 60 pour 3500–12500 kg et transport public ; 50 au-delà de 12500 kg et cyclomoteurs ; 25 pour agricole et spécial. En agglomération : 50 pour voitures de tourisme, 40 pour les autres. La vitesse doit aussi s'adapter aux conditions."
    },
    lights: {
      art: "42, 76–79, 104–107",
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
      art: "11, 121, 122, 141, 142",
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

  // Which lesson block explains this question? Hand-written rules win; then the
  // generated map (tools/build_rulemap.py); then the topic's first lesson.
  function ruleFor(q) {
    const text = q.q || "";
    // 1. A person has linked this exact question. Most precise.
    const linked = LINKS[q.id];
    if (linked) return { l: linked.l, b: linked.b, a: linked.a };
    // 2. A hand-written keyword rule.
    for (let i = 0; i < RULES.length; i++) {
      if (RULES[i].m.test(text)) return RULES[i];
    }
    // 3. The generated lesson map (lesson only, never the paragraph).
    const mapped = RULEMAP[q.id];
    if (mapped) {
      // The generated map is reliable at choosing the lesson but not the
      // paragraph, so it deliberately drops the block. Hand-written rules in
      // data/rules.js still carry an exact block and win above. The answer
      // panel therefore quotes the article only when a person mapped it.
      return { l: mapped.split("/")[0] };
    }
    return null;
  }
  function ruleBlock(rule) {
    if (!rule) return null;
    const lesson = LESSONS.filter((l) => l.id === rule.l)[0];
    if (!lesson) return null;
    const block = rule.b ? (lesson.blocks || []).filter((b) => b.id === rule.b)[0] : null;
    return { lesson, block, article: rule.a || (lesson.articles || []).join(", ") };
  }

  /* --------------------------------------------------------------- storage */
  function defaults() {
    return {
      lang: "rw",
      theme: "auto",
      onboarded: false,
      premium: false,
      school: null,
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
      if (p) {
        if (p.plan) applyPlan(p.plan, p.plan_expires);
        applyRole(p.role);
        // A school's unlock follows the account across devices.
        if (p.school_code && !state.premium) applySchool(p.school_code);
        else if (state.school && !p.school_code) pushSchoolToProfile();
      }
      const btn = document.getElementById("langBtn");
      if (btn) btn.textContent = state.lang.toUpperCase();
      render();
      updateAccountBtn();
      return true;
    } catch (e) { return false; }
  }
  // The plan lives in the server profile; cache it so the gate is right on reload.
  function applyPlan(plan, expires) {
    try {
      if (plan) localStorage.setItem("inzira.plan.v1", plan);
      else localStorage.removeItem("inzira.plan.v1");
      if (expires) localStorage.setItem("inzira.plan.expires.v1", String(expires));
      else localStorage.removeItem("inzira.plan.expires.v1");
    } catch (e) { /* private mode: the gate falls back to the free tier */ }
  }
  function applyRole(role) {
    try {
      if (role === "admin") localStorage.setItem("inzira.admin.v1", "1");
      else localStorage.removeItem("inzira.admin.v1");
    } catch (e) { /* ignore */ }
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

  // One place that changes the UI language, so the <html lang> attribute, the
  // top-bar button and the tagline never drift out of sync.
  function setLang(lang) {
    state.lang = lang;
    save();
    $("#langBtn").textContent = lang.toUpperCase();
    $("#brandSub").textContent = t("tagline");
    document.documentElement.lang = lang;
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

  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), 2200);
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
    const opts = q.o.map((text, i) => ({ text, correct: i === q.a }));
    return { id: q.id, q: q.q, img: q.img || null, e: q.e || null, t: q.t, options: shuffle(opts) };
  }

  /* ------------------------------------------------------------- accounts */
  // The free tier is deliberately small: enough to prove the product, not
  // enough to pass without paying. Change these three numbers, nothing else.
  const FREE_MOCKS = 1;      // mock exams a free account may sit
  const FREE_SAMPLE = 10;    // questions a free account may practise
  const FREE_LESSONS = 2;    // lessons readable for free
  const FREE_SIGNS = 10;     // teaching cards visible for free

  function authUser() {
    return window.INZIRA_AUTH && window.INZIRA_AUTH.current();
  }
  function isFull() {
    const u = authUser();
    return (u && u.plan === "full") || state.premium || cloudPlan() === "full";
  }
  function lessonLocked(i) {
    return !isFull() && i >= FREE_LESSONS;
  }
  function practicePool() {
    return isFull() ? BANK.slice() : freeSample();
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
    Object.keys(TOPICS).forEach((k) => {
      const list = BANK.filter((q) => q.t === k);
      const pick = list.filter((q) => q.img)[0] || list[0];
      if (pick && !used.has(pick.id)) { out.push(pick); used.add(pick.id); }
    });
    const rest = BANK.filter((q) => !used.has(q.id));
    const pics = rest.filter((q) => q.img);
    const text = rest.filter((q) => !q.img);
    while (out.length < FREE_SAMPLE && (pics.length || text.length)) {
      const q = pics.length ? pics.shift() : text.shift();
      out.push(q);
      used.add(q.id);
    }
    return out.slice(0, FREE_SAMPLE);
  }
  function authMode() {
    return window.INZIRA_AUTH ? window.INZIRA_AUTH.mode() : "local";
  }
  function cloudPlan() {
    try {
      const p = localStorage.getItem("inzira.plan.v1");
      const exp = planExpiry();
      // A time-limited unlock stops working the moment it expires, even offline.
      if (p === "full" && exp && exp < Date.now()) return "free";
      return p;
    } catch (e) { return null; }
  }
  function planExpiry() {
    try { const v = localStorage.getItem("inzira.plan.expires.v1"); return v ? Date.parse(v) : 0; } catch (e) { return 0; }
  }
  function isAdmin() {
    try { return localStorage.getItem("inzira.admin.v1") === "1"; } catch (e) { return false; }
  }

  function paidExpiry() {
    // Only meaningful while the paid plan is actually active; a stale cached
    // date must not leak onto a school seat.
    return cloudPlan() === "full" ? planExpiry() : 0;
  }
  function accessLabel() {
    const exp = paidExpiry();
    if (exp) return t("payUntil") + " " + fmtDate(exp);
    if (state.school && schoolName(state.school)) return schoolName(state.school);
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
  let adminRows = null;
  let adminBusy = false;

  /* ------------------------------------------------------------- nav state */
  let current = "home";
  let exam = null;      // live exam
  let practice = null;  // live practice session
  let autoSchoolName = null; // set when ?school= unlock succeeds, for the welcome toast
  let learnTab = "questions"; // "questions" | "lessons"
  let activeLesson = null;
  let lessonAnchor = null;    // block to scroll to after opening a lesson
  let signTab = "cards";      // "cards" (20 teaching cards) | "exam" (exam pictures)
  let signFamily = "all";     // filter inside the exam tab

  function nav(screen) {
    // Only a live sit can be lost; the result screen already saved its record.
    if (exam && current === "exam" && screen !== "exam") {
      if (!confirm(t("quitConfirm"))) return;
      stopTimer();
      exam = null;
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
  }

  function render() {
    view.dataset.screen = current;
    if (current === "home") return renderHome();
    if (current === "welcome") return renderWelcome();
    if (current === "practice") return practice ? renderPractice() : renderPracticePicker();
    if (current === "saved") return renderSaved();
    if (current === "signs") return renderSigns();
    if (current === "mocks") return renderMocks();
    if (current === "stats") return renderStats();
    if (current === "settings") return renderSettings();
    if (current === "exam-intro") return renderExamIntro();
    if (current === "exam") return renderExam();
    if (current === "result") return renderResult();
    if (current === "sign") return renderSignDetail();
    if (current === "lesson") return renderLesson();
    if (current === "pay") return renderPay();
    if (current === "admin") return renderAdmin();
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
    const s = steps[welcomeStep] || steps[0];
    const last = welcomeStep === steps.length - 1;
    document.querySelector(".tabbar")?.classList.add("hide");
    document.querySelector(".sidebar")?.classList.add("hide");
    view.innerHTML = `
      <div class="welcome">
        <div class="w-ico">${ico(s.icon, "ico")}</div>
        <h1>${esc(t(s.t))}</h1>
        <p>${esc(t(s.b))}</p>
        <div class="w-dots">${steps.map((_, i) => `<i class="${i === welcomeStep ? "on" : ""}"></i>`).join("")}</div>
        <div class="w-actions">
          <button class="btn btn-primary" data-act="welcome-next">${esc(last ? t("welcomeStart") : t("welcomeNext"))}</button>
          ${last ? "" : `<button class="btn btn-ghost" data-act="welcome-skip">${esc(t("welcomeSkip"))}</button>`}
        </div>
      </div>`;
  }

  function finishWelcome() {
    state.onboarded = true;
    save();
    document.querySelector(".tabbar")?.classList.remove("hide");
    document.querySelector(".sidebar")?.classList.remove("hide");
    welcomeStep = 0;
    nav("home");
  }

  function renderHome() {
    const r = readiness();
    const last = state.exams[state.exams.length - 1];
    const weak = weakTopics();
    const u = authUser();
    const name = (u && (u.name || "").split(" ")[0]) || "";
    const circumference = 2 * Math.PI * 46;
    const dash = (r / 100) * circumference;

    // One action, chosen from what the learner actually needs next.
    const nextLesson = LESSONS.filter((l, i) => !lessonLocked(i) && !lessonRead(l.id))[0] || null;
    let next = { key: "nextFirst", act: "go-mocks", icon: "clipboard-check" };
    if (state.exams.length) {
      if (r >= 70) next = { key: "nextReady", act: "go-mocks", icon: "trophy" };
      else if (weak.length && weak[0].pct < 0.7) next = { key: "nextWeak", act: "go-weak", icon: "target", sub: topicName(weak[0].key) };
      else next = { key: "nextMock", act: "go-mocks", icon: "clipboard-check" };
    } else if (nextLesson) {
      next = { key: "nextFirst", act: "lesson-next", icon: "graduation-cap" };
    }

    const read = LESSONS.filter((l) => lessonRead(l.id)).length;
    const pathPct = Math.round((read / LESSONS.length) * 100);

    view.innerHTML = `
      <div class="home">
        <header class="home-head">
          <div class="grow">
            <div class="eyebrow">${esc(t("greeting"))}${name ? ", " + esc(name) : ""}</div>
            <h1 class="home-title">${esc(t("heroTitle"))}</h1>
          </div>
          <div class="streak-chip" title="${esc(t("streak"))}">
            ${ico("flame", "ico")}<b>${state.streak || 0}</b>
          </div>
        </header>

        <div class="home-cols">
          <div class="home-main">
            <button class="next-card" data-act="${esc(next.act)}">
              <span class="nxt-ico">${ico(next.icon, "ico")}</span>
              <span class="grow">
                <span class="nxt-label">${esc(t("nextStep"))}</span>
                <strong>${esc(t(next.key))}${next.sub ? " · " + esc(next.sub) : ""}</strong>
              </span>
              <span class="nxt-go">${ico("arrow-right", "ico")}</span>
            </button>

            <div class="home-actions">
              <button class="btn btn-primary" data-act="go-mocks">${esc(t("startExam"))}</button>
              <button class="btn btn-ghost" data-act="go-lessons">${esc(t("lessons"))}</button>
            </div>

            <div>
              <div class="block-head">
                <h2>${esc(t("pathTitle"))}</h2>
                <span class="tiny muted">${read}/${LESSONS.length} ${esc(t("lessonsProgress"))}</span>
              </div>
              <button class="card path-card" data-act="go-lessons">
                <div class="progress"><i style="width:${pathPct}%"></i></div>
                <div class="small muted" style="margin-top:10px">${esc(nextLesson ? nextLesson.title[state.lang] || nextLesson.title.rw : t("pathSub"))}</div>
              </button>
            </div>

            <div>
              <div class="block-head"><h2>${esc(t("practice"))}</h2></div>
              <div class="quick-grid">
                <button class="quick" data-act="go-practice">
                  <span class="qico">${ico("pencil", "ico")}</span>
                  <strong>${esc(t("practice"))}</strong><span>${esc(t("practiceSub"))}</span>
                </button>
                <button class="quick" data-act="go-signs">
                  <span class="qico">${ico("map", "ico")}</span>
                  <strong>${esc(t("signsTitle"))}</strong><span>${esc(t("signsSub"))}</span>
                </button>
                <button class="quick" data-act="go-stats">
                  <span class="qico">${ico("bar-chart-3", "ico")}</span>
                  <strong>${esc(t("navStats"))}</strong><span>${esc(readinessLabel(r))}</span>
                </button>
                <button class="quick" data-act="go-settings">
                  <span class="qico">${ico("settings", "ico")}</span>
                  <strong>${esc(t("settings"))}</strong><span>${esc(t("language"))} · ${esc(t("theme"))}</span>
                </button>
              </div>
            </div>
          </div>

          <aside class="home-rail">
            <div class="card">
              <div class="readiness">
                <div class="ring" role="img" aria-label="${esc(t("readiness"))}: ${r}%">
                  <svg viewBox="0 0 100 100">
                    <circle class="track" cx="50" cy="50" r="46" fill="none" stroke-width="9"/>
                    <circle class="bar" cx="50" cy="50" r="46" fill="none" stroke-width="9"
                      stroke-dasharray="${circumference.toFixed(1)}"
                      stroke-dashoffset="${(circumference - dash).toFixed(1)}"/>
                  </svg>
                  <div class="val"><strong>${r}%</strong><small>${esc(readinessLabel(r))}</small></div>
                </div>
                <div class="grow">
                  <div class="eyebrow">${esc(t("readiness"))}</div>
                  <div class="lead">${last ? last.score + "/" + last.total : esc(t("noExam"))}</div>
                  <div class="small muted" style="margin-top:2px">${esc(t("answered"))}: ${state.answered || 0} · ${esc(t("best"))}: ${state.exams.length ? Math.max.apply(null, state.exams.map((e) => e.score)) : "—"}</div>
                </div>
              </div>
            </div>

            ${isFull()
              ? `<div class="card payok">
                  <div class="bold">✓ ${esc(accessLabel())}</div>
                  <div class="tiny muted" style="margin-top:4px">${paidExpiry() ? esc(t("payDaysLeft")) + ": " + daysLeft(paidExpiry()) : ""}</div>
                  <button class="btn btn-ghost btn-sm" style="margin-top:12px" data-act="go-pay">${esc(t("payRenew"))}</button>
                </div>`
              : `<button class="pay-cta" data-act="go-pay">
                  <span class="grow"><strong>${esc(t("payUnlock"))}</strong><span class="tiny">${esc(t("paySub"))}</span></span>
                  <span class="pcta">${money(planById("month").amount)} Frw</span>
                </button>`}

            <div class="banner">
              ${ico("info", "bico")}
              <div>${esc(t("pilotNote"))}</div>
            </div>
          </aside>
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
  // The first mock is the free sample; the rest need an active plan.
  function mockUnlocked(n) { return isFull() || n <= FREE_MOCKS; }
  function mockRecord(n) { return (state.mocks || {})[n] || null; }

  function openMock(n) {
    if (!mockQuestions(n).length) { toast(t("noQuestions")); return; }
    if (!mockUnlocked(n)) { paywall("paywallMock"); return; }
    if (exam) { stopTimer(); exam = null; }
    pendingMock = n;
    openExamIntro();
  }

  function renderMocks() {
    const items = mockItems();
    const done = items.filter((m) => mockRecord(m.n)).length;
    const next = items.filter((m) => mockUnlocked(m.n) && !mockRecord(m.n))[0]
      || items.filter((m) => mockUnlocked(m.n))[0]
      || items[0];
    const pad = (n) => String(n).padStart(2, "0");

    view.innerHTML = `
      <div class="stack">
        <div class="screen-head">
          <h1>${esc(t("mocksTitle"))}</h1>
          <p>${esc(t("mocksSub"))}</p>
        </div>

        ${next ? `
          <button class="next-card" data-mock="${next.n}">
            <span class="nxt-ico">${ico("clipboard-check", "ico")}</span>
            <span class="grow">
              <span class="nxt-label">${esc(t("nextStep"))}</span>
              <strong>${esc(t("mockLabel"))} ${pad(next.n)} · ${next.ids.length} ${esc(t("mockQuestions"))}</strong>
            </span>
            <span class="nxt-go">${ico("arrow-right", "ico")}</span>
          </button>` : ""}

        <div>
          <div class="row-between" style="margin:0 2px 10px">
            <span class="eyebrow">${esc(t("mockLabel"))}</span>
            <span class="tiny muted">${esc(t("mockAttempts"))}: ${done}/${items.length}</span>
          </div>
          <div class="mock-grid">
            ${items.map((m) => {
              const rec = mockRecord(m.n);
              const locked = !mockUnlocked(m.n);
              return `
              <button class="mock-card${locked ? " locked" : ""}${rec ? " done" : ""}" data-mock="${m.n}">
                <span class="mock-head">
                  <span class="mock-n">${pad(m.n)}</span>
                  <span class="pchip ${locked ? "no" : "ok"}">${locked ? ico("lock", "ico") : esc(t("mockFree"))}</span>
                </span>
                <span class="mock-count">${m.ids.length} ${esc(t("mockQuestions"))}</span>
                <span class="mock-foot">
                  ${rec
                    ? `<b>${rec.best}/${m.ids.length}</b><span>${esc(t("mockBest"))}</span>`
                    : `<span>${esc(locked ? t("mockLocked") : t("mockStart"))}</span>`}
                  ${ico(locked ? "lock" : "arrow-right", "mock-go")}
                </span>
              </button>`;
            }).join("")}
          </div>
        </div>

        ${isFull() ? "" : `<div class="locked-note">
          ${ico("lock", "ico")}
          <span class="grow">${esc(t("mockNote"))}</span>
          <button class="btn btn-sm btn-primary" style="width:auto" data-act="go-pay">${esc(t("mockUnlockAll"))}</button>
        </div>`}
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
    const total = mockQuestions(n).length || EXAM_SIZE;
    view.innerHTML = `
      <div class="stack">
        <button class="back-link" data-act="go-mocks">${ico("arrow-left", "ico")} ${esc(t("navMocks"))}</button>
        <div class="screen-head">
          <h1>${esc(t("mockLabel"))} ${String(n).padStart(2, "0")}</h1>
          <p>${esc(t("examIntro"))}</p>
        </div>
        <div class="card">
          <div class="stat-list">
            <div class="stat-line"><span class="stat-l"><span class="sico">${ico("list-checks", "ico")}</span>${esc(t("questionCount"))}</span><b>${total}</b></div>
            <div class="stat-line"><span class="stat-l"><span class="sico">${ico("clock", "ico")}</span>${esc(t("timeLeft"))}</span><b>${EXAM_MINUTES}:00</b></div>
            <div class="stat-line"><span class="stat-l"><span class="sico">${ico("target", "ico")}</span>${esc(t("passMark"))}</span><b>${PASS_MARK}/${total}</b></div>
          </div>
        </div>
        <div class="banner">
          ${ico("info", "bico")}
          <div>${esc(state.lang === "rw" ? "Igihe gitangira guhita ukanda 'Tangira'. Nta bisobanuro bizagaragara kugeza ikizamini kirangiye." : state.lang === "fr" ? "Le chrono démarre dès que vous appuyez sur Commencer. Aucune correction avant la fin." : "The timer starts the moment you tap Start. No feedback until you submit.")}</div>
        </div>
        <button class="btn btn-primary" data-act="begin-exam">${esc(t("startNow"))}</button>
        <button class="btn btn-ghost" data-act="go-home">${esc(t("cancel"))}</button>
      </div>`;
  }

  function startExam() {
    const n = pendingMock || 1;
    if (!mockUnlocked(n)) { paywall("paywallMock"); return; }

    const fixed = mockQuestions(n);
    if (!fixed.length) { toast(t("noQuestions")); return; }

    const picked = fixed.slice(0, EXAM_SIZE).map(prep);
    exam = {
      questions: picked,
      idx: 0,
      answers: new Array(picked.length).fill(null),
      startedAt: Date.now(),
      endsAt: Date.now() + EXAM_MINUTES * 60 * 1000,
      mock: n,
      filter: null
    };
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
        el.textContent = fmtTime(left);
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

    view.innerHTML = `
      <div class="exam-bar">
        <div>
          <div class="qcount">${esc(t("question"))} ${exam.idx + 1} ${esc(t("of"))} ${exam.questions.length}</div>
          <div class="tiny muted">${esc(t("answeredCount"))}: ${answered}/${exam.questions.length}</div>
        </div>
        <div class="row" style="gap:10px">
          <span class="timer ${left < 120000 ? "low" : ""}" id="timer">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 11h-5v-2h3V6h2z" fill="currentColor"/></svg>
            ${fmtTime(left)}
          </span>
          <button class="btn btn-sm btn-ghost" data-act="quit-exam" aria-label="${esc(t("quit"))}">✕</button>
        </div>
      </div>

      <div class="progress" style="margin-bottom:18px"><i style="width:${pct}%"></i></div>

      <div class="qtext">${esc(q.q)}</div>
      ${q.img ? `<div class="qimg"><img src="${esc(q.img)}" alt="" loading="lazy"></div>` : ""}

      <div class="options" id="options">
        ${q.options.map((o, i) => `
          <button class="option ${picked === i ? "selected" : ""}" data-opt="${i}" aria-pressed="${picked === i}">
            <span class="letter">${"abcd"[i]}</span>
            <span>${esc(o.text)}</span>
          </button>`).join("")}
      </div>

      <div class="exam-actions">
        ${exam.idx > 0 ? `<button class="btn btn-ghost" data-act="prev-q">${esc(t("back"))}</button>` : ""}
        <button class="btn btn-primary grow" data-act="next-q" ${picked === null ? "disabled" : ""}>
          ${exam.idx === exam.questions.length - 1 ? esc(t("submit")) : esc(t("next"))}
        </button>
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
  }

  function nextQuestion() {
    if (!exam) return;
    if (exam.answers[exam.idx] === null) return;
    if (exam.idx === exam.questions.length - 1) {
      if (confirm(t("confirmSubmit"))) finishExam();
      return;
    }
    exam.idx++;
    render();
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

    const record = {
      date: new Date().toISOString(),
      score,
      total: exam.questions.length,
      pass: score >= PASS_MARK,
      mock: exam.mock || null,
      byTopic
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
    exam.review = exam.questions.map((q, i) => ({
      q: q.q,
      img: q.img || null,
      topic: q.t,
      chosen: exam.answers[i],
      correctIndex: q.options.findIndex((o) => o.correct),
      options: q.options
    }));
    save();
    current = "result";
    render();
    window.scrollTo({ top: 0 });
  }

  /* ---------------------------------------------------------------- result */
  function renderResult() {
    if (!exam || !exam.result) return nav("home");
    const r = exam.result;
    const pct = Math.round((r.score / r.total) * 100);
    const topics = Object.keys(r.byTopic).map((k) => ({
      key: k,
      ...r.byTopic[k],
      pct: Math.round((r.byTopic[k].correct / r.byTopic[k].total) * 100)
    })).sort((a, b) => a.pct - b.pct);

    view.innerHTML = `
      <div class="stack">
        <div class="card score-hero">
          ${r.mock ? `<div class="eyebrow" style="margin-bottom:8px">${esc(t("mockLabel"))} ${String(r.mock).padStart(2, "0")}</div>` : ""}
          <div class="grade ${r.pass ? "pass" : "fail"}">
            <strong>${r.score}<span style="font-size:18px;color:var(--muted)">/${r.total}</span></strong>
            <span>${pct}%</span>
          </div>
          <h2>${esc(r.pass ? t("pass") : t("fail"))}</h2>
          <p>${esc(r.pass ? t("passMsg") : t("failMsg"))}</p>
        </div>

        <div class="card">
          <div class="row-between" style="margin-bottom:12px">
            <strong>${esc(t("breakdown"))}</strong>
            <span class="small muted">${r.correctAnswers || ""}</span>
          </div>
          <div class="bars">
            ${topics.map((x) => `
              <div class="bar-row">
                <div class="bar-top"><span>${esc(topicName(x.key))}</span><span>${x.correct}/${x.total}</span></div>
                <div class="bar-track"><i class="${x.pct >= 60 ? "ok" : "bad"}" style="width:${x.pct}%"></i></div>
              </div>`).join("")}
          </div>
        </div>

        ${(() => {
          const weakest = topics[0];
          const weakLesson = weakest ? lessonForTopic(weakest.key) : null;
          const label = r.pass ? t("nextReady") : (weakest ? t("nextWeak") + ": " + topicName(weakest.key) : t("nextMock"));
          return `<div class="card next-hint">
            <div class="row-between" style="gap:10px">
              <div class="grow">
                <div class="eyebrow">${esc(t("nextStep"))}</div>
                <div class="bold" style="margin-top:2px">${esc(label)}</div>
              </div>
              ${!r.pass && weakLesson ? `<button class="btn btn-sm btn-primary" style="width:auto" data-lesson="${esc(weakLesson.id)}">${esc(t("readThis"))}</button>` : ""}
            </div>
          </div>`;
        })()}

        <div class="row" style="gap:10px">
          <button class="btn btn-primary" data-act="${r.mock ? "retry-mock" : "go-mocks"}">${esc(t("retry"))}</button>
          <button class="btn btn-ghost" data-act="go-mocks">${esc(t("navMocks"))}</button>
        </div>

        <div>
          <div class="row-between" style="margin:6px 2px 12px">
            <strong>${esc(t("review"))}</strong>
            <span class="small muted">${r.score}/${r.total}</span>
          </div>
          ${exam.review.map((item, i) => {
            const chosen = item.chosen;
            const ok = chosen !== null && chosen === item.correctIndex;
            const hit = ok ? null : ruleBlock(ruleFor({ q: item.q }));
            return `
              <div class="review-item">
                <div class="row-between">
                  <span class="tiny muted bold">${i + 1}. ${esc(topicName(item.topic))}</span>
                  <span class="tiny bold" style="color:${ok ? "var(--ok)" : "var(--bad)"}">${ok ? "✓" : "✗"}</span>
                </div>
                <div class="rq">${esc(item.q)}</div>
                ${item.img ? `<div class="qimg small"><img src="${esc(item.img)}" alt="" loading="lazy"></div>` : ""}
                <div class="ra">
                  <div><b>✓ ${esc(item.options[item.correctIndex].text)}</b></div>
                  ${ok ? "" : `<div class="yours" style="margin-top:4px">✗ ${chosen === null ? "—" : esc(item.options[chosen].text)}</div>`}
                </div>
                ${hit ? `<button class="btn btn-sm btn-soft" style="margin-top:8px;width:auto" data-lesson="${esc(hit.lesson.id)}"${hit.block ? ` data-anchor="${esc(hit.block.id)}"` : ""}>${esc(hit.block ? t("readThis") : t("readLesson"))}${hit.block ? ": " + esc(hit.block.t) : ""}</button>` : ""}
              </div>`;
          }).join("")}
        </div>
      </div>`;
  }

  /* -------------------------------------------------------------- practice */
  function learnTabs() {
    return `<div class="seg seg-tabs" role="tablist" aria-label="${esc(t("drillTab"))}">
      <button class="seg-btn ${learnTab === "questions" ? "active" : ""}" data-learn="questions" role="tab" aria-selected="${learnTab === "questions"}">${esc(t("drillTab"))}</button>
      <button class="seg-btn ${learnTab === "lessons" ? "active" : ""}" data-learn="lessons" role="tab" aria-selected="${learnTab === "lessons"}">${esc(t("lessons"))} · ${LESSONS.length}</button>
    </div>`;
  }

  function renderPracticePicker() {
    if (learnTab === "lessons") return renderLessons();
    const keys = Object.keys(TOPICS);
    const weak = weakTopics();
    const recommended = weak.length ? weak[0].key : null;
    const pool = practicePool();
    const poolCount = (k) => pool.filter((q) => q.t === k).length;
    const picCount = pool.filter((q) => q.img).length;

    view.innerHTML = `
      ${learnTabs()}
      <div class="screen-head">
        <h1>${esc(t("drillTitle"))}</h1>
        <p>${esc(t("drillSub"))}</p>
      </div>

      <button class="btn btn-primary" style="margin-bottom:16px" data-topic="all">${ico("play", "ico")} ${esc(t("startDrill"))} · ${DRILL_SIZE}</button>

      ${recommended ? `
        <div class="card next-hint" style="margin-bottom:16px">
          <div class="row-between" style="gap:10px">
            <div class="grow">
              <div class="eyebrow">${esc(t("weak"))}</div>
              <div class="bold" style="margin-top:2px">${esc(topicName(recommended))}</div>
            </div>
            <button class="btn btn-primary btn-sm" style="width:auto" data-topic="${recommended}">${esc(t("startNow"))}</button>
          </div>
        </div>` : ""}

      <div class="topic-grid">
        ${keys.map((k) => {
          const s = state.topics[k] || { seen: 0, correct: 0 };
          const pct = s.seen ? Math.round((s.correct / s.seen) * 100) : 0;
          return `
            <button class="topic" data-topic="${k}" style="--tc:${TOPIC_ACCENT[k] || "var(--brand)"}">
              <span class="tile-ico">${ico(TOPIC_ICON[k] || "book-open", "ico")}</span>
              <strong>${esc(topicName(k))}</strong>
              <span>${poolCount(k)} ${state.lang === "rw" ? "ibibazo" : "questions"}${s.seen ? " · " + pct + "%" : ""}</span>
              <span class="tbar"><i style="width:${pct}%"></i></span>
            </button>`;
        }).join("")}
        <button class="topic" data-topic="__img" style="--tc:#7a3ea8">
          <span class="tile-ico">${ico("image", "ico")}</span>
          <strong>${esc(t("imageDrill"))}</strong>
          <span>${picCount} ${state.lang === "rw" ? "ibibazo" : "questions"}</span>
        </button>
        <button class="topic" data-topic="all" style="--tc:var(--brand)">
          <span class="tile-ico">${ico("list-checks", "ico")}</span>
          <strong>${esc(t("allTopics"))}</strong>
          <span>${pool.length} ${state.lang === "rw" ? "ibibazo" : "questions"}</span>
        </button>
      </div>

      <button class="btn btn-ghost" style="margin-top:12px" data-act="go-saved">
        ${ico("bookmark-check", "ico")} ${esc(t("savedQuestions"))}${savedIds().length ? " (" + savedIds().length + ")" : ""}
      </button>

      ${isFull() ? "" : `<div class="locked-note">
        ${ico("lock", "ico")}
        <span class="grow">${esc(t("paywallBank"))}</span>
        <button class="btn btn-sm btn-primary" style="width:auto" data-act="go-pay">${esc(t("unlockMore"))}</button>
      </div>`}`;
  }

  function lessonRead(id) {
    return !!(state.lessons && state.lessons[id]);
  }

  function renderLessons() {
    const readCount = LESSONS.filter((l) => lessonRead(l.id)).length;
    const pct = LESSONS.length ? Math.round((readCount / LESSONS.length) * 100) : 0;

    view.innerHTML = `
      ${learnTabs()}
      <div class="screen-head">
        <h1>${esc(t("lessons"))}</h1>
        <p>${esc(t("lessonsSub"))}</p>
      </div>

      <div class="card" style="margin-bottom:14px">
        <div class="row-between">
          <span class="eyebrow">${esc(t("lessonsRead"))}</span>
          <span class="bold">${readCount}/${LESSONS.length}</span>
        </div>
        <div class="progress" style="margin-top:10px"><i style="width:${pct}%"></i></div>
      </div>

      <div class="lesson-list">
        ${LESSONS.map((l, i) => {
          const locked = lessonLocked(i);
          return `
          <button class="lesson-item${lessonRead(l.id) ? " read" : ""}${locked ? " locked" : ""}" data-lesson="${esc(l.id)}" style="--tc:${TOPIC_ACCENT[l.topic] || "var(--brand)"}">
            <span class="lnum">${locked ? ico("lock", "ico") : lessonRead(l.id) ? "✓" : l.n}</span>
            <span class="lbody">
              <strong>${esc(l.title[state.lang] || l.title.rw)}</strong>
              <span class="small muted">${esc(l.lede[state.lang] || l.lede.rw)}</span>
              <span class="lesson-meta">
                <span class="lmeta">${ico("clock", "ico")} ~${lessonMinutes(l)} ${esc(t("minutesLabel"))}</span>
                <span class="lmeta">${ico("layers", "ico")} ${l.blocks.length} ${esc(t("blocksLabel"))}</span>
                <span class="lmeta">${ico("book-open", "ico")} ${l.articles.join(", ")}</span>
              </span>
            </span>
            <span class="lgo">${ico("chevron-right", "ico")}</span>
          </button>`;
        }).join("")}
      </div>

      ${isFull() ? "" : `<div class="locked-note">
        ${ico("lock", "ico")} <span class="grow">${esc(t("lockedLesson"))}</span>
        <button class="btn btn-sm btn-primary" style="width:auto" data-act="go-pay">${esc(t("unlockMore"))}</button>
      </div>`}`;
  }

  function openLesson(id, anchor) {
    const idx = LESSONS.findIndex((l) => l.id === id);
    const lesson = idx >= 0 ? LESSONS[idx] : null;
    if (!lesson) return nav("practice");
    if (lessonLocked(idx)) {
      toast(t("lockedLesson"));
      nav("pay");
      return;
    }
    activeLesson = id;
    lessonAnchor = anchor || null;
    activeLesson = id;
    if (!state.lessons) state.lessons = {};
    state.lessons[id] = Date.now();
    save();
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
        <button class="back-link" data-act="back-lessons">${ico("arrow-left", "ico")} ${esc(t("backLessons"))}</button>

        <div>
          <div class="eyebrow">${esc(t("lesson"))} ${l.n} · ${esc(topicName(l.topic))}</div>
          <h1 class="lesson-title">${esc(l.title[state.lang] || l.title.rw)}</h1>
          <p class="muted" style="margin:0">${esc(l.lede[state.lang] || l.lede.rw)}</p>
          <div class="chips" style="margin-top:10px">
            ${l.articles.map((a) => `<span class="chip">Ingingo ${a}</span>`).join("")}
          </div>
        </div>

        <div class="card lesson-body">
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

        <div class="card keybox">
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
    toast(at >= 0 ? t("unsavedToast") : t("savedToast"));
  }

  const DRILL_SIZE = 10;   // questions per practice session

  function startPractice(topic) {
    if (topic === "__img" && !isFull()) { paywall("paywallBank"); return; }
    const base = practicePool();
    const ids = new Set(base.map((q) => q.id));
    let pool;
    if (topic === "saved") {
      const byId = bankById();
      pool = savedIds().map((id) => byId[id]).filter(Boolean);
    } else if (topic === "all") pool = base.slice();
    else if (topic === "__img") pool = BANK.filter((q) => q.img && ids.has(q.id));
    else pool = BANK.filter((q) => q.t === topic && ids.has(q.id));
    if (!pool.length) { toast(t("noQuestions")); return; }
    const target = Math.min(DRILL_SIZE, pool.length);
    practice = {
      topic,
      pool: shuffle(pool).slice(0, target),
      idx: 0,
      answered: false,
      correctCount: 0
    };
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
    const pct = ((practice.idx + (practice.answered ? 1 : 0)) / total) * 100;
    const last = practice.idx === total - 1;

    view.innerHTML = `
      <div class="exam-bar" style="top:62px">
        <div>
          <div class="qcount">${esc(t("question"))} ${practice.idx + 1} ${esc(t("of"))} ${total}</div>
          <div class="tiny muted">${esc(topicName(q.t))}</div>
        </div>
        <div class="row" style="gap:8px">
          <button class="icon-btn save-btn${isSaved(q.id) ? " on" : ""}" data-save="${esc(q.id)}" aria-label="${esc(isSaved(q.id) ? t("savedMark") : t("saveQuestion"))}" title="${esc(isSaved(q.id) ? t("savedMark") : t("saveQuestion"))}">
            ${ico(isSaved(q.id) ? "bookmark-check" : "bookmark", "ico")}
          </button>
          <button class="btn btn-sm btn-ghost" data-act="exit-practice">${esc(t("back"))}</button>
        </div>
      </div>

      <div class="progress" style="margin-bottom:18px"><i style="width:${pct}%"></i></div>

      <div class="qtext">${esc(prepared.q)}</div>
      ${prepared.img ? `<div class="qimg"><img src="${esc(prepared.img)}" alt="" loading="lazy"></div>` : ""}

      <div class="options" id="options">
        ${prepared.options.map((o, i) => {
          let cls = "";
          if (practice.answered) {
            if (o.correct) cls = "correct";
            else if (picked === i) cls = "wrong";
          }
          return `
            <button class="option ${cls}" data-popt="${i}" ${practice.answered ? "disabled" : ""}>
              <span class="letter">${"abcd"[i]}</span>
              <span>${esc(o.text)}</span>
            </button>`;
        }).join("")}
      </div>

      ${practice.answered ? (() => {
        const ok = picked !== null && prepared.options[picked].correct;
        const right = prepared.options.filter((o) => o.correct)[0];
        const rule = ruleFor(q);
        const hit = ruleBlock(rule);
        const lesson = hit ? hit.lesson : lessonForTopic(q.t);
        // Broad keyword rules are good for choosing the lesson, not for quoting a
        // paragraph: "bujijwe" or "iburyo" appear in many unrelated questions.
        // Only quote the article when the rule is specific enough to stand behind.
        const block = hit && !(rule && rule.broad) ? hit.block : null;
        const article = block ? (rule.a || hit.article) : (hit ? hit.article : "");
        // Quote the actual article when we know the block; otherwise introduce
        // the lesson, never a generic topic blurb pretending to explain this
        // exact question.
        const guide = GUIDE[q.t];
        const explainText = block
          ? block.law
          : (lesson ? (lesson.lede[state.lang] || lesson.lede.rw) : (guide ? guide[state.lang] || guide.rw : ""));
        const label = block ? t("lawSays") : (lesson ? t("lessonCovers") : t("topicCovers"));
        const blockTitle = block ? block.t : "";
        const signKey = q.img ? signForQuestion(q.id) : null;
        return `
        <div class="explain">
          <strong>${ok ? "✓ " + esc(t("correct")) : "✗ " + esc(t("wrong"))}</strong>
          ${ok ? "" : `<div class="ansline">
            <span class="tiny muted bold">${esc(t("correctAnswer"))}</span>
            <div class="bold">${esc(right ? right.text : "—")}</div>
          </div>`}
          <div class="whytitle">${esc(label)}</div>
          <p>${esc(explainText)}</p>
          ${block ? `<div class="whydo">${esc(t("whatYouDo"))}: ${esc(block.do)}</div>` : ""}
          ${article ? `<div class="src">${esc(t("articles"))}: ${esc(article)}</div>` : ""}
          ${lesson || signKey ? `<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap">
            ${lesson ? `<button class="btn btn-sm btn-soft" data-lesson="${esc(lesson.id)}"${block ? ` data-anchor="${esc(block.id)}"` : ""}>${esc(block ? t("readThis") : t("readLesson"))}${blockTitle ? ": " + esc(blockTitle) : ""}</button>` : ""}
            ${signKey ? `<button class="btn btn-sm btn-ghost" data-sign="${esc(signKey)}">${esc(t("signsTitle"))}</button>` : ""}
          </div>` : ""}
        </div>
        <button class="btn btn-primary" style="margin-top:14px" data-act="next-practice">${esc(last ? t("seeScore") : t("nextQ"))}</button>`;
      })() : ""}`;
  }

  function renderPracticeSummary() {
    const total = practice ? practice.pool.length : 0;
    const score = practice ? practice.correctCount : 0;
    const pct = total ? Math.round((score / total) * 100) : 0;
    view.innerHTML = `
      <div class="stack">
        <div class="card score-hero">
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

  function renderSaved() {
    const byId = bankById();
    const qs = savedIds().map((id) => byId[id]).filter(Boolean);
    view.innerHTML = `
      <div class="stack">
        <button class="back-link" data-act="go-practice">${ico("arrow-left", "ico")} ${esc(t("drillTab"))}</button>
        <div class="screen-head">
          <h1>${esc(t("savedQuestions"))}</h1>
          <p>${esc(t("savedSub"))}</p>
        </div>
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
        </div>` : `<div class="card center locked-panel">
          ${ico("bookmark", "ico")}
          <p class="muted small" style="margin:10px 0 0">${esc(t("noSaved"))}</p>
        </div>`}
      </div>`;
  }

  function answerPractice(i) {
    if (!practice || practice.answered) return;
    practice.picked = i;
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
    practice.picked = null;
    practice.current = null;
    render();
    window.scrollTo({ top: 0 });
  }

  /* ----------------------------------------------------------------- signs */
  const SIGN_FAMILIES = {
    all:         { rw: "Byose", en: "All", fr: "Tous" },
    warning:     { rw: "Iburira", en: "Warning", fr: "Danger" },
    prohibition: { rw: "Kubuza", en: "Prohibition", fr: "Interdiction" },
    mandatory:   { rw: "Gutegeka", en: "Mandatory", fr: "Obligation" },
    priority:    { rw: "Uburenganzira", en: "Priority", fr: "Priorité" },
    information: { rw: "Iyobora", en: "Information", fr: "Information" },
    lights:      { rw: "Amatara", en: "Lights", fr: "Feux" }
  };

  function signKeys() {
    const all = Object.keys(SIGNS);
    return {
      cards: all.filter((k) => !SIGNS[k].bank),
      exam: all.filter((k) => SIGNS[k].bank)
    };
  }

  function renderSigns() {
    const groups = signKeys();
    const examLocked = !isFull();
    const cards = groups.cards.slice(0, isFull() ? groups.cards.length : FREE_SIGNS);
    const keys = signTab === "exam"
      ? groups.exam.filter((k) => signFamily === "all" || SIGNS[k].family === signFamily)
      : cards;

    view.innerHTML = `
      <div class="seg seg-tabs" role="tablist" aria-label="${esc(t("signsTitle"))}">
        <button class="seg-btn ${signTab === "cards" ? "active" : ""}" data-sign-tab="cards" role="tab" aria-selected="${signTab === "cards"}">${esc(t("signsCurated"))} · ${cards.length}</button>
        <button class="seg-btn ${signTab === "exam" ? "active" : ""}" data-sign-tab="exam" role="tab" aria-selected="${signTab === "exam"}">${esc(t("signsExam"))} · ${examLocked ? ico("lock", "ico") : groups.exam.length}</button>
      </div>

      <div class="screen-head">
        <h1>${esc(t("signsHeading"))}</h1>
        <p>${esc(t("signsHeadingSub"))}</p>
      </div>

      ${signTab === "exam" && !examLocked ? `<div class="chips" style="margin-bottom:14px">
        ${Object.keys(SIGN_FAMILIES).map((f) => `<button class="chip ${signFamily === f ? "on" : ""}" data-family="${f}">${esc(SIGN_FAMILIES[f][state.lang] || SIGN_FAMILIES[f].rw)}</button>`).join("")}
      </div>` : ""}

      ${signTab === "exam" && examLocked ? `<div class="card center locked-panel">
        ${ico("lock", "ico")}
        <div class="bold" style="margin-top:8px">${esc(t("lockedSign"))}</div>
        <button class="btn btn-primary" style="margin-top:12px" data-act="go-pay">${esc(t("unlockMore"))}</button>
      </div>` : ""}

      ${keys.length ? `<div class="sign-grid">
        ${keys.map((k) => {
          const s = SIGNS[k];
          return `
            <button class="sign-card" data-sign="${k}">
              <span class="sig">${s.svg}</span>
              <strong>${esc(s.name[state.lang] || s.name.rw)}</strong>
              <span>${esc(s.type[state.lang] || s.type.rw)}</span>
            </button>`;
        }).join("")}
      </div>` : ""}

      ${signTab === "cards" && !isFull() ? `<div class="locked-note" style="margin-top:14px">
        ${ico("lock", "ico")} <span class="grow">${groups.cards.length - cards.length} ${esc(t("signsCurated")).toLowerCase()}</span>
        <button class="btn btn-sm btn-primary" style="width:auto" data-act="go-pay">${esc(t("unlockMore"))}</button>
      </div>` : ""}`;
  }

  let activeSign = null;

  function renderSignDetail() {
    const s = SIGNS[activeSign];
    if (!s) return nav("signs");
    const backTab = s.bank ? "exam" : "cards";
    view.innerHTML = `
      <div class="stack">
        <button class="back-link" data-act="go-signs" data-tab="${backTab}">${ico("arrow-left", "ico")} ${esc(t("back"))}</button>
        <div class="card sign-detail">
          <div class="big">${s.svg}</div>
          <h2>${esc(s.name[state.lang] || s.name.rw)}</h2>
          <div class="type">${esc(s.type[state.lang] || s.type.rw)}${s.bank ? " · " + esc(t("signsExam")) : ""}</div>
          <div class="divider"></div>
          <p class="prose" style="margin:0">${esc(s.meaning[state.lang] || s.meaning.rw)}</p>
          ${s.article ? `<div class="src" style="margin-top:12px">${esc(t("articles"))}: ${esc(s.article)}</div>` : ""}
          ${s.ref ? `<div class="tiny muted" style="margin-top:6px">${esc(s.ref)}</div>` : ""}
        </div>
      </div>`;
  }

  /* ----------------------------------------------------------------- stats */
  function renderStats() {
    const exams = state.exams;
    const avg = exams.length ? (exams.reduce((s, e) => s + e.score, 0) / exams.length).toFixed(1) : "—";
    const best = exams.length ? Math.max.apply(null, exams.map((e) => e.score)) : "—";
    const acc = state.answered ? Math.round((state.correct / state.answered) * 100) : 0;
    const weak = weakTopics();

    view.innerHTML = `
      <div class="screen-head">
        <h1>${esc(t("statsTitle"))}</h1>
        <p>${esc(readinessLabel(readiness()))} · ${readiness()}%</p>
      </div>

      ${exams.length ? "" : `<div class="card center" style="padding:30px 18px">
        <div class="muted" style="margin-bottom:14px">${esc(t("noData"))}</div>
        <button class="btn btn-primary" data-act="go-mocks">${esc(t("startExam"))}</button>
      </div>`}

      ${exams.length ? `
      <div class="card stack" style="margin-bottom:14px">
        <div class="stat-list">
          <div class="stat-line"><span>${esc(t("attempts"))}</span><b>${exams.length}</b></div>
          <div class="stat-line"><span>${esc(t("average"))}</span><b>${avg}/20</b></div>
          <div class="stat-line"><span>${esc(t("best"))}</span><b>${best}/20</b></div>
          <div class="stat-line"><span>${esc(t("accuracy"))}</span><b>${acc}%</b></div>
          <div class="stat-line"><span>${esc(t("streak"))}</span><b>${state.streak || 0}</b></div>
        </div>
      </div>

      <div class="card" style="margin-bottom:14px">
        <div class="row-between" style="margin-bottom:12px"><strong>${esc(t("breakdown"))}</strong></div>
        <div class="bars">
          ${Object.keys(TOPICS).map((k) => {
            const s = state.topics[k] || { seen: 0, correct: 0 };
            const pct = s.seen ? Math.round((s.correct / s.seen) * 100) : 0;
            return `
              <div class="bar-row">
                <div class="bar-top"><span>${esc(topicName(k))}</span><span>${s.seen ? pct + "%" : "—"}</span></div>
                <div class="bar-track"><i style="width:${pct}%"></i></div>
              </div>`;
          }).join("")}
        </div>
      </div>` : ""}

      ${weak.length ? `
        <div class="card">
          <div class="bold" style="margin-bottom:10px">${esc(t("weakTopics"))}</div>
          ${weak.map((w) => `
            <div class="row-between" style="padding:9px 0;border-bottom:1px solid var(--line)">
              <span>${esc(topicName(w.key))}</span>
              <span class="row" style="gap:10px">
                <span class="small muted">${Math.round(w.pct * 100)}%</span>
                <button class="btn btn-sm btn-soft" data-topic="${w.key}">${esc(t("practice"))}</button>
              </span>
            </div>`).join("")}
        </div>` : ""}

      ${exams.length < 3 ? `<div class="banner" style="margin-top:14px">
        <svg class="bico" viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 15h-2v-6h2zm0-8h-2V7h2z" fill="currentColor"/></svg>
        <div>${esc(t("needMore"))}</div>
      </div>` : ""}`;
  }

  /* -------------------------------------------------------------- accounts */
  let authTab = "signin";   // "signin" | "register"
  let authBusy = false;

  function renderAuth() {
    const u = authUser();
    if (u) return renderProfile();

    const isRegister = authTab === "register";
    view.innerHTML = `
      <div class="screen-head">
        <h1>${esc(t("account"))}</h1>
        <p>${esc(t("accountSub"))}</p>
      </div>

      <div class="seg" id="authSeg" style="margin-bottom:14px">
        <button data-atab="signin" class="${!isRegister ? "active" : ""}">${esc(t("signIn"))}</button>
        <button data-atab="register" class="${isRegister ? "active" : ""}">${esc(t("register"))}</button>
      </div>

      <div class="card">
        ${isRegister ? `
          <div class="field-col"><label>${esc(t("name"))}</label><input id="a_name" autocomplete="name"></div>` : ""}
        <div class="field-col"><label>${esc(t("email"))}</label><input id="a_email" type="email" autocomplete="email" placeholder="you@example.com"></div>
        ${isRegister ? `
          <div class="field-col"><label>${esc(t("phone"))}</label><input id="a_phone" type="tel" autocomplete="tel" placeholder="+2507..."></div>` : `
          <div class="tiny muted" style="margin-bottom:10px">${esc(t("email"))} / ${esc(t("phone"))}</div>`}
        <div class="field-col"><label>${esc(t("password"))}</label><input id="a_pass" type="password" autocomplete="${isRegister ? "new-password" : "current-password"}"></div>
        <button class="btn btn-primary" data-act="auth-submit" style="margin-top:6px">${esc(isRegister ? t("register") : t("signIn"))}</button>
        <div class="tiny muted" style="margin-top:10px">${esc(authMode() === "cloud" ? "Cloud accounts (Supabase)" : "Local accounts (this device only)")}</div>
      </div>`;

    document.querySelectorAll("[data-atab]").forEach((b) => {
      b.onclick = () => { authTab = b.dataset.atab; renderAuth(); };
    });
  }

  function renderProfile() {
    const u = authUser();
    const full = isFull();
    view.innerHTML = `
      <div class="screen-head">
        <h1>${esc(t("account"))}</h1>
        <p>${esc(full ? t("planFull") : t("planFree"))} · ${BANK.length} ${esc(state.lang === "rw" ? "ibibazo" : "questions")}</p>
      </div>

      <div class="card">
        <div class="row-between" style="margin-bottom:12px">
          <div class="bold">${esc(u.name || u.email || u.phone || t("account"))}</div>
          <span class="tiny bold" style="color:${full ? "var(--ok)" : "var(--muted)"}">${esc(full ? t("planFull") : t("planFree"))}</span>
        </div>
        <div class="field-col"><label>${esc(t("name"))}</label><input id="p_name" value="${esc(u.name)}"></div>
        <div class="field-col"><label>${esc(t("email"))}</label><input id="p_email" type="email" value="${esc(u.email)}"></div>
        <div class="field-col"><label>${esc(t("phone"))}</label><input id="p_phone" type="tel" value="${esc(u.phone)}"></div>
        <button class="btn btn-primary" data-act="save-profile" style="margin-top:6px">${esc(t("saveProfile"))}</button>
      </div>

      ${full ? "" : `
        <div class="card">
          <div class="bold" style="margin-bottom:6px">${esc(t("upgrade"))}</div>
          <div class="tiny muted" style="margin-bottom:10px">${esc(t("paywallBank"))}</div>
          <button class="btn btn-accent" data-act="go-settings">${esc(t("upgrade"))}</button>
        </div>`}

      <button class="btn btn-ghost" data-act="sign-out" style="margin-top:14px">${esc(t("signOut"))}</button>`;
  }

  async function submitAuth() {
    if (authBusy) return;
    const A = window.INZIRA_AUTH;
    if (!A) { toast(t("notSignedIn")); return; }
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
                    no_user: "wrongCreds", bad_password: "wrongCreds", missing: "wrongCreds" };
      toast(t(map[res.error] || "wrongCreds"));
      return;
    }
    if (res.pending) { toast(t("checkEmail")); return; }
    toast(t("profileSaved"));
    current = "account";
    render();
    updateAccountBtn();
    pullSync();
  }

  async function saveProfile() {
    const A = window.INZIRA_AUTH;
    if (!A) return;
    const res = await A.update({
      name: $("#p_name").value.trim(),
      email: $("#p_email").value.trim(),
      phone: $("#p_phone").value.trim()
    });
    if (res.ok) toast(t("profileSaved"));
  }

  function signOut() {
    if (window.INZIRA_AUTH) window.INZIRA_AUTH.signOut();
    applyPlan(null);
    toast(t("signOut"));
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
  function paywall(reasonKey) {
    view.innerHTML = `
      <div class="stack">
        <div class="card center locked-panel">
          ${ico("lock", "ico")}
          <h2 style="margin:12px 0 6px">${esc(t("paywallTitle"))}</h2>
          <p class="muted small" style="margin:0 0 16px">${esc(t(reasonKey))}</p>
          <button class="btn btn-primary" data-act="go-pay">${esc(t("payUnlock"))}</button>
          <button class="btn btn-ghost" style="margin-top:10px" data-act="go-home">${esc(t("backHome"))}</button>
        </div>
      </div>`;
    current = "paywall";
    document.querySelectorAll(".tab").forEach((b) => b.classList.remove("active"));
    window.scrollTo({ top: 0 });
  }

  /* --------------------------------------------------------------- schools */
  // Look up a code in data/schools.js. Returns null when it is unknown, switched
  // off, or past its expiry date — so a leaked/old code simply stops working.
  function schoolEntry(code) {
    const key = String(code || "").trim().toUpperCase();
    const s = SCHOOLS[key];
    if (!s || s.active === false) return null;
    if (s.expires) {
      const end = new Date(s.expires + "T23:59:59");
      if (!isNaN(end.getTime()) && end < new Date()) return null;
    }
    return { code: key, name: s.name || key, seats: s.seats, expires: s.expires };
  }
  function schoolName(code) {
    const e = schoolEntry(code);
    return e ? e.name : null;
  }
  // Give this device the full plan for a school code.
  function applySchool(code) {
    const e = schoolEntry(code);
    if (!e) return null;
    state.premium = true;
    state.school = e.code;
    save();
    pushSchoolToProfile();
    return e;
  }
  // Record the learner's school on their account (best effort; needs sign-in).
  function pushSchoolToProfile() {
    if (!state.school || !cloudReady()) return;
    try { window.INZIRA_SYNC.pushProfile({ school_code: state.school }); } catch (e) { /* offline */ }
  }

  /* -------------------------------------------------------------- settings */
  const REVIEWER_CODES = { "UMWARIMU": true, "REVIEW2026": true };

  function renderSettings() {
    const installed = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone;
    view.innerHTML = `
      <div class="screen-head">
        <h1>${esc(t("settings"))}</h1>
        <p>${esc(t("about"))}</p>
      </div>

      <div class="stack">
        <div class="card">
          <div class="row-between" style="margin-bottom:10px">
            <div class="bold">${esc(t("account"))}</div>
            <span class="tiny bold" style="color:${isFull() ? "var(--ok)" : "var(--muted)"}">${esc(isFull() ? t("planFull") : t("planFree"))}</span>
          </div>
          <div class="small muted" style="margin-bottom:10px">${esc(authUser() ? (authUser().name || authUser().email || authUser().phone) : t("notSignedIn"))}</div>
          <button class="btn btn-primary" data-act="go-account">${esc(authUser() ? t("account") : t("signIn"))}</button>
        </div>

        <div class="card">
          <div class="bold" style="margin-bottom:10px">${esc(t("language"))}</div>
          <div class="seg" id="langSeg">
            <button data-lang="rw" class="${state.lang === "rw" ? "active" : ""}">Kinyarwanda</button>
            <button data-lang="en" class="${state.lang === "en" ? "active" : ""}">English</button>
            <button data-lang="fr" class="${state.lang === "fr" ? "active" : ""}">Français</button>
          </div>
        </div>

        <div class="card">
          <div class="bold" style="margin-bottom:10px">${esc(t("theme"))}</div>
          <div class="seg" id="themeSeg">
            <button data-theme-set="auto" class="${(state.theme || "auto") === "auto" ? "active" : ""}">${esc(t("themeAuto"))}</button>
            <button data-theme-set="light" class="${state.theme === "light" ? "active" : ""}">${esc(t("themeLight"))}</button>
            <button data-theme-set="dark" class="${state.theme === "dark" ? "active" : ""}">${esc(t("themeDark"))}</button>
          </div>
        </div>

        <div class="card">
          <div class="row-between" style="margin-bottom:10px">
            <div class="bold">${esc(t("payTitle"))}</div>
            ${isFull() ? `<span class="tiny bold" style="color:var(--ok)">✓ ${esc(t("payApproved"))}</span>` : ""}
          </div>
          ${isFull()
            ? `<div class="small muted">${esc(accessLabel())}${paidExpiry() ? " · " + daysLeft(paidExpiry()) + " " + esc(t("payDaysLeft")) : ""}</div>
               <button class="btn btn-soft" style="margin-top:12px" data-act="go-pay">${esc(t("payRenew"))}</button>`
            : `<div class="small muted">${esc(t("paySub"))}</div>
               <button class="btn btn-primary" style="margin-top:12px" data-act="go-pay">${esc(t("payUnlock"))}</button>`}
        </div>

        ${isAdmin() ? `<div class="card">
          <div class="bold" style="margin-bottom:10px">${esc(t("adminTitle"))}</div>
          <button class="btn btn-ghost" data-act="go-admin">${esc(t("adminTitle"))}</button>
        </div>` : ""}

        <div class="card">
          <div class="row-between" style="margin-bottom:10px">
            <div class="bold">${esc(t("schoolCode"))}</div>
            <span class="tiny ${state.premium ? "bold" : "muted"}" style="color:${state.premium ? "var(--ok)" : ""}">
              ${state.premium ? "✓ " + esc(t("unlocked")) : ""}
            </span>
          </div>
          ${state.school && schoolName(state.school) ? `<div class="small muted" style="margin-bottom:10px">${esc(schoolName(state.school))}</div>` : ""}
          <div class="field">
            <input id="codeInput" type="text" inputmode="text" autocapitalize="characters" placeholder="INZIRA2026" value="${state.school ? esc(state.school) : ""}" ${state.premium ? "disabled" : ""}>
            <button class="btn btn-primary" style="width:auto;min-width:110px" data-act="unlock" ${state.premium ? "disabled" : ""}>${esc(t("unlock"))}</button>
          </div>
          <div class="tiny muted" style="margin-top:8px">${esc(t("pilotNote"))}</div>
        </div>

        <div class="card">
          <div class="row-between" style="margin-bottom:10px">
            <div class="bold">${esc(t("reviewer"))}</div>
            <span class="tiny ${state.reviewer ? "bold" : "muted"}" style="color:${state.reviewer ? "var(--ok)" : ""}">
              ${state.reviewer ? "✓ " + esc(t("reviewerUnlocked")) : ""}
            </span>
          </div>
          ${state.reviewer ? `
            <a class="btn btn-primary" href="tools/review.html" target="_blank" rel="noopener">${esc(t("openReviewer"))}</a>
            <div class="tiny muted" style="margin-top:8px">${esc(t("reviewerNote"))}</div>` : `
            <div class="field">
              <input id="reviewerInput" type="text" inputmode="text" autocapitalize="characters" placeholder="${esc(t("reviewerCode"))}">
              <button class="btn btn-primary" style="width:auto;min-width:110px" data-act="unlock-reviewer">${esc(t("unlock"))}</button>
            </div>`}
        </div>

        <div class="card">
          <div class="bold" style="margin-bottom:6px">${esc(t("install"))}</div>
          <div class="small muted">${esc(installed ? t("installed") : (state.lang === "rw" ? "Koresha menu ya browser: 'Add to Home screen'." : "Use your browser menu: 'Add to Home screen'."))}</div>
        </div>

        <div class="card">
          <div class="bold" style="margin-bottom:8px">${esc(t("about"))}</div>
          <div class="disclaimer">${esc(t("disclaimer"))}</div>
          <div class="divider"></div>
          <div class="tiny muted">
            <b>${esc(window.INZIRA_BANK ? window.INZIRA_BANK.version : "")}</b> · ${BANK.length} ${esc(state.lang === "rw" ? "ibibazo" : "questions")} ·
            <b>${BANK.filter((q) => q.img).length}</b> ${esc(t("withImages"))} · ${Object.keys(SIGNS).length} ${esc(state.lang === "rw" ? "bimenyetso" : "signs")}<br>
            ${esc(window.INZIRA_BANK ? window.INZIRA_BANK.updated : "")}
          </div>
          <button class="btn btn-ghost btn-sm" style="margin-top:12px" data-act="check-updates">${esc(t("checkUpdates"))}</button>
        </div>

        <button class="btn btn-danger" data-act="reset">${esc(t("reset"))}</button>
      </div>`;
  }

  /* --------------------------------------------------------------- pay */
  const STATUS_KEY = { pending: "payPendingTag", approved: "payApproved", rejected: "payRejected" };

  async function loadPayments(force) {
    if (!cloudReady()) { payRows = []; return; }
    if (payRows && !force) return;
    try { payRows = await window.INZIRA_SYNC.listPayments(30) || []; }
    catch (e) { if (!payRows) payRows = []; }
  }
  async function loadAdmin(force) {
    if (!cloudReady()) { adminRows = []; return; }
    if (adminRows && !force) return;
    try { adminRows = await window.INZIRA_SYNC.listPayments(100) || []; }
    catch (e) { if (!adminRows) adminRows = []; }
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
        <button class="back-link" data-act="go-home">${ico("arrow-left", "ico")} ${esc(t("back"))}</button>

        <div class="screen-head">
          <h1>${esc(t("payTitle"))}</h1>
          <p>${esc(t("paySub"))}</p>
        </div>

        ${full ? `<div class="card unlocked">
          <div class="bold">✓ ${esc(accessLabel())}</div>
          <div class="small muted" style="margin-top:4px">${exp ? esc(t("payDaysLeft")) + ": " + daysLeft(exp) : ""}</div>
          <button class="btn btn-soft btn-sm" style="margin-top:12px;width:auto" data-act="toggle-renew">${esc(t("payRenew"))}</button>
        </div>` : ""}

        ${!u ? `<div class="card">
          <div class="bold">${esc(t("paySignIn"))}</div>
          <div class="small muted" style="margin-top:6px">${esc(t("paySignInSub"))}</div>
          <button class="btn btn-primary" style="margin-top:12px" data-act="go-account">${esc(t("payGoAccount"))}</button>
        </div>` : ""}

        ${u && !cloud ? `<div class="card">
          <div class="bold">${esc(t("payOffline"))}</div>
        </div>` : ""}

        ${u && cloud && (!full || state.renew) ? `
          <div>
            <div class="eyebrow" style="margin-bottom:8px">${esc(t("payChoose"))}</div>
            ${plans}
          </div>

          <div class="card paybox">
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

          ${pending ? `<div class="card">
            <div class="row-between"><span class="bold">${esc(t("payPending"))}</span>${statusChip("pending")}</div>
            <div class="small muted" style="margin-top:6px">${esc(t("payPendingSub"))}</div>
            <div class="divider"></div>
            ${paymentRow(pending)}
          </div>` : `<div class="card">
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

        ${u && cloud && rows.length ? `<div class="card">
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
    if (txn.length < 6) { toast(t("payNeedTxn")); return; }
    const amount = Number(amtRaw || 0);
    if (!amount) { toast(t("payNeedAmt")); return; }
    const chosen = planById(pay.plan);
    pay.busy = true;
    renderPay();
    try {
      await window.INZIRA_SYNC.submitPayment({
        plan: chosen.id, amount,
        ref: state.payRef || newRef(), txn, phone
      });
      state.payRef = null;
      state.payPlan = null;
      save();
      pay.busy = false;
      await loadPayments(true);
      toast(t("payPending"));
    } catch (e) {
      pay.busy = false;
      toast(t("payErr"));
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
    if (!text.trim()) { toast(t("verifyNeedInput")); return; }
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

  function renderAdmin() {
    if (!isAdmin()) {
      view.innerHTML = `<div class="stack">
        <button class="back-link" data-act="go-settings">${ico("arrow-left", "ico")} ${esc(t("back"))}</button>
        <div class="card muted">${esc(t("adminNeedAdmin"))}</div>
      </div>`;
      return;
    }
    if (cloudReady() && adminRows === null) {
      loadAdmin(true).then(() => { if (current === "admin") renderAdmin(); });
    }
    const rows = adminRows || [];
    const pending = rows.filter((p) => p.status === "pending");
    const history = rows.filter((p) => p.status !== "pending").slice(0, 20);

    view.innerHTML = `
      <div class="stack">
        <button class="back-link" data-act="go-settings">${ico("arrow-left", "ico")} ${esc(t("back"))}</button>
        <div class="screen-head">
          <h1>${esc(t("adminTitle"))}</h1>
          <p>${esc(t("adminSub"))}</p>
        </div>

        <div class="card">
          <div class="bold" style="margin-bottom:6px">${esc(t("verifyTitle"))}</div>
          <div class="small muted" style="margin-bottom:10px">${esc(t("verifySub"))}</div>
          <textarea id="smsBox" class="smsbox" rows="3" placeholder="${esc(t("verifyPh"))}">${esc(smsCheck ? smsCheck.raw : "")}</textarea>
          <div class="row" style="margin-top:10px;gap:8px">
            <button class="btn btn-primary btn-sm" style="width:auto" data-act="verify-sms">${esc(t("verifyBtn"))}</button>
            <button class="btn btn-ghost btn-sm" style="width:auto" data-act="verify-clear">${esc(t("verifyClear"))}</button>
          </div>
          ${verifyCard()}
        </div>

        <div class="card">
          <div class="row-between" style="margin-bottom:10px">
            <span class="bold">${esc(t("adminPending"))} · ${pending.length}</span>
            <button class="btn btn-ghost btn-sm" style="width:auto" data-act="admin-refresh">↻</button>
          </div>
          ${pending.length ? pending.map((p) => `
            <div class="pay-row ${smsCheck && smsCheck.hitId === p.id ? "hit" : ""}">
              <div class="grow">
                <div class="bold">${money(p.amount)} Frw · ${esc(planById(p.plan).label.rw)}</div>
                <div class="small">FT Id: <b>${esc(p.txn || "—")}</b>${p.phone ? " · " + esc(p.phone) : ""}</div>
                <div class="tiny muted">${esc(p.ref || "")} · ${esc(String(p.created_at || "").slice(0, 16).replace("T", " "))}</div>
                ${p.amount < planById(p.plan).amount ? `<div class="tiny bold" style="color:var(--bad)">${esc(t("adminLess"))} (${money(planById(p.plan).amount)} Frw)</div>` : ""}
              </div>
              <div class="pay-acts">
                <button class="btn btn-primary btn-sm" style="width:auto" data-approve="${esc(p.id)}" ${adminBusy ? "disabled" : ""}>${esc(t("adminApprove"))}</button>
                <button class="btn btn-danger btn-sm" style="width:auto" data-reject="${esc(p.id)}" ${adminBusy ? "disabled" : ""}>${esc(t("adminReject"))}</button>
              </div>
            </div>`).join("") : `<div class="small muted">${esc(t("adminEmpty"))}</div>`}
        </div>

        ${history.length ? `<div class="card">
          <div class="bold" style="margin-bottom:10px">${esc(t("adminHistory"))}</div>
          ${history.map(paymentRow).join("")}
        </div>` : ""}
      </div>`;
  }

  async function adminDecide(id, ok) {
    if (adminBusy) return;
    adminBusy = true;
    renderAdmin();
    try {
      if (ok) {
        await window.INZIRA_SYNC.approvePayment(id);
        toast(t("adminDone"));
        if (authUser()) pullSync();
      } else {
        await window.INZIRA_SYNC.rejectPayment(id, null);
        toast(t("adminRejected"));
      }
      smsCheck = null;
      await loadAdmin(true);
    } catch (e) {
      toast(t("payErr"));
    }
    adminBusy = false;
    if (current === "admin") renderAdmin();
  }

  function copyText(value) {
    if (!value) return;
    const done = () => toast(t("payCopied"));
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

  function unlock() {
    const input = $("#codeInput");
    const code = (input.value || "").trim().toUpperCase();
    if (applySchool(code)) {
      toast(t("unlocked"));
      renderSettings();
    } else {
      toast(t("invalidCode"));
    }
  }

  function unlockReviewer() {
    const input = $("#reviewerInput");
    const code = (input.value || "").trim().toUpperCase();
    if (REVIEWER_CODES[code]) {
      state.reviewer = true;
      save();
      toast(t("reviewerUnlocked"));
      renderSettings();
    } else {
      toast(t("invalidCode"));
    }
  }

  // Force the newest content: drop the offline cache and any installed worker,
  // then reload. This is the cure for a device stuck on an old bundle.
  async function checkUpdates() {
    try {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister()));
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    } catch (e) { /* ignore */ }
    toast(t("updatesDone"));
    setTimeout(() => location.reload(), 600);
  }

  /* ------------------------------------------------------------------ wire */
  document.querySelectorAll(".tab, .side-item[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => nav(btn.dataset.nav));
  });

  $("#langBtn").addEventListener("click", () => {
    const order = ["rw", "en", "fr"];
    setLang(order[(order.indexOf(state.lang) + 1) % order.length]);
  });

  view.addEventListener("click", (e) => {
    const opt = e.target.closest("[data-opt]");
    if (opt) { selectOption(Number(opt.dataset.opt)); return; }

    const popt = e.target.closest("[data-popt]");
    if (popt) { answerPractice(Number(popt.dataset.popt)); return; }

    const sign = e.target.closest("[data-sign]");
    if (sign) { activeSign = sign.dataset.sign; current = "sign"; render(); window.scrollTo({ top: 0 }); return; }

    const learn = e.target.closest("[data-learn]");
    if (learn) { learnTab = learn.dataset.learn; render(); return; }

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
        else finishWelcome();
        break;
      case "welcome-skip": finishWelcome(); break;
      case "go-practice": nav("practice"); break;
      case "go-stats": nav("stats"); break;
      case "go-lessons": learnTab = "lessons"; nav("practice"); break;
      case "lesson-next": {
        const idx = LESSONS.findIndex((l, i) => !lessonLocked(i) && !lessonRead(l.id));
        if (idx >= 0) openLesson(LESSONS[idx].id);
        else nav("practice");
        break;
      }
      case "go-signs": if (act.dataset.tab) signTab = act.dataset.tab; nav("signs"); break;
      case "back-lessons": nav("practice"); break;
      case "go-pay": nav("pay"); break;
      case "pay-submit": submitPay(); break;
      case "toggle-renew": state.renew = true; renderPay(); break;
      case "go-admin": nav("admin"); break;
      case "admin-refresh": adminRows = null; renderAdmin(); break;
      case "verify-sms": runVerify(); break;
      case "verify-clear": smsCheck = null; renderAdmin(); break;
      case "go-weak": {
        const w = weakTopics();
        if (w.length) startPractice(w[0].key);
        break;
      }
      case "go-settings": nav("settings"); break;
      case "go-home": nav("home"); break;
      case "next-q": nextQuestion(); break;
      case "prev-q": if (exam && exam.idx > 0) { exam.idx--; render(); } break;
      case "quit-exam":
        if (confirm(t("quitConfirm"))) { stopTimer(); exam = null; nav("home"); }
        break;
      case "next-practice": nextPractice(); break;
      case "exit-practice": practice = null; nav("practice"); break;
      case "unlock": unlock(); break;
      case "unlock-reviewer": unlockReviewer(); break;
      case "check-updates": checkUpdates(); break;
      case "go-account": nav("account"); break;
      case "auth-submit": submitAuth(); break;
      case "save-profile": saveProfile(); break;
      case "sign-out": signOut(); break;
      case "reset":
        if (confirm(t("resetConfirm"))) {
          state = defaults();
          save();
          toast(t("ok"));
          nav("home");
        }
        break;
    }
  });

  window.addEventListener("scroll", () => {
    const bar = $(".topbar");
    if (bar) bar.classList.toggle("scrolled", window.scrollY > 6);
  }, { passive: true });

  /* --------------------------------------------------------------- startup */
  load();

  // A stored school unlock is re-checked on every launch: if the code expired or
  // was switched off in data/schools.js, access falls back to free. Paid accounts
  // (plan 'full') are never touched.
  (function revalidateSchool() {
    if (!state.school) return;
    const paid = (authUser() && authUser().plan === "full") || cloudPlan() === "full";
    if (paid) return;
    if (!schoolEntry(state.school)) {
      state.premium = false;
      state.school = null;
      save();
    }
  })();

  // School auto-unlock: a link like .../?school=KIGALI01 (from a school's QR or
  // enrolment form) unlocks the full app on this device. Works fully offline,
  // because the registry ships in data/schools.js.
  (function unlockFromUrl() {
    try {
      const params = new URLSearchParams(location.search);
      const code = params.get("school") || params.get("s");
      if (!code) return;
      if (state.premium && state.school) return; // already unlocked here
      const e = applySchool(code);
      if (e) autoSchoolName = e.name;
      else toast(t("invalidCode"));
    } catch (err) { /* malformed URL: ignore */ }
  })();
  $("#langBtn").textContent = state.lang.toUpperCase();
  $("#brandSub").textContent = t("tagline");
  if (state.lang !== "rw") document.documentElement.lang = state.lang;
  applyTheme();
  hydrateIcons();
  if (window.matchMedia) {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    if (mq.addEventListener) mq.addEventListener("change", () => {
      if ((state.theme || "auto") === "auto") applyTheme();
    });
  }

  const acctBtn = document.getElementById("accountBtn");
  if (acctBtn) acctBtn.addEventListener("click", () => nav("account"));
  if (window.INZIRA_AUTH) {
    window.INZIRA_AUTH.onChange(() => {
      updateAccountBtn();
      if (authUser() && cloudReady()) pullSync();
      else if (current === "account") render();
    });
  }

  if (!state.onboarded) current = "welcome";
  render();
  updateAccountBtn();
  if (autoSchoolName) toast(t("schoolWelcome") + ": " + autoSchoolName);

  // If a cloud account is already signed in on this device, pull progress.
  if (cloudReady()) pullSync();

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }
})();
