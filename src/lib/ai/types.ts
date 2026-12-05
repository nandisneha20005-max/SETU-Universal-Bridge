import type {
  DailyLifeSample,
  DailyLifeCoordinates,
  DailyLifeGuidance,
  DailyLifeGuidanceDataState,
  DailyLifeGuidanceErrorCode,
  DailyLifeGuidanceSignal,
  DailyLifeErrorCode,
  DailyLifeLiveData,
  DailyLifeLocationOption,
  EmergencyJurisdiction,
  EmergencySample,
  Language,
  MedicalSample,
  UrgencyLevel,
} from "@/types/bridge";

export type BridgeModule = "medical" | "emergency" | "daily-life";

export interface BridgeApiResponse<T> {
  mode: "demo" | "live";
  aiConfigured: boolean;
  module: BridgeModule;
  language: Language;
  data: T | null;
  notice: string;
}

export interface MedicalAnalyzeRequest {
  sampleId?: string;
  rawText?: string;
  language: Language;
}

export type MedicalTextFieldStatus =
  | "readable"
  | "uncertain"
  | "unreadable"
  | "not_present";

export interface MedicalTextField {
  value: string;
  status: MedicalTextFieldStatus;
}

export interface MedicalExtractedMedicine {
  sourceText: string;
  name: MedicalTextField;
  strength: MedicalTextField;
  dosageSchedule: MedicalTextField;
  mealTiming: MedicalTextField;
  duration: MedicalTextField;
}

export interface MedicalExtraction {
  medicines: MedicalExtractedMedicine[];
}

export type MedicalImageFieldStatus =
  | "readable"
  | "uncertain"
  | "unreadable"
  | "not_present";

export interface MedicalImageField {
  value: string;
  status: MedicalImageFieldStatus;
}

export interface MedicalImageMedicine {
  name: MedicalImageField;
  strength: MedicalImageField;
  prescribedDose: MedicalImageField;
  frequency: MedicalImageField;
  timeSchedule: MedicalImageField;
  mealTiming: MedicalImageField;
  duration: MedicalImageField;
  warnings: MedicalImageField;
}

export interface MedicalImageExtraction {
  extractedText: MedicalImageField;
  medicines: MedicalImageMedicine[];
}

export type MedicalAnalyzeResponse =
  | {
      mode: "demo";
      module: "medical";
      language: Language;
      data: MedicalSample;
      notice: string;
    }
  | {
      mode: "live";
      module: "medical";
      language: Language;
      data: MedicalExtraction;
      notice: string;
    };

export interface MedicalImageAnalyzeResponse {
  mode: "live";
  module: "medical";
  inputType: "image";
  language: Language;
  data: MedicalImageExtraction;
  notice: string;
}

export interface EmergencyAnalyzeRequest {
  sampleId?: string;
  message?: string;
  language: Language;
  jurisdiction: EmergencyJurisdiction;
}

export interface EmergencyAnalysis {
  situationSummary: string;
  urgency: UrgencyLevel;
  immediateSteps: string[];
  actionsToAvoid: string[];
  missingOrUncertainInformation: string[];
  responderMessage: string;
}

export interface DailyLifeAnalyzeRequest {
  sampleId?: string;
  location?: string;
  locationId?: number;
  coordinates?: DailyLifeCoordinates;
  language: Language;
}

export interface DailyLifeGuidanceRequest {
  data: DailyLifeLiveData;
  symptoms: string;
  language: Language;
}

export type DailyLifeGuidanceResponse =
  | {
      mode: "live";
      module: "daily-life";
      language: Language;
      data: DailyLifeGuidance;
      dataState: Exclude<DailyLifeGuidanceDataState, "demo">;
      notice: "aiGenerated";
    }
  | {
      mode: "error";
      module: "daily-life";
      data: null;
      errorCode: DailyLifeGuidanceErrorCode;
    };

export type { DailyLifeGuidance, DailyLifeGuidanceSignal };

export type EmergencyAnalyzeResponse =
  | {
      mode: "demo";
      module: "emergency";
      language: Language;
      data: EmergencySample;
      notice: string;
    }
  | {
      mode: "live";
      module: "emergency";
      language: Language;
      data: EmergencyAnalysis;
      notice: string;
    };
export type DailyLifeAnalyzeResponse =
  | {
      mode: "demo";
      module: "daily-life";
      data: DailyLifeSample;
      notice: "demo";
    }
  | {
      mode: "live";
      module: "daily-life";
      data: DailyLifeLiveData;
      notice: "live" | "partial";
    }
  | {
      mode: "live";
      module: "daily-life";
      data: null;
      notice: "chooseLocation";
      locationOptions: DailyLifeLocationOption[];
    }
  | {
      mode: "error";
      module: "daily-life";
      data: null;
      errorCode: DailyLifeErrorCode;
    };
