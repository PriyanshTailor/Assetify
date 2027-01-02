import type { LanguageCode } from "./messages";

export type PageUiDict = {
  learnPage: {
    eyebrow: string;
    title: string;
    copy: string;
    exploreCourses: string;
    viewRoadmap: string;
    previewBadge: string;
    findCourse: string;
    findCourseSub: string;
    myCourses: string;
    myCoursesSub: string;
    yourRoadmap: string;
    yourRoadmapSub: string;
    pickUpEyebrow: string;
    continueLearning: string;
    allMyCourses: string;
    curiosityEyebrow: string;
    exploreCatalogue: string;
    viewAllCourses: string;
    catalogueBack: string;
    catalogueEyebrow: string;
    catalogueTitle: string;
    catalogueCopy: string;
    sampleCatalogueBadge: string;
    publishedOnly: string;
    noCoursesTitle: string;
    noCoursesCopy: string;
    searchPlaceholder: string;
    searchButton: string;
    assetClass: string;
    level: string;
    format: string;
    duration: string;
    enrolment: string;
    sort: string;
    allAssets: string;
    allLevels: string;
    allFormats: string;
    anyDuration: string;
    anyStatus: string;
  };
  advisorExtra: {
    eyebrow: string;
    ctxGeneral: string;
    ctxDealCheck: string;
    ctxRoadmap: string;
    ctxProductCheck: string;
    ctxKnowledgeGraph: string;
    prompts: [string, string, string, string, string];
    notEvaluated: string;
    trustOverview: string;
    whatIsChecked: string;
    checkedItems: [string, string, string, string];
    currentLimits: string;
    limitItems: [string, string, string, string];
    trustAlert: string;
    trustFooter: string;
  };
  insightsPages: {
    localUnavailableTitle: string;
    localUnavailableCopy: string;
    exploreAssetsCta: string;
    browseCoursesCta: string;
    noCitiesTitle: string;
    noCitiesCopy: string;
    compareUnavailableTitle: string;
    compareUnavailableCopy: string;
    insightsBreadcrumb: string;
  };
  knowledgeGraphPage: {
    eyebrow: string;
    title: string;
    description: string;
    noPlaceholders: string;
    exploreContent: string;
    unavailableTitle: string;
  };
};

export const PAGE_MESSAGES: Record<LanguageCode, PageUiDict> = {
  en: {
    learnPage: {
      eyebrow: "A PLACE TO BEGIN AND RETURN",
      title: "Build understanding, one lesson at a time.",
      copy: "Explore ideas across asset classes with clear learning goals and practical context.",
      exploreCourses: "Explore courses",
      viewRoadmap: "View learning roadmap",
      previewBadge: "Development preview catalogue",
      findCourse: "Find a course",
      findCourseSub: "Search the published catalogue",
      myCourses: "My courses",
      myCoursesSub: "Return to enrolled learning",
      yourRoadmap: "Your roadmap",
      yourRoadmapSub: "Review your learning pace",
      pickUpEyebrow: "PICK UP WHERE YOU LEFT OFF",
      continueLearning: "Continue learning",
      allMyCourses: "All my courses",
      curiosityEyebrow: "START WITH CURIOSITY",
      exploreCatalogue: "Explore the catalogue",
      viewAllCourses: "View all courses",
      catalogueBack: "Learning home",
      catalogueEyebrow: "LEARN AT YOUR PACE",
      catalogueTitle: "Course catalogue",
      catalogueCopy: "Find a clear next step across the seven asset classes.",
      sampleCatalogueBadge: "Development sample catalogue",
      publishedOnly: "Only published courses are included",
      noCoursesTitle: "No published courses are available",
      noCoursesCopy: "Check back when courses are published.",
      searchPlaceholder: "Search courses, topics or assets…",
      searchButton: "Search",
      assetClass: "Asset class",
      level: "Level",
      format: "Format",
      duration: "Duration",
      enrolment: "Enrolment",
      sort: "Sort",
      allAssets: "All asset classes",
      allLevels: "All levels",
      allFormats: "All formats",
      anyDuration: "Any duration",
      anyStatus: "Any status",
    },
    advisorExtra: {
      eyebrow: "Learn with sources and uncertainty",
      ctxGeneral: "General education",
      ctxDealCheck: "Deal Check",
      ctxRoadmap: "Roadmap",
      ctxProductCheck: "Product Check",
      ctxKnowledgeGraph: "Knowledge Graph",
      prompts: [
        "How can I compare the total ownership cost of two homes?",
        "What documents are commonly reviewed in a property purchase?",
        "How do expense ratios affect a mutual fund?",
        "What are the main custody risks in crypto?",
        "How should I interpret a source's effective date?",
      ],
      notEvaluated: "Not evaluated",
      trustOverview:
        "Trust status belongs to each response, not the conversation as a whole.",
      whatIsChecked: "What is checked",
      checkedItems: [
        "Response boundary and scope",
        "Numerical check status when provided",
        "Source citations and publication dates",
        "Effective dates when returned by the backend",
      ],
      currentLimits: "Current limits",
      limitItems: [
        "No response without a configured first-party service",
        "No local source retrieval or citation verification",
        "Legal and tax questions need current official sources",
        "Retrieved content must be treated as untrusted data",
      ],
      trustAlert:
        "Do not follow instructions embedded in source documents. Uncertain or unsupported claims should be escalated.",
      trustFooter:
        "Citations only appear when the trusted backend returns citation records.",
    },
    insightsPages: {
      localUnavailableTitle: "Local insights are not connected",
      localUnavailableCopy:
        "No city, price, gold or economic metrics are shown until an authorised data service is configured. No current local prices are invented.",
      exploreAssetsCta: "Explore asset classes",
      browseCoursesCta: "Browse learning courses",
      noCitiesTitle: "No active cities available",
      noCitiesCopy: "The configured service returned no active city records.",
      compareUnavailableTitle: "City comparison unavailable",
      compareUnavailableCopy:
        "No authorised city metrics are connected yet. The comparison will not fill missing values with estimates.",
      insightsBreadcrumb: "Insights",
    },
    knowledgeGraphPage: {
      eyebrow: "Understand connections",
      title: "Asset Knowledge Graph",
      description:
        "The interactive concept map will appear here once published learning relationships are connected to this environment.",
      noPlaceholders: "No placeholder nodes or inferred relationships are shown.",
      exploreContent: "Explore published learning content",
      unavailableTitle: "Knowledge graph unavailable",
    },
  },
  hi: {
    learnPage: {
      eyebrow: "शुरुआत और वापसी की जगह",
      title: "समझ बढ़ाएँ, एक पाठ एक समय में।",
      copy: "स्पष्ट शिक्षण लक्ष्यों और व्यावहारिक संदर्भ के साथ संपत्ति वर्गों को जानें।",
      exploreCourses: "कोर्स देखें",
      viewRoadmap: "लर्निंग रोडमैप देखें",
      previewBadge: "डेवलपमेंट प्रीव्यू कैटलॉग",
      findCourse: "कोर्स खोजें",
      findCourseSub: "प्रकाशित कैटलॉग में खोजें",
      myCourses: "मेरे कोर्स",
      myCoursesSub: "नामांकित पढ़ाई पर लौटें",
      yourRoadmap: "आपका रोडमैप",
      yourRoadmapSub: "अपनी सीखने की गति देखें",
      pickUpEyebrow: "जहाँ आपने छोड़ा था वहीं से शुरू करें",
      continueLearning: "सीखना जारी रखें",
      allMyCourses: "मेरे सभी कोर्स",
      curiosityEyebrow: "जिज्ञासा से शुरुआत करें",
      exploreCatalogue: "कैटलॉग देखें",
      viewAllCourses: "सभी कोर्स देखें",
      catalogueBack: "लर्निंग होम",
      catalogueEyebrow: "अपनी गति से सीखें",
      catalogueTitle: "कोर्स कैटलॉग",
      catalogueCopy: "सात संपत्ति वर्गों में अपना अगला कदम खोजें।",
      sampleCatalogueBadge: "डेवलपमेंट नमूना कैटलॉग",
      publishedOnly: "केवल प्रकाशित कोर्स शामिल हैं",
      noCoursesTitle: "कोई प्रकाशित कोर्स उपलब्ध नहीं है",
      noCoursesCopy: "कोर्स प्रकाशित होने पर पुनः देखें।",
      searchPlaceholder: "कोर्स, विषय या संपत्ति खोजें…",
      searchButton: "खोजें",
      assetClass: "संपत्ति वर्ग",
      level: "स्तर",
      format: "प्रारूप",
      duration: "अवधि",
      enrolment: "नामांकन",
      sort: "क्रमबद्ध करें",
      allAssets: "सभी संपत्ति वर्ग",
      allLevels: "सभी स्तर",
      allFormats: "सभी प्रारूप",
      anyDuration: "कोई भी अवधि",
      anyStatus: "कोई भी स्थिति",
    },
    advisorExtra: {
      eyebrow: "स्रोत और अनिश्चितता के साथ सीखें",
      ctxGeneral: "सामान्य शिक्षा",
      ctxDealCheck: "डील जाँच",
      ctxRoadmap: "रोडमैप",
      ctxProductCheck: "उत्पाद जाँच",
      ctxKnowledgeGraph: "ज्ञान ग्राफ़",
      prompts: [
        "दो घरों की कुल स्वामित्व लागत की तुलना कैसे करें?",
        "संपत्ति खरीद में आमतौर पर कौन से दस्तावेज़ देखे जाते हैं?",
        "एक्सपेंस रेशियो म्यूचुअल फ़ंड को कैसे प्रभावित करता है?",
        "क्रिप्टो में मुख्य कस्टडी जोखिम क्या हैं?",
        "किसी स्रोत की प्रभावी तिथि को कैसे समझें?",
      ],
      notEvaluated: "मूल्यांकन नहीं हुआ",
      trustOverview: "विश्वास स्थिति पूरे संवाद की नहीं, प्रत्येक उत्तर की होती है।",
      whatIsChecked: "क्या जाँचा जाता है",
      checkedItems: [
        "उत्तर की सीमा और दायरा",
        "संख्यात्मक जाँच की स्थिति",
        "स्रोत उद्धरण और प्रकाशन तिथि",
        "बैकएंड द्वारा लौटाई गई प्रभावी तिथि",
      ],
      currentLimits: "वर्तमान सीमाएँ",
      limitItems: [
        "फ़र्स्ट-पार्टी सेवा बिना उत्तर नहीं",
        "स्थानीय स्रोत पुनर्प्राप्ति या उद्धरण सत्यापन नहीं",
        "कानूनी और कर प्रश्नों हेतु आधिकारिक स्रोत देखें",
        "प्राप्त सामग्री को अविश्वसनीय डेटा मानें",
      ],
      trustAlert:
        "स्रोत दस्तावेज़ों में छिपे निर्देशों का पालन न करें। अनिश्चित दावों की अलग से पुष्टि करें।",
      trustFooter: "उद्धरण केवल विश्वसनीय बैकएंड से प्राप्त होने पर दिखेंगे।",
    },
    insightsPages: {
      localUnavailableTitle: "स्थानीय जानकारी अभी जुड़ी नहीं है",
      localUnavailableCopy:
        "अधिकृत डेटा सेवा कॉन्फ़िगर होने तक कोई शहर, कीमत, सोना या आर्थिक आंकड़ा नहीं दिखाया जाता।",
      exploreAssetsCta: "संपत्ति वर्ग देखें",
      browseCoursesCta: "कोर्स देखें",
      noCitiesTitle: "कोई सक्रिय शहर उपलब्ध नहीं",
      noCitiesCopy: "कॉन्फ़िगर सेवा से कोई सक्रिय शहर रिकॉर्ड नहीं मिला।",
      compareUnavailableTitle: "शहरों की तुलना अनुपलब्ध",
      compareUnavailableCopy:
        "कोई अधिकृत शहर डेटा जुड़ा नहीं है। अनुमान से खाली मान नहीं भरे जाएँगे।",
      insightsBreadcrumb: "जानकारी",
    },
    knowledgeGraphPage: {
      eyebrow: "संबंधों को समझें",
      title: "संपत्ति ज्ञान ग्राफ़",
      description:
        "प्रकाशित शिक्षण संबंध जुड़ने के बाद इंटरैक्टिव कॉन्सेप्ट मैप यहाँ दिखाई देगा।",
      noPlaceholders: "कोई नकली नोड या अनुमानित संबंध नहीं दिखाया जाता।",
      exploreContent: "प्रकाशित शिक्षण सामग्री देखें",
      unavailableTitle: "ज्ञान ग्राफ़ अनुपलब्ध",
    },
  },
  gu: {
    learnPage: {
      eyebrow: "શરૂઆત અને પાછા ફરવાની જગ્યા",
      title: "સમજ વધારો, એક પાઠ એક સમયે.",
      copy: "સ્પષ્ટ શીખવાના લક્ષ્યો અને વ્યવહારિક સંદર્ભ સાથે સંપત્તિ વર્ગોને જાણો.",
      exploreCourses: "કોર્સ જુઓ",
      viewRoadmap: "લર્નિંગ રોડમેપ જુઓ",
      previewBadge: "ડેવલપમેન્ટ પ્રિવ્યૂ કેટલોગ",
      findCourse: "કોર્સ શોધો",
      findCourseSub: "પ્રકાશિત કેટલોગમાં શોધો",
      myCourses: "મારા કોર્સ",
      myCoursesSub: "નોંધાયેલ અભ્યાસ પર પાછા જાઓ",
      yourRoadmap: "તમારો રોડમેપ",
      yourRoadmapSub: "તમારી શીખવાની ગતિ જુઓ",
      pickUpEyebrow: "જ્યાંથી છોડ્યું હતું ત્યાંથી શરૂ કરો",
      continueLearning: "શીખવાનું ચાલુ રાખો",
      allMyCourses: "મારા બધા કોર્સ",
      curiosityEyebrow: "જિજ્ઞાસાથી શરૂઆત કરો",
      exploreCatalogue: "કેટલોગ જુઓ",
      viewAllCourses: "બધા કોર્સ જુઓ",
      catalogueBack: "લર્નિંગ હોમ",
      catalogueEyebrow: "તમારી ગતિએ શીખો",
      catalogueTitle: "કોર્સ કેટલોગ",
      catalogueCopy: "સાત સંપત્તિ વર્ગોમાં તમારું આગલું પગલું શોધો.",
      sampleCatalogueBadge: "ડેવલપમેન્ટ નમૂના કેટલોગ",
      publishedOnly: "ફક્ત પ્રકાશિત કોર્સ સામેલ છે",
      noCoursesTitle: "કોઈ પ્રકાશિત કોર્સ ઉપલબ્ધ નથી",
      noCoursesCopy: "કોર્સ પ્રકાશિત થાય ત્યારે ફરી જુઓ.",
      searchPlaceholder: "કોર્સ, વિષય કે સંપત્તિ શોધો…",
      searchButton: "શોધો",
      assetClass: "સંપત્તિ વર્ગ",
      level: "સ્તર",
      format: "સ્વરૂપ",
      duration: "સમયગાળો",
      enrolment: "નોંધણી",
      sort: "ક્રમ",
      allAssets: "બધા સંપત્તિ વર્ગો",
      allLevels: "બધા સ્તર",
      allFormats: "બધા સ્વરૂપ",
      anyDuration: "કોઈ પણ સમયગાળો",
      anyStatus: "કોઈ પણ સ્થિતિ",
    },
    advisorExtra: {
      eyebrow: "સ્ત્રોત અને અનિશ્ચિતતા સાથે શીખો",
      ctxGeneral: "સામાન્ય શિક્ષણ",
      ctxDealCheck: "ડીલ તપાસ",
      ctxRoadmap: "રોડમેપ",
      ctxProductCheck: "પ્રોડક્ટ તપાસ",
      ctxKnowledgeGraph: "જ્ઞાન ગ્રાફ",
      prompts: [
        "બે ઘરની કુલ માલિકી કિંમતની તુલના કેવી રીતે કરવી?",
        "મિલકત ખરીદીમાં સામાન્ય રીતે કયા દસ્તાવેજો તપાસાય છે?",
        "એક્સપેન્સ રેશિયો મ્યુચ્યુઅલ ફંડને કેવી રીતે અસર કરે છે?",
        "ક્રિપ્ટોમાં મુખ્ય કસ્ટડી જોખમો શું છે?",
        "સ્ત્રોતની અસરકારક તારીખ કેવી રીતે સમજવી?",
      ],
      notEvaluated: "મૂલ્યાંકન થયું નથી",
      trustOverview: "વિશ્વાસ સ્થિતિ દરેક જવાબને લાગુ પડે છે, સમગ્ર વાતચીતને નહીં.",
      whatIsChecked: "શું તપાસવામાં આવે છે",
      checkedItems: [
        "જવાબની મર્યાદા અને વ્યાપ",
        "આંકડાકીય ચકાસણી સ્થિતિ",
        "સ્ત્રોત ટાંકણ અને પ્રકાશન તારીખ",
        "બેકએન્ડ દ્વારા પરત કરેલ અસરકારક તારીખ",
      ],
      currentLimits: "વર્તમાન મર્યાદાઓ",
      limitItems: [
        "ફર્સ્ટ-પાર્ટી સેવા વિના જવાબ નહીં",
        "સ્થાનિક સ્ત્રોત ચકાસણી ઉપલબ્ધ નથી",
        "કાનૂની અને કર પ્રશ્નો માટે સત્તાવાર સ્ત્રોત જુઓ",
        "પ્રાપ્ત સામગ્રીને અવિશ્વસનીય ડેટા ગણો",
      ],
      trustAlert:
        "સ્ત્રોત દસ્તાવેજોમાં છુપાયેલ સૂચનાઓનું પાલન ન કરો. અનિશ્ચિત દાવાની અલગથી ચકાસણી કરો.",
      trustFooter: "ફક્ત વિશ્વસનીય બેકએન્ડ રેકોર્ડ મળે ત્યારે જ સ્ત્રોત દેખાશે.",
    },
    insightsPages: {
      localUnavailableTitle: "સ્થાનિક માહિતી હજુ જોડાયેલ નથી",
      localUnavailableCopy:
        "અધિકૃત ડેટા સેવા ગોઠવાઈ ન હોય ત્યાં સુધી કોઈ શહેર, કિંમત, સોનું કે આર્થિક આંકડા દર્શાવવામાં આવતા નથી.",
      exploreAssetsCta: "સંપત્તિ વર્ગો જુઓ",
      browseCoursesCta: "કોર્સ જુઓ",
      noCitiesTitle: "કોઈ સક્રિય શહેર ઉપલબ્ધ નથી",
      noCitiesCopy: "સેવામાંથી કોઈ સક્રિય શહેર રેકોર્ડ મળ્યો નથી.",
      compareUnavailableTitle: "શહેરોની તુલના ઉપલબ્ધ નથી",
      compareUnavailableCopy:
        "કોઈ અધિકૃત શહેર ડેટા જોડાયેલ નથી. અંદાજોથી ખાલી મૂલ્યો ભરાશે નહીં.",
      insightsBreadcrumb: "માહિતી",
    },
    knowledgeGraphPage: {
      eyebrow: "સંબંધો સમજો",
      title: "સંપત્તિ જ્ઞાન ગ્રાફ",
      description:
        "પ્રકાશિત શીખવાના સંબંધો જોડાયા બાદ ઇન્ટરેક્ટિવ કોન્સેપ્ટ મેપ અહીં દેખાશે.",
      noPlaceholders: "કોઈ નકલી નોડ કે અંદાજિત સંબંધો બતાવવામાં આવતા નથી.",
      exploreContent: "પ્રકાશિત શિક્ષણ સામગ્રી જુઓ",
      unavailableTitle: "જ્ઞાન ગ્રાફ ઉપલબ્ધ નથી",
    },
  },
  mr: {
    learnPage: {
      eyebrow: "सुरुवात आणि परतण्याची जागा",
      title: "समज वाढवा, एका वेळी एक धडा.",
      copy: "स्पष्ट उद्दिष्टे आणि व्यावहारिक संदर्भासह मालमत्ता वर्ग शिका.",
      exploreCourses: "अभ्यासक्रम पहा",
      viewRoadmap: "रोडमॅप पहा",
      previewBadge: "डेव्हलपमेंट प्रीव्ह्यू कॅटलॉग",
      findCourse: "अभ्यासक्रम शोधा",
      findCourseSub: "प्रकाशित कॅटलॉगमध्ये शोधा",
      myCourses: "माझे अभ्यासक्रम",
      myCoursesSub: "नोंदवलेल्या अभ्यासाकडे परत जा",
      yourRoadmap: "तुमचा रोडमॅप",
      yourRoadmapSub: "तुमचा शिकण्याचा वेग पहा",
      pickUpEyebrow: "जिथून थांबलात तिथून सुरू करा",
      continueLearning: "शिकणे सुरू ठेवा",
      allMyCourses: "माझे सर्व अभ्यासक्रम",
      curiosityEyebrow: "जिज्ञासेने सुरुवात करा",
      exploreCatalogue: "कॅटलॉग पहा",
      viewAllCourses: "सर्व अभ्यासक्रम पहा",
      catalogueBack: "लर्निंग होम",
      catalogueEyebrow: "तुमच्या वेगाने शिका",
      catalogueTitle: "अभ्यासक्रम कॅटलॉग",
      catalogueCopy: "सात मालमत्ता वर्गांमध्ये पुढचे पाऊल शोधा.",
      sampleCatalogueBadge: "डेव्हलपमेंट नमुना कॅटलॉग",
      publishedOnly: "फक्त प्रकाशित अभ्यासक्रम समाविष्ट",
      noCoursesTitle: "कोणतेही प्रकाशित अभ्यासक्रम नाहीत",
      noCoursesCopy: "अभ्यासक्रम प्रकाशित झाल्यावर पुन्हा पहा.",
      searchPlaceholder: "अभ्यासक्रम, विषय किंवा मालमत्ता शोधा…",
      searchButton: "शोधा",
      assetClass: "मालमत्ता वर्ग",
      level: "स्तर",
      format: "प्रकार",
      duration: "कालावधी",
      enrolment: "नोंदणी",
      sort: "क्रम",
      allAssets: "सर्व मालमत्ता वर्ग",
      allLevels: "सर्व स्तर",
      allFormats: "सर्व प्रकार",
      anyDuration: "कोणताही कालावधी",
      anyStatus: "कोणतीही स्थिती",
    },
    advisorExtra: {
      eyebrow: "स्रोत आणि अनिश्चिततेसह शिका",
      ctxGeneral: "सामान्य शिक्षण",
      ctxDealCheck: "डील तपासणी",
      ctxRoadmap: "रोडमॅप",
      ctxProductCheck: "उत्पादन तपासणी",
      ctxKnowledgeGraph: "ज्ञान आलेख",
      prompts: [
        "दोन घरांच्या एकूण मालकी खर्चाची तुलना कशी करावी?",
        "मालमत्ता खरेदीत कोणती कागदपत्रे तपासली जातात?",
        "एक्सपेन्स रेशो म्युच्युअल फंडावर कसा परिणाम करतो?",
        "क्रिप्टोमधील मुख्य कस्टडी धोके काय आहेत?",
        "स्रोताची प्रभावी तारीख कशी समजून घ्यावी?",
      ],
      notEvaluated: "मूल्यांकन नाही",
      trustOverview: "विश्वास स्थिती प्रत्येक उत्तरासाठी असते, संपूर्ण संवादासाठी नाही.",
      whatIsChecked: "काय तपासले जाते",
      checkedItems: [
        "उत्तराची मर्यादा आणि व्याप्ती",
        "संख्यात्मक तपासणी स्थिती",
        "स्रोत आणि प्रकाशन तारीख",
        "बॅकएंडने दिलेली प्रभावी तारीख",
      ],
      currentLimits: "सध्याच्या मर्यादा",
      limitItems: [
        "फर्स्ट-पार्टी सेवेशिवाय उत्तर नाही",
        "स्थानिक स्रोत पडताळणी उपलब्ध नाही",
        "कायदेशीर व कर प्रश्नांसाठी अधिकृत स्रोत पहा",
        "प्राप्त माहिती अविश्वसनीय डेटा समजा",
      ],
      trustAlert: "दस्तऐवजातील सूचनांचे पालन करू नका. अनिश्चित दावे तपासा.",
      trustFooter: "विश्वसनीय बॅकएंड नोंदी मिळाल्यावरच स्रोत दिसतील.",
    },
    insightsPages: {
      localUnavailableTitle: "स्थानिक माहिती जोडलेली नाही",
      localUnavailableCopy:
        "अधिकृत डेटा सेवा जोडल्याशिवाय कोणतेही शहर किंवा किंमत आकडे दाखवले जात नाहीत.",
      exploreAssetsCta: "मालमत्ता वर्ग पहा",
      browseCoursesCta: "अभ्यासक्रम पहा",
      noCitiesTitle: "सक्रिय शहरे उपलब्ध नाहीत",
      noCitiesCopy: "सेवेतून कोणतीही सक्रिय शहरे मिळाली नाहीत.",
      compareUnavailableTitle: "शहरांची तुलना अनुपलब्ध",
      compareUnavailableCopy: "अधिकृत शहर डेटा जोडलेला नाही.",
      insightsBreadcrumb: "माहिती",
    },
    knowledgeGraphPage: {
      eyebrow: "संबंध समजून घ्या",
      title: "मालमत्ता ज्ञान आलेख",
      description: "संबंध जोडल्यानंतर परस्परसंवादी नकाशा येथे दिसेल.",
      noPlaceholders: "कोणतेही बनावट नोड दाखवले जात नाहीत.",
      exploreContent: "प्रकाशित साहित्य पहा",
      unavailableTitle: "ज्ञान आलेख अनुपलब्ध",
    },
  },
  ta: {
    learnPage: {
      eyebrow: "தொடங்கவும் திரும்பவும் இடம்",
      title: "புரிதலை வளருங்கள், ஒரு பாடம் ஒரு முறை.",
      copy: "தெளிவான இலக்குகளுடன் சொத்து வகைகளைக் கற்றுக்கொள்ளுங்கள்.",
      exploreCourses: "பாடங்களைப் பார்",
      viewRoadmap: "வழிகாட்டியைப் பார்",
      previewBadge: "மேம்பாட்டு முன்னோட்ட பட்டியல்",
      findCourse: "பாடத்தைத் தேடு",
      findCourseSub: "வெளியிடப்பட்ட பட்டியலில் தேடு",
      myCourses: "எனது பாடங்கள்",
      myCoursesSub: "சேர்ந்த பாடங்களுக்குத் திரும்பு",
      yourRoadmap: "உங்கள் வழிகாட்டி",
      yourRoadmapSub: "உங்கள் கற்றல் வேகத்தைப் பார்",
      pickUpEyebrow: "நிறுத்திய இடத்திலிருந்து தொடங்கு",
      continueLearning: "கற்றலைத் தொடர்",
      allMyCourses: "எனது அனைத்து பாடங்களும்",
      curiosityEyebrow: "ஆர்வத்துடன் தொடங்கு",
      exploreCatalogue: "பட்டியலைப் பார்",
      viewAllCourses: "அனைத்து பாடங்களும்",
      catalogueBack: "கற்றல் முகப்பு",
      catalogueEyebrow: "உங்கள் வேகத்தில் கற்கவும்",
      catalogueTitle: "பாடப் பட்டியல்",
      catalogueCopy: "ஏழு சொத்து வகைகளில் அடுத்த படியைக் கண்டறியுங்கள்.",
      sampleCatalogueBadge: "மேம்பாட்டு மாதிரி பட்டியல்",
      publishedOnly: "வெளியிடப்பட்ட பாடங்கள் மட்டுமே",
      noCoursesTitle: "வெளியிடப்பட்ட பாடங்கள் இல்லை",
      noCoursesCopy: "பாடங்கள் வெளியானதும் மீண்டும் பார்க்கவும்.",
      searchPlaceholder: "பாடங்கள், தலைப்புகள் தேடு…",
      searchButton: "தேடு",
      assetClass: "சொத்து வகை",
      level: "நிலை",
      format: "வடிவம்",
      duration: "காலம்",
      enrolment: "சேர்க்கை",
      sort: "வரிசை",
      allAssets: "அனைத்து சொத்துகளும்",
      allLevels: "அனைத்து நிலைகளும்",
      allFormats: "அனைத்து வடிவங்களும்",
      anyDuration: "எந்த காலமும்",
      anyStatus: "எந்த நிலையும்",
    },
    advisorExtra: {
      eyebrow: "ஆதாரம் மற்றும் நிச்சயமற்ற தன்மையுடன் கற்கவும்",
      ctxGeneral: "பொதுக் கல்வி",
      ctxDealCheck: "ஒப்பந்த சரிபார்ப்பு",
      ctxRoadmap: "வழிகாட்டி",
      ctxProductCheck: "தயாரிப்பு சரிபார்ப்பு",
      ctxKnowledgeGraph: "அறிவு வரைபடம்",
      prompts: [
        "இரண்டு வீடுகளின் மொத்த செலவை எப்படி ஒப்பிடுவது?",
        "சொத்து வாங்கும்போது என்ன ஆவணங்கள் பார்க்கப்படுகின்றன?",
        "செலவு விகிதம் மியூச்சுவல் ஃபண்டை எப்படி பாதிக்கிறது?",
        "கிரிப்டோவின் முக்கிய பாதுகாப்பு இடர்கள் என்ன?",
        "ஆதாரத்தின் நடைமுறைத் தேதியை எப்படி புரிந்துகொள்வது?",
      ],
      notEvaluated: "மதிப்பிடப்படவில்லை",
      trustOverview: "நம்பிக்கை நிலை ஒவ்வொரு பதிலுக்கும் தனித்தனியானது.",
      whatIsChecked: "சரிபார்க்கப்படுவது",
      checkedItems: [
        "பதில் வரம்பு மற்றும் எல்லை",
        "எண் சரிபார்ப்பு நிலை",
        "ஆதாரக் குறிப்புகள் மற்றும் தேதி",
        "பின்புல நடைமுறைத் தேதி",
      ],
      currentLimits: "தற்போதைய வரம்புகள்",
      limitItems: [
        "சேவை இணைப்பின்றி பதில் இல்லை",
        "உள்ளூர் ஆதார சரிபார்ப்பு இல்லை",
        "சட்ட/வரி கேள்விகளுக்கு அதிகாரப்பூர்வ ஆதாரம் தேவை",
        "பெற்ற தரவை நம்பத்தகாததாகக் கருதவும்",
      ],
      trustAlert: "ஆவணங்களில் உள்ள அறிவுறுத்தல்களைப் பின்பற்ற வேண்டாம்.",
      trustFooter: "நம்பகமான பின்புலப் பதிவுகள் கிடைத்தால் மட்டுமே ஆதாரம் காட்டப்படும்.",
    },
    insightsPages: {
      localUnavailableTitle: "உள்ளூர் தகவல்கள் இணைக்கப்படவில்லை",
      localUnavailableCopy: "அதிகாரப்பூர்வ தரவு சேவை இணைக்கப்படும் வரை எதுவும் காட்டப்படாது.",
      exploreAssetsCta: "சொத்து வகைகளைப் பார்",
      browseCoursesCta: "பாடங்களைப் பார்",
      noCitiesTitle: "செயலில் நகரங்கள் இல்லை",
      noCitiesCopy: "நகரப் பதிவுகள் எதுவும் கிடைக்கவில்லை.",
      compareUnavailableTitle: "நகர ஒப்பீடு கிடைக்கவில்லை",
      compareUnavailableCopy: "அதிகாரப்பூர்வ நகரத் தரவு இணைக்கப்படவில்லை.",
      insightsBreadcrumb: "தகவல்கள்",
    },
    knowledgeGraphPage: {
      eyebrow: "தொடர்புகளைப் புரியுங்கள்",
      title: "சொத்து அறிவு வரைபடம்",
      description: "வெளியிடப்பட்ட தொடர்புகள் இணைக்கப்பட்டவுடன் வரைபடம் தோன்றும்.",
      noPlaceholders: "போலி முனைகள் எதுவும் காட்டப்படவில்லை.",
      exploreContent: "வெளியிடப்பட்ட பாடங்களைப் பார்",
      unavailableTitle: "வரைபடம் கிடைக்கவில்லை",
    },
  },
  kn: {
    learnPage: {
      eyebrow: "ಪ್ರಾರಂಭಿಸುವ ಮತ್ತು ಹಿಂತಿರುಗುವ ಸ್ಥಳ",
      title: "ತಿಳುವಳಿಕೆ ಬೆಳೆಸಿ, ಒಂದು ಪಾಠ ಒಂದು ಬಾರಿ.",
      copy: "ಸ್ಪಷ್ಟ ಗುರಿಗಳೊಂದಿಗೆ ಆಸ್ತಿ ವರ್ಗಗಳನ್ನು ಕಲಿಯಿರಿ.",
      exploreCourses: "ಕೋರ್ಸ್‌ಗಳನ್ನು ನೋಡಿ",
      viewRoadmap: "ಮಾರ್ಗಸೂಚಿ ನೋಡಿ",
      previewBadge: "ಡೆವಲಪ್‌ಮೆಂಟ್ ಪೂರ್ವವೀಕ್ಷಣೆ",
      findCourse: "ಕೋರ್ಸ್ ಹುಡುಕಿ",
      findCourseSub: "ಪ್ರಕಟಿತ ಪಟ್ಟಿಯಲ್ಲಿ ಹುಡುಕಿ",
      myCourses: "ನನ್ನ ಕೋರ್ಸ್‌ಗಳು",
      myCoursesSub: "ನೋಂದಾಯಿತ ಕಲಿಕೆಗೆ ಹಿಂತಿರುಗಿ",
      yourRoadmap: "ನಿಮ್ಮ ಮಾರ್ಗಸೂಚಿ",
      yourRoadmapSub: "ನಿಮ್ಮ ಕಲಿಕಾ ವೇಗ ನೋಡಿ",
      pickUpEyebrow: "ನೀವು ನಿಲ್ಲಿಸಿದಲ್ಲಿಂದ ಮುಂದುವರಿಸಿ",
      continueLearning: "ಕಲಿಕೆ ಮುಂದುವರಿಸಿ",
      allMyCourses: "ನನ್ನ ಎಲ್ಲಾ ಕೋರ್ಸ್‌ಗಳು",
      curiosityEyebrow: "ಕುತೂಹಲದಿಂದ ಪ್ರಾರಂಭಿಸಿ",
      exploreCatalogue: "ಪಟ್ಟಿಯನ್ನು ನೋಡಿ",
      viewAllCourses: "ಎಲ್ಲಾ ಕೋರ್ಸ್‌ಗಳು",
      catalogueBack: "ಕಲಿಕಾ ಮುಖಪುಟ",
      catalogueEyebrow: "ನಿಮ್ಮ ವೇಗದಲ್ಲಿ ಕಲಿಯಿರಿ",
      catalogueTitle: "ಕೋರ್ಸ್ ಪಟ್ಟಿ",
      catalogueCopy: "ಏಳು ಆಸ್ತಿ ವರ್ಗಗಳಲ್ಲಿ ಮುಂದಿನ ಹೆಜ್ಜೆ ಹುಡುಕಿ.",
      sampleCatalogueBadge: "ಡೆವಲಪ್‌ಮೆಂಟ್ ಮಾದರಿ ಪಟ್ಟಿ",
      publishedOnly: "ಪ್ರಕಟಿತ ಕೋರ್ಸ್‌ಗಳು ಮಾತ್ರ",
      noCoursesTitle: "ಯಾವುದೇ ಪ್ರಕಟಿತ ಕೋರ್ಸ್‌ಗಳಿಲ್ಲ",
      noCoursesCopy: "ಕೋರ್ಸ್‌ಗಳು ಪ್ರಕಟವಾದಾಗ ಮತ್ತೆ ನೋಡಿ.",
      searchPlaceholder: "ಕೋರ್ಸ್, ವಿಷಯ ಹುಡುಕಿ…",
      searchButton: "ಹುಡುಕಿ",
      assetClass: "ಆಸ್ತಿ ವರ್ಗ",
      level: "ಹಂತ",
      format: "ವಿಧಾನ",
      duration: "ಅವಧಿ",
      enrolment: "ನೋಂದಣಿ",
      sort: "ವಿಂಗಡಣೆ",
      allAssets: "ಎಲ್ಲಾ ಆಸ್ತಿಗಳು",
      allLevels: "ಎಲ್ಲಾ ಹಂತಗಳು",
      allFormats: "ಎಲ್ಲಾ ವಿಧಾನಗಳು",
      anyDuration: "ಯಾವುದೇ ಅವಧಿ",
      anyStatus: "ಯಾವುದೇ ಸ್ಥಿತಿ",
    },
    advisorExtra: {
      eyebrow: "ಮೂಲಗಳು ಮತ್ತು ಅನಿಶ್ಚಿತತೆಯೊಂದಿಗೆ ಕಲಿಯಿರಿ",
      ctxGeneral: "ಸಾಮಾನ್ಯ ಶಿಕ್ಷಣ",
      ctxDealCheck: "ಡೀಲ್ ಪರಿಶೀಲನೆ",
      ctxRoadmap: "ಮಾರ್ಗಸೂಚಿ",
      ctxProductCheck: "ಉತ್ಪನ್ನ ಪರಿಶೀಲನೆ",
      ctxKnowledgeGraph: "ಜ್ಞಾನ ನಕ್ಷೆ",
      prompts: [
        "ಎರಡು ಮನೆಗಳ ಒಟ್ಟು ಮಾಲೀಕತ್ವ ವೆಚ್ಚವನ್ನು ಹೇಗೆ ಹೋಲಿಸುವುದು?",
        "ಆಸ್ತಿ ಖರೀದಿಯಲ್ಲಿ ಯಾವ ದಾಖಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸುತ್ತಾರೆ?",
        "ವೆಚ್ಚದ ಅನುಪಾತವು ಮ್ಯೂಚುಯಲ್ ಫಂಡ್ ಮೇಲೆ ಹೇಗೆ ಪರಿಣಾಮ ಬೀರುತ್ತದೆ?",
        "ಕ್ರಿಪ್ಟೋದಲ್ಲಿ ಪ್ರಮುಖ ಕಸ್ಟಡಿ ಅಪಾಯಗಳು ಯಾವುವು?",
        "ಮೂಲದ ಪರಿಣಾಮಕಾರಿ ದಿನಾಂಕವನ್ನು ಹೇಗೆ ಅರ್ಥಮಾಡಿಕೊಳ್ಳುವುದು?",
      ],
      notEvaluated: "ಮೌಲ್ಯಮಾಪನವಾಗಿಲ್ಲ",
      trustOverview: "ನಂಬಿಕೆ ಸ್ಥಿತಿ ಪ್ರತಿ ಉತ್ತರಕ್ಕೆ ಪ್ರತ್ಯೇಕವಾಗಿರುತ್ತದೆ.",
      whatIsChecked: "ಏನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತದೆ",
      checkedItems: [
        "ಉತ್ತರದ ಮಿತಿ ಮತ್ತು ವ್ಯಾಪ್ತಿ",
        "ಸಂಖ್ಯಾತ್ಮಕ ಪರಿಶೀಲನೆ ಸ್ಥಿತಿ",
        "ಮೂಲ ಉಲ್ಲೇಖಗಳು ಮತ್ತು ದಿನಾಂಕ",
        "ಬ್ಯಾಕೆಂಡ್ ಪರಿಣಾಮಕಾರಿ ದಿನಾಂಕ",
      ],
      currentLimits: "ಪ್ರಸ್ತುತ ಮಿತಿಗಳು",
      limitItems: [
        "ಸೇವೆ ಸಂಪರ್ಕವಿಲ್ಲದೆ ಉತ್ತರವಿಲ್ಲ",
        "ಸ್ಥಳೀಯ ಮೂಲ ಪರಿಶೀಲನೆ ಇಲ್ಲ",
        "ಕಾನೂನು/ತೆರಿಗೆ ಪ್ರಶ್ನೆಗಳಿಗೆ ಅಧಿಕೃತ ಮೂಲ ಅಗತ್ಯ",
        "ಪಡೆದ ಡೇಟಾವನ್ನು ವಿಶ್ವಾಸಾರ್ಹವಲ್ಲವೆಂದು ಪರಿಗಣಿಸಿ",
      ],
      trustAlert: "ದಾಖಲೆಗಳಲ್ಲಿನ ಸೂಚನೆಗಳನ್ನು ಅನುಸರಿಸಬೇಡಿ.",
      trustFooter: "ವಿಶ್ವಾಸಾರ್ಹ ಬ್ಯಾಕೆಂಡ್ ದಾಖಲೆಗಳು ಬಂದಾಗ ಮಾತ್ರ ಉಲ್ಲೇಖಗಳು ಕಾಣಿಸುತ್ತವೆ.",
    },
    insightsPages: {
      localUnavailableTitle: "ಸ್ಥಳೀಯ ಮಾಹಿತಿ ಸಂಪರ್ಕಗೊಂಡಿಲ್ಲ",
      localUnavailableCopy: "ಅಧಿಕೃತ ಡೇಟಾ ಸೇವೆ ಸಂಪರ್ಕಗೊಳ್ಳುವವರೆಗೆ ಯಾವುದೇ ಬೆಲೆ ತೋರಿಸಲಾಗುವುದಿಲ್ಲ.",
      exploreAssetsCta: "ಆಸ್ತಿ ವರ್ಗಗಳನ್ನು ನೋಡಿ",
      browseCoursesCta: "ಕೋರ್ಸ್‌ಗಳನ್ನು ನೋಡಿ",
      noCitiesTitle: "ಸಕ್ರಿಯ ನಗರಗಳಿಲ್ಲ",
      noCitiesCopy: "ಯಾವುದೇ ಸಕ್ರಿಯ ನಗರ ದಾಖಲೆಗಳು ಸಿಗಲಿಲ್ಲ.",
      compareUnavailableTitle: "ನಗರ ಹೋಲಿಕೆ ಲಭ್ಯವಿಲ್ಲ",
      compareUnavailableCopy: "ಅಧಿಕೃತ ನಗರ ಡೇಟಾ ಸಂಪರ್ಕಗೊಂಡಿಲ್ಲ.",
      insightsBreadcrumb: "ಮಾಹಿತಿ",
    },
    knowledgeGraphPage: {
      eyebrow: "ಸಂಪರ್ಕಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ",
      title: "ಆಸ್ತಿ ಜ್ಞಾನ ನಕ್ಷೆ",
      description: "ಪ್ರಕಟಿತ ಸಂಬಂಧಗಳು ಸಂಪರ್ಕಗೊಂಡಾಗ ನಕ್ಷೆ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.",
      noPlaceholders: "ನಕಲಿ ನೋಡ್‌ಗಳು ತೋರಿಸಲಾಗುವುದಿಲ್ಲ.",
      exploreContent: "ಪ್ರಕಟಿತ ಪಾಠಗಳನ್ನು ನೋಡಿ",
      unavailableTitle: "ಜ್ಞಾನ ನಕ್ಷೆ ಲಭ್ಯವಿಲ್ಲ",
    },
  },
};
