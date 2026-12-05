import type { MedicalSample } from "@/types/bridge";

export const MEDICAL_SAMPLES: MedicalSample[] = [
  {
    id: "rx-fever-gastric",
    title: {
      en: "Outpatient Fever & Gastric Note (Fictional Sample 1)",
      bn: "বহির্বিভাগের জ্বর ও গ্যাস্ট্রিকের নোট (কাল্পনিক নমুনা ১)",
      hi: "बाह्य रोगी बुखार व गैस्ट्रिक नोट (काल्पनिक नमूना 1)",
    },
    sourceLabel: {
      en: "Fictional Handwritten Clinic Slip",
      bn: "কাল্পনিক হাতের লেখা ক্লিনিক স্লিপ",
      hi: "काल्पनिक हस्तलिखित क्लिनिक पर्ची",
    },
    rawInput: `Rx (Fictional Demo Sample)
1. Tab. Napa 500 mg — 1+0+1 (After meal) x 5 days
2. Cap. Seclo 20 mg — 1+0+0 (30 min before breakfast) x [smudged: 14? 21?] days
3. Tab. [Illegible: "Az... / Am..."] 500 mg — [unclear: 1 tab daily?]
Advice: Plenty of fluids. Review if fever > 3 days.`,
    patientContext: {
      en: "Adult outpatient visit note with one clear medicine, one smudged duration, and one illegible line.",
      bn: "প্রাপ্তবয়স্ক রোগীর নোট—একটি ওষুধ স্পষ্ট, একটির মেয়াদ ঝাপসা এবং একটি লাইন অস্পষ্ট।",
      hi: "वयस्क रोगी का नोट—एक दवा स्पष्ट, एक की अवधि धुंधली और एक पंक्ति अपठनीय।",
    },
    isFictionalSample: true,
    medicines: [
      {
        id: "med-napa",
        brandName: "Tab. Napa 500 mg",
        genericName: {
          en: "Paracetamol (Acetaminophen) — verify label",
          bn: "প্যারাসিটামল (লেবেল দেখে নিশ্চিত হোন)",
          hi: "पैरासिटामोल (दवा के रैपर से पुष्टि करें)",
        },
        strength: "500 mg",
        dosageSchedule: {
          en: "1 tablet morning, 0 afternoon, 1 tablet night (1+0+1)",
          bn: "সকালে ১টি, দুপুরে ০, রাতে ১টি (১+০+১)",
          hi: "सुबह 1 गोली, दोपहर 0, रात 1 गोली (1+0+1)",
        },
        mealTiming: {
          en: "After meal",
          bn: "খাবারের পর",
          hi: "भोजन के बाद",
        },
        duration: {
          en: "5 days (stated in sample)",
          bn: "৫ দিন (নমুনায় উল্লেখিত)",
          hi: "5 दिन (नमूने में उल्लिखित)",
        },
        purposeNote: {
          en: "Commonly used for fever or mild pain; confirm exact indication with prescriber.",
          bn: "সাধারণত জ্বর বা হালকা ব্যথার জন্য ব্যবহৃত হয়; চিকিৎসকের নির্দেশ নিশ্চিত করুন।",
          hi: "आमतौर पर बुखार या हल्के दर्द में उपयोगी; सटीक उपयोग डॉक्टर से पुष्टि करें।",
        },
        confidence: "clear",
      },
      {
        id: "med-seclo",
        brandName: "Cap. Seclo 20 mg",
        genericName: {
          en: "Omeprazole — verify label",
          bn: "ওমিপ্রাজল (লেবেল দেখে নিশ্চিত হোন)",
          hi: "ओमेप्राज़ोल (रैपर से पुष्टि करें)",
        },
        strength: "20 mg",
        dosageSchedule: {
          en: "1 capsule every morning (1+0+0)",
          bn: "প্রতিদিন সকালে ১টি ক্যাপসুল (১+০+০)",
          hi: "रोज़ सुबह 1 कैप्सूल (1+0+0)",
        },
        mealTiming: {
          en: "30 minutes before breakfast",
          bn: "সকালের নাশতার ৩০ মিনিট আগে",
          hi: "सुबह के नाश्ते से 30 मिनट पहले",
        },
        duration: {
          en: "Smudged (14 vs 21 days unclear)",
          bn: "ঝাপসা লেখা (১৪ নাকি ২১ দিন স্পষ্ট নয়)",
          hi: "धुंधला लिखा (14 या 21 दिन स्पष्ट नहीं)",
        },
        purposeNote: {
          en: "Acid-reducing medicine; do not extend duration without confirming.",
          bn: "গ্যাস্ট্রিক বা অ্যাসিড কমানোর ওষুধ; মেয়াদ নিশ্চিত না হয়ে বাড়াবেন না।",
          hi: "गैस्ट्रिक एसिड कम करने की दवा; अवधि की पुष्टि किए बिना आगे न बढ़ाएँ।",
        },
        confidence: "needs_verification",
        uncertaintyReason: {
          en: "The number of days is partially smudged (14 vs 21). Ask the pharmacist or clinic before finishing.",
          bn: "দিনের সংখ্যাটি আংশিক ঝাপসা (১৪ নাকি ২১)। ওষুধ নেওয়ার আগে ফার্মাসিস্ট বা ক্লিনিকে যাচাই করুন।",
          hi: "दिनों की संख्या आंशिक रूप से धुंधली है (14 बनाम 21)। दवा लेने से पहले फार्मासिस्ट या क्लिनिक से पूछें।",
        },
      },
      {
        id: "med-illegible",
        brandName: 'Tab. [Illegible: "Az... / Am..."] 500 mg',
        genericName: {
          en: "Cannot be safely identified from handwriting",
          bn: "হাতের লেখা থেকে নিরাপদে শনাক্ত করা সম্ভব হয়নি",
          hi: "हस्तलेख से सुरक्षित रूप से पहचान संभव नहीं",
        },
        strength: "500 mg (unverified)",
        dosageSchedule: {
          en: "Unclear — never guess antibiotic or tablet schedules",
          bn: "অস্পষ্ট — অনুমান করে কখনোই ওষুধ বা অ্যান্টিবায়োটিক খাবেন না",
          hi: "अस्पष्ट — अनुमान लगाकर कभी दवा या एंटीबायोटिक न लें",
        },
        mealTiming: {
          en: "Not specified clearly",
          bn: "স্পষ্টভাবে উল্লেখ নেই",
          hi: "स्पष्ट रूप से दर्ज नहीं",
        },
        duration: {
          en: "Missing / illegible",
          bn: "অনুপস্থিত / অস্পষ্ট",
          hi: "अनुपस्थित / अपठनीय",
        },
        purposeNote: {
          en: "SETU refuses to guess illegible medication names to prevent harmful substitution.",
          bn: "ক্ষতিকর ভুল এড়াতে সেতু অস্পষ্ট ওষুধের নাম অনুমান করে না।",
          hi: "हानिकारक गलत दवा से बचने के लिए सेतु अपठनीय नाम का अनुमान नहीं लगाता।",
        },
        confidence: "uncertain",
        uncertaintyReason: {
          en: "Handwriting could match multiple different medicines. Only the prescribing doctor or dispensing pharmacist should confirm.",
          bn: "এই অস্পষ্ট লেখাটি একাধিক ভিন্ন ওষুধের সাথে মিলতে পারে। কেবল চিকিৎসক বা ফার্মাসিস্টই এটি নিশ্চিত করতে পারবেন।",
          hi: "यह लिखावट कई अलग-अलग दवाओं से मेल खा सकती है। केवल डॉक्टर या फार्मासिस्ट ही इसकी पुष्टि कर सकते हैं।",
        },
      },
    ],
    unclearSegments: [
      {
        en: 'Line 3 ("Az... / Am...") is illegible and missing a confirmed duration.',
        bn: '৩ নম্বর লাইনের ("Az... / Am...") নাম ও খাওয়ার মেয়াদ অস্পষ্ট।',
        hi: 'पंक्ति 3 ("Az... / Am...") अपठनीय है और इसकी अवधि भी दर्ज नहीं है।',
      },
      {
        en: "Line 2 duration digit is smudged (could be 14 or 21 days).",
        bn: "২ নম্বর লাইনের দিনের সংখ্যা ঝাপসা (১৪ বা ২১ দিন হতে পারে)।",
        hi: "पंक्ति 2 के दिनों का अंक धुंधला है (14 या 21 दिन हो सकता है)।",
      },
    ],
    pharmacistQuestions: [
      {
        en: 'Could you please confirm the exact medicine name and schedule on Line 3 ("Az... / Am...") with the doctor?',
        bn: 'অনুগ্রহ করে চিকিৎসকের সাথে ৩ নম্বর লাইনের ("Az... / Am...") সঠিক ওষুধের নাম ও খাওয়ার নিয়ম নিশ্চিত করবেন?',
        hi: 'कृपया डॉक्टर से पंक्ति 3 ("Az... / Am...") की सटीक दवा का नाम और खुराक समय-सारणी की पुष्टि करें?',
      },
      {
        en: "Is Cap. Seclo prescribed for 14 days or 21 days?",
        bn: "ক্যাপসুল Seclo কি ১৪ দিনের জন্য নাকি ২১ দিনের জন্য দেওয়া হয়েছে?",
        hi: "क्या कैप्सूल Seclo 14 दिनों के लिए लिखा गया है या 21 दिनों के लिए?",
      },
    ],
  },
  {
    id: "rx-chronic-care",
    title: {
      en: "Chronic Care Follow-up (Fictional Sample 2)",
      bn: "দীর্ঘমেয়াদী ফলো-আপ নোট (কাল্পনিক নমুনা ২)",
      hi: "दीर्घकालिक देखभाल फ़ॉलो-अप (काल्पनिक नमूना 2)",
    },
    sourceLabel: {
      en: "Fictional Multilingual Patient Note",
      bn: "কাল্পনিক বহুভাষিক রোগীর নোট",
      hi: "काल्पनिक बहुभाषी रोगी नोट",
    },
    rawInput: `Follow-up Note (Fictional Demo Sample)
- Tab. Bizoran 5/20 — 0+0+1 (রাতের খাবারের পর / रात के भोजन के बाद) [Continue?]
- Tab. Comet 500 mg — 1+0+1 (খাবারের পর / भोजन के बाद)
- Inhaler [name cropped] — 2 puffs when short of breath? (check spacer use)`,
    patientContext: {
      en: "Mixed-language note with continuation uncertainty and a cropped inhaler name.",
      bn: "মিশ্র ভাষার নোট—চলমান মেয়াদ ও ইনহেলারের নাম অসম্পূর্ণ।",
      hi: "मिश्रित भाषा का नोट—दवा जारी रखने की अनिश्चितता और इनहेलर का नाम कटा हुआ।",
    },
    isFictionalSample: true,
    medicines: [
      {
        id: "med-bizoran",
        brandName: "Tab. Bizoran 5/20",
        genericName: {
          en: "Amlodipine + Olmesartan — verify exact strength on strip",
          bn: "অ্যামলোডিপিন + অলমেসার্টান (পাতার গায়ে মাত্রা মিলিয়ে নিন)",
          hi: "एम्लोडिपिन + ओल्मेसार्टन (पत्ते पर मात्रा की जांच करें)",
        },
        strength: "5 mg / 20 mg",
        dosageSchedule: {
          en: "0 morning, 0 afternoon, 1 night (0+0+1)",
          bn: "সকালে ০, দুপুরে ০, রাতে ১টি (০+০+১)",
          hi: "सुबह 0, दोपहर 0, रात 1 गोली (0+0+1)",
        },
        mealTiming: {
          en: "After dinner",
          bn: "রাতের খাবারের পর",
          hi: "रात के भोजन के बाद",
        },
        duration: {
          en: '"Continue?" marked with question mark — verify',
          bn: '"Continue?" প্রশ্নবোধক চিহ্নসহ লেখা — যাচাই প্রয়োজন',
          hi: '"Continue?" प्रश्नचिह्न के साथ लिखा है — सत्यापन आवश्यक',
        },
        purposeNote: {
          en: "Blood pressure medication; never change or stop without doctor review.",
          bn: "রক্তচাপের ওষুধ; চিকিৎসকের পরামর্শ ছাড়া পরিবর্তন বা বন্ধ করবেন না।",
          hi: "रक्तचाप की दवा; डॉक्टर की सलाह के बिना बदलें या बंद न करें।",
        },
        confidence: "needs_verification",
        uncertaintyReason: {
          en: 'Marked with "[Continue?]" — confirm whether this replaces a previous blood pressure tablet.',
          bn: '"[Continue?]" চিহ্ন থাকায় এটি আগের ওষুধের সাথে চলবে নাকি বদলাবে তা যাচাই করুন।',
          hi: '"[Continue?]" चिह्न होने के कारण पुष्टि करें कि क्या यह पिछली रक्तचाप की दवा के स्थान पर है।',
        },
      },
      {
        id: "med-comet",
        brandName: "Tab. Comet 500 mg",
        genericName: {
          en: "Metformin Hydrochloride — verify strip",
          bn: "মেটফর্মিন হাইড্রোক্লোরাইড (পাতা দেখে মিলিয়ে নিন)",
          hi: "मेटफॉर्मिन हाइड्रोक्लोराइड (पत्ते से मिलान करें)",
        },
        strength: "500 mg",
        dosageSchedule: {
          en: "1 tablet morning, 0 afternoon, 1 tablet night (1+0+1)",
          bn: "সকালে ১টি, দুপুরে ০, রাতে ১টি (১+০+১)",
          hi: "सुबह 1 गोली, दोपहर 0, रात 1 गोली (1+0+1)",
        },
        mealTiming: {
          en: "After meals",
          bn: "খাবারের পর",
          hi: "भोजन के बाद",
        },
        duration: {
          en: "Ongoing follow-up (confirm refill window)",
          bn: "চলমান ফলো-আপ (পরবর্তী চেকআপ পর্যন্ত যাচাই করুন)",
          hi: "नियमित फ़ॉलो-अप (अगली जांच तक अवधि पुष्टि करें)",
        },
        purposeNote: {
          en: "Blood sugar management tablet; monitor meals and follow-up labs as advised by doctor.",
          bn: "রক্তের শর্করা নিয়ন্ত্রণের ওষুধ; চিকিৎসকের পরামর্শমতো পরীক্ষা করান।",
          hi: "ब्लड शुगर नियंत्रण की गोली; डॉक्टर के अनुसार जांच व आहार का पालन करें।",
        },
        confidence: "clear",
      },
      {
        id: "med-inhaler",
        brandName: "Inhaler [Name Cropped]",
        genericName: {
          en: "Device & active medication cropped from photo",
          bn: "ছবিতে ইনহেলারের নাম ও উপাদান কেটে গেছে",
          hi: "फ़ोटो में इनहेलर का नाम और औषधि कट गई है",
        },
        strength: "Unknown / Cropped",
        dosageSchedule: {
          en: "Mentioned as '2 puffs when short of breath?' — unconfirmed",
          bn: "'শ্বাসকষ্ট হলে ২ পাফ?' লেখা আছে — যাচাই ছাড়া নিশ্চিত নয়",
          hi: "'सांस फूलने पर 2 पफ?' लिखा है — सत्यापन के बिना अनिश्चित",
        },
        mealTiming: {
          en: "Not applicable / verify spacer & rinsing instructions",
          bn: "স্পেসার ব্যবহার ও কুলি করার নিয়ম ফার্মাসিস্টের থেকে জেনে নিন",
          hi: "स्पेसर उपयोग व कुल्ला करने के निर्देश फार्मासिस्ट से जानें",
        },
        duration: {
          en: "Unverified",
          bn: "অযাচাইকৃত",
          hi: "असत्यापित",
        },
        purposeNote: {
          en: "Different inhalers (reliever vs controller) have completely different emergency rules.",
          bn: "রিলিভার এবং কন্ট্রোলার ইনহেলারের ব্যবহারবিধি সম্পূর্ণ ভিন্ন; সঠিক নাম জানা জরুরি।",
          hi: "रिलीवर और कंट्रोलर इनहेलर के नियम बिल्कुल अलग होते हैं; सटीक नाम जानना आवश्यक है।",
        },
        confidence: "uncertain",
        uncertaintyReason: {
          en: "The inhaler name is missing/cropped. Re-capture full prescription page or verify with pharmacy.",
          bn: "ইনহেলারের নাম ছবিতে নেই। পুরো প্রেসক্রিপশনের ছবি তুলুন বা ফার্মেসিতে দেখান।",
          hi: "इनहेलर का नाम कटा हुआ है। पूरे पर्चे की स्पष्ट फ़ोटो लें या फ़ार्मेसी से पूछें।",
        },
      },
    ],
    unclearSegments: [
      {
        en: "Inhaler brand/ingredient is cropped out of the sample note.",
        bn: "নমুনা নোটে ইনহেলারের নাম কেটে গেছে।",
        hi: "नमूना नोट से इनहेलर का नाम और घटक कट गया है।",
      },
      {
        en: 'Bizoran has "[Continue?]" — unclear if previous medication was stopped.',
        bn: 'Bizoran-এ "[Continue?]" লেখা থাকায় আগের ওষুধ বন্ধ হয়েছে কিনা স্পষ্ট নয়।',
        hi: 'Bizoran पर "[Continue?]" लिखा है—यह स्पष्ट नहीं कि पिछली दवा बंद की गई या नहीं।',
      },
    ],
    pharmacistQuestions: [
      {
        en: "Which exact inhaler is prescribed here (reliever vs daily preventer), and do I need a spacer?",
        bn: "এখানে কোন ইনহেলার দেওয়া হয়েছে (তাৎক্ষণিক রিলিভার নাকি নিয়মিত ব্যবহারের), এবং স্পেসার লাগবে কিনা?",
        hi: "यहाँ कौन-सा इनहेलर लिखा गया है (तत्काल रिलीवर या दैनिक प्रीवेंटर), और क्या स्पेसर आवश्यक है?",
      },
      {
        en: "Should Bizoran 5/20 continue alongside existing medications?",
        bn: "Bizoran 5/20 কি আগের ওষুধের সাথেই চলবে?",
        hi: "क्या Bizoran 5/20 को पहले से चल रही दवाओं के साथ जारी रखना है?",
      },
    ],
  },
];
