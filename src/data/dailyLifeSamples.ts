import type { DailyLifeSample } from "@/types/bridge";

export const DAILY_LIFE_SAMPLES: DailyLifeSample[] = [
  {
    id: "daily-dhaka-aqi",
    title: {
      en: "High AQI Urban Morning + Mild Cough",
      bn: "উচ্চ বায়ুমানের সকাল ও হালকা কাশি",
      hi: "उच्च AQI शहरी सुबह + हल्की खांसी",
    },
    locationLabel: {
      en: "Metro Urban Zone (Fictional Demo Snapshot)",
      bn: "নগর এলাকা (কাল্পনিক ডেমো তথ্য)",
      hi: "शहरी क्षेत्र (काल्पनिक डेमो स्नैपशॉट)",
    },
    isFictionalSample: true,
    temperatureC: 27,
    feelsLikeC: 29,
    humidityPercent: 61,
    aqiValue: 188,
    aqiCategory: "unhealthy",
    weatherSummary: {
      en: "Hazy morning air with stagnant wind and elevated fine particulate matter (PM2.5).",
      bn: "কুয়াশাচ্ছন্ন ও ধোঁয়াটে সকাল, বাতাস কম এবং সূক্ষ্ম ধূলিকণা (PM2.5) বেশি।",
      hi: "धीमी हवा के साथ धुंधली सुबह और सूक्ष्म धूलकण (PM2.5) का स्तर ऊँचा।",
    },
    reportedSymptoms: {
      en: "Mild dry throat irritation and light cough during morning commute.",
      bn: "সকালের যাতায়াতে হালকা গলা খুসখুস ও শুকনো কাশি।",
      hi: "सुबह की यात्रा के दौरान गले में हल्की खराश और सूखी खांसी।",
    },
    confidence: "needs_verification",
    uncertaintyNote: {
      en: "Fictional AQI snapshot for demo purposes. Cough causes vary—if accompanied by fever, wheezing, or shortness of breath, consult a doctor.",
      bn: "এটি প্রদর্শনের জন্য কাল্পনিক AQI নমুনা। কাশির সাথে জ্বর বা শ্বাসকষ্ট থাকলে চিকিৎসকের পরামর্শ নিন।",
      hi: "यह प्रदर्शन के लिए काल्पनिक AQI स्नैपशॉट है। खांसी के साथ बुखार या सांस फूलने पर डॉक्टर से परामर्श लें।",
    },
    precautions: [
      {
        id: "prec-mask",
        category: "respiratory",
        priority: "high",
        title: {
          en: "Wear a Well-Fitted N95 / KN95 Mask Outdoors",
          bn: "বাইরে ভালোভাবে ফিট হওয়া N95 / KN95 মাস্ক পরুন",
          hi: "बाहर अच्छी तरह फिट होने वाला N95 / KN95 मास्क पहनें",
        },
        action: {
          en: "Use an N95/KN95 mask during traffic commutes; standard cloth masks offer minimal protection against fine PM2.5 particles.",
          bn: "রাস্তায় যাতায়াতের সময় N95/KN95 মাস্ক ব্যবহার করুন; সাধারণ কাপড়ের মাস্ক সূক্ষ্ম ধূলা আটকায় না।",
          hi: "सड़क यात्रा के दौरान N95/KN95 मास्क पहनें; सामान्य कपड़े के मास्क सूक्ष्म धूल से पर्याप्त सुरक्षा नहीं देते।",
        },
        confidence: "clear",
      },
      {
        id: "prec-window",
        category: "commute",
        priority: "high",
        title: {
          en: "Shift Outdoor Exercise Indoors",
          bn: "বাইরের ব্যায়াম ঘরের ভেতরে করুন",
          hi: "बाहरी व्यायाम को घर के अंदर करें",
        },
        action: {
          en: "Avoid brisk outdoor jogging near busy roads today; keep roadside windows closed during peak traffic hours.",
          bn: "আজ ব্যস্ত রাস্তার পাশে দৌড়ানো এড়িয়ে চলুন এবং ব্যস্ত সময়ে রাস্তার দিকের জানালা বন্ধ রাখুন।",
          hi: "व्यस्त सड़कों के पास तेज़ दौड़ने से बचें और पीक ट्रैफिक समय में सड़क की ओर की खिड़कियाँ बंद रखें।",
        },
        confidence: "clear",
      },
      {
        id: "prec-hydration",
        category: "hydration",
        priority: "standard",
        title: {
          en: "Warm Fluids & Throat Comfort",
          bn: "পর্যাপ্ত পানি ও গলার যত্ন",
          hi: "गुनगुना पानी और गले की देखभाल",
        },
        action: {
          en: "Sip water regularly to soothe dry throat irritation. Avoid self-medicating with leftover antibiotics.",
          bn: "গলার অস্বস্তি কমাতে নিয়মিত পানি পান করুন। চিকিৎসকের পরামর্শ ছাড়া পুরোনো অ্যান্টিবায়োটিক খাবেন না।",
          hi: "गले की सूजन कम करने के लिए नियमित पानी पिएँ। बिना डॉक्टर की सलाह के बची हुई एंटीबायोटिक्स न लें।",
        },
        confidence: "needs_verification",
        note: {
          en: "Supportive comfort step only; not a medical treatment.",
          bn: "এটি কেবল সাধারণ স্বস্তির পরামর্শ; চিকিৎসা নয়।",
          hi: "यह केवल सामान्य आराम का उपाय है; चिकित्सीय उपचार नहीं।",
        },
      },
    ],
    seekCareTriggers: [
      {
        en: "Wheezing, chest tightness, or difficulty breathing at rest",
        bn: "বিশ্রাম অবস্থায় শ্বাসকষ্ট, বুকে চাপ বা শাঁ শাঁ শব্দ হওয়া",
        hi: "आराम की स्थिति में घरघराहट, सीने में जकड़न या सांस लेने में कठिनाई",
      },
      {
        en: "High fever or cough lasting longer than 5–7 days",
        bn: "তীব্র জ্বর বা ৫–৭ দিনের বেশি স্থায়ী কাশি",
        hi: "तेज़ बुखार या 5–7 दिनों से अधिक समय तक रहने वाली खांसी",
      },
    ],
  },
  {
    id: "daily-monsoon-heat",
    title: {
      en: "High Heat & Humidity + Outdoor Workday",
      bn: "প্রচণ্ড গরম ও আর্দ্রতায় বাইরের কাজ",
      hi: "तेज़ गर्मी व उमस + बाहरी कार्यदिवस",
    },
    locationLabel: {
      en: "Coastal Delta District (Fictional Demo Snapshot)",
      bn: "উপকূলীয় জেলা (কাল্পনিক ডেমো তথ্য)",
      hi: "तटीय जिला (काल्पनिक डेमो स्नैपशॉट)",
    },
    isFictionalSample: true,
    temperatureC: 35,
    feelsLikeC: 42,
    humidityPercent: 84,
    aqiValue: 68,
    aqiCategory: "moderate",
    weatherSummary: {
      en: "Heavy humidity reduces sweat evaporation, pushing heat stress much higher than air temperature alone.",
      bn: "অতিরিক্ত আর্দ্রতায় ঘাম না শুকানোয় গরম অনেক বেশি অনুভূত হচ্ছে (Heat Index ৪২°C)।",
      hi: "अधिक उमस के कारण पसीना सूखने में बाधा, जिससे गर्मी का असर वास्तविक तापमान से कहीं अधिक है।",
    },
    reportedSymptoms: {
      en: "Afternoon fatigue and mild headache after walking outdoors.",
      bn: "দুপুরে রোদে হাঁটার পর ক্লান্তি ও হালকা মাথাব্যথা।",
      hi: "दोपहर में धूप में चलने के बाद थकान और हल्का सिरदर्द।",
    },
    confidence: "needs_verification",
    uncertaintyNote: {
      en: "Fictional climate snapshot. Individual hydration limits differ for kidney or heart conditions—verify fluid needs with a clinician if applicable.",
      bn: "কাল্পনিক আবহাওয়া নমুনা। কিডনি বা হৃদরোগীদের পানি পানের সীমা ভিন্ন হতে পারে—প্রয়োজনে ডাক্তারের পরামর্শ নিন।",
      hi: "काल्पनिक मौसम स्नैपशॉट। किडनी या हृदय रोगियों के लिए पानी की मात्रा भिन्न हो सकती है—डॉक्टर से पुष्टि करें।",
    },
    precautions: [
      {
        id: "prec-shade",
        category: "heat",
        priority: "high",
        title: {
          en: "Avoid Peak Sun (11:30 AM – 3:30 PM)",
          bn: "তীব্র রোদের সময় (১১:৩০ – ৩:৩০) এড়িয়ে চলুন",
          hi: "तेज़ धूप के समय (11:30 AM – 3:30 PM) से बचें",
        },
        action: {
          en: "Schedule heavy errands in early morning or late afternoon; take 10-minute shade breaks every hour if working outside.",
          bn: "কঠিন কাজ সকাল বা বিকেলে সারুন; বাইরে কাজ করলে প্রতি ঘণ্টায় ১০ মিনিট ছায়ায় বিশ্রাম নিন।",
          hi: "भारी काम सुबह या देर शाम करें; बाहर काम करने पर हर घंटे 10 मिनट छाया में आराम लें।",
        },
        confidence: "clear",
      },
      {
        id: "prec-water",
        category: "hydration",
        priority: "high",
        title: {
          en: "Steady Hydration & Light Breathable Clothing",
          bn: "নিয়মিত পানি পান ও হালকা পোশাক",
          hi: "नियमित पानी पिएँ और हल्के सूती कपड़े पहनें",
        },
        action: {
          en: "Wear loose, light-colored cotton clothes and carry clean drinking water. Use an umbrella or wide hat outdoors.",
          bn: "ঢিলেঢালা হালকা সুতির পোশাক পরুন, ছাতা বা টুপি ব্যবহার করুন এবং সাথে বিশুদ্ধ পানি রাখুন।",
          hi: "ढीले, हल्के रंग के सूती कपड़े पहनें और साफ पीने का पानी साथ रखें। बाहर छाता या टोपी उपयोग करें।",
        },
        confidence: "clear",
      },
      {
        id: "prec-rest",
        category: "care",
        priority: "standard",
        title: {
          en: "Monitor Afternoon Headache Closely",
          bn: "দুপুরের মাথাব্যথা ও ক্লান্তি পর্যবেক্ষণ করুন",
          hi: "दोपहर के सिरदर्द पर ध्यान दें",
        },
        action: {
          en: "Rest in a ventilated room and cool your forehead. Do not push through dizziness.",
          bn: "বাতাস চলাচল করে এমন ঘরে বিশ্রাম নিন এবং কপালে ঠান্ডা পানি দিন। মাথা ঘুরলে কাজ চালিয়ে যাবেন না।",
          hi: "हवादार कमरे में आराम करें और माथे पर ठंडा पानी रखें। चक्कर आने पर काम जारी न रखें।",
        },
        confidence: "needs_verification",
      },
    ],
    seekCareTriggers: [
      {
        en: "Confusion, slurred speech, vomiting, or fainting",
        bn: "বিভ্রান্তি, জড়ানো কথা, বমি বা অজ্ঞান হয়ে যাওয়া",
        hi: "भ्रम, लड़खड़ाती आवाज़, उल्टी या बेहोशी आना",
      },
      {
        en: "Hot, dry skin or rapid heartbeat that does not slow with rest",
        bn: "ত্বক অতিরিক্ত গরম ও শুষ্ক হয়ে যাওয়া বা বিশ্রামেও হৃৎস্পন্দন না কমা",
        hi: "गर्म व सूखी त्वचा या आराम करने पर भी दिल की धड़कन कम न होना",
      },
    ],
  },
  {
    id: "daily-winter-smog",
    title: {
      en: "Very Unhealthy Winter Smog + Asthma Risk",
      bn: "শীতকালীন তীব্র ধোঁয়াশা ও অ্যাজমা সতর্কতা",
      hi: "अत्यंत अस्वस्थकर शीतकालीन स्मॉग + अस्थमा जोखिम",
    },
    locationLabel: {
      en: "Industrial Corridor (Fictional Demo Snapshot)",
      bn: "শিল্পাঞ্চল করিডোর (কাল্পনিক ডেমো তথ্য)",
      hi: "औद्योगिक क्षेत्र (काल्पनिक डेमो स्नैपशॉट)",
    },
    isFictionalSample: true,
    temperatureC: 16,
    feelsLikeC: 15,
    humidityPercent: 74,
    aqiValue: 235,
    aqiCategory: "very_unhealthy",
    weatherSummary: {
      en: "Cool inversion layer trapping smoke and road dust close to ground level.",
      bn: "শীতল বাতাসে ধোঁয়া ও ধুলাবালি মাটির কাছাকাছি আটকে আছে।",
      hi: "ठंडी हवा की परत के कारण धुआँ और धूल ज़मीन के करीब फँसी हुई है।",
    },
    reportedSymptoms: {
      en: "Family member with history of mild seasonal asthma.",
      bn: "পরিবারে মৌসুমি অ্যাজমার ইতিহাস রয়েছে এমন সদস্য আছেন।",
      hi: "परिवार में मौसमी अस्थमा के इतिहास वाला सदस्य मौजूद है।",
    },
    confidence: "uncertain",
    uncertaintyNote: {
      en: "Fictional AQI snapshot. Asthma action plans must be personalized by a doctor; SETU cannot set inhaler doses.",
      bn: "কাল্পনিক AQI নমুনা। অ্যাজমা অ্যাকশন প্ল্যান কেবল চিকিৎসক নির্ধারণ করবেন; সেতু ইনহেলারের মাত্রা ঠিক করে না।",
      hi: "काल्पनिक AQI स्नैपशॉट। अस्थमा एक्शन प्लान डॉक्टर द्वारा तय होना चाहिए; सेतु इनहेलर की खुराक तय नहीं करता।",
    },
    precautions: [
      {
        id: "prec-indoor",
        category: "respiratory",
        priority: "high",
        title: {
          en: "Minimize Outdoor Exposure for Sensitive Groups",
          bn: "সংবেদনশীল ব্যক্তিদের বাইরে যাওয়া সীমিত করুন",
          hi: "संवेदनशील लोगों का बाहर निकलना सीमित करें",
        },
        action: {
          en: "Children, older adults, and people with asthma should remain indoors when possible and avoid smoke from burning waste.",
          bn: "শিশু, বয়স্ক ও অ্যাজমা রোগীরা সম্ভব হলে ঘরে থাকুন এবং ময়লা বা কাঠ পোড়ানো ধোঁয়া এড়িয়ে চলুন।",
          hi: "बच्चे, बुज़ुर्ग और अस्थमा रोगी यथासंभव घर के अंदर रहें और कचरा या लकड़ी जलने के धुएँ से दूर रहें।",
        },
        confidence: "clear",
      },
      {
        id: "prec-plan",
        category: "care",
        priority: "standard",
        title: {
          en: "Keep Prescribed Reliever Inhaler Accessible",
          bn: "চিকিৎসকের দেওয়া ইনহেলার হাতের কাছে রাখুন",
          hi: "डॉक्टर द्वारा दिया गया रिलीवर इनहेलर पास रखें",
        },
        action: {
          en: "Verify expiry date and remaining puffs on your doctor-prescribed asthma action plan medications.",
          bn: "চিকিৎসকের দেওয়া ইনহেলারের মেয়াদ ও পরিমাণ ঠিক আছে কিনা দেখে নিন।",
          hi: "अपने डॉक्टर के अस्थमा एक्शन प्लान की दवाओं की एक्सपायरी तिथि और बची खुराक की जांच करें।",
        },
        confidence: "needs_verification",
        note: {
          en: "Follow only your physician's written asthma action plan.",
          bn: "কেবল আপনার চিকিৎসকের লিখিত নির্দেশনা অনুসরণ করুন।",
          hi: "केवल अपने चिकित्सक के लिखित अस्थमा एक्शन प्लान का पालन करें।",
        },
      },
    ],
    seekCareTriggers: [
      {
        en: "Reliever inhaler not improving breathing or needed unusually often",
        bn: "ইনহেলার নেওয়ার পরও শ্বাসকষ্ট না কমা বা ঘনঘন প্রয়োজন হওয়া",
        hi: "रिलीवर इनहेलर से राहत न मिलना या बार-बार आवश्यकता पड़ना",
      },
      {
        en: "Bluish lips/nails or inability to speak in full sentences",
        bn: "ঠোঁট বা নখ নীলচে হওয়া কিংবা পুরো বাক্যে কথা বলতে না পারা",
        hi: "होंठ या नाखून नीले पड़ना या पूरे वाक्य बोलने में असमर्थता",
      },
    ],
  },
];
