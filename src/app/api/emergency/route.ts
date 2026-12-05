import { NextResponse } from "next/server";
import { EMERGENCY_SAMPLES } from "@/data/emergencySamples";
import { analyzeEmergencyText, getGeminiServerStatus } from "@/lib/ai/geminiClient";
import type { EmergencyAnalyzeRequest, EmergencyAnalyzeResponse } from "@/lib/ai/types";
import type { EmergencyJurisdiction, Language } from "@/types/bridge";

const MAX_REQUEST_BYTES = 48_000;
const MAX_MESSAGE_LENGTH = 10_000;

const DEMO_NOTICE: Record<Language, string> = {
  en: "Demo Mode active: returning a fictional emergency scenario. It does not know your location. Contact your local emergency service immediately; do not wait for this demo.",
  bn: "ডেমো মোড সক্রিয়: কাল্পনিক জরুরি পরিস্থিতি দেখানো হচ্ছে। এটি আপনার অবস্থান জানে না। এখনই স্থানীয় জরুরি সেবায় যোগাযোগ করুন; এই ডেমোর জন্য অপেক্ষা করবেন না।",
  hi: "डेमो मोड सक्रिय: काल्पनिक आपातकालीन स्थिति दिखाई जा रही है। यह आपका स्थान नहीं जानता। तुरंत अपनी स्थानीय आपातकालीन सेवा से संपर्क करें; इस डेमो की प्रतीक्षा न करें।",
};

const API_ERRORS: Record<
  Language,
  {
    invalidRequest: string;
    invalidLanguage: string;
    invalidJurisdiction: string;
    invalidMessage: string;
    messageTooLarge: string;
    messageRequired: string;
    invalidSample: string;
    demoSampleOnly: string;
    unavailable: string;
    analysisFailed: string;
  }
> = {
  en: {
    invalidRequest: "Invalid request.",
    invalidLanguage: "Select English, Bengali, or Hindi.",
    invalidJurisdiction: "Select a valid country or choose unknown.",
    invalidMessage: "Enter a valid emergency description.",
    messageTooLarge: "The emergency description is too long.",
    messageRequired: "Enter an emergency description to analyze.",
    invalidSample: "Select a valid fictional demo scenario.",
    demoSampleOnly: "Demo Mode only shows the provided fictional scenarios. Choose a sample; free-text analysis requires live mode.",
    unavailable: "Live emergency analysis is unavailable. Contact your local emergency service directly.",
    analysisFailed: "Emergency analysis failed. Contact your local emergency service directly; do not wait for SETU.",
  },
  bn: {
    invalidRequest: "অনুরোধটি সঠিক নয়।",
    invalidLanguage: "ইংরেজি, বাংলা বা হিন্দি নির্বাচন করুন।",
    invalidJurisdiction: "সঠিক দেশ নির্বাচন করুন অথবা অজানা বেছে নিন।",
    invalidMessage: "সঠিক জরুরি বিবরণ লিখুন।",
    messageTooLarge: "জরুরি বিবরণটি খুব বড়।",
    messageRequired: "বিশ্লেষণের জন্য জরুরি বিবরণ লিখুন।",
    invalidSample: "সঠিক কাল্পনিক ডেমো পরিস্থিতি নির্বাচন করুন।",
    demoSampleOnly: "ডেমো মোডে শুধু দেওয়া কাল্পনিক পরিস্থিতিগুলো দেখানো হয়। একটি নমুনা বেছে নিন; নিজের লেখা বিশ্লেষণে লাইভ মোড প্রয়োজন।",
    unavailable: "লাইভ জরুরি বিশ্লেষণ পাওয়া যাচ্ছে না। সরাসরি স্থানীয় জরুরি সেবায় যোগাযোগ করুন।",
    analysisFailed: "জরুরি বিশ্লেষণ ব্যর্থ হয়েছে। SETU-এর জন্য অপেক্ষা না করে স্থানীয় জরুরি সেবায় যোগাযোগ করুন।",
  },
  hi: {
    invalidRequest: "अनुरोध मान्य नहीं है।",
    invalidLanguage: "अंग्रेज़ी, बांग्ला या हिन्दी चुनें।",
    invalidJurisdiction: "मान्य देश चुनें या अज्ञात विकल्प चुनें।",
    invalidMessage: "मान्य आपातकालीन विवरण दर्ज करें।",
    messageTooLarge: "आपातकालीन विवरण बहुत लंबा है।",
    messageRequired: "विश्लेषण के लिए आपातकालीन विवरण दर्ज करें।",
    invalidSample: "मान्य काल्पनिक डेमो परिदृश्य चुनें।",
    demoSampleOnly: "डेमो मोड में केवल दिए गए काल्पनिक परिदृश्य दिखते हैं। कोई नमूना चुनें; अपने लिखे विवरण के विश्लेषण के लिए लाइव मोड आवश्यक है।",
    unavailable: "लाइव आपातकालीन विश्लेषण उपलब्ध नहीं है। सीधे अपनी स्थानीय आपातकालीन सेवा से संपर्क करें।",
    analysisFailed: "आपातकालीन विश्लेषण विफल हुआ। SETU की प्रतीक्षा न करें; अपनी स्थानीय आपातकालीन सेवा से संपर्क करें।",
  },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseLanguage(value: unknown): Language | null {
  if (value === "en" || value === "bn" || value === "hi") return value;
  return null;
}

function parseJurisdiction(value: unknown): EmergencyJurisdiction | null {
  if (value === "unknown" || value === "IN" || value === "BD") return value;
  return null;
}

function invalidRequest(status: number, error: string) {
  return NextResponse.json({ error }, { status });
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
    return invalidRequest(413, API_ERRORS.en.messageTooLarge);
  }

  let serializedBody: string;
  try {
    serializedBody = await request.text();
  } catch {
    return invalidRequest(400, API_ERRORS.en.invalidRequest);
  }

  if (new TextEncoder().encode(serializedBody).byteLength > MAX_REQUEST_BYTES) {
    return invalidRequest(413, API_ERRORS.en.messageTooLarge);
  }

  let body: unknown;
  try {
    body = JSON.parse(serializedBody);
  } catch {
    return invalidRequest(400, API_ERRORS.en.invalidRequest);
  }

  if (!isRecord(body)) return invalidRequest(400, API_ERRORS.en.invalidRequest);

  const language = parseLanguage(body.language);
  if (!language) return invalidRequest(400, API_ERRORS.en.invalidLanguage);
  const errors = API_ERRORS[language];
  if (body.jurisdiction === undefined) {
    return invalidRequest(400, errors.invalidJurisdiction);
  }
  const jurisdiction = parseJurisdiction(body.jurisdiction);
  if (!jurisdiction) return invalidRequest(400, errors.invalidJurisdiction);
  if (
    body.sampleId !== undefined &&
    (typeof body.sampleId !== "string" || body.sampleId.length > 100)
  ) {
    return invalidRequest(400, errors.invalidRequest);
  }
  if (body.message !== undefined && typeof body.message !== "string") {
    return invalidRequest(400, errors.invalidMessage);
  }
  if (typeof body.message === "string" && body.message.length > MAX_MESSAGE_LENGTH) {
    return invalidRequest(413, errors.messageTooLarge);
  }

  const status = getGeminiServerStatus();
  if (status.demoMode) {
    const requestBody = body as Partial<EmergencyAnalyzeRequest>;
    if (typeof requestBody.message === "string" && requestBody.message.trim().length === 0) {
      return invalidRequest(422, errors.messageRequired);
    }

    const matchedSample = requestBody.sampleId
      ? EMERGENCY_SAMPLES.find((sample) => sample.id === requestBody.sampleId)
      : undefined;
    if (requestBody.sampleId && !matchedSample) {
      return invalidRequest(400, errors.invalidSample);
    }
    if (!matchedSample) return invalidRequest(503, errors.demoSampleOnly);
    if (
      typeof requestBody.message === "string" &&
      requestBody.message.trim() !== matchedSample.rawMessage.trim()
    ) {
      return invalidRequest(503, errors.demoSampleOnly);
    }

    const response: EmergencyAnalyzeResponse = {
      mode: "demo",
      module: "emergency",
      language,
      data: matchedSample,
      notice: DEMO_NOTICE[language],
    };
    return NextResponse.json(response);
  }

  if (!status.liveInferenceEnabled) {
    return invalidRequest(503, errors.unavailable);
  }

  const requestBody = body as Partial<EmergencyAnalyzeRequest>;
  if (typeof requestBody.message !== "string" || requestBody.message.trim().length === 0) {
    return invalidRequest(422, errors.messageRequired);
  }

  try {
    const result = await analyzeEmergencyText(requestBody.message, language, jurisdiction);
    const response: EmergencyAnalyzeResponse = {
      mode: "live",
      module: "emergency",
      language,
      data: result.data,
      notice: result.notice,
    };
    return NextResponse.json(response);
  } catch {
    console.error("Emergency Gemini analysis failed");
    return invalidRequest(502, errors.analysisFailed);
  }
}
