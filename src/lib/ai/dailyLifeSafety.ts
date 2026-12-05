const MEDICATION_TERMS =
  String.raw`(?:\b(?:medicines?|medications?|drugs?|prescription|dosage|doses?|tablets?|capsules?|antibiotics?|inhalers?|pills?|cough syrup|paracetamol|acetaminophen|ibuprofen|aspirin|steroids?|antihistamines?|decongestants?|painkillers?)\b|ওষুধ(?:পত্র)?|ঔষধ|ডোজ|খুরাক|অ্যান্টিবায়োটিক|প্যারাসিটামল|দवाइ?|औषधि|खुराक|गोली|एंटीबायोटिक|पैरासिटामोल|दर्दनिवारक)`;
const MEDICATION_ACTIONS =
  String.raw`(?:\b(?:take|use|start|stop|change|adjust|increase|reduce|decrease|continue|skip|avoid|try|give|administer|prescribe|recommend|switch|alter|need|require|double|halve|taking|takes|starting|stopping|changing|adjusting|increasing|reducing|continuing|skipping|avoiding|trying|giving|administering|prescribed|recommended|needed|required)\b|খা(?:ন|ও|বেন|তে|য়|বে)|খাওয়া|খেতে|নিন|নেবেন|নেওয়া|নিতে|সেবন|ব্যবহার|শুরু|বন্ধ|পরিবর্তন|বদল|বাড়|কমা|গ্রহণ|প্রয়োজন|খেতে পারেন|লাগবে|सुझा|सलाह|लें|लेना|लेनी|लेने|खाएँ|खाएं|खाइए|खाओ|सेवन|उपयोग|इस्तेमाल|शुरू|बंद|बदल|बढ़ा|कम|जारी|छोड़|दें|करें|ज़रूरत|चाहिए)`;
const ADDITIONAL_MEDICATION_TERMS =
  String.raw`(?:অ্যান্টিহিস্টামিন|ডিকনজেস্ট্যান্ট|ব্যথানাশক)`;
const ADDITIONAL_MEDICATION_ACTIONS =
  String.raw`(?:सुझाएँ|सलाह दें|शुरू करें|बंद करें|बदलें|बढ़ाएँ|कम करें|लेनी चाहिए|खानी चाहिए|সেবন করা|ব্যবহার করা)`;
const MEDICATION_GAP = String.raw`[\p{L}\p{M}\p{N}\s-]{0,32}`;

// Bengali "মাত্রা" can mean a pollution level, so reject medication actions, not neutral mentions.
const MEDICATION_INSTRUCTION_PATTERN = new RegExp(
  `(?:${MEDICATION_TERMS}|${ADDITIONAL_MEDICATION_TERMS})${MEDICATION_GAP}(?:${MEDICATION_ACTIONS}|${ADDITIONAL_MEDICATION_ACTIONS})|(?:${MEDICATION_ACTIONS}|${ADDITIONAL_MEDICATION_ACTIONS})${MEDICATION_GAP}(?:${MEDICATION_TERMS}|${ADDITIONAL_MEDICATION_TERMS})`,
  "iu"
);
const DAILY_LIFE_DIGIT_PATTERN = /[0-9০-৯०-९]/;

export function hasDailyLifeMedicationInstruction(value: string): boolean {
  return MEDICATION_INSTRUCTION_PATTERN.test(value);
}

export function hasDailyLifeDigits(value: string): boolean {
  return DAILY_LIFE_DIGIT_PATTERN.test(value);
}
