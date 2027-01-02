import type { LanguageCode } from "./messages";

export type CalcUiDict = {
  backToTools: string;
  eyebrow: string;
  educationalNote: string;
  yourAssumptions: string;
  inputs: string;
  reset: string;
  calculateEstimate: string;
  calculating: string;
  serverNote: string;
  readyEyebrow: string;
  readyHeading: string;
  readyCopy: string;
  dataBoundaryLabel: string;
  dataBoundaryCopy: string;
  estimateEyebrow: string;
  yourScenario: string;
  assumptionBased: string;
  interactiveComparison: string;
  accessibleValues: string;
  detailsEyebrow: string;
  breakdown: string;
  scenarioRangeEyebrow: string;
  compareAssumptions: string;
  methodEyebrow: string;
  formulaAndAssumptions: string;
  saveEyebrow: string;
  saveTitle: string;
  saveCopy: string;
  optionalLabel: string;
  labelPlaceholder: string;
  saveButton: string;
  saving: string;
  housing: string;
  automobile: string;
  months: string;
  years: string;
  tools: Record<string, { name: string; description: string }>;
  fields: Record<string, string>;
};

export const CALC_MESSAGES: Record<LanguageCode, CalcUiDict> = {
  en: {
    backToTools: "Financial tools",
    eyebrow: "ASSETIFY FINANCIAL LEARNING TOOL",
    educationalNote:
      "Educational estimate based on inputs you provide. No result is guaranteed or a financial recommendation.",
    yourAssumptions: "YOUR ASSUMPTIONS",
    inputs: "Inputs",
    reset: "Reset",
    calculateEstimate: "Calculate estimate",
    calculating: "Calculating…",
    serverNote:
      "The server validates all inputs and calculates authoritative results for this session. Client-calculated values are not submitted.",
    readyEyebrow: "READY WHEN YOU ARE",
    readyHeading: "Explore a scenario",
    readyCopy:
      "Adjust the assumptions and calculate to see a breakdown, scenario comparison, formula, and accessible chart.",
    dataBoundaryLabel: "Data boundary:",
    dataBoundaryCopy:
      "calculations run locally in this preview without a saved history database. Live city metrics, exchange rates, market prices, and official tax rule updates are not loaded yet.",
    estimateEyebrow: "SERVER-CALCULATED ESTIMATE",
    yourScenario: "Your scenario",
    assumptionBased: "Assumption-based",
    interactiveComparison: "INTERACTIVE COMPARISON",
    accessibleValues: "Accessible chart values",
    detailsEyebrow: "DETAILS",
    breakdown: "Calculation breakdown",
    scenarioRangeEyebrow: "SCENARIO RANGE",
    compareAssumptions: "Compare assumptions",
    methodEyebrow: "METHOD",
    formulaAndAssumptions: "Formula and assumptions",
    saveEyebrow: "PRIVATE DEVELOPMENT SAVE",
    saveTitle: "Save this calculation",
    saveCopy:
      "Saved runs are private to this development session and use the server’s calculation output.",
    optionalLabel: "Optional label",
    labelPlaceholder: "For example, 10-year goal",
    saveButton: "Save calculation",
    saving: "Saving…",
    housing: "Housing",
    automobile: "Automobile",
    months: "months",
    years: "years",
    tools: {
      sip: {
        name: "SIP Calculator",
        description:
          "Explore how monthly contributions and editable assumptions affect an estimated future value.",
      },
      "goal-planner": {
        name: "Goal Planner",
        description:
          "Estimate an inflation-adjusted goal and a monthly contribution under editable assumptions.",
      },
      "rent-vs-buy": {
        name: "Rent vs Buy Calculator",
        description:
          "Compare simplified housing cost and wealth scenarios using assumptions you enter.",
      },
      "true-cost": {
        name: "True Cost of Ownership",
        description:
          "Estimate total cost for housing or automobile ownership with transparent inputs.",
      },
      "life-event-stress-test": {
        name: "Life-Event Stress Test",
        description:
          "Model how a hypothetical interruption or expense affects liquid reserves.",
      },
      allocation: {
        name: "Multi-Asset Allocation Planner",
        description:
          "Explore a hypothetical allocation across all seven supported asset classes.",
      },
      "crypto-risk-tax": {
        name: "Crypto Risk and Tax Lab",
        description:
          "Explore drawdown and an editable tax-rate scenario for a hypothetical crypto transaction.",
      },
      "tax-impact": {
        name: "Tax Impact Estimator",
        description:
          "Estimate post-tax amounts using your own verified tax rate and assumptions.",
      },
    },
    fields: {
      monthlyContribution: "Monthly contribution",
      annualReturnPct: "Expected annual return assumption",
      durationYears: "Investment duration",
      annualStepUpPct: "Annual contribution step-up",
      inflationPct: "Inflation assumption",
      goalAmountToday: "Goal amount today",
      existingSavings: "Existing savings",
      propertyPrice: "Property price",
      downPaymentPct: "Down payment",
      loanInterestPct: "Loan interest assumption",
      loanTenureYears: "Loan tenure",
      monthlyRent: "Monthly rent",
      rentEscalationPct: "Annual rent escalation",
      propertyAppreciationPct: "Annual property appreciation",
      annualMaintenancePct: "Annual maintenance as % of price",
      registrationPct: "Registration and stamp cost assumption",
      alternativeReturnPct: "Alternative investment return assumption",
      assetKind: "Ownership type",
      purchaseCost: "Purchase cost",
      ownershipYears: "Ownership duration",
      annualRunningCost: "Annual running costs",
      annualInsurance: "Annual insurance",
      annualMaintenance: "Annual maintenance",
      annualDepreciationPct: "Annual depreciation assumption",
      resaleRetentionPct: "Additional resale retention factor",
      monthlyIncome: "Monthly income",
      essentialMonthlyCosts: "Essential monthly costs",
      liquidSavings: "Liquid savings",
      unexpectedExpense: "Unexpected expense",
      incomeInterruptionMonths: "Income interruption",
      monthlyEmiIncrease: "Monthly EMI increase",
      liquidityStressMonths: "Liquidity stress horizon",
      capital: "Portfolio amount for this exercise",
      costBasis: "Acquisition cost basis",
      saleProceeds: "Hypothetical sale proceeds",
      transactionFees: "Transaction fees",
      taxRatePct: "Tax-rate assumption for this exercise",
    },
  },
  hi: {
    backToTools: "वित्तीय टूल्स",
    eyebrow: "ASSETIFY वित्तीय शिक्षण टूल",
    educationalNote:
      "आपके द्वारा दर्ज किए गए इनपुट पर आधारित शैक्षिक अनुमान। कोई भी परिणाम गारंटीकृत नहीं है और यह वित्तीय सलाह नहीं है।",
    yourAssumptions: "आपकी मान्यताएँ",
    inputs: "इनपुट",
    reset: "रीसेट करें",
    calculateEstimate: "अनुमान की गणना करें",
    calculating: "गणना हो रही है…",
    serverNote:
      "सर्वर सभी इनपुट सत्यापित करता है और इस सत्र के लिए प्रामाणिक परिणाम निकालता है।",
    readyEyebrow: "जब आप तैयार हों",
    readyHeading: "परिदृश्य देखें",
    readyCopy:
      "ब्रेकडाउन, परिदृश्य तुलना, सूत्र और सुलभ चार्ट देखने के लिए मान्यताएँ समायोजित करें और गणना करें।",
    dataBoundaryLabel: "डेटा सीमा:",
    dataBoundaryCopy:
      "इस प्रीव्यू में गणना बिना स्थायी इतिहास डेटाबेस के चलती है। लाइव बाज़ार डेटा या आधिकारिक कर नियम अभी लोड नहीं हैं।",
    estimateEyebrow: "सर्वर-गणित अनुमान",
    yourScenario: "आपका परिदृश्य",
    assumptionBased: "मान्यता-आधारित",
    interactiveComparison: "इंटरैक्टिव तुलना",
    accessibleValues: "सुलभ चार्ट मान",
    detailsEyebrow: "विवरण",
    breakdown: "गणना का विवरण",
    scenarioRangeEyebrow: "परिदृश्य सीमा",
    compareAssumptions: "मान्यताओं की तुलना करें",
    methodEyebrow: "विधि",
    formulaAndAssumptions: "सूत्र और मान्यताएँ",
    saveEyebrow: "निजी डेवलपमेंट सेव",
    saveTitle: "इस गणना को सहेजें",
    saveCopy: "सहेजे गए परिणाम इस डेवलपमेंट सत्र के लिए निजी रहते हैं।",
    optionalLabel: "वैकल्पिक लेबल",
    labelPlaceholder: "उदाहरण के लिए, 10-वर्षीय लक्ष्य",
    saveButton: "गणना सहेजें",
    saving: "सहेजा जा रहा है…",
    housing: "आवास",
    automobile: "वाहन",
    months: "महीने",
    years: "वर्ष",
    tools: {
      sip: {
        name: "SIP कैलकुलेटर",
        description:
          "जानें कि मासिक योगदान और मान्यताएँ अनुमानित भविष्य के मूल्य को कैसे प्रभावित करती हैं।",
      },
      "goal-planner": {
        name: "लक्ष्य योजनाकार",
        description:
          "महंगाई-समायोजित लक्ष्य और आवश्यक मासिक योगदान का अनुमान लगाएँ।",
      },
      "rent-vs-buy": {
        name: "किराया बनाम खरीद कैलकुलेटर",
        description:
          "दर्ज की गई मान्यताओं से सरल आवास लागत और संपत्ति परिदृश्यों की तुलना करें।",
      },
      "true-cost": {
        name: "स्वामित्व की वास्तविक लागत",
        description:
          "पारदर्शी इनपुट के साथ आवास या वाहन की कुल स्वामित्व लागत का अनुमान लगाएँ।",
      },
      "life-event-stress-test": {
        name: "जीवन-घटना तनाव परीक्षण",
        description:
          "देखें कि किसी अप्रत्याशित खर्च या आय रुकावट का नकदी रिज़र्व पर क्या असर पड़ता है।",
      },
      allocation: {
        name: "मल्टी-एसेट आवंटन योजनाकार",
        description:
          "सभी सात संपत्ति वर्गों में काल्पनिक आवंटन का अभ्यास करें।",
      },
      "crypto-risk-tax": {
        name: "क्रिप्टो जोखिम और कर लैब",
        description:
          "काल्पनिक क्रिप्टो लेन-देन के लिए गिरावट और संपादन योग्य कर दर का अभ्यास करें।",
      },
      "tax-impact": {
        name: "कर प्रभाव अनुमानक",
        description:
          "अपनी सत्यापित कर दर और मान्यताओं से कर-पश्चात राशि का अनुमान लगाएँ।",
      },
    },
    fields: {
      monthlyContribution: "मासिक योगदान",
      annualReturnPct: "अपेक्षित वार्षिक रिटर्न मान्यता",
      durationYears: "निवेश अवधि",
      annualStepUpPct: "वार्षिक योगदान वृद्धि",
      inflationPct: "महंगाई मान्यता",
      goalAmountToday: "आज की लक्ष्य राशि",
      existingSavings: "मौजूदा बचत",
      propertyPrice: "संपत्ति की कीमत",
      downPaymentPct: "डाउन पेमेंट",
      loanInterestPct: "ऋण ब्याज मान्यता",
      loanTenureYears: "ऋण अवधि",
      monthlyRent: "मासिक किराया",
      rentEscalationPct: "वार्षिक किराया वृद्धि",
      propertyAppreciationPct: "वार्षिक संपत्ति मूल्य वृद्धि",
      annualMaintenancePct: "कीमत के % के रूप में वार्षिक रखरखाव",
      registrationPct: "पंजीकरण और स्टांप लागत मान्यता",
      alternativeReturnPct: "वैकल्पिक निवेश रिटर्न मान्यता",
      assetKind: "स्वामित्व प्रकार",
      purchaseCost: "खरीद लागत",
      ownershipYears: "स्वामित्व अवधि",
      annualRunningCost: "वार्षिक संचालन लागत",
      annualInsurance: "वार्षिक बीमा",
      annualMaintenance: "वार्षिक रखरखाव",
      annualDepreciationPct: "वार्षिक मूल्यह्रास मान्यता",
      resaleRetentionPct: "अतिरिक्त पुनर्विक्रय प्रतिधारण कारक",
      monthlyIncome: "मासिक आय",
      essentialMonthlyCosts: "आवश्यक मासिक खर्च",
      liquidSavings: "तरल बचत",
      unexpectedExpense: "अप्रत्याशित खर्च",
      incomeInterruptionMonths: "आय रुकावट अवधि",
      monthlyEmiIncrease: "मासिक EMI वृद्धि",
      liquidityStressMonths: "तरलता तनाव अवधि",
      capital: "इस अभ्यास के लिए पोर्टफ़ोलियो राशि",
      costBasis: "अधिग्रहण लागत आधार",
      saleProceeds: "काल्पनिक बिक्री आय",
      transactionFees: "लेन-देन शुल्क",
      taxRatePct: "इस अभ्यास के लिए कर-दर मान्यता",
    },
  },
  gu: {
    backToTools: "નાણાકીય સાધનો",
    eyebrow: "ASSETIFY નાણાકીય શિક્ષણ સાધન",
    educationalNote:
      "તમે આપેલા ઇનપુટ પર આધારિત શૈક્ષણિક અંદાજ. કોઈ પરિણામ ખાતરીપૂર્વક નથી અને આ નાણાકીય સલાહ નથી.",
    yourAssumptions: "તમારી ધારણાઓ",
    inputs: "ઇનપુટ્સ",
    reset: "રીસેટ કરો",
    calculateEstimate: "અંદાજ ગણો",
    calculating: "ગણતરી ચાલુ છે…",
    serverNote:
      "સર્વર તમામ ઇનપુટ ચકાસે છે અને આ સત્ર માટે આધારભૂત પરિણામો ગણે છે.",
    readyEyebrow: "જ્યારે તમે તૈયાર હો",
    readyHeading: "પરિદૃશ્ય જુઓ",
    readyCopy:
      "વિભાજન, પરિદૃશ્ય તુલના, સૂત્ર અને સુલભ ચાર્ટ જોવા માટે ધારણાઓ બદલી ગણતરી કરો.",
    dataBoundaryLabel: "ડેટા મર્યાદા:",
    dataBoundaryCopy:
      "આ પ્રિવ્યૂમાં ગણતરીઓ સ્થાનિક રીતે ચાલે છે. લાઇવ બજાર કિંમતો અથવા સત્તાવાર કર નિયમો હજુ લોડ નથી.",
    estimateEyebrow: "સર્વર-ગણતરી અંદાજ",
    yourScenario: "તમારું પરિદૃશ્ય",
    assumptionBased: "ધારણા-આધારિત",
    interactiveComparison: "ઇન્ટરેક્ટિવ તુલના",
    accessibleValues: "સુલભ ચાર્ટ મૂલ્યો",
    detailsEyebrow: "વિગતો",
    breakdown: "ગણતરીનું વિભાજન",
    scenarioRangeEyebrow: "પરિદૃશ્ય શ્રેણી",
    compareAssumptions: "ધારણાઓની તુલના કરો",
    methodEyebrow: "પદ્ધતિ",
    formulaAndAssumptions: "સૂત્ર અને ધારણાઓ",
    saveEyebrow: "ખાનગી ડેવલપમેન્ટ સેવ",
    saveTitle: "આ ગણતરી સાચવો",
    saveCopy: "સાચવેલા પરિણામો આ સત્ર પૂરતા ખાનગી રહે છે.",
    optionalLabel: "વૈકલ્પિક લેબલ",
    labelPlaceholder: "દાખલા તરીકે, 10-વર્ષનું લક્ષ્ય",
    saveButton: "ગણતરી સાચવો",
    saving: "સાચવી રહ્યું છે…",
    housing: "રહેઠાણ",
    automobile: "વાહન",
    months: "મહિના",
    years: "વર્ષ",
    tools: {
      sip: {
        name: "SIP કેલ્ક્યુલેટર",
        description:
          "માસિક યોગદાન અને ફેરફારપાત્ર ધારણાઓ અંદાજિત ભવિષ્ય મૂલ્યને કેવી રીતે અસર કરે છે તે જાણો.",
      },
      "goal-planner": {
        name: "લક્ષ્ય આયોજક",
        description:
          "મોંઘવારી-સમાયોજિત લક્ષ્ય અને જરૂરી માસિક યોગદાનનો અંદાજ કાઢો.",
      },
      "rent-vs-buy": {
        name: "ભાડું વિ ખરીદી કેલ્ક્યુલેટર",
        description:
          "તમારી ધારણાઓ મુજબ સરળ રહેઠાણ ખર્ચ અને સંપત્તિ પરિદૃશ્યોની તુલના કરો.",
      },
      "true-cost": {
        name: "માલિકીની વાસ્તવિક કિંમત",
        description:
          "પારદર્શક ઇનપુટ સાથે ઘર અથવા વાહન માલિકીનો કુલ ખર્ચ અંદાજો.",
      },
      "life-event-stress-test": {
        name: "જીવન-ઘટના સ્ટ્રેસ ટેસ્ટ",
        description:
          "અણધાર્યો ખર્ચ અથવા આવક વિક્ષેપ રોકડ અનામત પર કેવી અસર કરે છે તે જુઓ.",
      },
      allocation: {
        name: "મલ્ટી-એસેટ ફાળવણી આયોજક",
        description:
          "સાતેય સંપત્તિ વર્ગોમાં કાલ્પનિક ફાળવણીનો અભ્યાસ કરો.",
      },
      "crypto-risk-tax": {
        name: "ક્રિપ્ટો જોખમ અને કર લેબ",
        description:
          "કાલ્પનિક ક્રિપ્ટો વ્યવહાર માટે ઘટાડો અને કર દરનો અભ્યાસ કરો.",
      },
      "tax-impact": {
        name: "કર અસર અંદાજક",
        description:
          "તમારા ચકાસાયેલા કર દર મુજબ કર-પછીની રકમનો અંદાજ કાઢો.",
      },
    },
    fields: {
      monthlyContribution: "માસિક યોગદાન",
      annualReturnPct: "અપેક્ષિત વાર્ષિક વળતર ધારણા",
      durationYears: "રોકાણ સમયગાળો",
      annualStepUpPct: "વાર્ષિક યોગદાન વધારો",
      inflationPct: "મોંઘવારી ધારણા",
      goalAmountToday: "આજની લક્ષ્ય રકમ",
      existingSavings: "હાલની બચત",
      propertyPrice: "મિલકતની કિંમત",
      downPaymentPct: "ડાઉન પેમેન્ટ",
      loanInterestPct: "લોન વ્યાજ ધારણા",
      loanTenureYears: "લોન સમયગાળો",
      monthlyRent: "માસિક ભાડું",
      rentEscalationPct: "વાર્ષિક ભાડા વધારો",
      propertyAppreciationPct: "વાર્ષિક મિલકત વૃદ્ધિ",
      annualMaintenancePct: "કિંમતના % તરીકે વાર્ષિક જાળવણી",
      registrationPct: "નોંધણી અને સ્ટેમ્પ ખર્ચ ધારણા",
      alternativeReturnPct: "વૈકલ્પિક રોકાણ વળતર ધારણા",
      assetKind: "માલિકીનો પ્રકાર",
      purchaseCost: "ખરીદી કિંમત",
      ownershipYears: "માલિકીનો સમયગાળો",
      annualRunningCost: "વાર્ષિક સંચાલન ખર્ચ",
      annualInsurance: "વાર્ષિક વીમો",
      annualMaintenance: "વાર્ષિક જાળવણી",
      annualDepreciationPct: "વાર્ષિક ઘસારો ધારણા",
      resaleRetentionPct: "વધારાનું પુનર્વેચાણ પરિબળ",
      monthlyIncome: "માસિક આવક",
      essentialMonthlyCosts: "આવશ્યક માસિક ખર્ચ",
      liquidSavings: "તરલ બચત",
      unexpectedExpense: "અણધાર્યો ખર્ચ",
      incomeInterruptionMonths: "આવક વિક્ષેપ સમયગાળો",
      monthlyEmiIncrease: "માસિક EMI વધારો",
      liquidityStressMonths: "તરલતા સ્ટ્રેસ સમયગાળો",
      capital: "આ અભ્યાસ માટે પોર્ટફોલિયો રકમ",
      costBasis: "ખરીદી ખર્ચ આધાર",
      saleProceeds: "કાલ્પનિક વેચાણ આવક",
      transactionFees: "વ્યવહાર ફી",
      taxRatePct: "આ અભ્યાસ માટે કર દર ધારણા",
    },
  },
  mr: {
    backToTools: "आर्थिक साधने",
    eyebrow: "ASSETIFY आर्थिक शिक्षण साधन",
    educationalNote:
      "तुम्ही दिलेल्या इनपुटवर आधारित शैक्षणिक अंदाज. कोणताही निकाल खात्रीशीर नाही आणि हा आर्थिक सल्ला नाही.",
    yourAssumptions: "तुमची गृहीतके",
    inputs: "इनपुट",
    reset: "रीसेट करा",
    calculateEstimate: "अंदाज काढा",
    calculating: "गणना सुरू आहे…",
    serverNote: "सर्व्हर सर्व इनपुट तपासतो आणि प्रामाणिक परिणाम काढतो.",
    readyEyebrow: "तुम्ही तयार असाल तेव्हा",
    readyHeading: "परिस्थिती पहा",
    readyCopy:
      "तपशील, तुलना, सूत्र आणि चार्ट पाहण्यासाठी गृहीतके बदलून गणना करा.",
    dataBoundaryLabel: "डेटा मर्यादा:",
    dataBoundaryCopy:
      "या प्रीव्ह्यूमध्ये गणना स्थानिकरित्या चालते. लाइव्ह बाजार डेटा किंवा अधिकृत कर नियम लोड नाहीत.",
    estimateEyebrow: "सर्व्हर-गणित अंदाज",
    yourScenario: "तुमची परिस्थिती",
    assumptionBased: "गृहीतक-आधारित",
    interactiveComparison: "परस्परसंवादी तुलना",
    accessibleValues: "सुगम चार्ट मूल्ये",
    detailsEyebrow: "तपशील",
    breakdown: "गणनेचे विभाजन",
    scenarioRangeEyebrow: "परिस्थिती श्रेणी",
    compareAssumptions: "गृहीतकांची तुलना करा",
    methodEyebrow: "पद्धत",
    formulaAndAssumptions: "सूत्र आणि गृहीतके",
    saveEyebrow: "खाजगी डेव्हलपमेंट सेव्ह",
    saveTitle: "ही गणना जतन करा",
    saveCopy: "जतन केलेले परिणाम या सत्रापुरते खाजगी राहतात.",
    optionalLabel: "ऐच्छिक लेबल",
    labelPlaceholder: "उदाहरणार्थ, 10 वर्षांचे उद्दिष्ट",
    saveButton: "गणना जतन करा",
    saving: "जतन होत आहे…",
    housing: "घर",
    automobile: "वाहन",
    months: "महिने",
    years: "वर्षे",
    tools: {
      sip: {
        name: "SIP कॅल्क्युलेटर",
        description:
          "मासिक योगदान आणि बदलती गृहीतके भविष्यातील मूल्यावर कसा परिणाम करतात ते पहा.",
      },
      "goal-planner": {
        name: "उद्दिष्ट नियोजक",
        description: "महागाई-समायोजित उद्दिष्ट आणि मासिक योगदानाचा अंदाज घ्या.",
      },
      "rent-vs-buy": {
        name: "भाडे विरुद्ध खरेदी कॅल्क्युलेटर",
        description: "तुमच्या गृहीतकांनुसार घर खर्चाची सोपी तुलना करा.",
      },
      "true-cost": {
        name: "मालकीची खरी किंमत",
        description: "घर किंवा वाहनाचा एकूण मालकी खर्च पारदर्शकपणे पहा.",
      },
      "life-event-stress-test": {
        name: "जीवन-घटना स्ट्रेस टेस्ट",
        description: "अनपेक्षित खर्चाचा रोख राखीव रकमेवर परिणाम पहा.",
      },
      allocation: {
        name: "मल्टी-अ‍ॅसेट वाटप नियोजक",
        description: "सातही मालमत्ता वर्गांमध्ये काल्पनिक वाटपाचा सराव करा.",
      },
      "crypto-risk-tax": {
        name: "क्रिप्टो जोखीम आणि कर लॅब",
        description: "काल्पनिक क्रिप्टो व्यवहारासाठी कर दराचा सराव करा.",
      },
      "tax-impact": {
        name: "कर परिणाम अंदाजक",
        description: "तुमच्या कर दराने कर-पश्चात रकमेचा अंदाज काढा.",
      },
    },
    fields: {
      monthlyContribution: "मासिक योगदान",
      annualReturnPct: "अपेक्षित वार्षिक परतावा गृहीतक",
      durationYears: "गुंतवणूक कालावधी",
      annualStepUpPct: "वार्षिक योगदान वाढ",
      inflationPct: "महागाई गृहीतक",
      goalAmountToday: "आजची उद्दिष्ट रक्कम",
      existingSavings: "सध्याची बचत",
      propertyPrice: "मालमत्तेची किंमत",
      downPaymentPct: "डाऊन पेमेंट",
      loanInterestPct: "कर्ज व्याज गृहीतक",
      loanTenureYears: "कर्ज कालावधी",
      monthlyRent: "मासिक भाडे",
      rentEscalationPct: "वार्षिक भाडे वाढ",
      propertyAppreciationPct: "वार्षिक मालमत्ता वाढ",
      annualMaintenancePct: "किमतीच्या % वार्षिक देखभाल",
      registrationPct: "नोंदणी आणि मुद्रांक खर्च",
      alternativeReturnPct: "पर्यायी गुंतवणूक परतावा",
      assetKind: "मालकीचा प्रकार",
      purchaseCost: "खरेदी खर्च",
      ownershipYears: "मालकी कालावधी",
      annualRunningCost: "वार्षिक संचालन खर्च",
      annualInsurance: "वार्षिक विमा",
      annualMaintenance: "वार्षिक देखभाल",
      annualDepreciationPct: "वार्षिक घसारा गृहीतक",
      resaleRetentionPct: "पुनर्विक्री धारणा घटक",
      monthlyIncome: "मासिक उत्पन्न",
      essentialMonthlyCosts: "आवश्यक मासिक खर्च",
      liquidSavings: "रोख बचत",
      unexpectedExpense: "अनपेक्षित खर्च",
      incomeInterruptionMonths: "उत्पन्न खंड कालावधी",
      monthlyEmiIncrease: "मासिक EMI वाढ",
      liquidityStressMonths: "तरलता तणाव कालावधी",
      capital: "या सरावासाठी पोर्टफोलिओ रक्कम",
      costBasis: "खरेदी खर्च आधार",
      saleProceeds: "काल्पनिक विक्री रक्कम",
      transactionFees: "व्यवहार शुल्क",
      taxRatePct: "या सरावासाठी कर दर",
    },
  },
  ta: {
    backToTools: "நிதிக் கருவிகள்",
    eyebrow: "ASSETIFY நிதிக் கற்றல் கருவி",
    educationalNote:
      "நீங்கள் வழங்கும் உள்ளீடுகளின் அடிப்படையிலான கல்வி மதிப்பீடு. எதுவும் உத்தரவாதம் அல்ல.",
    yourAssumptions: "உங்கள் ஊகங்கள்",
    inputs: "உள்ளீடுகள்",
    reset: "மீட்டமை",
    calculateEstimate: "மதிப்பீட்டைக் கணக்கிடு",
    calculating: "கணக்கிடுகிறது…",
    serverNote: "சேவையகம் அனைத்து உள்ளீடுகளையும் சரிபார்த்து கணக்கிடுகிறது.",
    readyEyebrow: "தயாரானதும் தொடங்குங்கள்",
    readyHeading: "காட்சியை ஆராயுங்கள்",
    readyCopy:
      "பிரிவு, ஒப்பீடு, சூத்திரம் மற்றும் வரைபடத்தைக் காண ஊகங்களை மாற்றி கணக்கிடுங்கள்.",
    dataBoundaryLabel: "தரவு எல்லை:",
    dataBoundaryCopy:
      "நேரடி சந்தை விலைகளும் அதிகாரப்பூர்வ வரி விதிகளும் இன்னும் ஏற்றப்படவில்லை.",
    estimateEyebrow: "சேவையக மதிப்பீடு",
    yourScenario: "உங்கள் காட்சி",
    assumptionBased: "ஊக அடிப்படையில்",
    interactiveComparison: "ஒப்பீடு",
    accessibleValues: "வரைபட மதிப்புகள்",
    detailsEyebrow: "விவரங்கள்",
    breakdown: "கணக்கீட்டு விவரம்",
    scenarioRangeEyebrow: "காட்சி வரம்பு",
    compareAssumptions: "ஊகங்களை ஒப்பிடு",
    methodEyebrow: "முறை",
    formulaAndAssumptions: "சூத்திரம் மற்றும் ஊகங்கள்",
    saveEyebrow: "தனிப்பட்ட சேமிப்பு",
    saveTitle: "கணக்கீட்டைச் சேமி",
    saveCopy: "சேமிக்கப்பட்ட கணக்கீடுகள் இந்த அமர்வுக்குத் தனிப்பட்டவை.",
    optionalLabel: "விருப்பப் பெயர்",
    labelPlaceholder: "எ.கா., 10 ஆண்டு இலக்கு",
    saveButton: "கணக்கீட்டைச் சேமி",
    saving: "சேமிக்கிறது…",
    housing: "வீடு",
    automobile: "வாகனம்",
    months: "மாதங்கள்",
    years: "ஆண்டுகள்",
    tools: {
      sip: {
        name: "SIP கணிப்பான்",
        description:
          "மாதாந்திர முதலீடு மற்றும் ஊகங்கள் எதிர்கால மதிப்பை எப்படி மாற்றுகின்றன என்பதை அறியுங்கள்.",
      },
      "goal-planner": {
        name: "இலக்கு திட்டமிடுநர்",
        description: "பணவீக்கத்திற்கேற்ற இலக்கையும் மாதாந்திர முதலீட்டையும் மதிப்பிடுங்கள்.",
      },
      "rent-vs-buy": {
        name: "வாடகை எதிர் கொள்முதல்",
        description: "வீட்டுச் செலவு மற்றும் சொத்து மதிப்பை ஒப்பிடுங்கள்.",
      },
      "true-cost": {
        name: "உரிமையின் உண்மைச் செலவு",
        description: "வீடு அல்லது வாகனத்தின் மொத்த உரிமைச் செலவைக் கணக்கிடுங்கள்.",
      },
      "life-event-stress-test": {
        name: "அழுத்தச் சோதனை",
        description: "எதிர்பாராத செலவுகளின் தாக்கத்தை ஆராயுங்கள்.",
      },
      allocation: {
        name: "சொத்து பகிர்வு திட்டம்",
        description: "ஏழு சொத்து வகைகளிலும் கற்பனைப் பகிர்வைப் பயிற்சி செய்யுங்கள்.",
      },
      "crypto-risk-tax": {
        name: "கிரிப்டோ இடர் மற்றும் வரி",
        description: "கற்பனை கிரிப்டோ பரிவர்த்தனைக்கு வரி விகிதப் பயிற்சி.",
      },
      "tax-impact": {
        name: "வரித் தாக்கக் கணிப்பான்",
        description: "சரிபார்க்கப்பட்ட வரி விகிதத்துடன் பிந்தைய தொகையை மதிப்பிடுங்கள்.",
      },
    },
    fields: {
      monthlyContribution: "மாதாந்திர பங்களிப்பு",
      annualReturnPct: "எதிர்பார்க்கப்படும் ஆண்டு வருவாய் ஊகம்",
      durationYears: "முதலீட்டுக் காலம்",
      annualStepUpPct: "ஆண்டு பங்களிப்பு உயர்வு",
      inflationPct: "பணவீக்க ஊகம்",
      goalAmountToday: "இன்றைய இலக்குத் தொகை",
      existingSavings: "தற்போதைய சேமிப்பு",
      propertyPrice: "சொத்து விலை",
      downPaymentPct: "முன்பணம்",
      loanInterestPct: "கடன் வட்டி ஊகம்",
      loanTenureYears: "கடன் காலம்",
      monthlyRent: "மாதாந்திர வாடகை",
      rentEscalationPct: "ஆண்டு வாடகை உயர்வு",
      propertyAppreciationPct: "ஆண்டு சொத்து உயர்வு",
      annualMaintenancePct: "விலையில் % ஆண்டு பராமரிப்பு",
      registrationPct: "பதிவு மற்றும் முத்திரைச் செலவு",
      alternativeReturnPct: "மாற்று முதலீட்டு வருவாய்",
      assetKind: "உரிமை வகை",
      purchaseCost: "கொள்முதல் செலவு",
      ownershipYears: "உரிமைக் காலம்",
      annualRunningCost: "ஆண்டு இயக்கச் செலவு",
      annualInsurance: "ஆண்டு காப்பீடு",
      annualMaintenance: "ஆண்டு பராமரிப்பு",
      annualDepreciationPct: "ஆண்டு தேய்மானம்",
      resaleRetentionPct: "மறுவிற்பனைத் தக்கவைப்பு",
      monthlyIncome: "மாத வருமானம்",
      essentialMonthlyCosts: "அத்தியாவசிய மாதாந்திர செலவு",
      liquidSavings: "நீர்மை சேமிப்பு",
      unexpectedExpense: "எதிர்பாராத செலவு",
      incomeInterruptionMonths: "வருமானத் தடை",
      monthlyEmiIncrease: "மாத EMI உயர்வு",
      liquidityStressMonths: "அழுத்தக் காலம்",
      capital: "பயிற்சித் தொகை",
      costBasis: "கொள்முதல் விலை",
      saleProceeds: "கற்பனை விற்பனைத் தொகை",
      transactionFees: "பரிவர்த்தனைக் கட்டணம்",
      taxRatePct: "வரி விகித ஊகம்",
    },
  },
  kn: {
    backToTools: "ಹಣಕಾಸು ಪರಿಕರಗಳು",
    eyebrow: "ASSETIFY ಹಣಕಾಸು ಕಲಿಕಾ ಪರಿಕರ",
    educationalNote:
      "ನೀವು ನೀಡಿದ ಮಾಹಿತಿಯ ಆಧಾರಿತ ಶೈಕ್ಷಣಿಕ ಅಂದಾಜು. ಯಾವುದೇ ಫಲಿತಾಂಶ ಖಾತ್ರಿ ಇಲ್ಲ.",
    yourAssumptions: "ನಿಮ್ಮ ಊಹೆಗಳು",
    inputs: "ಇನ್‌ಪುಟ್‌ಗಳು",
    reset: "ರೀಸೆಟ್",
    calculateEstimate: "ಅಂದಾಜು ಲೆಕ್ಕಹಾಕಿ",
    calculating: "ಲೆಕ್ಕಹಾಕುತ್ತಿದೆ…",
    serverNote: "ಸರ್ವರ್ ಎಲ್ಲಾ ಇನ್‌ಪುಟ್‌ಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಲೆಕ್ಕಹಾಕುತ್ತದೆ.",
    readyEyebrow: "ನೀವು ಸಿದ್ಧರಾದಾಗ",
    readyHeading: "ಸನ್ನಿವೇಶವನ್ನು ಅನ್ವೇಷಿಸಿ",
    readyCopy: "ವಿಭಜನೆ, ಹೋಲಿಕೆ, ಸೂತ್ರ ಮತ್ತು ಚಾರ್ಟ್ ನೋಡಲು ಊಹೆಗಳನ್ನು ಬದಲಾಯಿಸಿ ಲೆಕ್ಕಹಾಕಿ.",
    dataBoundaryLabel: "ಡೇಟಾ ಮಿತಿ:",
    dataBoundaryCopy: "ಲೈವ್ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಮತ್ತು ಅಧಿಕೃತ ತೆರಿಗೆ ನಿಯಮಗಳು ಇನ್ನೂ ಲೋಡ್ ಆಗಿಲ್ಲ.",
    estimateEyebrow: "ಸರ್ವರ್ ಅಂದಾಜು",
    yourScenario: "ನಿಮ್ಮ ಸನ್ನಿವೇಶ",
    assumptionBased: "ಊಹೆ ಆಧಾರಿತ",
    interactiveComparison: "ಹೋಲಿಕೆ",
    accessibleValues: "ಚಾರ್ಟ್ ಮೌಲ್ಯಗಳು",
    detailsEyebrow: "ವಿವರಗಳು",
    breakdown: "ಲೆಕ್ಕಾಚಾರದ ವಿಭಜನೆ",
    scenarioRangeEyebrow: "ಸನ್ನಿವೇಶ ವ್ಯಾಪ್ತಿ",
    compareAssumptions: "ಊಹೆಗಳನ್ನು ಹೋಲಿಸಿ",
    methodEyebrow: "ವಿಧಾನ",
    formulaAndAssumptions: "ಸೂತ್ರ ಮತ್ತು ಊಹೆಗಳು",
    saveEyebrow: "ಖಾಸಗಿ ಉಳಿಸುವಿಕೆ",
    saveTitle: "ಈ ಲೆಕ್ಕಾಚಾರ ಉಳಿಸಿ",
    saveCopy: "ಉಳಿಸಿದ ಫಲಿತಾಂಶಗಳು ಈ ಸೆಷನ್‌ಗೆ ಮಾತ್ರ ಖಾಸಗಿ.",
    optionalLabel: "ಐಚ್ಛಿಕ ಹೆಸರು",
    labelPlaceholder: "ಉದಾಹರಣೆಗೆ, 10 ವರ್ಷದ ಗುರಿ",
    saveButton: "ಲೆಕ್ಕಾಚಾರ ಉಳಿಸಿ",
    saving: "ಉಳಿಸಲಾಗುತ್ತಿದೆ…",
    housing: "ಮನೆ",
    automobile: "ವಾಹನ",
    months: "ತಿಂಗಳುಗಳು",
    years: "ವರ್ಷಗಳು",
    tools: {
      sip: {
        name: "SIP ಕ್ಯಾಲ್ಕುಲೇಟರ್",
        description: "ಮಾಸಿಕ ಕೊಡುಗೆ ಮತ್ತು ಊಹೆಗಳು ಭವಿಷ್ಯದ ಮೌಲ್ಯದ ಮೇಲೆ ಹೇಗೆ ಪರಿಣಾಮ ಬೀರುತ್ತವೆ ಎಂದು ನೋಡಿ.",
      },
      "goal-planner": {
        name: "ಗುರಿ ಯೋಜಕ",
        description: "ಹಣದುಬ್ಬರ ಹೊಂದಿಸಿದ ಗುರಿ ಮತ್ತು ಮಾಸಿಕ ಕೊಡುಗೆಯನ್ನು ಅಂದಾಜು ಮಾಡಿ.",
      },
      "rent-vs-buy": {
        name: "ಬಾಡಿಗೆ ವಿರುದ್ಧ ಖರೀದಿ",
        description: "ಮನೆ ವೆಚ್ಚ ಮತ್ತು ಸಂಪತ್ತು ಸನ್ನಿವೇಶಗಳನ್ನು ಹೋಲಿಸಿ.",
      },
      "true-cost": {
        name: "ಮಾಲೀಕತ್ವದ ನಿಜವಾದ ವೆಚ್ಚ",
        description: "ಮನೆ ಅಥವಾ ವಾಹನದ ಒಟ್ಟು ವೆಚ್ಚವನ್ನು ಅಂದಾಜು ಮಾಡಿ.",
      },
      "life-event-stress-test": {
        name: "ಒತ್ತಡ ಪರೀಕ್ಷೆ",
        description: "ಅನಿರೀಕ್ಷಿತ ವೆಚ್ಚದ ಪರಿಣಾಮವನ್ನು ಪರಿಶೀಲಿಸಿ.",
      },
      allocation: {
        name: "ಆಸ್ತಿ ಹಂಚಿಕೆ ಯೋಜಕ",
        description: "ಏಳು ಆಸ್ತಿ ವರ್ಗಗಳಲ್ಲಿ ಕಾಲ್ಪನಿಕ ಹಂಚಿಕೆ ಅಭ್ಯಾಸ ಮಾಡಿ.",
      },
      "crypto-risk-tax": {
        name: "ಕ್ರಿಪ್ಟೋ ಅಪಾಯ ಮತ್ತು ತೆರಿಗೆ",
        description: "ಕಾಲ್ಪನಿಕ ಕ್ರಿಪ್ಟೋ ವಹಿವಾಟಿಗೆ ತೆರಿಗೆ ಅಭ್ಯಾಸ.",
      },
      "tax-impact": {
        name: "ತೆರಿಗೆ ಪರಿಣಾಮ ಅಂದಾಜು",
        description: "ಪರಿಶೀಲಿಸಿದ ತೆರಿಗೆ ದರದೊಂದಿಗೆ ನಿವ್ವಳ ಮೊತ್ತ ಅಂದಾಜು ಮಾಡಿ.",
      },
    },
    fields: {
      monthlyContribution: "ಮಾಸಿಕ ಕೊಡುಗೆ",
      annualReturnPct: "ನಿರೀಕ್ಷಿತ ವಾರ್ಷಿಕ ರಿಟರ್ನ್ ಊಹೆ",
      durationYears: "ಹೂಡಿಕೆ ಅವಧಿ",
      annualStepUpPct: "ವಾರ್ಷಿಕ ಕೊಡುಗೆ ಹೆಚ್ಚಳ",
      inflationPct: "ಹಣದುಬ್ಬರ ಊಹೆ",
      goalAmountToday: "ಇಂದಿನ ಗುರಿ ಮೊತ್ತ",
      existingSavings: "ಪ್ರಸ್ತುತ ಉಳಿತಾಯ",
      propertyPrice: "ಆಸ್ತಿ ಬೆಲೆ",
      downPaymentPct: "ಡೌನ್ ಪೇಮೆಂಟ್",
      loanInterestPct: "ಸಾಲದ ಬಡ್ಡಿ ಊಹೆ",
      loanTenureYears: "ಸಾಲದ ಅವಧಿ",
      monthlyRent: "ಮಾಸಿಕ ಬಾಡಿಗೆ",
      rentEscalationPct: "ವಾರ್ಷಿಕ ಬಾಡಿಗೆ ಹೆಚ್ಚಳ",
      propertyAppreciationPct: "ವಾರ್ಷಿಕ ಆಸ್ತಿ ಬೆಲೆ ಹೆಚ್ಚಳ",
      annualMaintenancePct: "ಬೆಲೆಯ % ವಾರ್ಷಿಕ ನಿರ್ವಹಣೆ",
      registrationPct: "ನೋಂದಣಿ ಮತ್ತು ಸ್ಟಾಂಪ್ ವೆಚ್ಚ",
      alternativeReturnPct: "ಪರ್ಯಾಯ ಹೂಡಿಕೆ ರಿಟರ್ನ್",
      assetKind: "ಮಾಲೀಕತ್ವದ ಪ್ರಕಾರ",
      purchaseCost: "ಖರೀದಿ ವೆಚ್ಚ",
      ownershipYears: "ಮಾಲೀಕತ್ವದ ಅವಧಿ",
      annualRunningCost: "ವಾರ್ಷಿಕ ಚಾಲನಾ ವೆಚ್ಚ",
      annualInsurance: "ವಾರ್ಷಿಕ ವಿಮೆ",
      annualMaintenance: "ವಾರ್ಷಿಕ ನಿರ್ವಹಣೆ",
      annualDepreciationPct: "ವಾರ್ಷಿಕ ಸವಕಳಿ",
      resaleRetentionPct: "ಮರುಮಾರಾಟ ಧಾರಣ ಅಂಶ",
      monthlyIncome: "ಮಾಸಿಕ ಆದಾಯ",
      essentialMonthlyCosts: "ಅಗತ್ಯ ಮಾಸಿಕ ವೆಚ್ಚ",
      liquidSavings: "ನಗದು ಉಳಿತಾಯ",
      unexpectedExpense: "ಅನಿರೀಕ್ಷಿತ ವೆಚ್ಚ",
      incomeInterruptionMonths: "ಆದಾಯ ತಡೆ",
      monthlyEmiIncrease: "ಮಾಸಿಕ EMI ಹೆಚ್ಚಳ",
      liquidityStressMonths: "ಒತ್ತಡ ಅವಧಿ",
      capital: "ಪೋರ್ಟ್‌ಫೋಲಿಯೋ ಮೊತ್ತ",
      costBasis: "ಖರೀದಿ ಬೆಲೆ",
      saleProceeds: "ಕಾಲ್ಪನಿಕ ಮಾರಾಟ ಆದಾಯ",
      transactionFees: "ವಹಿವಾಟು ಶುಲ್ಕ",
      taxRatePct: "ತೆರಿಗೆ ದರ ಊಹೆ",
    },
  },
};
