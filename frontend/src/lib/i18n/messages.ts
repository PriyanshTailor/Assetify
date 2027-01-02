export const SUPPORTED_LANGUAGES = [
  ["en", "English"],
  ["hi", "हिन्दी"],
  ["gu", "ગુજરાતી"],
  ["mr", "मराठी"],
  ["ta", "தமிழ்"],
  ["kn", "ಕನ್ನಡ"],
] as const;

export type LanguageCode = (typeof SUPPORTED_LANGUAGES)[number][0];

export function isLanguageCode(value: unknown): value is LanguageCode {
  return SUPPORTED_LANGUAGES.some(([code]) => code === value);
}

export type TranslationDict = {
  common: {
    brand: string;
    tagline: string;
    searchPlaceholder: string;
    searchButton: string;
    clear: string;
    close: string;
    tryAgain: string;
    loading: string;
    educationFirst: string;
    signIn: string;
    createAccount: string;
    signOut: string;
    explorePlatform: string;
    learnMore: string;
  };
  navigation: {
    dashboard: string;
    learn: string;
    exploreAssets: string;
    tools: string;
    community: string;
    aiAdvisor: string;
    about: string;
    howItWorks: string;
    features: string;
    assetClasses: string;
    pricing: string;
    faq: string;
    contact: string;
    privacy: string;
    terms: string;
    disclaimer: string;
    notifications: string;
    settings: string;
    security: string;
    appearance: string;
    language: string;
    staffConsole: string;
  };
  home: {
    eyebrow: string;
    heroTitleBefore: string;
    heroTitleEmphasis: string;
    heroTitleAfter: string;
    heroCopy: string;
    primaryCta: string;
    secondaryCta: string;
    footPace: string;
    footSandbox: string;
    footEducation: string;
    approachEyebrow: string;
    approachTitle: string;
    approachTitleEmphasis: string;
    approachCopy: string;
    assetsEyebrow: string;
    assetsTitle: string;
    assetsCopy: string;
    featuresEyebrow: string;
    featuresTitle: string;
    featuresCopy: string;
    footerTagline: string;
    footerNote: string;
    footerExplore: string;
    footerPlatform: string;
    footerInfo: string;
  };
  dashboard: {
    title: string;
    welcomePrefix: string;
    welcomeCopy: string;
    continueLearning: string;
    reviewRoadmap: string;
    yourGoal: string;
    setupBanner: string;
    continueSetup: string;
    stepLearnTag: string;
    stepLearnTitle: string;
    stepLearnDesc: string;
    stepLearnCta: string;
    stepCalcTag: string;
    stepCalcTitle: string;
    stepCalcDesc: string;
    stepCalcCta: string;
    stepSandboxTag: string;
    stepSandboxTitle: string;
    stepSandboxDesc: string;
    stepSandboxCta: string;
    stepAskTag: string;
    stepAskTitle: string;
    stepAskDesc: string;
    stepAskCta: string;
    exploreSeven: string;
  };
  learning: {
    hubTitle: string;
    hubEyebrow: string;
    hubCopy: string;
    exploreCourses: string;
    viewRoadmap: string;
    courses: string;
    myCourses: string;
    roadmap: string;
    review: string;
    certifications: string;
    progress: string;
    challenges: string;
  };
  assets: {
    real_estate: string;
    real_estate_note: string;
    automobiles: string;
    automobiles_note: string;
    gold: string;
    gold_note: string;
    luxury_goods: string;
    luxury_goods_note: string;
    stocks: string;
    stocks_note: string;
    mutual_funds: string;
    mutual_funds_note: string;
    cryptocurrency: string;
    cryptocurrency_note: string;
  };
  tools: {
    calculators: string;
    sandbox: string;
    dealCheck: string;
    productCheck: string;
    purchaseJourney: string;
    vault: string;
    familyMode: string;
  };
  community: {
    discussions: string;
    caseStudies: string;
    mentors: string;
    bookings: string;
    webinars: string;
    scamRadar: string;
    regulatory: string;
  };
  profile: {
    accountSettings: string;
    privacySecurity: string;
    theme: string;
    light: string;
    dark: string;
    system: string;
  };
  accessibility: {
    appearanceTitle: string;
    appearanceHeading: string;
    appearanceCopy: string;
    colorTheme: string;
    textSize: string;
    small: string;
    standard: string;
    large: string;
    extraLarge: string;
    localNote: string;
  };
  errors: {
    notificationsUnavailable: string;
    notificationsDetail: string;
    dashboardErrorTitle: string;
    dashboardErrorDetail: string;
  };
};

export const MESSAGES: Record<LanguageCode, TranslationDict> = {
  en: {
    common: {
      brand: "ASSETIFY",
      tagline: "The Art of Understanding Assets",
      searchPlaceholder: "Search courses, calculators, sandbox, tools…",
      searchButton: "Search…",
      clear: "Clear",
      close: "Close",
      tryAgain: "Try again",
      loading: "Loading…",
      educationFirst: "Education first",
      signIn: "Sign in",
      createAccount: "Create account",
      signOut: "Sign out",
      explorePlatform: "Explore the platform",
      learnMore: "Learn more",
    },
    navigation: {
      dashboard: "Dashboard",
      learn: "Learn",
      exploreAssets: "Explore Assets",
      tools: "Tools",
      community: "Community",
      aiAdvisor: "AI Advisor",
      about: "About",
      howItWorks: "How it works",
      features: "Features",
      assetClasses: "Asset classes",
      pricing: "Pricing",
      faq: "FAQ",
      contact: "Contact",
      privacy: "Privacy policy",
      terms: "Terms of service",
      disclaimer: "Educational disclaimer",
      notifications: "Notifications",
      settings: "Account settings",
      security: "Privacy & Security",
      appearance: "Appearance & Accessibility",
      language: "Language",
      staffConsole: "Staff console",
    },
    home: {
      eyebrow: "A more thoughtful way to learn about assets",
      heroTitleBefore: "Build the clarity to ",
      heroTitleEmphasis: "understand",
      heroTitleAfter: " what you own.",
      heroCopy:
        "Explore the ideas behind property, gold, mutual funds, stocks and more. Learn in plain language, practise safely with simulations, and ask sharper questions before every decision.",
      primaryCta: "Discover how it works",
      secondaryCta: "Explore asset classes",
      footPace: "Learn at your own pace",
      footSandbox: "Practise with simulated scenarios",
      footEducation: "Independent education first",
      approachEyebrow: "Beyond one asset",
      approachTitle: "Good decisions begin with ",
      approachTitleEmphasis: "understanding.",
      approachCopy:
        "Most financial platforms rush straight to transactions. ASSETIFY slows down so beginners, families, and experienced learners can compare costs, risks, and real-world trade-offs with confidence.",
      assetsEyebrow: "Seven asset classes",
      assetsTitle: "One calm studio for real and financial assets",
      assetsCopy:
        "Understand how each asset works, what hidden ownership costs matter, and what questions deserve an answer before committing.",
      featuresEyebrow: "Designed for real life",
      featuresTitle: "Interactive learning, simulation and due diligence",
      featuresCopy:
        "Use transparent calculators, a risk-free virtual sandbox, Deal Check checklists, and sourced explanations built for Indian households.",
      footerTagline:
        "Learn to understand assets, evaluate decisions and practise with care.",
      footerNote: "Independent learning and decision support.",
      footerExplore: "Explore",
      footerPlatform: "Platform",
      footerInfo: "Information",
    },
    dashboard: {
      title: "Dashboard",
      welcomePrefix: "Good to see you,",
      welcomeCopy:
        "Your next step is a little clearer. Keep building understanding at your pace.",
      continueLearning: "Continue learning",
      reviewRoadmap: "Review your roadmap",
      yourGoal: "Your learning goal",
      setupBanner:
        "Finish your short learning setup to personalise your 30/60/90-day roadmap.",
      continueSetup: "Continue setup",
      stepLearnTag: "Step 1 · Learn",
      stepLearnTitle: "Explore courses",
      stepLearnDesc: "Short, plain-language lessons across seven asset classes.",
      stepLearnCta: "Browse catalogue",
      stepCalcTag: "Step 2 · Calculate",
      stepCalcTitle: "Financial calculators",
      stepCalcDesc: "Test SIP, goal planning, rent-vs-buy, and ownership costs.",
      stepCalcCta: "Open tools",
      stepSandboxTag: "Step 3 · Practice",
      stepSandboxTitle: "Virtual sandbox",
      stepSandboxDesc: "Try portfolio choices with simulated cash and zero real risk.",
      stepSandboxCta: "Start practicing",
      stepAskTag: "Step 4 · Ask",
      stepAskTitle: "AI Advisor",
      stepAskDesc: "Get structured explanations with transparent source limits.",
      stepAskCta: "Ask a question",
      exploreSeven: "Explore seven asset classes",
    },
    learning: {
      hubTitle: "Build understanding, one lesson at a time.",
      hubEyebrow: "A place to begin and return",
      hubCopy:
        "Explore ideas across asset classes with clear learning goals and practical context.",
      exploreCourses: "Explore courses",
      viewRoadmap: "View learning roadmap",
      courses: "Courses",
      myCourses: "My courses",
      roadmap: "Roadmap",
      review: "Review",
      certifications: "Certifications",
      progress: "Progress",
      challenges: "Challenges",
    },
    assets: {
      real_estate: "Real estate",
      real_estate_note: "Property, ownership costs and due diligence",
      automobiles: "Automobiles",
      automobiles_note: "Purchase checks and the cost of ownership",
      gold: "Gold",
      gold_note: "Forms, pricing concepts and risk context",
      luxury_goods: "Luxury goods",
      luxury_goods_note: "Value, provenance and resale considerations",
      stocks: "Stocks",
      stocks_note: "Market structure, risk and company basics",
      mutual_funds: "Mutual funds",
      mutual_funds_note: "Fund structure, costs and comparisons",
      cryptocurrency: "Cryptocurrency",
      cryptocurrency_note: "Volatility, custody and risk literacy",
    },
    tools: {
      calculators: "Calculators",
      sandbox: "Virtual sandbox",
      dealCheck: "Deal Check",
      productCheck: "Product Check",
      purchaseJourney: "Purchase journey",
      vault: "Document vault",
      familyMode: "Family mode",
    },
    community: {
      discussions: "Discussions",
      caseStudies: "Case studies",
      mentors: "Mentors",
      bookings: "Bookings",
      webinars: "Webinars",
      scamRadar: "Scam Radar",
      regulatory: "Regulatory alerts",
    },
    profile: {
      accountSettings: "Account settings",
      privacySecurity: "Privacy & Security",
      theme: "Theme",
      light: "Light",
      dark: "Dark",
      system: "System",
    },
    accessibility: {
      appearanceTitle: "APPEARANCE & ACCESSIBILITY",
      appearanceHeading: "Theme & text size",
      appearanceCopy:
        "Choose how ASSETIFY looks and how comfortable the text feels across every page.",
      colorTheme: "Color theme",
      textSize: "Text size",
      small: "Small",
      standard: "Standard",
      large: "Large",
      extraLarge: "Extra Large",
      localNote:
        "Saved locally in this browser. Cross-device syncing will turn on once account preference storage is connected.",
    },
    errors: {
      notificationsUnavailable: "Notifications unavailable",
      notificationsDetail: "Your notification feed is not connected yet.",
      dashboardErrorTitle: "Dashboard data could not be loaded",
      dashboardErrorDetail:
        "Please sign in again or refresh the page to load your learning workspace.",
    },
  },

  hi: {
    common: {
      brand: "ASSETIFY",
      tagline: "संपत्ति को समझने की कला",
      searchPlaceholder: "कोर्स, कैलकुलेटर, सैंडबॉक्स, टूल खोजें…",
      searchButton: "खोजें…",
      clear: "साफ़ करें",
      close: "बंद करें",
      tryAgain: "पुनः प्रयास करें",
      loading: "लोड हो रहा है…",
      educationFirst: "शिक्षा पहले",
      signIn: "साइन इन",
      createAccount: "खाता बनाएं",
      signOut: "साइन आउट",
      explorePlatform: "प्लेटफ़ॉर्म देखें",
      learnMore: "और जानें",
    },
    navigation: {
      dashboard: "डैशबोर्ड",
      learn: "सीखें",
      exploreAssets: "संपत्तियाँ देखें",
      tools: "टूल्स",
      community: "समुदाय",
      aiAdvisor: "एआई सलाहकार",
      about: "हमारे बारे में",
      howItWorks: "यह कैसे काम करता है",
      features: "विशेषताएँ",
      assetClasses: "संपत्ति श्रेणियाँ",
      pricing: "मूल्य निर्धारण",
      faq: "सामान्य प्रश्न",
      contact: "संपर्क",
      privacy: "गोपनीयता नीति",
      terms: "सेवा की शर्तें",
      disclaimer: "शैक्षिक अस्वीकरण",
      notifications: "सूचनाएँ",
      settings: "खाता सेटिंग्स",
      security: "गोपनीयता और सुरक्षा",
      appearance: "रूप और सुगम्यता",
      language: "भाषा",
      staffConsole: "स्टाफ कंसोल",
    },
    home: {
      eyebrow: "संपत्तियों को सीखने का एक समझदारी भरा तरीका",
      heroTitleBefore: "जो आप रखते हैं उसे ",
      heroTitleEmphasis: "समझने",
      heroTitleAfter: " की स्पष्टता बनाएं।",
      heroCopy:
        "प्रॉपर्टी, सोना, म्यूचुअल फंड, शेयर और अधिक के पीछे की अवधारणाएँ सरल भाषा में सीखें। सिमुलेशन के साथ सुरक्षित अभ्यास करें और हर फैसले से पहले बेहतर सवाल पूछें।",
      primaryCta: "जानें कैसे काम करता है",
      secondaryCta: "संपत्ति श्रेणियाँ देखें",
      footPace: "अपनी गति से सीखें",
      footSandbox: "सिम्युलेटेड परिदृश्यों से अभ्यास करें",
      footEducation: "स्वतंत्र शिक्षा सर्वप्रथम",
      approachEyebrow: "एक संपत्ति से आगे",
      approachTitle: "अच्छे निर्णय शुरुआत करते हैं ",
      approachTitleEmphasis: "समझ से।",
      approachCopy:
        "अधिकांश वित्तीय प्लेटफ़ॉर्म सीधे लेन-देन पर ले जाते हैं। ASSETIFY आपको लागत, जोखिम और वास्तविक विकल्पों की स्पष्ट तुलना करने का समय देता है।",
      assetsEyebrow: "सात संपत्ति श्रेणियाँ",
      assetsTitle: "भौतिक और वित्तीय संपत्तियों के लिए एक शांत स्टूडियो",
      assetsCopy:
        "समझें कि प्रत्येक संपत्ति कैसे काम करती है, कौन सी छिपी लागतें मायने रखती हैं, और निर्णय से पहले क्या जांचना चाहिए।",
      featuresEyebrow: "वास्तविक जीवन के लिए निर्मित",
      featuresTitle: "इंटरैक्टिव सीख, सिमुलेशन और जांच",
      featuresCopy:
        "भारतीय परिवारों के लिए पारदर्शी कैलकुलेटर, जोखिम-मुक्त वर्चुअल सैंडबॉक्स, डील चेक और स्रोत-आधारित जानकारी का उपयोग करें।",
      footerTagline: "संपत्तियों को समझें, निर्णयों का मूल्यांकन करें और सावधानी से अभ्यास करें।",
      footerNote: "स्वतंत्र शिक्षा और निर्णय सहायता।",
      footerExplore: "जानें",
      footerPlatform: "प्लेटफ़ॉर्म",
      footerInfo: "जानकारी",
    },
    dashboard: {
      title: "डैशबोर्ड",
      welcomePrefix: "आपका स्वागत है,",
      welcomeCopy: "आपका अगला कदम अब और स्पष्ट है। अपनी गति से सीखते रहें।",
      continueLearning: "सीखना जारी रखें",
      reviewRoadmap: "रोडमैप देखें",
      yourGoal: "आपका सीखने का लक्ष्य",
      setupBanner: "अपना 30/60/90-दिन का रोडमैप बनाने के लिए संक्षिप्त सेटअप पूरा करें।",
      continueSetup: "सेटअप जारी रखें",
      stepLearnTag: "चरण 1 · सीखें",
      stepLearnTitle: "कोर्स देखें",
      stepLearnDesc: "सात संपत्ति श्रेणियों में सरल और छोटे पाठ।",
      stepLearnCta: "सूची खोलें",
      stepCalcTag: "चरण 2 · गणना करें",
      stepCalcTitle: "वित्तीय कैलकुलेटर",
      stepCalcDesc: "SIP, लक्ष्य योजना, किराया-बनाम-खरीद और स्वामित्व लागत जांचें।",
      stepCalcCta: "टूल्स खोलें",
      stepSandboxTag: "चरण 3 · अभ्यास करें",
      stepSandboxTitle: "वर्चुअल सैंडबॉक्स",
      stepSandboxDesc: "नकली नकदी और शून्य वास्तविक जोखिम के साथ अभ्यास करें।",
      stepSandboxCta: "अभ्यास शुरू करें",
      stepAskTag: "चरण 4 · पूछें",
      stepAskTitle: "एआई सलाहकार",
      stepAskDesc: "स्पष्ट स्रोत सीमाओं के साथ संरचित व्याख्या प्राप्त करें।",
      stepAskCta: "प्रश्न पूछें",
      exploreSeven: "सात संपत्ति श्रेणियाँ देखें",
    },
    learning: {
      hubTitle: "एक समय में एक पाठ, गहरी समझ बनाएं।",
      hubEyebrow: "शुरुआत करने और लौटने की जगह",
      hubCopy: "स्पष्ट लक्ष्यों और व्यावहारिक संदर्भ के साथ संपत्ति श्रेणियाँ सीखें।",
      exploreCourses: "कोर्स देखें",
      viewRoadmap: "लर्निंग रोडमैप देखें",
      courses: "कोर्स",
      myCourses: "मेरे कोर्स",
      roadmap: "रोडमैप",
      review: "पुनरावलोकन",
      certifications: "प्रमाणपत्र",
      progress: "प्रगति",
      challenges: "चुनौतियाँ",
    },
    assets: {
      real_estate: "रियल एस्टेट",
      real_estate_note: "प्रॉपर्टी, स्वामित्व लागत और जांच",
      automobiles: "ऑटोमोबाइल",
      automobiles_note: "खरीद जांच और स्वामित्व की वास्तविक लागत",
      gold: "सोना",
      gold_note: "प्रकार, मूल्य निर्धारण और जोखिम संदर्भ",
      luxury_goods: "लक्ज़री वस्तुएँ",
      luxury_goods_note: "मूल्य, प्रामाणिकता और पुनः बिक्री विचार",
      stocks: "शेयर",
      stocks_note: "बाज़ार संरचना, जोखिम और कंपनी की मूल बातें",
      mutual_funds: "म्यूचुअल फंड",
      mutual_funds_note: "फंड संरचना, लागत और तुलना",
      cryptocurrency: "क्रिप्टोकरेंसी",
      cryptocurrency_note: "अस्थिरता, सुरक्षा और जोखिम समझ",
    },
    tools: {
      calculators: "कैलकुलेटर",
      sandbox: "वर्चुअल सैंडबॉक्स",
      dealCheck: "डील चेक",
      productCheck: "प्रोडक्ट चेक",
      purchaseJourney: "खरीद यात्रा",
      vault: "दस्तावेज़ वॉल्ट",
      familyMode: "परिवार मोड",
    },
    community: {
      discussions: "चर्चाएँ",
      caseStudies: "केस स्टडी",
      mentors: "मेंटर",
      bookings: "बुकिंग",
      webinars: "वेबिनार",
      scamRadar: "स्कैम रडार",
      regulatory: "नियामक अलर्ट",
    },
    profile: {
      accountSettings: "खाता सेटिंग्स",
      privacySecurity: "गोपनीयता और सुरक्षा",
      theme: "थीम",
      light: "लाइट",
      dark: "डार्क",
      system: "सिस्टम",
    },
    accessibility: {
      appearanceTitle: "रूप और सुगम्यता",
      appearanceHeading: "थीम और टेक्स्ट आकार",
      appearanceCopy: "चुनें कि ASSETIFY कैसा दिखे और हर पृष्ठ पर टेक्स्ट कितना आरामदायक हो।",
      colorTheme: "रंग थीम",
      textSize: "टेक्स्ट आकार",
      small: "छोटा",
      standard: "मानक",
      large: "बड़ा",
      extraLarge: "बहुत बड़ा",
      localNote: "यह इस ब्राउज़र में स्थानीय रूप से सहेजा गया है।",
    },
    errors: {
      notificationsUnavailable: "सूचनाएँ उपलब्ध नहीं हैं",
      notificationsDetail: "आपकी सूचना फ़ीड अभी कनेक्ट नहीं है।",
      dashboardErrorTitle: "डैशबोर्ड डेटा लोड नहीं हो सका",
      dashboardErrorDetail: "कृपया फिर से साइन इन करें या पृष्ठ रिफ़्रेश करें।",
    },
  },

  gu: {
    common: {
      brand: "ASSETIFY",
      tagline: "સંપત્તિને સમજવાની કળા",
      searchPlaceholder: "કોર્સ, કેલ્ક્યુલેટર, સેન્ડબોક્સ શોધો…",
      searchButton: "શોધો…",
      clear: "સાફ કરો",
      close: "બંધ કરો",
      tryAgain: "ફરી પ્રયાસ કરો",
      loading: "લોડ થઈ રહ્યું છે…",
      educationFirst: "શિક્ષણ પ્રથમ",
      signIn: "સાઇન ઇન",
      createAccount: "ખાતું બનાવો",
      signOut: "સાઇન આઉટ",
      explorePlatform: "પ્લેટફોર્મ જુઓ",
      learnMore: "વધુ જાણો",
    },
    navigation: {
      dashboard: "ડેશબોર્ડ",
      learn: "શીખો",
      exploreAssets: "સંપત્તિઓ જુઓ",
      tools: "ટૂલ્સ",
      community: "સમુદાય",
      aiAdvisor: "એઆઈ સલાહકાર",
      about: "અમારા વિશે",
      howItWorks: "તે કેવી રીતે કામ કરે છે",
      features: "વિશેષતાઓ",
      assetClasses: "સંપત્તિ વર્ગો",
      pricing: "કિંમત",
      faq: "સામાન્ય પ્રશ્નો",
      contact: "સંપર્ક",
      privacy: "ગોપનીયતા નીતિ",
      terms: "સેવાની શરતો",
      disclaimer: "શૈક્ષણિક અસ્વીકરણ",
      notifications: "સૂચનાઓ",
      settings: "ખાતા સેટિંગ્સ",
      security: "ગોપનીયતા અને સુરક્ષા",
      appearance: "દેખાવ અને સુગમતા",
      language: "ભાષા",
      staffConsole: "સ્ટાફ કન્સોલ",
    },
    home: {
      eyebrow: "સંપત્તિઓ શીખવાની એક સમજદાર રીત",
      heroTitleBefore: "તમે જે ધરાવો છો તેને ",
      heroTitleEmphasis: "સમજવાની",
      heroTitleAfter: " સ્પષ્ટતા બનાવો.",
      heroCopy:
        "પ્રોપર્ટી, સોનું, મ્યુચ્યુઅલ ફંડ, શેર અને વધુ સરળ ભાષામાં શીખો. સિમ્યુલેશન સાથે સુરક્ષિત અભ્યાસ કરો અને દરેક નિર્ણય પહેલાં યોગ્ય પ્રશ્નો પૂછો.",
      primaryCta: "કેવી રીતે કામ કરે છે તે જાણો",
      secondaryCta: "સંપત્તિ વર્ગો જુઓ",
      footPace: "તમારી ગતિએ શીખો",
      footSandbox: "સિમ્યુલેટેડ અભ્યાસ કરો",
      footEducation: "સ્વતંત્ર શિક્ષણ પ્રથમ",
      approachEyebrow: "એક સંપત્તિથી આગળ",
      approachTitle: "સારા નિર્ણયોની શરૂઆત ",
      approachTitleEmphasis: "સમજથી થાય છે.",
      approachCopy:
        "ASSETIFY તમને ખર્ચ, જોખમ અને વાસ્તવિક વિકલ્પોની સ્પષ્ટ તુલના કરવા માટે શાંત જગ્યા આપે છે.",
      assetsEyebrow: "સાત સંપત્તિ વર્ગો",
      assetsTitle: "ભૌતિક અને નાણાકીય સંપત્તિઓ માટે એક સ્ટુડિયો",
      assetsCopy: "દરેક સંપત્તિ કેવી રીતે કામ કરે છે અને કઈ છુપી કિંમત મહત્વની છે તે સમજો.",
      featuresEyebrow: "વાસ્તવિક જીવન માટે",
      featuresTitle: "ઇન્ટરેક્ટિવ શીખ, સિમ્યુલેશન અને ચકાસણી",
      featuresCopy: "ભારતીય પરિવારો માટે પારદર્શક કેલ્ક્યુલેટર, સેન્ડબોક્સ અને ડીલ ચેક.",
      footerTagline: "સંપત્તિઓને સમજો, નિર્ણયો ચકાસો અને કાળજીપૂર્વક અભ્યાસ કરો.",
      footerNote: "સ્વતંત્ર શિક્ષણ અને નિર્ણય સહાય.",
      footerExplore: "અન્વેષણ",
      footerPlatform: "પ્લેટફોર્મ",
      footerInfo: "માહિતી",
    },
    dashboard: {
      title: "ડેશબોર્ડ",
      welcomePrefix: "આવકાર છે,",
      welcomeCopy: "તમારું આગળનું પગલું હવે સ્પષ્ટ છે. તમારી ગતિએ શીખતા રહો.",
      continueLearning: "શીખવાનું ચાલુ રાખો",
      reviewRoadmap: "રોડમેપ જુઓ",
      yourGoal: "તમારો શીખવાનો ધ્યેય",
      setupBanner: "તમારો 30/60/90-દિવસનો રોડમેપ બનાવવા સેટઅપ પૂર્ણ કરો.",
      continueSetup: "સેટઅપ ચાલુ રાખો",
      stepLearnTag: "પગલું 1 · શીખો",
      stepLearnTitle: "કોર્સ જુઓ",
      stepLearnDesc: "સાત સંપત્તિ વર્ગોમાં સરળ પાઠ.",
      stepLearnCta: "યાદી ખોલો",
      stepCalcTag: "પગલું 2 · ગણતરી",
      stepCalcTitle: "નાણાકીય કેલ્ક્યુલેટર",
      stepCalcDesc: "SIP, ધ્યેય અને માલિકી ખર્ચ તપાસો.",
      stepCalcCta: "ટૂલ્સ ખોલો",
      stepSandboxTag: "પગલું 3 · અભ્યાસ",
      stepSandboxTitle: "વર્ચ્યુઅલ સેન્ડબોક્સ",
      stepSandboxDesc: "શૂન્ય વાસ્તવિક જોખમ સાથે અભ્યાસ કરો.",
      stepSandboxCta: "અભ્યાસ શરૂ કરો",
      stepAskTag: "પગલું 4 · પૂછો",
      stepAskTitle: "એઆઈ સલાહકાર",
      stepAskDesc: "સ્ત્રોત આધારિત સ્પષ્ટ સમજૂતી મેળવો.",
      stepAskCta: "પ્રશ્ન પૂછો",
      exploreSeven: "સાત સંપત્તિ વર્ગો જુઓ",
    },
    learning: {
      hubTitle: "એક સમયે એક પાઠ, મજબૂત સમજ બનાવો.",
      hubEyebrow: "શરૂઆત કરવાની જગ્યા",
      hubCopy: "સ્પષ્ટ ધ્યેયો સાથે વિવિધ સંપત્તિઓ શીખો.",
      exploreCourses: "કોર્સ જુઓ",
      viewRoadmap: "રોડમેપ જુઓ",
      courses: "કોર્સ",
      myCourses: "મારા કોર્સ",
      roadmap: "રોડમેપ",
      review: "પુનરાવર્તન",
      certifications: "પ્રમાણપત્રો",
      progress: "પ્રગતિ",
      challenges: "પડકારો",
    },
    assets: {
      real_estate: "રિયલ એસ્ટેટ",
      real_estate_note: "પ્રોપર્ટી અને માલિકી ખર્ચ",
      automobiles: "ઓટોમોબાઇલ",
      automobiles_note: "ખરીદી અને જાળવણી ખર્ચ",
      gold: "સોનું",
      gold_note: "પ્રકાર અને જોખમ સમજ",
      luxury_goods: "લક્ઝરી વસ્તુઓ",
      luxury_goods_note: "મૂલ્ય અને પ્રમાણિકતા",
      stocks: "શેર",
      stocks_note: "બજાર માળખું અને જોખમ",
      mutual_funds: "મ્યુચ્યુઅલ ફંડ",
      mutual_funds_note: "ફંડ માળખું અને તુલના",
      cryptocurrency: "ક્રિપ્ટોકરન્સી",
      cryptocurrency_note: "અસ્થિરતા અને સુરક્ષા",
    },
    tools: {
      calculators: "કેલ્ક્યુલેટર",
      sandbox: "વર્ચ્યુઅલ સેન્ડબોક્સ",
      dealCheck: "ડીલ ચેક",
      productCheck: "પ્રોડક્ટ ચેક",
      purchaseJourney: "ખરીદી યાત્રા",
      vault: "દસ્તાવેજ વોલ્ટ",
      familyMode: "પરિવાર મોડ",
    },
    community: {
      discussions: "ચર્ચાઓ",
      caseStudies: "કેસ સ્ટડી",
      mentors: "મેન્ટર",
      bookings: "બુકિંગ",
      webinars: "વેબિનાર",
      scamRadar: "સ્કેમ રડાર",
      regulatory: "નિયમનકારી ચેતવણી",
    },
    profile: {
      accountSettings: "ખાતા સેટિંગ્સ",
      privacySecurity: "ગોપનીયતા અને સુરક્ષા",
      theme: "થીમ",
      light: "લાઇટ",
      dark: "ડાર્ક",
      system: "સિસ્ટમ",
    },
    accessibility: {
      appearanceTitle: "દેખાવ અને સુગમતા",
      appearanceHeading: "થીમ અને ટેક્સ્ટ કદ",
      appearanceCopy: "ASSETIFY કેવું દેખાય અને ટેક્સ્ટ કદ કેટલું અનુકૂળ રહે તે પસંદ કરો.",
      colorTheme: "રંગ થીમ",
      textSize: "ટેક્સ્ટ કદ",
      small: "નાનું",
      standard: "માનક",
      large: "મોટું",
      extraLarge: "ખૂબ મોટું",
      localNote: "આ બ્રાઉઝરમાં સ્થાનિક રીતે સચવાયેલ છે.",
    },
    errors: {
      notificationsUnavailable: "સૂચનાઓ ઉપલબ્ધ નથી",
      notificationsDetail: "તમારી સૂચના ફીડ હજી જોડાયેલી નથી.",
      dashboardErrorTitle: "ડેશબોર્ડ ડેટા લોડ થઈ શક્યો નથી",
      dashboardErrorDetail: "કૃપા કરીને ફરી સાઇન ઇન કરો અથવા રિફ્રેશ કરો.",
    },
  },

  mr: {
    common: {
      brand: "ASSETIFY",
      tagline: "मालमत्ता समजून घेण्याची कला",
      searchPlaceholder: "कोर्स, कॅल्क्युलेटर, सँडबॉक्स शोधा…",
      searchButton: "शोधा…",
      clear: "साफ करा",
      close: "बंद करा",
      tryAgain: "पुन्हा प्रयत्न करा",
      loading: "लोड होत आहे…",
      educationFirst: "शिक्षण प्रथम",
      signIn: "साइन इन",
      createAccount: "खाते तयार करा",
      signOut: "साइन आउट",
      explorePlatform: "प्लॅटफॉर्म पहा",
      learnMore: "अधिक जाणून घ्या",
    },
    navigation: {
      dashboard: "डॅशबोर्ड",
      learn: "शिका",
      exploreAssets: "मालमत्ता पहा",
      tools: "टूल्स",
      community: "समुदाय",
      aiAdvisor: "एआय सल्लागार",
      about: "आमच्याबद्दल",
      howItWorks: "हे कसे चालते",
      features: "वैशिष्ट्ये",
      assetClasses: "मालमत्ता प्रकार",
      pricing: "किंमत",
      faq: "सामान्य प्रश्न",
      contact: "संपर्क",
      privacy: "गोपनीयता धोरण",
      terms: "सेवा अटी",
      disclaimer: "शैक्षणिक अस्वीकरण",
      notifications: "सूचना",
      settings: "खाते सेटिंग्ज",
      security: "गोपनीयता आणि सुरक्षा",
      appearance: "दिसणे आणि सुलभता",
      language: "भाषा",
      staffConsole: "स्टाफ कन्सोल",
    },
    home: {
      eyebrow: "मालमत्ता शिकण्याचा एक समजूतदार मार्ग",
      heroTitleBefore: "तुमच्याकडे जे आहे ते ",
      heroTitleEmphasis: "समजून घेण्याची",
      heroTitleAfter: " स्पष्टता तयार करा.",
      heroCopy:
        "प्रॉपर्टी, सोने, म्युच्युअल फंड, शेअर्स आणि बरेच काही सोप्या भाषेत शिका. सिम्युलेशनद्वारे सुरक्षित सराव करा आणि प्रत्येक निर्णयापूर्वी योग्य प्रश्न विचारा.",
      primaryCta: "कसे चालते ते पहा",
      secondaryCta: "मालमत्ता प्रकार पहा",
      footPace: "तुमच्या गतीने शिका",
      footSandbox: "सुरक्षित सिम्युलेशन सराव",
      footEducation: "स्वतंत्र शिक्षण प्रथम",
      approachEyebrow: "एका मालमत्तेपलीकडे",
      approachTitle: "चांगल्या निर्णयांची सुरुवात ",
      approachTitleEmphasis: "समजेपासून होते.",
      approachCopy: "ASSETIFY तुम्हाला खर्च, जोखीम आणि पर्यायांची स्पष्ट तुलना करण्यास मदत करते.",
      assetsEyebrow: "सात मालमत्ता प्रकार",
      assetsTitle: "भौतिक आणि आर्थिक मालमत्तांसाठी एक शांत स्टुडिओ",
      assetsCopy: "प्रत्येक मालमत्ता कशी कार्य करते आणि कोणते छुपे खर्च असतात ते समजून घ्या.",
      featuresEyebrow: "वास्तविक जीवनासाठी",
      featuresTitle: "संवादात्मक शिक्षण, सिम्युलेशन आणि तपासणी",
      featuresCopy: "भारतीय कुटुंबांसाठी पारदर्शक कॅल्क्युलेटर, सँडबॉक्स आणि डील चेक.",
      footerTagline: "मालमत्ता समजून घ्या, निर्णय तपासा आणि काळजीपूर्वक सराव करा.",
      footerNote: "स्वतंत्र शिक्षण आणि निर्णय सहाय्य.",
      footerExplore: "अन्वेषण",
      footerPlatform: "प्लॅटफॉर्म",
      footerInfo: "माहिती",
    },
    dashboard: {
      title: "डॅशबोर्ड",
      welcomePrefix: "पुन्हा स्वागत आहे,",
      welcomeCopy: "तुमचे पुढील पाऊल आता अधिक स्पष्ट आहे.",
      continueLearning: "शिक्षण सुरू ठेवा",
      reviewRoadmap: "रोडमॅप पहा",
      yourGoal: "तुमचे शिक्षणाचे ध्येय",
      setupBanner: "तुमचा 30/60/90 दिवसांचा रोडमॅप तयार करण्यासाठी सेटअप पूर्ण करा.",
      continueSetup: "सेटअप सुरू ठेवा",
      stepLearnTag: "टप्पा 1 · शिका",
      stepLearnTitle: "कोर्स पहा",
      stepLearnDesc: "सात मालमत्ता प्रकारांवरील सोपे धडे.",
      stepLearnCta: "सूची उघडा",
      stepCalcTag: "टप्पा 2 · गणना",
      stepCalcTitle: "आर्थिक कॅल्क्युलेटर",
      stepCalcDesc: "SIP, उद्दिष्टे आणि मालकी खर्च तपासा.",
      stepCalcCta: "टूल्स उघडा",
      stepSandboxTag: "टप्पा 3 · सराव",
      stepSandboxTitle: "व्हर्च्युअल सँडबॉक्स",
      stepSandboxDesc: "शून्य वास्तविक जोखमीसह सराव करा.",
      stepSandboxCta: "सराव सुरू करा",
      stepAskTag: "टप्पा 4 · विचारा",
      stepAskTitle: "एआय सल्लागार",
      stepAskDesc: "स्रोत-आधारित स्पष्ट उत्तरे मिळवा.",
      stepAskCta: "प्रश्न विचारा",
      exploreSeven: "सात मालमत्ता प्रकार पहा",
    },
    learning: {
      hubTitle: "एका वेळी एक धडा, मजबूत समज तयार करा.",
      hubEyebrow: "सुरुवात करण्याची जागा",
      hubCopy: "स्पष्ट उद्दिष्टांसह मालमत्ता प्रकार शिका.",
      exploreCourses: "कोर्स पहा",
      viewRoadmap: "रोडमॅप पहा",
      courses: "कोर्स",
      myCourses: "माझे कोर्स",
      roadmap: "रोडमॅप",
      review: "उजळणी",
      certifications: "प्रमाणपत्रे",
      progress: "प्रगती",
      challenges: "आव्हाने",
    },
    assets: {
      real_estate: "रिअल इस्टेट",
      real_estate_note: "प्रॉपर्टी आणि मालकी खर्च",
      automobiles: "ऑटोमोबाईल्स",
      automobiles_note: "खरेदी तपासणी आणि खर्च",
      gold: "सोने",
      gold_note: "प्रकार आणि जोखीम संदर्भ",
      luxury_goods: "लक्झरी वस्तू",
      luxury_goods_note: "मूल्य आणि अस्सलता",
      stocks: "शेअर्स",
      stocks_note: "बाजार रचना आणि जोखीम",
      mutual_funds: "म्युच्युअल फंड",
      mutual_funds_note: "फंड रचना आणि तुलना",
      cryptocurrency: "क्रिप्टोकरन्सी",
      cryptocurrency_note: "अस्थिरता आणि सुरक्षा",
    },
    tools: {
      calculators: "कॅल्क्युलेटर",
      sandbox: "व्हर्च्युअल सँडबॉक्स",
      dealCheck: "डील चेक",
      productCheck: "प्रॉडक्ट चेक",
      purchaseJourney: "खरेदी प्रवास",
      vault: "दस्तऐवज व्हॉल्ट",
      familyMode: "कुटुंब मोड",
    },
    community: {
      discussions: "चर्चा",
      caseStudies: "केस स्टडी",
      mentors: "मेंटॉर",
      bookings: "बुकिंग",
      webinars: "वेबिनार",
      scamRadar: "स्कॅम रडार",
      regulatory: "नियामक सूचना",
    },
    profile: {
      accountSettings: "खाते सेटिंग्ज",
      privacySecurity: "गोपनीयता आणि सुरक्षा",
      theme: "थीम",
      light: "लाईट",
      dark: "डार्क",
      system: "सिस्टम",
    },
    accessibility: {
      appearanceTitle: "दिसणे आणि सुलभता",
      appearanceHeading: "थीम आणि मजकूर आकार",
      appearanceCopy: "ASSETIFY कसे दिसावे आणि मजकूर आकार किती असावा ते निवडा.",
      colorTheme: "रंग थीम",
      textSize: "मजकूर आकार",
      small: "लहान",
      standard: "प्रमाणित",
      large: "मोठा",
      extraLarge: "अतिशय मोठा",
      localNote: "ही निवड या ब्राउझरमध्ये जतन केली आहे.",
    },
    errors: {
      notificationsUnavailable: "सूचना उपलब्ध नाहीत",
      notificationsDetail: "तुमचे सूचना फीड अद्याप जोडलेले नाही.",
      dashboardErrorTitle: "डॅशबोर्ड डेटा लोड होऊ शकला नाही",
      dashboardErrorDetail: "कृपया पुन्हा साइन इन करा किंवा रिफ्रेश करा.",
    },
  },

  ta: {
    common: {
      brand: "ASSETIFY",
      tagline: "சொத்துகளைப் புரிந்துகொள்ளும் கலை",
      searchPlaceholder: "பாடங்கள், கணக்கிப்பான்கள், கருவிகளைத் தேடுங்கள்…",
      searchButton: "தேடு…",
      clear: "அழி",
      close: "மூடு",
      tryAgain: "மீண்டும் முயற்சிக்கவும்",
      loading: "ஏற்றப்படுகிறது…",
      educationFirst: "கல்வி முதலில்",
      signIn: "உள்நுழைக",
      createAccount: "கணக்கு தொடங்கு",
      signOut: "வெளியேறு",
      explorePlatform: "தளத்தைப் பார்க்கவும்",
      learnMore: "மேலும் அறிய",
    },
    navigation: {
      dashboard: "டாஷ்போர்டு",
      learn: "கற்றல்",
      exploreAssets: "சொத்துகள்",
      tools: "கருவிகள்",
      community: "சமூகம்",
      aiAdvisor: "ஏஐ ஆலோசகர்",
      about: "எங்களைப் பற்றி",
      howItWorks: "இது எப்படி செயல்படுகிறது",
      features: "அம்சங்கள்",
      assetClasses: "சொத்து வகைகள்",
      pricing: "விலை",
      faq: "கேள்விகள்",
      contact: "தொடர்பு",
      privacy: "தனியுரிமைக் கொள்கை",
      terms: "சேவை விதிமுறைகள்",
      disclaimer: "கல்வி அறிவிப்பு",
      notifications: "அறிவிப்புகள்",
      settings: "கணக்கு அமைப்புகள்",
      security: "தனியுரிமை மற்றும் பாதுகாப்பு",
      appearance: "தோற்றம் மற்றும் அணுகல்தன்மை",
      language: "மொழி",
      staffConsole: "பணியாளர் கட்டுப்பாடு",
    },
    home: {
      eyebrow: "சொத்துகளைக் கற்றுக்கொள்ள சிந்தனைமிக்க வழி",
      heroTitleBefore: "உங்களிடம் உள்ளவற்றைப் ",
      heroTitleEmphasis: "புரிந்துகொள்ளும்",
      heroTitleAfter: " தெளிவை உருவாக்குங்கள்.",
      heroCopy:
        "சொத்து, தங்கம், மியூச்சுவல் ஃபண்ட், பங்குகள் ஆகியவற்றை எளிய மொழியில் கற்றுக்கொள்ளுங்கள். பாதுகாப்பான பயிற்சியுடன் சிறந்த முடிவுகளை எடுங்கள்.",
      primaryCta: "எப்படி செயல்படுகிறது",
      secondaryCta: "சொத்து வகைகள்",
      footPace: "உங்கள் வேகத்தில் கற்கவும்",
      footSandbox: "மெய்நிகர் பயிற்சி",
      footEducation: "சுயாதீன கல்வி முதலில்",
      approachEyebrow: "ஒரு சொத்துக்கும் மேலாக",
      approachTitle: "சிறந்த முடிவுகள் தொடங்குவது ",
      approachTitleEmphasis: "புரிதலில் இருந்து.",
      approachCopy: "செலவுகள், ஆபத்துகள் மற்றும் உண்மையான மாற்றுகளைத் தெளிவாக ஒப்பிட உதவுகிறது.",
      assetsEyebrow: "ஏழு சொத்து வகைகள்",
      assetsTitle: "உண்மையான மற்றும் நிதிச் சொத்துகளுக்கான ஒரே இடம்",
      assetsCopy: "ஒவ்வொரு சொத்தும் எப்படிச் செயல்படுகிறது என்பதைத் தெளிவாகப் புரிந்துகொள்ளுங்கள்.",
      featuresEyebrow: "நடைமுறை வாழ்க்கைக்காக",
      featuresTitle: "கற்றல், பயிற்சி மற்றும் சரிபார்ப்பு",
      featuresCopy: "கணக்கிப்பான்கள், மெய்நிகர் பயிற்சி மற்றும் டீல் செக் கருவிகள்.",
      footerTagline: "சொத்துகளைப் புரிந்துகொண்டு கவனமாகப் பயிற்சி செய்யுங்கள்.",
      footerNote: "சுயாதீன கல்வி மற்றும் முடிவு ஆதரவு.",
      footerExplore: "அறிமுகம்",
      footerPlatform: "தளம்",
      footerInfo: "தகவல்",
    },
    dashboard: {
      title: "டாஷ்போர்டு",
      welcomePrefix: "நல்வரவு,",
      welcomeCopy: "உங்கள் அடுத்த படி இப்போது தெளிவாக உள்ளது.",
      continueLearning: "கற்றலைத் தொடரவும்",
      reviewRoadmap: "வழித்தடத்தைப் பார்க்கவும்",
      yourGoal: "உங்கள் கற்றல் இலக்கு",
      setupBanner: "உங்கள் 30/60/90 நாள் திட்டத்தைத் தயாரிக்க அமைப்பை முடிக்கவும்.",
      continueSetup: "அமைப்பைத் தொடரவும்",
      stepLearnTag: "படி 1 · கற்றல்",
      stepLearnTitle: "பாடங்களைக் காண்க",
      stepLearnDesc: "ஏழு சொத்து வகைகளில் எளிய பாடங்கள்.",
      stepLearnCta: "பட்டியலைத் திற",
      stepCalcTag: "படி 2 · கணக்கீடு",
      stepCalcTitle: "நிதிக் கணக்கிப்பான்கள்",
      stepCalcDesc: "SIP, இலக்குகள் மற்றும் உரிமைச் செலவுகளைச் சோதிக்கவும்.",
      stepCalcCta: "கருவிகளைத் திற",
      stepSandboxTag: "படி 3 · பயிற்சி",
      stepSandboxTitle: "மெய்நிகர் பயிற்சி",
      stepSandboxDesc: "உண்மையான ஆபத்தின்றிப் பயிற்சி செய்யுங்கள்.",
      stepSandboxCta: "பயிற்சியைத் தொடங்கு",
      stepAskTag: "படி 4 · கேள்",
      stepAskTitle: "ஏஐ ஆலோசகர்",
      stepAskDesc: "ஆதாரங்களுடன் கூடிய தெளிவான விளக்கங்கள்.",
      stepAskCta: "கேள்வி கேளுங்கள்",
      exploreSeven: "ஏழு சொத்து வகைகள்",
    },
    learning: {
      hubTitle: "ஒவ்வொரு பாடமாகத் தெளிவான புரிதலை உருவாக்குங்கள்.",
      hubEyebrow: "தொடங்கும் இடம்",
      hubCopy: "தெளிவான இலக்குகளுடன் சொத்துகளைக் கற்றுக்கொள்ளுங்கள்.",
      exploreCourses: "பாடங்கள்",
      viewRoadmap: "வழித்தடம்",
      courses: "பாடங்கள்",
      myCourses: "என் பாடங்கள்",
      roadmap: "வழித்தடம்",
      review: "மீள்பார்வை",
      certifications: "சான்றிதழ்கள்",
      progress: "முன்னேற்றம்",
      challenges: "சவால்கள்",
    },
    assets: {
      real_estate: "ரியல் எஸ்டேட்",
      real_estate_note: "சொத்து மற்றும் உரிமைச் செலவுகள்",
      automobiles: "வாகனங்கள்",
      automobiles_note: "கொள்முதல் சரிபார்ப்பு மற்றும் செலவுகள்",
      gold: "தங்கம்",
      gold_note: "வகைகள் மற்றும் ஆபத்துகள்",
      luxury_goods: "ஆடம்பரப் பொருட்கள்",
      luxury_goods_note: "மதிப்பு மற்றும் நம்பகத்தன்மை",
      stocks: "பங்குகள்",
      stocks_note: "சந்தை அமைப்பு மற்றும் ஆபத்துகள்",
      mutual_funds: "மியூச்சுவல் ஃபண்டுகள்",
      mutual_funds_note: "கட்டமைப்பு மற்றும் ஒப்பீடு",
      cryptocurrency: "கிரிப்டோகரன்சி",
      cryptocurrency_note: "ஏற்ற இறக்கம் மற்றும் பாதுகாப்பு",
    },
    tools: {
      calculators: "கணக்கிப்பான்கள்",
      sandbox: "மெய்நிகர் பயிற்சி",
      dealCheck: "டீல் செக்",
      productCheck: "தயாரிப்பு சரிபார்ப்பு",
      purchaseJourney: "கொள்முதல் பயணம்",
      vault: "ஆவணப் பெட்டகம்",
      familyMode: "குடும்ப முறை",
    },
    community: {
      discussions: "விவாதங்கள்",
      caseStudies: "வழக்கு ஆய்வுகள்",
      mentors: "வழிகாட்டிகள்",
      bookings: "முன்பதிவுகள்",
      webinars: "வலைத்தொடர்கள்",
      scamRadar: "மோசடி எச்சரிக்கை",
      regulatory: "ஒழுங்குமுறை அறிவிப்புகள்",
    },
    profile: {
      accountSettings: "கணக்கு அமைப்புகள்",
      privacySecurity: "தனியுரிமை மற்றும் பாதுகாப்பு",
      theme: "தீம்",
      light: "வெளிச்சம்",
      dark: "இருள்",
      system: "கணினி",
    },
    accessibility: {
      appearanceTitle: "தோற்றம் மற்றும் அணுகல்தன்மை",
      appearanceHeading: "தீம் மற்றும் எழுத்து அளவு",
      appearanceCopy: "ASSETIFY தோற்றத்தையும் எழுத்து அளவையும் தேர்வு செய்யுங்கள்.",
      colorTheme: "வண்ணத் தீம்",
      textSize: "எழுத்து அளவு",
      small: "சிறியது",
      standard: "இயல்பு",
      large: "பெரியது",
      extraLarge: "மிகப் பெரியது",
      localNote: "இந்த உலாவியில் மட்டுமே சேமிக்கப்படுகிறது.",
    },
    errors: {
      notificationsUnavailable: "அறிவிப்புகள் கிடைக்கவில்லை",
      notificationsDetail: "உங்கள் அறிவிப்பு சேவை இன்னும் இணைக்கப்படவில்லை.",
      dashboardErrorTitle: "டாஷ்போர்டு தரவை ஏற்ற முடியவில்லை",
      dashboardErrorDetail: "மீண்டும் உள்நுழைந்து பக்கத்தைப் புதுப்பிக்கவும்.",
    },
  },

  kn: {
    common: {
      brand: "ASSETIFY",
      tagline: "ಆಸ್ತಿಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳುವ ಕಲೆ",
      searchPlaceholder: "ಕೋರ್ಸ್, ಕ್ಯಾಲ್ಕುಲೇಟರ್, ಪರಿಕರಗಳನ್ನು ಹುಡುಕಿ…",
      searchButton: "ಹುಡುಕಿ…",
      clear: "ತೆರವುಗೊಳಿಸಿ",
      close: "ಮುಚ್ಚಿ",
      tryAgain: "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ",
      loading: "ಲೋಡ್ ಆಗುತ್ತಿದೆ…",
      educationFirst: "ಶಿಕ್ಷಣ ಮೊದಲು",
      signIn: "ಸೈನ್ ಇನ್",
      createAccount: "ಖಾತೆ ತೆರೆಯಿರಿ",
      signOut: "ಸೈನ್ ಔಟ್",
      explorePlatform: "ವೇದಿಕೆ ನೋಡಿ",
      learnMore: "ಇನ್ನಷ್ಟು ತಿಳಿಯಿರಿ",
    },
    navigation: {
      dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
      learn: "ಕಲಿಯಿರಿ",
      exploreAssets: "ಆಸ್ತಿಗಳು",
      tools: "ಪರಿಕರಗಳು",
      community: "ಸಮುದಾಯ",
      aiAdvisor: "ಎಐ ಸಲಹೆಗಾರ",
      about: "ನಮ್ಮ ಬಗ್ಗೆ",
      howItWorks: "ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ",
      features: "ವೈಶಿಷ್ಟ್ಯಗಳು",
      assetClasses: "ಆಸ್ತಿ ವರ್ಗಗಳು",
      pricing: "ಬೆಲೆ",
      faq: "ಪ್ರಶ್ನೋತ್ತರ",
      contact: "ಸಂಪರ್ಕ",
      privacy: "ಗೌಪ್ಯತಾ ನೀತಿ",
      terms: "ಸೇವಾ ನಿಯಮಗಳು",
      disclaimer: "ಶೈಕ್ಷಣಿಕ ಹಕ್ಕು ನಿರಾಕರಣೆ",
      notifications: "ಅಧಿಸೂಚನೆಗಳು",
      settings: "ಖಾತೆ ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
      security: "ಗೌಪ್ಯತೆ ಮತ್ತು ಭದ್ರತೆ",
      appearance: "ನೋಟ ಮತ್ತು ಪ್ರವೇಶಿಸುವಿಕೆ",
      language: "ಭಾಷೆ",
      staffConsole: "ಸಿಬ್ಬಂದಿ ಕನ್ಸೋಲ್",
    },
    home: {
      eyebrow: "ಆಸ್ತಿಗಳನ್ನು ಕಲಿಯಲು ಚಿಂತನಶೀಲ ಮಾರ್ಗ",
      heroTitleBefore: "ನಿಮ್ಮ ಬಳಿ ಇರುವುದನ್ನು ",
      heroTitleEmphasis: "ಅರ್ಥಮಾಡಿಕೊಳ್ಳುವ",
      heroTitleAfter: " ಸ್ಪಷ್ಟತೆ ಬೆಳೆಸಿಕೊಳ್ಳಿ.",
      heroCopy:
        "ಆಸ್ತಿ, ಚಿನ್ನ, ಮ್ಯೂಚುಯಲ್ ಫಂಡ್, ಷೇರುಗಳನ್ನು ಸರಳ ಭಾಷೆಯಲ್ಲಿ ಕಲಿಯಿರಿ. ಸುರಕ್ಷಿತ ಅಭ್ಯಾಸದೊಂದಿಗೆ ಉತ್ತಮ ನಿರ್ಧಾರಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ.",
      primaryCta: "ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ",
      secondaryCta: "ಆಸ್ತಿ ವರ್ಗಗಳನ್ನು ನೋಡಿ",
      footPace: "ನಿಮ್ಮ ವೇಗದಲ್ಲಿ ಕಲಿಯಿರಿ",
      footSandbox: "ಸುರಕ್ಷಿತ ಅಭ್ಯಾಸ",
      footEducation: "ಸ್ವತಂತ್ರ ಶಿಕ್ಷಣ ಮೊದಲು",
      approachEyebrow: "ಒಂದು ಆಸ್ತಿಗಿಂತ ಮಿಗಿಲಾಗಿ",
      approachTitle: "ಉತ್ತಮ ನಿರ್ಧಾರಗಳು ಪ್ರಾರಂಭವಾಗುವುದು ",
      approachTitleEmphasis: "ತಿಳುವಳಿಕೆಯಿಂದ.",
      approachCopy: "ವೆಚ್ಚಗಳು, ಅಪಾಯಗಳು ಮತ್ತು ಆಯ್ಕೆಗಳನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಹೋಲಿಸಲು ASSETIFY ಸಹಾಯ ಮಾಡುತ್ತದೆ.",
      assetsEyebrow: "ಏಳು ಆಸ್ತಿ ವರ್ಗಗಳು",
      assetsTitle: "ಭೌತಿಕ ಮತ್ತು ಹಣಕಾಸು ಆಸ್ತಿಗಳಿಗಾಗಿ ಒಂದೇ ಸ್ಟುಡಿಯೋ",
      assetsCopy: "ಪ್ರತಿಯೊಂದು ಆಸ್ತಿ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ ಎಂಬುದನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ತಿಳಿಯಿರಿ.",
      featuresEyebrow: "ನೈಜ ಜೀವನಕ್ಕಾಗಿ",
      featuresTitle: "ಕಲಿಕೆ, ಅಭ್ಯಾಸ ಮತ್ತು ಪರಿಶೀಲನೆ",
      featuresCopy: "ಕ್ಯಾಲ್ಕುಲೇಟರ್, ವರ್ಚುವಲ್ ಸ್ಯಾಂಡ್‌ಬಾಕ್ಸ್ ಮತ್ತು ಡೀಲ್ ಚೆಕ್ ಪರಿಕರಗಳು.",
      footerTagline: "ಆಸ್ತಿಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ ಮತ್ತು ಎಚ್ಚರಿಕೆಯಿಂದ ಅಭ್ಯಾಸ ಮಾಡಿ.",
      footerNote: "ಸ್ವತಂತ್ರ ಶಿಕ್ಷಣ ಮತ್ತು ನಿರ್ಧಾರ ಬೆಂಬಲ.",
      footerExplore: "ಅನ್ವೇಷಿಸಿ",
      footerPlatform: "ವೇದಿಕೆ",
      footerInfo: "ಮಾಹಿತಿ",
    },
    dashboard: {
      title: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
      welcomePrefix: "ಸ್ವಾಗತ,",
      welcomeCopy: "ನಿಮ್ಮ ಮುಂದಿನ ಹೆಜ್ಜೆ ಈಗ ಇನ್ನಷ್ಟು ಸ್ಪಷ್ಟವಾಗಿದೆ.",
      continueLearning: "ಕಲಿಕೆಯನ್ನು ಮುಂದುವರಿಸಿ",
      reviewRoadmap: "ಮಾರ್ಗನಕ್ಷೆ ನೋಡಿ",
      yourGoal: "ನಿಮ್ಮ ಕಲಿಕಾ ಗುರಿ",
      setupBanner: "ನಿಮ್ಮ 30/60/90 ದಿನಗಳ ಯೋಜನೆಗಾಗಿ ಸೆಟಪ್ ಪೂರ್ಣಗೊಳಿಸಿ.",
      continueSetup: "ಸೆಟಪ್ ಮುಂದುವರಿಸಿ",
      stepLearnTag: "ಹಂತ 1 · ಕಲಿಯಿರಿ",
      stepLearnTitle: "ಕೋರ್ಸ್‌ಗಳನ್ನು ನೋಡಿ",
      stepLearnDesc: "ಏಳು ಆಸ್ತಿ ವರ್ಗಗಳಲ್ಲಿ ಸರಳ ಪಾಠಗಳು.",
      stepLearnCta: "ಪಟ್ಟಿ ತೆರೆಯಿರಿ",
      stepCalcTag: "ಹಂತ 2 · ಲೆಕ್ಕಾಚಾರ",
      stepCalcTitle: "ಹಣಕಾಸು ಕ್ಯಾಲ್ಕುಲೇಟರ್‌ಗಳು",
      stepCalcDesc: "SIP, ಗುರಿ ಮತ್ತು ಮಾಲೀಕತ್ವ ವೆಚ್ಚಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
      stepCalcCta: "ಪರಿಕರ ತೆರೆಯಿರಿ",
      stepSandboxTag: "ಹಂತ 3 · ಅಭ್ಯಾಸ",
      stepSandboxTitle: "ವರ್ಚುವಲ್ ಸ್ಯಾಂಡ್‌ಬಾಕ್ಸ್",
      stepSandboxDesc: "ನಿಜವಾದ ಅಪಾಯವಿಲ್ಲದೆ ಅಭ್ಯಾಸ ಮಾಡಿ.",
      stepSandboxCta: "ಅಭ್ಯಾಸ ಪ್ರಾರಂಭಿಸಿ",
      stepAskTag: "ಹಂತ 4 · ಕೇಳಿ",
      stepAskTitle: "ಎಐ ಸಲಹೆಗಾರ",
      stepAskDesc: "ಮೂಲ ಆಧಾರಿತ ಸ್ಪಷ್ಟ ವಿವರಣೆಗಳು.",
      stepAskCta: "ಪ್ರಶ್ನೆ ಕೇಳಿ",
      exploreSeven: "ಏಳು ಆಸ್ತಿ ವರ್ಗಗಳು",
    },
    learning: {
      hubTitle: "ಒಂದು ಪಾಠದ ನಂತರ ಒಂದು ಪಾಠ, ಆಳವಾದ ತಿಳುವಳಿಕೆ ಬೆಳೆಸಿ.",
      hubEyebrow: "ಪ್ರಾರಂಭಿಸಲು ಸೂಕ್ತ ಸ್ಥಳ",
      hubCopy: "ಸ್ಪಷ್ಟ ಗುರಿಗಳೊಂದಿಗೆ ಆಸ್ತಿ ವರ್ಗಗಳನ್ನು ಕಲಿಯಿರಿ.",
      exploreCourses: "ಕೋರ್ಸ್‌ಗಳು",
      viewRoadmap: "ಮಾರ್ಗನಕ್ಷೆ",
      courses: "ಕೋರ್ಸ್‌ಗಳು",
      myCourses: "ನನ್ನ ಕೋರ್ಸ್‌ಗಳು",
      roadmap: "ಮಾರ್ಗನಕ್ಷೆ",
      review: "ಪುನರವಲೋಕನ",
      certifications: "ಪ್ರಮಾಣಪತ್ರಗಳು",
      progress: "ಪ್ರಗತಿ",
      challenges: "ಸವಾಲುಗಳು",
    },
    assets: {
      real_estate: "ರಿಯಲ್ ಎಸ್ಟೇಟ್",
      real_estate_note: "ಆಸ್ತಿ ಮತ್ತು ಮಾಲೀಕತ್ವ ವೆಚ್ಚ",
      automobiles: "ವಾಹನಗಳು",
      automobiles_note: "ಖರೀದಿ ಪರಿಶೀಲನೆ ಮತ್ತು ವೆಚ್ಚ",
      gold: "ಚಿನ್ನ",
      gold_note: "ವಿಧಗಳು ಮತ್ತು ಅಪಾಯದ ಅರಿವು",
      luxury_goods: "ಐಷಾರಾಮಿ ವಸ್ತುಗಳು",
      luxury_goods_note: "ಮೌಲ್ಯ ಮತ್ತು ದೃಢೀಕರಣ",
      stocks: "ಷೇರುಗಳು",
      stocks_note: "ಮಾರುಕಟ್ಟೆ ರಚನೆ ಮತ್ತು ಅಪಾಯ",
      mutual_funds: "ಮ್ಯೂಚುಯಲ್ ಫಂಡ್‌ಗಳು",
      mutual_funds_note: "ರಚನೆ ಮತ್ತು ಹೋಲಿಕೆ",
      cryptocurrency: "ಕ್ರಿಪ್ಟೋಕರೆನ್ಸಿ",
      cryptocurrency_note: "ಚಂಚಲತೆ ಮತ್ತು ಭದ್ರತೆ",
    },
    tools: {
      calculators: "ಕ್ಯಾಲ್ಕುಲೇಟರ್‌ಗಳು",
      sandbox: "ವರ್ಚುವಲ್ ಸ್ಯಾಂಡ್‌ಬಾಕ್ಸ್",
      dealCheck: "ಡೀಲ್ ಚೆಕ್",
      productCheck: "ಉತ್ಪನ್ನ ಪರಿಶೀಲನೆ",
      purchaseJourney: "ಖರೀದಿ ಪ್ರಯಾಣ",
      vault: "ದಾಖಲೆ ವಾಲ್ಟ್",
      familyMode: "ಕುಟುಂಬ ಮೋಡ್",
    },
    community: {
      discussions: "ಚರ್ಚೆಗಳು",
      caseStudies: "ಕೇಸ್ ಸ್ಟಡಿಗಳು",
      mentors: "ಮಾರ್ಗದರ್ಶಕರು",
      bookings: "ಬುಕಿಂಗ್‌ಗಳು",
      webinars: "ವೆಬಿನಾರ್‌ಗಳು",
      scamRadar: "ವಂಚನೆ ಎಚ್ಚರಿಕೆ",
      regulatory: "ನಿಯಂತ್ರಕ ಎಚ್ಚರಿಕೆ",
    },
    profile: {
      accountSettings: "ಖಾತೆ ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
      privacySecurity: "ಗೌಪ್ಯತೆ ಮತ್ತು ಭದ್ರತೆ",
      theme: "ಥೀಮ್",
      light: "ಬೆಳಕು",
      dark: "ಕತ್ತಲೆ",
      system: "ಸಿಸ್ಟಮ್",
    },
    accessibility: {
      appearanceTitle: "ನೋಟ ಮತ್ತು ಪ್ರವೇಶಿಸುವಿಕೆ",
      appearanceHeading: "ಥೀಮ್ ಮತ್ತು ಅಕ್ಷರ ಗಾತ್ರ",
      appearanceCopy: "ASSETIFY ನೋಟ ಮತ್ತು ಅಕ್ಷರ ಗಾತ್ರವನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
      colorTheme: "ಬಣ್ಣದ ಥೀಮ್",
      textSize: "ಅಕ್ಷರ ಗಾತ್ರ",
      small: "ಚಿಕ್ಕದು",
      standard: "ಪ್ರಮಾಣಿತ",
      large: "ದೊಡ್ಡದು",
      extraLarge: "ಅತಿ ದೊಡ್ಡದು",
      localNote: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಸಲಾಗಿದೆ.",
    },
    errors: {
      notificationsUnavailable: "ಅಧಿಸೂಚನೆಗಳು ಲಭ್ಯವಿಲ್ಲ",
      notificationsDetail: "ನಿಮ್ಮ ಅಧಿಸೂಚನೆ ಫೀಡ್ ಇನ್ನೂ ಸಂಪರ್ಕಗೊಂಡಿಲ್ಲ.",
      dashboardErrorTitle: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಡೇಟಾ ಲೋಡ್ ಮಾಡಲಾಗಲಿಲ್ಲ",
      dashboardErrorDetail: "ದಯವಿಟ್ಟು ಮತ್ತೆ ಸೈನ್ ಇನ್ ಮಾಡಿ ಅಥವಾ ರಿಫ್ರೆಶ್ ಮಾಡಿ.",
    },
  },
};
