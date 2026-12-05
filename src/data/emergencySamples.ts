import type { EmergencySample } from "@/types/bridge";

export const EMERGENCY_SAMPLES: EmergencySample[] = [
  {
    id: "emg-chest-pain-bn",
    title: {
      en: "Sudden Chest Pain & Sweating (Bengali Message)",
      bn: "হঠাৎ বুকে ব্যথা ও ঘাম (বাংলা জরুরি বার্তা)",
      hi: "अचानक सीने में दर्द और पसीना (बांग्ला संदेश)",
    },
    inputLanguageLabel: {
      en: "Bengali (Fictional Sample)",
      bn: "বাংলা (কাল্পনিক নমুনা)",
      hi: "बांग्ला (काल्पनिक नमूना)",
    },
    rawMessage:
      "ভাই তাড়াতাড়ি হেল্প করেন আম্মুর হঠাৎ বুকে খুব ব্যথা হচ্ছে আর অনেক ঘামছে, কথা বলতে কষ্ট হচ্ছে। আমরা মিরপুর ১০ এর কাছে আছি কিন্তু বাসার নম্বরটা ঠিক মনে পড়ছে না এখন...",
    isFictionalSample: true,
    urgency: "critical",
    confidence: "needs_verification",
    detectedSituation: {
      en: "Possible cardiac or acute medical emergency (chest pain, heavy sweating, difficulty speaking).",
      bn: "সম্ভাব্য গুরুতর হৃদরোগ বা জরুরি চিকিৎসা পরিস্থিতি (বুকে ব্যথা, অতিরিক্ত ঘাম, কথা বলতে কষ্ট)।",
      hi: "संभावित हृदय संबंधी या गंभीर चिकित्सीय आपात स्थिति (सीने में दर्द, अत्यधिक पसीना, बोलने में कठिनाई)।",
    },
    locationClue: {
      en: "Near Mirpur 10 (Exact house/road number missing — needs immediate confirmation).",
      bn: "মিরপুর ১০-এর আশেপাশে (সঠিক বাড়ি বা রোড নম্বর অনুপস্থিত — দ্রুত নিশ্চিত করা প্রয়োজন)।",
      hi: "मीरपुर 10 के पास (सटीक मकान/सड़क नंबर अनुपस्थित — तुरंत पुष्टि आवश्यक)।",
    },
    uncertaintyNotes: [
      {
        en: "Exact street address / apartment number is missing for ambulance dispatch.",
        bn: "অ্যাম্বুলেন্স পাঠানোর জন্য সঠিক বাড়ি/ফ্ল্যাট নম্বর বার্তায় নেই।",
        hi: "एम्बुलेंस भेजने के लिए सटीक पता / फ्लैट नंबर संदेश में मौजूद नहीं है।",
      },
      {
        en: "Patient age, known heart conditions, and current medications are unknown.",
        bn: "রোগীর বয়স, পূর্বের হৃদরোগের ইতিহাস বা চলমান ওষুধের তথ্য জানা নেই।",
        hi: "मरीज़ की उम्र, पूर्व हृदय रोग और वर्तमान दवाओं की जानकारी उपलब्ध नहीं है।",
      },
    ],
    immediateSteps: [
      {
        en: "Call your local emergency service immediately.",
        bn: "এখনই স্থানীয় জরুরি সেবায় কল করুন।",
        hi: "तुरंत अपनी स्थानीय आपातकालीन सेवा को कॉल करें।",
      },
      {
        en: "Have the person sit upright or rest in a comfortable position; loosen tight collars or clothing.",
        bn: "ব্যক্তিকে আরামদায়কভাবে বসিয়ে রাখুন বা বিশ্রাম নিতে দিন; টাইট জামাকাপড় ঢিলা করে দিন।",
        hi: "व्यक्ति को आरामदायक स्थिति में बैठाएँ या विश्राम कराएँ; तंग कपड़े या कॉलर ढीला करें।",
      },
      {
        en: "Ask someone nearby to check the exact house number/landmark and wait at the main gate to guide responders.",
        bn: "পাশের কাউকে সঠিক বাড়ি নম্বর/ল্যান্ডমার্ক জেনে নিতে বলুন এবং গেটে অপেক্ষা করতে বলুন।",
        hi: "पास के किसी व्यक्ति से सटीक मकान नंबर/पहचान पूछें और मुख्य गेट पर मदद के लिए खड़े रहें।",
      },
      {
        en: "Keep a list or strips of any regular medications ready to show paramedics or doctors.",
        bn: "রোগী আগে কোনো ওষুধ খেলে তার পাতা বা তালিকা ডাক্তারকে দেখানোর জন্য হাতের কাছে রাখুন।",
        hi: "नियमित दवाओं के पत्ते या सूची डॉक्टर या पैरामेडिक्स को दिखाने के लिए पास रखें।",
      },
    ],
    doNotDo: [
      {
        en: "Do not let the person walk to transport or drive themselves.",
        bn: "রোগীকে হাঁটিয়ে গাড়িতে তুলবেন না বা নিজে গাড়ি চালাতে দেবেন না।",
        hi: "व्यक्ति को पैदल न चलाएँ और न ही स्वयं वाहन चलाने दें।",
      },
      {
        en: "Do not give unprescribed medications or food/water if they are struggling to breathe or drowsy.",
        bn: "শ্বাসকষ্ট বা তন্দ্রাচ্ছন্ন অবস্থায় চিকিৎসকের পরামর্শ ছাড়া কোনো ওষুধ, খাবার বা পানি দেবেন না।",
        hi: "सांस लेने में कठिनाई या बेहोशी जैसी हालत में बिना डॉक्टर की सलाह के कोई दवा, भोजन या पानी न दें।",
      },
    ],
  },
  {
    id: "emg-breathing-hi",
    title: {
      en: "Severe Breathlessness & Dizziness (Hindi Message)",
      bn: "তীব্র শ্বাসকষ্ট ও মাথা ঘোরা (হিন্দি বার্তা)",
      hi: "तेज़ सांस फूलना और चक्कर आना (हिन्दी संदेश)",
    },
    inputLanguageLabel: {
      en: "Hindi (Fictional Sample)",
      bn: "হিন্দি (কাল্পনিক নমুনা)",
      hi: "हिन्दी (काल्पनिक नमूना)",
    },
    rawMessage:
      "जल्दी मदद कीजिए, दादाजी की अचानक सांस बहुत फूल रही है और चक्कर आ रहे हैं। हम लक्ष्मी नगर मेट्रो के पास गली नंबर 4 में हैं, इनहेलर भी खत्म हो गया है...",
    isFictionalSample: true,
    urgency: "critical",
    confidence: "needs_verification",
    detectedSituation: {
      en: "Acute respiratory distress with dizziness and depleted inhaler.",
      bn: "তীব্র শ্বাসকষ্ট ও মাথা ঘোরা; সাথে ইনহেলার শেষ হয়ে গেছে।",
      hi: "चक्कर आने के साथ तीव्र सांस की तकलीफ़ और इनहेलर समाप्त होने की स्थिति।",
    },
    locationClue: {
      en: "Near Laxmi Nagar Metro, Lane 4 (Exact house/floor number missing).",
      bn: "লক্ষ্মী নগর মেট্রোর কাছে গলি নম্বর ৪ (সঠিক বাড়ি/তলা উল্লেখ নেই)।",
      hi: "लक्ष्मी नगर मेट्रो के पास गली नंबर 4 (सटीक मकान/मंज़िल नंबर अनुपस्थित)।",
    },
    uncertaintyNotes: [
      {
        en: "Unclear whether the cause is asthma, COPD, allergy, or cardiac strain.",
        bn: "কারণ অ্যাজমা, সিওপিডি, অ্যালার্জি নাকি হৃদরোগ—তা নিশ্চিত নয়।",
        hi: "कारण अस्थमा, सीओपीडी, एलर्जी या हृदय दबाव है—यह स्पष्ट नहीं है।",
      },
      {
        en: "Exact house/apartment number is needed for ambulance arrival.",
        bn: "অ্যাম্বুলেন্স পৌঁছানোর জন্য সঠিক বাড়ি/ফ্ল্যাট নম্বর প্রয়োজন।",
        hi: "एम्बुलेंस के पहुँचने के लिए सटीक मकान/फ्लैट नंबर आवश्यक है।",
      },
    ],
    immediateSteps: [
      {
        en: "Call your local emergency service immediately and request urgent medical assistance.",
        bn: "এখনই স্থানীয় জরুরি সেবায় কল করে জরুরি চিকিৎসা সহায়তা চান।",
        hi: "तुरंत अपनी स्थानीय आपातकालीन सेवा को कॉल करके चिकित्सा सहायता माँगें।",
      },
      {
        en: "Help the person sit upright leaning slightly forward; open windows for fresh air and remove smoke/dust sources.",
        bn: "ব্যক্তিকে সোজা হয়ে সামান্য সামনে ঝুঁকে বসতে সাহায্য করুন; জানালা খুলে দিন এবং ধোঁয়া/ধুলো দূরে রাখুন।",
        hi: "व्यक्ति को सीधा बैठने में मदद करें; ताज़ी हवा के लिए खिड़कियाँ खोलें और धुआँ/धूल दूर रखें।",
      },
      {
        en: "Confirm exact house number and share your phone number clearly with the dispatcher.",
        bn: "সঠিক বাড়ি নম্বর নিশ্চিত করে অপারেটরকে স্পষ্টভাবে নিজের ফোন নম্বর দিন।",
        hi: "सटीक मकान नंबर की पुष्टि करें और डिस्पैचर को अपना फ़ोन नंबर स्पष्ट रूप से दें।",
      },
    ],
    doNotDo: [
      {
        en: "Do not lay the person flat on their back if breathing is labored.",
        bn: "শ্বাসকষ্ট হলে ব্যক্তিকে চিৎ করে শোয়াবেন না।",
        hi: "सांस लेने में तकलीफ़ होने पर व्यक्ति को पीठ के बल सीधा न लिटाएँ।",
      },
      {
        en: "Do not borrow someone else's unknown prescription inhaler without medical guidance.",
        bn: "চিকিৎসকের পরামর্শ ছাড়া অন্য কারও অজানা ইনহেলার ব্যবহার করবেন না।",
        hi: "चिकित्सकीय सलाह के बिना किसी और का अनजान इनहेलर उपयोग न करें।",
      },
    ],
  },
  {
    id: "emg-flood-electric-en",
    title: {
      en: "Floodwater Near Electrical Meter (English Message)",
      bn: "বন্যার পানির কাছে বৈদ্যুতিক ঝুঁকি (ইংরেজি বার্তা)",
      hi: "बाढ़ के पानी के पास बिजली का खतरा (अंग्रेज़ी संदेश)",
    },
    inputLanguageLabel: {
      en: "English (Fictional Sample)",
      bn: "ইংরেজি (কাল্পনিক নমুনা)",
      hi: "अंग्रेज़ी (काल्पनिक नमूना)",
    },
    rawMessage:
      "Water entering ground floor fast near electric meter box in Sylhet! Hearing sparking sound!! Elderly uncle and 2 kids upstairs, phone battery 8%...",
    isFictionalSample: true,
    urgency: "critical",
    confidence: "needs_verification",
    detectedSituation: {
      en: "Active electrical shock & flooding hazard with vulnerable family members upstairs.",
      bn: "বন্যার পানির সাথে বৈদ্যুতিক শক লাগার তীব্র ঝুঁকি; ওপরতলায় বয়স্ক ও শিশুরা রয়েছে।",
      hi: "बाढ़ के पानी में करंट और शॉर्ट-सर्किट का गंभीर खतरा; ऊपर बुज़ुर्ग व बच्चे मौजूद हैं।",
    },
    locationClue: {
      en: "Sylhet (Neighborhood, road name, and house floor count not specified).",
      bn: "সিলেট (এলাকা, রোড নম্বর ও বাড়ির সঠিক অবস্থান উল্লেখ করা হয়নি)।",
      hi: "सिलहट (मोहल्ला, सड़क का नाम और मकान संख्या दर्ज नहीं है)।",
    },
    uncertaintyNotes: [
      {
        en: "Unclear whether the main circuit breaker is located in a dry, reachable spot or already submerged.",
        bn: "মেইন সুইচবোর্ড শুকনো ও নিরাপদ জায়গায় আছে নাকি পানির নিচে, তা স্পষ্ট নয়।",
        hi: "यह स्पष्ट नहीं है कि मुख्य सर्किट ब्रेकर सूखे स्थान पर है या पानी में डूब चुका है।",
      },
      {
        en: "Exact neighborhood/house address is needed before rescue teams can navigate.",
        bn: "উদ্ধারকর্মীদের পৌঁছানোর জন্য নির্দিষ্ট এলাকার নাম ও বাড়ির ঠিকানা প্রয়োজন।",
        hi: "बचाव दल के पहुँचने के लिए सटीक मोहल्ला और मकान का पता आवश्यक है।",
      },
    ],
    immediateSteps: [
      {
        en: "Call your local emergency service immediately. Do not wait for this demo to contact responders.",
        bn: "এখনই স্থানীয় জরুরি সেবায় কল করুন। জরুরি সেবার সঙ্গে যোগাযোগ করতে এই ডেমোর জন্য অপেক্ষা করবেন না।",
        hi: "तुरंत अपनी स्थानीय आपातकालीन सेवा को कॉल करें। सहायता के लिए इस डेमो की प्रतीक्षा न करें।",
      },
      {
        en: "Keep everyone away from standing water—water near sparking wiring can carry lethal current.",
        bn: "জমে থাকা পানি থেকে সবাইকে দূরে রাখুন—বৈদ্যুতিক স্পার্কের কাছে পানি মারাত্মক বিপজ্জনক।",
        hi: "सभी को रुके हुए पानी से दूर रखें—स्पार्किंग वाले तारों के पास पानी में जानलेवा करंट हो सकता है।",
      },
      {
        en: "Move elderly relatives and children to the highest dry room and lower phone screen brightness to preserve remaining 8% battery.",
        bn: "বয়স্ক ও শিশুদের সবচেয়ে উঁচু শুকনো ঘরে নিন এবং ব্যাটারি বাঁচাতে ফোনের ব্রাইটনেস কমিয়ে দিন।",
        hi: "बुज़ुर्गों और बच्चों को सबसे ऊपरी सूखे कमरे में ले जाएँ तथा बैटरी बचाने के लिए स्क्रीन की ब्राइटनेस कम करें।",
      },
    ],
    doNotDo: [
      {
        en: "Do NOT step into floodwater to touch or turn off a wet or submerged electrical panel.",
        bn: "পানিতে দাঁড়িয়ে ভেজা বা ডুবে যাওয়া বৈদ্যুতিক সুইচবোর্ড কখনোই স্পর্শ করবেন না।",
        hi: "पानी में खड़े होकर गीले या डूबे हुए बिजली पैनल को बिल्कुल न छुएँ।",
      },
      {
        en: "Do not use metal poles or wet sticks near sparking wires.",
        bn: "স্পার্ক করা তারের কাছে ধাতব রড বা ভেজা লাঠি ব্যবহার করবেন না।",
        hi: "स्पार्क करते तारों के पास धातु की छड़ या गीली लकड़ी का उपयोग न करें।",
      },
    ],
  },
  {
    id: "emg-heat-dizzy-mixed",
    title: {
      en: "Heat Dizziness at Transit Stop (Mixed Message)",
      bn: "গরমে বাসস্ট্যান্ডে মাথা ঘোরা (মিশ্র বার্তা)",
      hi: "गर्मी में बस स्टॉप पर चक्कर आना (मिश्रित संदेश)",
    },
    inputLanguageLabel: {
      en: "Multilingual (Fictional Sample)",
      bn: "মিশ্র ভাষা (কাল্পনিক নমুনা)",
      hi: "बहुभाषी (काल्पनिक नमूना)",
    },
    rawMessage:
      "Chacha suddenly dizzy hoye gese bus stand e, very hot today. He is awake and talking slowly, sweating a lot. Should I give ORS?",
    isFictionalSample: true,
    urgency: "urgent",
    confidence: "needs_verification",
    detectedSituation: {
      en: "Possible heat exhaustion or sudden blood pressure/blood sugar drop in hot weather.",
      bn: "প্রচণ্ড গরমে সম্ভাব্য হিট এগজশন অথবা হঠাৎ রক্তচাপ/সুগার কমে যাওয়া।",
      hi: "तेज़ गर्मी में संभावित हीट एग्ज़ॉशन या अचानक ब्लड प्रेशर / शुगर गिरना।",
    },
    locationClue: {
      en: "Unspecified bus stand (exact stop name not provided).",
      bn: "অনির্দিষ্ট বাসস্ট্যান্ড (সঠিক স্টপেজের নাম উল্লেখ নেই)।",
      hi: "अनिर्दिष्ट बस स्टॉप (सटीक स्टॉप का नाम नहीं दिया गया)।",
    },
    uncertaintyNotes: [
      {
        en: "Unclear if the person has diabetes, kidney disease, or heart conditions before giving fluids or ORS.",
        bn: "ব্যক্তির ডায়াবেটিস, কিডনি বা হৃদরোগ আছে কিনা তা অজানা—পানীয় দেওয়ার আগে সতর্কতা প্রয়োজন।",
        hi: "यह स्पष्ट नहीं है कि व्यक्ति को मधुमेह, किडनी या हृदय रोग है या नहीं—तरल देने से पहले सावधानी रखें।",
      },
      {
        en: "If confusion worsens, sweating stops, or fainting occurs, call your local emergency service immediately.",
        bn: "অসংলগ্নতা বাড়লে, ঘাম বন্ধ হলে বা অজ্ঞান হয়ে গেলে, অবিলম্বে স্থানীয় জরুরি সেবায় কল করুন।",
        hi: "यदि भ्रम बढ़े, पसीना बंद हो या बेहोशी आए, तो तुरंत अपनी स्थानीय आपातकालीन सेवा को कॉल करें।",
      },
    ],
    immediateSteps: [
      {
        en: "Move the person immediately into shade or a cool indoor area and seat or lay them down safely.",
        bn: "ব্যক্তিকে দ্রুত ছায়াযুক্ত বা ঠান্ডা স্থানে নিয়ে নিরাপদে বসান বা শুইয়ে দিন।",
        hi: "व्यक्ति को तुरंत छाया या ठंडी जगह पर ले जाकर सुरक्षित बैठाएँ या लिटाएँ।",
      },
      {
        en: "Cool the neck, forehead, and wrists using cool water cloths and fan gently.",
        bn: "ভেজা কাপড় দিয়ে ঘাড়, কপাল ও কব্জি মুছে দিন এবং বাতাস করুন।",
        hi: "ठंडे गीले कपड़े से गर्दन, माथे और कलाइयों को पोंछें और हल्की हवा करें।",
      },
      {
        en: "If fully alert and able to swallow comfortably, small sips of clean water or ORS can help; seek nearby clinic evaluation.",
        bn: "সম্পূর্ণ সচেতন ও ঢোক গিলতে সক্ষম হলে অল্প অল্প করে বিশুদ্ধ পানি বা স্যালাইন দিন এবং কাছের ক্লিনিকে দেখান।",
        hi: "यदि पूरी तरह होश में हैं और निगलने में सक्षम हैं, तो थोड़ा-थोड़ा साफ पानी या ORS दें और नजदीकी क्लिनिक दिखाएँ।",
      },
    ],
    doNotDo: [
      {
        en: "Do not force fluids if the person becomes drowsy, vomits, or cannot swallow safely.",
        bn: "তন্দ্রাচ্ছন্ন হলে বা বমি করলে জোর করে পানি বা স্যালাইন খাওয়াবেন না।",
        hi: "सुस्ती आने, उल्टी होने या निगलने में कठिनाई होने पर जबरदस्ती पानी या ORS न पिलाएँ।",
      },
      {
        en: "Do not leave them alone in direct sun.",
        bn: "রোদের মধ্যে ব্যক্তিকে একা ফেলে রাখবেন না।",
        hi: "उन्हें सीधी धूप में अकेला न छोड़ें।",
      },
    ],
  },
];
