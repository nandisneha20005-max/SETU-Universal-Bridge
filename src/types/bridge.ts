export type Language = "en" | "bn" | "hi";

export interface LocalizedText {
  en: string;
  bn: string;
  hi: string;
}

/** Backwards-compatible alias for trilingual localized copy. */
export type BilingualText = LocalizedText;

/**
 * Explicit epistemic status for every extracted or generated item.
 * Prevents presenting uncertain or incomplete information as guaranteed fact.
 */
export type ConfidenceLevel = "clear" | "needs_verification" | "uncertain";

export interface MedicineCard {
  id: string;
  brandName: string;
  genericName: LocalizedText;
  strength: string;
  dosageSchedule: LocalizedText;
  mealTiming: LocalizedText;
  duration: LocalizedText;
  purposeNote: LocalizedText;
  confidence: ConfidenceLevel;
  uncertaintyReason?: LocalizedText;
}

export interface MedicalSample {
  id: string;
  title: LocalizedText;
  sourceLabel: LocalizedText;
  rawInput: string;
  patientContext: LocalizedText;
  isFictionalSample: true;
  medicines: MedicineCard[];
  unclearSegments: LocalizedText[];
  pharmacistQuestions: LocalizedText[];
}

export type UrgencyLevel = "critical" | "urgent" | "moderate";
export type EmergencyJurisdiction = "unknown" | "IN" | "BD";

export interface EmergencySample {
  id: string;
  title: LocalizedText;
  inputLanguageLabel: LocalizedText;
  rawMessage: string;
  isFictionalSample: true;
  urgency: UrgencyLevel;
  confidence: ConfidenceLevel;
  detectedSituation: LocalizedText;
  locationClue: LocalizedText;
  uncertaintyNotes: LocalizedText[];
  immediateSteps: LocalizedText[];
  doNotDo: LocalizedText[];
}

export type AirQualityCategory =
  | "good"
  | "moderate"
  | "unhealthy_sensitive"
  | "unhealthy"
  | "very_unhealthy";

export interface DailyPrecautionItem {
  id: string;
  category: "hydration" | "respiratory" | "heat" | "commute" | "care";
  priority: "high" | "standard";
  title: LocalizedText;
  action: LocalizedText;
  confidence: ConfidenceLevel;
  note?: LocalizedText;
}

export interface DailyLifeSample {
  id: string;
  title: LocalizedText;
  locationLabel: LocalizedText;
  isFictionalSample: true;
  temperatureC: number;
  feelsLikeC: number;
  humidityPercent: number;
  aqiValue: number;
  aqiCategory: AirQualityCategory;
  weatherSummary: LocalizedText;
  reportedSymptoms: LocalizedText;
  confidence: ConfidenceLevel;
  uncertaintyNote: LocalizedText;
  precautions: DailyPrecautionItem[];
  seekCareTriggers: LocalizedText[];
}

export interface DailyLifeLocationOption {
  id: number;
  name: string;
  admin1: string | null;
  country: string;
  countryCode: string;
}

export interface DailyLifeCoordinates {
  latitude: number;
  longitude: number;
}

export type DailyLifeDataStatus = "available" | "stale" | "unavailable";

export interface DailyLifeLiveData {
  locationLabel: string;
  timezone: string | null;
  fetchedAt: string | null;
  weather: {
    status: DailyLifeDataStatus;
    time: string | null;
    utcOffsetSeconds: number | null;
    temperatureC: number | null;
    feelsLikeC: number | null;
    humidityPercent: number | null;
    windSpeedKmh: number | null;
    weatherCode: number | null;
    forecast: {
      date: string | null;
      weatherCode: number | null;
      maximumTemperatureC: number | null;
      minimumTemperatureC: number | null;
      precipitationProbabilityPercent: number | null;
    };
  };
  airQuality: {
    status: DailyLifeDataStatus;
    time: string | null;
    utcOffsetSeconds: number | null;
    europeanAqi: number | null;
    usAqi: number | null;
    pm25: number | null;
    pm10: number | null;
    carbonMonoxide: number | null;
    nitrogenDioxide: number | null;
    sulphurDioxide: number | null;
    ozone: number | null;
  };
}

export type DailyLifeGuidanceSignal =
  | "temperature"
  | "feelsLikeTemperature"
  | "humidity"
  | "weatherCondition"
  | "windSpeed"
  | "forecast"
  | "europeanAqi"
  | "usAqi"
  | "pm25"
  | "pm10"
  | "otherPollutants"
  | "reportedSymptoms";

export interface DailyLifeGuidance {
  summary: string;
  morning: string;
  afternoon: string;
  evening: string;
  outdoorActivity: string;
  temperaturePrecautions: string[];
  airQualityPrecautions: string[];
  symptomPrecautions: string[];
  seekMedicalCare: string[];
  dataExplanation: string;
  dataInfluences: DailyLifeGuidanceSignal[];
}

export type DailyLifeGuidanceDataState =
  | "complete"
  | "partial"
  | "stale"
  | "unavailable"
  | "demo";

export type DailyLifeGuidanceErrorCode =
  | "invalidRequest"
  | "liveUnavailableInDemo"
  | "geminiNotConfigured"
  | "providerUnavailable"
  | "malformedResponse"
  | "guidanceUnavailable";

export type DailyLifeErrorCode =
  | "invalidRequest"
  | "locationNotFound"
  | "providerUnavailable"
  | "dataUnavailable"
  | "liveUnavailableInDemo";

export type DailyLifeNoticeCode =
  | "demo"
  | "live"
  | "partial"
  | "chooseLocation";
