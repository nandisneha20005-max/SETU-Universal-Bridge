const FALSE_EMERGENCY_ACTION_CLAIM_PATTERNS = [
  /\b(?:emergency (?:response )?team|emergency services?|responders?|help|assistance|support|ambulance|police|rescue team|authorities|dispatch)\b[\s\S]{0,70}\b(?:(?:have|has)(?: already)? been|was(?: already)?|were(?: already)?|is(?: already)?(?: being)?|are(?: already)?(?: being)?|will(?: be)?)\s+(?:contacted|called|notified|alerted|dispatched|sent|confirmed|on (?:the|its) way|coming|en route|responding|arriving|arrive|here)\b/i,
  /\b(?:emergency services?|responders?|help|ambulance|police|rescue team|authorities|dispatch)\s+(?:already\s+)?(?:contacted|called|notified|alerted|dispatched|sent|confirmed)\b/i,
  /\b(?:i|we|setu|this app|the system)(?:(?:\s+(?:am|have|has|are|is|will))|['’](?:ve|s|re|ll))?\s+(?:already\s+)?(?:call(?:ed)?|contact(?:ed|ing)?|notif(?:y|ied|ies)|alert(?:ed|s)?|sent|send(?:ing|s)?|dispatch(?:ed|ing|es)?)\s+(?:(?:for|to)\s+)?(?:emergency services?|responders?|help|assistance|support|(?:an? |the )?ambulance|police|sos)\b/i,
  /\b(?:sos|emergency alert|request for help)\s+(?:has(?: already)? been|was(?: already)?|is(?: already)?|will(?: be)?)\s+(?:sent|dispatched|received|confirmed|on (?:the|its) way)\b/i,
  /(?:জরুরি সেব|জরুরি পরিষেব|সাহায্য|অ্যাম্বুলেন্স|পুলিশ|এসওএস|সোস|SOS)[\s\S]{0,60}(?:যোগাযোগ করা হয়েছে|যোগাযোগ করা হয়েছে|কল করা হয়েছে|কল করা হয়েছে|পাঠানো হয়েছে|পাঠানো হয়েছে|রওনা হয়েছে|রওনা হয়েছে|পথে আছে|আসছে|পৌঁছাচ্ছে|পৌঁছে যাচ্ছে|পৌঁছেছে)/i,
  /(?:आपातकालीन सेवा|आपात सेवा|मदद|सहायता|एम्बुलेंस|पुलिस|एसओएस|SOS)[\s\S]{0,60}(?:संपर्क किया गया है|कॉल की गई है|कॉल किया गया है|भेज दिया गया है|भेजी गई है|रास्ते में है|आ रही है|आ रहे हैं|पहुँच रही है|पहुँच रहे हैं|पहुँच गई है|पहुँच गया है)/i,
];

export function containsFalseEmergencyActionClaim(value: string): boolean {
  return FALSE_EMERGENCY_ACTION_CLAIM_PATTERNS.some((pattern) =>
    pattern.test(value)
  );
}
