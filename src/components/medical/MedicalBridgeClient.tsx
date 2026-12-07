"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Clock,
  FileText,
  FlaskConical,
  HelpCircle,
  ImagePlus,
  Pill,
  Stethoscope,
  Trash2,
  Utensils,
} from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageProvider";
import { ModuleHeader } from "@/components/shared/ModuleHeader";
import { SafetyDisclaimer } from "@/components/shared/SafetyDisclaimer";
import { MedicineReminderManager } from "@/components/medical/MedicineReminderManager";
import { UncertaintyBadge } from "@/components/shared/UncertaintyBadge";
import { VoiceInput } from "@/components/voice/VoiceInput";
import { VoiceOutput } from "@/components/voice/VoiceOutput";
import { MEDICAL_SAMPLES } from "@/data/medicalSamples";
import type {
  MedicalAnalyzeResponse,
  MedicalExtraction,
  MedicalTextField,
  MedicalTextFieldStatus,
  MedicalImageAnalyzeResponse,
  MedicalImageField,
  MedicalImageFieldStatus,
  MedicalImageExtraction,
} from "@/lib/ai/types";
import type { ConfidenceLevel, MedicalSample } from "@/types/bridge";

const CARD_ACCENT: Record<
  ConfidenceLevel,
  { border: string; left: string; badge: string }
> = {
  clear: {
    border: "border-blue-200",
    left: "border-l-4 border-l-blue-500",
    badge: "bg-blue-50",
  },
  needs_verification: {
    border: "border-amber-300",
    left: "border-l-4 border-l-amber-500",
    badge: "bg-amber-50",
  },
  uncertain: {
    border: "border-rose-300",
    left: "border-l-4 border-l-rose-600",
    badge: "bg-rose-50",
  },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isMedicalAnalyzeResponse(value: unknown): value is MedicalAnalyzeResponse {
  if (!isRecord(value) || value.module !== "medical" || !isRecord(value.data)) {
    return false;
  }

  if (value.mode === "demo") {
    return value.data.isFictionalSample === true && Array.isArray(value.data.medicines);
  }

  if (value.mode !== "live" || !Array.isArray(value.data.medicines)) return false;

  return value.data.medicines.every(
    (medicine) => {
      if (!isRecord(medicine)) return false;
      const sourceText = medicine.sourceText;
      if (typeof sourceText !== "string") return false;

      return (
        ["name", "strength", "dosageSchedule", "mealTiming", "duration"] as const
      ).every((field) => isMedicalTextField(medicine[field], sourceText));
    }
  );
}

function isMedicalTextField(
  value: unknown,
  sourceText: string
): value is MedicalTextField {
  if (
    !isRecord(value) ||
    Object.keys(value).length !== 2 ||
    typeof value.value !== "string" ||
    /[\u0000-\u001f\u007f]/.test(value.value) ||
    !["readable", "uncertain", "unreadable", "not_present"].includes(
      String(value.status)
    )
  ) {
    return false;
  }

  if (value.status === "readable" || value.status === "uncertain") {
    return (
      value.value.trim().length > 0 &&
      value.value === value.value.trim() &&
      sourceText.includes(value.value)
    );
  }
  return value.value === "";
}

function isMedicalImageField(
  value: unknown,
  maximumLength = 500
): value is MedicalImageField {
  if (
    !isRecord(value) ||
    Object.keys(value).length !== 2 ||
    !("value" in value) ||
    !("status" in value) ||
    typeof value.value !== "string" ||
    value.value.length > maximumLength ||
    /[\u0000-\u001f\u007f]/.test(value.value) ||
    !["readable", "uncertain", "unreadable", "not_present"].includes(
      String(value.status)
    )
  ) {
    return false;
  }
  if (value.status === "readable" || value.status === "uncertain") {
    return value.value.trim().length > 0 && value.value === value.value.trim();
  }
  return value.value === "";
}

function isMedicalImageAnalyzeResponse(
  value: unknown
): value is MedicalImageAnalyzeResponse {
  if (
    !isRecord(value) ||
    value.mode !== "live" ||
    value.module !== "medical" ||
    value.inputType !== "image" ||
    typeof value.notice !== "string" ||
    !["en", "bn", "hi"].includes(String(value.language)) ||
    !isRecord(value.data) ||
    Object.keys(value.data).length !== 2 ||
    !isMedicalImageField(value.data.extractedText, 5_000) ||
    !Array.isArray(value.data.medicines) ||
    value.data.medicines.length > 20
  ) {
    return false;
  }

  const fields = [
    "name",
    "strength",
    "prescribedDose",
    "frequency",
    "timeSchedule",
    "mealTiming",
    "duration",
    "warnings",
  ];
  return value.data.medicines.every(
    (medicine) =>
      isRecord(medicine) &&
      Object.keys(medicine).length === fields.length &&
      fields.every((field) => isMedicalImageField(medicine[field]))
  );
}

const IMAGE_STATUS_CLASSES: Record<MedicalImageFieldStatus, string> = {
  readable: "border-emerald-200 bg-emerald-50 text-emerald-800",
  uncertain: "border-amber-300 bg-amber-50 text-amber-900",
  unreadable: "border-rose-200 bg-rose-50 text-rose-800",
  not_present: "border-slate-200 bg-slate-100 text-slate-700",
};

const TEXT_STATUS_CLASSES: Record<MedicalTextFieldStatus, string> = {
  readable: "border-emerald-200 bg-emerald-50 text-emerald-800",
  uncertain: "border-amber-300 bg-amber-50 text-amber-900",
  unreadable: "border-rose-200 bg-rose-50 text-rose-800",
  not_present: "border-slate-200 bg-slate-100 text-slate-700",
};

export function MedicalBridgeClient() {
  const { language, t, pick } = useLanguage();
  const [selectedId, setSelectedId] = useState<string>(MEDICAL_SAMPLES[0].id);
  const [rawText, setRawText] = useState<string>(MEDICAL_SAMPLES[0].rawInput);
  const [activeSample, setActiveSample] = useState<MedicalSample | null>(
    MEDICAL_SAMPLES[0]
  );
  const [liveResult, setLiveResult] = useState<MedicalExtraction | null>(null);
  const [liveImageResult, setLiveImageResult] = useState<MedicalImageExtraction | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);
  const [imageWasSubmitted, setImageWasSubmitted] = useState(false);
  const [imageValidationError, setImageValidationError] = useState<
    "type" | "size" | null
  >(null);
  const [isLoading, setIsLoading] = useState(false);
  const [statusKey, setStatusKey] = useState<"default" | "api" | "error">("default");
  const [statusNotice, setStatusNotice] = useState("");
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const imagePreviewUrlRef = useRef<string | null>(null);
  const submissionInProgressRef = useRef(false);
  const textAnalysisVersionRef = useRef(0);
  const imageAnalysisVersionRef = useRef(0);

  const spokenResultText = useMemo(() => {
    if (liveImageResult) {
      const fieldText = (field: MedicalImageField) =>
        field.value || t.medical.imageFieldStatus[field.status];
      const medicines = liveImageResult.medicines.map((medicine, index) =>
        [
          `${index + 1}. ${fieldText(medicine.name)}`,
          `${t.medical.fields.strength}: ${fieldText(medicine.strength)}`,
          `${t.medical.fields.prescribedDose}: ${fieldText(medicine.prescribedDose)}`,
          `${t.medical.fields.frequency}: ${fieldText(medicine.frequency)}`,
          `${t.medical.fields.timeSchedule}: ${fieldText(medicine.timeSchedule)}`,
          `${t.medical.fields.mealTiming}: ${fieldText(medicine.mealTiming)}`,
          `${t.medical.fields.duration}: ${fieldText(medicine.duration)}`,
          `${t.medical.fields.warnings}: ${fieldText(medicine.warnings)}`,
        ].join(". ")
      );
      return [
        statusNotice,
        `${t.medical.imageExtractedTextLabel}: ${fieldText(liveImageResult.extractedText)}`,
        ...medicines,
      ].join(". ");
    }

    if (liveResult) {
      if (liveResult.medicines.length === 0) {
        return `${statusNotice}. ${t.medical.noMedicinesFound}`;
      }

      const fieldText = (field: MedicalTextField) => {
        const status = t.medical.textFieldStatus[field.status];
        return field.value ? `${field.value} — ${status}` : status;
      };
      const medicines = liveResult.medicines.map((medicine, index) =>
        [
          `${index + 1}. ${fieldText(medicine.name)}`,
          `${t.medical.fields.strength}: ${fieldText(medicine.strength)}`,
          `${t.medical.fields.schedule}: ${fieldText(medicine.dosageSchedule)}`,
          `${t.medical.fields.mealTiming}: ${fieldText(medicine.mealTiming)}`,
          `${t.medical.fields.duration}: ${fieldText(medicine.duration)}`,
        ].join(". ")
      );

      return [statusNotice, ...medicines].join(". ");
    }

    if (activeSample) {
      const medicines = activeSample.medicines.map((medicine, index) => {
        const uncertainty =
          medicine.uncertaintyReason
            ? `${t.medical.fields.uncertaintyReason}: ${pick(medicine.uncertaintyReason)}`
            : "";

        return [
          `${index + 1}. ${medicine.brandName}`,
          `${t.medical.fields.strength}: ${medicine.strength}`,
          `${t.medical.fields.schedule}: ${pick(medicine.dosageSchedule)}`,
          `${t.medical.fields.mealTiming}: ${pick(medicine.mealTiming)}`,
          `${t.medical.fields.duration}: ${pick(medicine.duration)}`,
          uncertainty,
        ]
          .filter(Boolean)
          .join(". ");
      });

      return [
        t.medical.demoNote,
        ...medicines,
        ...activeSample.unclearSegments.map((item) => pick(item)),
      ].join(". ");
    }

    return "";
  }, [activeSample, liveImageResult, liveResult, pick, statusNotice, t]);

  useEffect(() => {
    return () => {
      if (imagePreviewUrlRef.current) {
        URL.revokeObjectURL(imagePreviewUrlRef.current);
      }
    };
  }, []);

  const handleRawTextChange = (value: string) => {
    if (value === rawText) return;
    textAnalysisVersionRef.current += 1;
    setRawText(value);
    setSelectedId("");
    setActiveSample(null);
    setLiveResult(null);
    if (!liveImageResult) {
      setStatusKey("default");
      setStatusNotice("");
    }
  };

  const handleSelectSample = (sample: MedicalSample) => {
    textAnalysisVersionRef.current += 1;
    handleRemoveImage();
    setSelectedId(sample.id);
    setRawText(sample.rawInput);
    setActiveSample(sample);
    setLiveResult(null);
    setLiveImageResult(null);
    setStatusKey("default");
    setStatusNotice("");
  };

  const handleClearResults = () => {
    textAnalysisVersionRef.current += 1;
    setSelectedId("");
    setRawText("");
    setActiveSample(null);
    setLiveResult(null);
    setLiveImageResult(null);
    handleRemoveImage();
    setStatusKey("default");
    setStatusNotice("");
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    setImageValidationError(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      handleRemoveImage();
      setImageValidationError("type");
      return;
    }
    if (file.size === 0 || file.size > 5 * 1024 * 1024) {
      handleRemoveImage();
      setImageValidationError("size");
      return;
    }
    imageAnalysisVersionRef.current += 1;
    textAnalysisVersionRef.current += 1;
    if (imagePreviewUrlRef.current) URL.revokeObjectURL(imagePreviewUrlRef.current);
    const previewUrl = URL.createObjectURL(file);
    imagePreviewUrlRef.current = previewUrl;
    setImageFile(file);
    setImagePreviewUrl(previewUrl);
    setImageName(file.name);
    setImageWasSubmitted(false);
    setSelectedId("");
    setRawText("");
    setActiveSample(null);
    setLiveResult(null);
    setLiveImageResult(null);
    setStatusKey("default");
    setStatusNotice("");
  };

  const handleRemoveImage = () => {
    imageAnalysisVersionRef.current += 1;
    const hadImageContext = imageFile !== null || liveImageResult !== null;
    if (imagePreviewUrlRef.current) {
      URL.revokeObjectURL(imagePreviewUrlRef.current);
      imagePreviewUrlRef.current = null;
    }
    if (imageInputRef.current) imageInputRef.current.value = "";
    setImageFile(null);
    setImagePreviewUrl(null);
    setImageName(null);
    setImageWasSubmitted(false);
    setImageValidationError(null);
    if (liveImageResult) setLiveImageResult(null);
    if (hadImageContext && !liveResult) {
      setStatusKey("default");
      setStatusNotice("");
    }
  };

  const handleAnalyze = async () => {
    if (submissionInProgressRef.current || imageValidationError) return;
    submissionInProgressRef.current = true;
    const selectedImage = imageFile;
    const analysisVersion = selectedImage
      ? imageAnalysisVersionRef.current
      : textAnalysisVersionRef.current;
    setIsLoading(true);
    setActiveSample(null);
    setLiveResult(null);
    setLiveImageResult(null);
    setStatusKey("default");
    setStatusNotice("");
    try {
      let res: Response;
      if (selectedImage) {
        setImageWasSubmitted(true);
        const formData = new FormData();
        formData.append("image", selectedImage, "prescription-image");
        formData.append("language", language);
        res = await fetch("/api/medical", { method: "POST", body: formData });
      } else {
        res = await fetch("/api/medical", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sampleId: selectedId,
            rawText,
            language,
          }),
        });
      }

      const payload: unknown = await res.json();
      if (
        analysisVersion !==
        (selectedImage
          ? imageAnalysisVersionRef.current
          : textAnalysisVersionRef.current)
      ) {
        return;
      }
      if (!res.ok) {
        if (selectedImage) {
          const errorCode = isRecord(payload) ? payload.error : null;
          const errorLabels: Record<string, keyof typeof t.medical.imageErrors> = {
            invalidImageRequest: "invalidRequest",
            missingImage: "missingImage",
            unsupportedImageType: "unsupportedType",
            imageTooLarge: "tooLarge",
            invalidImage: "invalidImage",
            imageAnalysisUnavailableInDemo: "demoUnavailable",
            imageAnalysisUnavailable: "unavailable",
            imageAnalysisFailed: "analysisFailed",
          };
          const errorKey =
            typeof errorCode === "string" ? errorLabels[errorCode] : undefined;
          setStatusNotice(
            errorKey ? t.medical.imageErrors[errorKey] : t.medical.imageErrors.analysisFailed
          );
        }
        setStatusKey("error");
        return;
      }

      let successNotice: string;
      if (selectedImage) {
        if (!isMedicalImageAnalyzeResponse(payload)) {
          throw new Error("Invalid image analysis response");
        }
        setLiveImageResult(payload.data);
        successNotice = payload.notice;
      } else {
        if (!isMedicalAnalyzeResponse(payload)) {
          throw new Error("Invalid Medical Bridge response");
        }
        if (payload.mode === "demo") {
          if (payload.data.rawInput !== rawText) {
            setStatusNotice(t.medical.analysisFailed);
            setStatusKey("error");
            return;
          }
          setActiveSample(payload.data);
        } else {
          setLiveResult(payload.data);
        }
        successNotice = payload.notice;
      }

      setStatusNotice(successNotice);
      setStatusKey("api");
    } catch {
      if (
        analysisVersion !==
        (selectedImage
          ? imageAnalysisVersionRef.current
          : textAnalysisVersionRef.current)
      ) {
        return;
      }
      setActiveSample(null);
      setLiveResult(null);
      setLiveImageResult(null);
      if (selectedImage) setStatusNotice(t.medical.imageErrors.analysisFailed);
      setStatusKey("error");
    } finally {
      submissionInProgressRef.current = false;
      setIsLoading(false);
    }
  };

  const statusText =
    statusKey === "error"
      ? statusNotice || t.medical.analysisFailed
      : statusKey === "api"
        ? statusNotice
        : imageFile
          ? t.medical.imageInputNotice
          : t.medical.liveInputNotice;

  const renderTextField = (label: string, field: MedicalTextField) => (
    <div>
      <dt className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-ink-subtle">
        <span>{label}</span>
        <span
          className={`rounded-full border px-2 py-0.5 text-[10px] normal-case tracking-normal ${TEXT_STATUS_CLASSES[field.status]}`}
        >
          {t.medical.textFieldStatus[field.status]}
        </span>
      </dt>
      <dd className="mt-1 text-sm font-semibold text-ink">
        {field.value || t.medical.textFieldStatus[field.status]}
      </dd>
    </div>
  );

  const renderImageField = (label: string, field: MedicalImageField) => (
    <div className="rounded-xl border border-blue-100 bg-white p-3">
      <dt className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-ink-subtle">
        <span>{label}</span>
        <span
          className={`rounded-full border px-2 py-0.5 text-[10px] normal-case tracking-normal ${IMAGE_STATUS_CLASSES[field.status]}`}
        >
          {t.medical.imageFieldStatus[field.status]}
        </span>
      </dt>
      <dd className="mt-1 text-sm font-semibold text-ink">
        {field.value || t.medical.imageFieldStatus[field.status]}
      </dd>
    </div>
  );

  return (
    <div className="relative min-h-[calc(100vh-8rem)] overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-0 h-96 w-96 rounded-full bg-blue-300/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-32 h-96 w-96 rounded-full bg-cyan-300/25 blur-3xl"
      />
      <div className="relative mx-auto max-w-7xl space-y-7 px-4 py-8 sm:px-6 sm:py-10">
        <ModuleHeader
          title={t.medical.title}
          subtitle={t.medical.subtitle}
          icon={Stethoscope}
          accentClass=""
          gradientClass="from-blue-600 via-blue-500 to-cyan-500"
        />

      <SafetyDisclaimer
        title={t.medical.disclaimerTitle}
        body={t.medical.disclaimerBody}
        variant="amber"
      />

      <div className="grid gap-8 lg:grid-cols-12">
        {/* ── Left: Sample selector + upload + text ── */}
        <section className="space-y-5 lg:col-span-5">
          {/* Sample selector */}
          <div className="card-vibrant border border-blue-100 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-blue-500">
                {t.medical.sampleSelectorLabel}
              </h2>
              {activeSample ? (
                <button
                  type="button"
                  onClick={handleClearResults}
                  disabled={isLoading}
                  className="text-xs font-semibold text-ink-subtle transition hover:text-rose-600"
                >
                  {t.medical.clearResultsButton}
                </button>
              ) : null}
            </div>
            <div className="mt-3 flex flex-col gap-2.5">
              {MEDICAL_SAMPLES.map((sample) => {
                const isSelected = sample.id === selectedId;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSelectSample(sample)}
                    disabled={isLoading}
                    className={`w-full rounded-2xl border p-3.5 text-left transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      isSelected
                        ? "border-blue-500 bg-gradient-to-br from-blue-50 to-cyan-50 ring-1 ring-blue-400/30"
                        : "border-slate-200 bg-slate-50/50 hover:border-blue-300 hover:bg-blue-50/30"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-ink">{pick(sample.title)}</span>
                      <span className="shrink-0 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-800">
                        {t.demo.badge}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                      {pick(sample.patientContext)}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Upload area */}
            <div className="mt-6 space-y-2.5">
              <label htmlFor="rx-image-upload" className="text-sm font-bold text-ink">
                {t.medical.uploadTitle}
              </label>
              <label
                htmlFor="rx-image-upload"
                className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-200 bg-gradient-to-b from-blue-50/60 to-white p-6 text-center transition hover:border-blue-500 hover:bg-blue-50/50"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-md transition group-hover:scale-105">
                  <ImagePlus className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="mt-3 text-xs font-bold text-ink">{t.medical.uploadButtonText}</span>
                <span className="mt-1 text-xs leading-relaxed text-ink-muted">{t.medical.uploadHint}</span>
                <input
                  id="rx-image-upload"
                  ref={imageInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  disabled={isLoading}
                  className="sr-only"
                />
              </label>

              {imageValidationError ? (
                <p role="alert" className="text-xs font-semibold text-rose-700">
                  {imageValidationError === "type"
                    ? t.medical.imageTypeError
                    : t.medical.imageSizeError}
                </p>
              ) : null}

              {imagePreviewUrl ? (
                <div className="space-y-2.5 rounded-2xl border border-blue-200 bg-blue-50/40 p-3.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imagePreviewUrl}
                    alt={imageName ?? t.medical.uploadTitle}
                    className="max-h-48 w-full rounded-xl bg-white object-contain p-1"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-medium text-amber-800">
                      {imageWasSubmitted
                        ? t.medical.imageSubmittedNotice
                        : t.medical.uploadPreviewNotice}{" "}
                      ({imageName})
                    </p>
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      aria-label={t.medical.uploadClearText}
                      disabled={isLoading}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.medical.uploadClearText}</span>
                    </button>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Raw text */}
            <div className="mt-6 space-y-2">
              <label
                htmlFor="rx-raw-text"
                className="flex items-center gap-1.5 text-sm font-bold text-ink"
              >
                <FileText className="h-4 w-4 text-blue-500" aria-hidden="true" />
                <span>{t.medical.textInputLabel}</span>
              </label>
              <textarea
                id="rx-raw-text"
                rows={5}
                maxLength={10000}
                value={rawText}
                onChange={(e) => handleRawTextChange(e.target.value)}
                placeholder={t.medical.textInputPlaceholder}
                className="w-full rounded-2xl border border-blue-200 bg-white p-3.5 font-mono text-xs leading-relaxed text-ink focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-400/20"
              />

              <VoiceInput
                language={language}
                value={rawText}
                transcriptMode="append"
                onTranscript={handleRawTextChange}
                disabled={isLoading}
                accentClass="bg-medical-gradient"
              />
            </div>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={isLoading || imageValidationError !== null}
              className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-medical-gradient px-4 py-3 text-sm font-bold text-white shadow-md transition hover:opacity-90 hover:-translate-y-0.5 disabled:opacity-60"
            >
              <FlaskConical className="h-4 w-4" aria-hidden="true" />
              <span>
                {isLoading
                  ? imageFile
                    ? t.medical.analyzingImageButton
                    : t.medical.analyzingButton
                  : imageFile
                    ? t.medical.analyzeImageButton
                    : t.medical.analyzeButton}
              </span>
            </button>

            <p
              className={`mt-3 text-xs leading-relaxed ${
                statusKey === "error" ? "font-semibold text-rose-700" : "text-ink-subtle"
              }`}
            >
              {statusText}
            </p>
          </div>
        </section>

        {/* ── Right: Results or Empty State ── */}
        <section aria-live="polite" className="space-y-6 lg:col-span-7">
          {liveImageResult ? (
            <div className="space-y-5">
              <div className="card-vibrant border border-amber-300 bg-amber-50/60 p-5 sm:p-6">
                <h2 className="text-lg font-extrabold text-ink sm:text-xl">
                  {t.medical.imageResultHeading}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-amber-950">{statusNotice}</p>
                <div className="mt-4">
                  <VoiceOutput
                    language={language}
                    text={spokenResultText}
                    accentClass="bg-medical-gradient"
                  />
                </div>
              </div>

              <dl className="card-vibrant border border-blue-100 p-4 sm:p-5">
                {renderImageField(
                  t.medical.imageExtractedTextLabel,
                  liveImageResult.extractedText
                )}
              </dl>

              {liveImageResult.medicines.length === 0 ? (
                <div className="card-vibrant border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900">
                  {t.medical.noMedicinesFound}
                </div>
              ) : (
                <div className="space-y-4">
                  {liveImageResult.medicines.map((medicine, index) => (
                    <article
                      key={`${index}-${medicine.name.value || medicine.name.status}`}
                      className="card-vibrant border border-amber-300 border-l-4 border-l-amber-500 p-5 sm:p-6"
                    >
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-md">
                          <Pill className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                          <h3 className="text-lg font-extrabold text-ink">
                            {medicine.name.value ||
                              t.medical.imageFieldStatus[medicine.name.status]}
                          </h3>
                          <span
                            className={`mt-1 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${IMAGE_STATUS_CLASSES[medicine.name.status]}`}
                          >
                            {t.medical.imageFieldStatus[medicine.name.status]}
                          </span>
                        </div>
                      </div>

                      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                        {renderImageField(t.medical.fields.strength, medicine.strength)}
                        {renderImageField(
                          t.medical.fields.prescribedDose,
                          medicine.prescribedDose
                        )}
                        {renderImageField(t.medical.fields.frequency, medicine.frequency)}
                        {renderImageField(
                          t.medical.fields.timeSchedule,
                          medicine.timeSchedule
                        )}
                        {renderImageField(t.medical.fields.mealTiming, medicine.mealTiming)}
                        {renderImageField(t.medical.fields.duration, medicine.duration)}
                        {renderImageField(t.medical.fields.warnings, medicine.warnings)}
                      </dl>
                    </article>
                  ))}
                </div>
              )}
            </div>
          ) : liveResult ? (
            <div className="space-y-5">
              <div className="card-vibrant border border-amber-300 bg-amber-50/60 p-5 sm:p-6">
                <h2 className="text-lg font-extrabold text-ink sm:text-xl">
                  {t.medical.liveResultHeading}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-amber-950">{statusNotice}</p>
                <div className="mt-4">
                  <VoiceOutput
                    language={language}
                    text={spokenResultText}
                    accentClass="bg-medical-gradient"
                  />
                </div>
              </div>

              {liveResult.medicines.length === 0 ? (
                <div className="card-vibrant border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900">
                  {t.medical.noMedicinesFound}
                </div>
              ) : (
                <div className="space-y-4">
                  {liveResult.medicines.map((medicine, index) => (
                    <article
                      key={`${index}-${medicine.sourceText}`}
                      className="card-vibrant border border-amber-300 border-l-4 border-l-amber-500 p-5 sm:p-6"
                    >
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-md">
                          <Pill className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                          <h3 className="text-lg font-extrabold text-ink">
                            {medicine.name.value ||
                              t.medical.textFieldStatus[medicine.name.status]}
                          </h3>
                          <span
                            className={`mt-1 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${TEXT_STATUS_CLASSES[medicine.name.status]}`}
                          >
                            {t.medical.textFieldStatus[medicine.name.status]}
                          </span>
                        </div>
                      </div>

                      <dl className="mt-4 grid gap-3 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/40 to-cyan-50/30 p-4 sm:grid-cols-3">
                        {renderTextField(t.medical.fields.strength, medicine.strength)}
                        {renderTextField(
                          t.medical.fields.schedule,
                          medicine.dosageSchedule
                        )}
                        {renderTextField(t.medical.fields.mealTiming, medicine.mealTiming)}
                        {renderTextField(t.medical.fields.duration, medicine.duration)}
                      </dl>

                      <p className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-ink-muted">
                        <span className="font-bold">{t.medical.sourceTextLabel}: </span>
                        {medicine.sourceText}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          ) : !activeSample ? (
            <div className="card-vibrant flex flex-col items-center justify-center border border-dashed border-blue-200 bg-gradient-to-br from-blue-50/70 via-white to-cyan-50/70 p-10 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-medical-gradient text-white shadow-lg">
                <Stethoscope className="h-8 w-8" aria-hidden="true" />
              </div>
              <h2 className="mt-5 text-xl font-extrabold text-ink">
                {t.medical.structuredHeading}
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
                {t.medical.demoNote}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                {MEDICAL_SAMPLES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSelectSample(sample)}
                    className="rounded-xl border border-blue-200 bg-white px-4 py-2 text-xs font-bold text-blue-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-400 hover:bg-blue-50"
                  >
                    {pick(sample.title)}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Legend */}
              <div className="card-vibrant border border-blue-100 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-extrabold text-ink sm:text-xl">
                    {t.medical.structuredHeading}
                  </h2>
                  <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {pick(activeSample.sourceLabel)}
                  </span>
                </div>
                <div className="mt-3">
                  <VoiceOutput
                    language={language}
                    text={spokenResultText}
                    accentClass="bg-medical-gradient"
                  />
                </div>
                <div className="mt-3 border-t border-slate-100 pt-3">
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-ink-subtle">
                    {t.medical.legendTitle}
                  </p>
                  <div className="grid gap-2 sm:grid-cols-3">
                    <UncertaintyBadge level="clear" showDescription />
                    <UncertaintyBadge level="needs_verification" showDescription />
                    <UncertaintyBadge level="uncertain" showDescription />
                  </div>
                </div>
              </div>

              {/* Medicine cards */}
              <div className="space-y-4">
                {activeSample.medicines.map((med) => {
                  const accent = CARD_ACCENT[med.confidence];
                  return (
                    <article
                      key={med.id}
                      className={`card-vibrant border ${accent.border} ${accent.left} p-5 sm:p-6`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-md">
                            <Pill className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <div>
                            <h3 className="text-lg font-extrabold text-ink">{med.brandName}</h3>
                            <p className="text-xs font-medium text-ink-muted">
                              {t.medical.fields.generic}: {pick(med.genericName)}
                            </p>
                          </div>
                        </div>
                        <UncertaintyBadge level={med.confidence} />
                      </div>

                      <dl className="mt-4 grid gap-3 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/40 to-cyan-50/30 p-4 sm:grid-cols-3">
                        <div>
                          <dt className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-ink-subtle">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {t.medical.fields.schedule}
                          </dt>
                          <dd className="mt-1 text-sm font-semibold text-ink">{pick(med.dosageSchedule)}</dd>
                        </div>
                        <div>
                          <dt className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-ink-subtle">
                            <Utensils className="h-3 w-3" aria-hidden="true" />
                            {t.medical.fields.mealTiming}
                          </dt>
                          <dd className="mt-1 text-sm font-semibold text-ink">{pick(med.mealTiming)}</dd>
                        </div>
                        <div>
                          <dt className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle">
                            {t.medical.fields.duration}
                          </dt>
                          <dd className="mt-1 text-sm font-semibold text-ink">{pick(med.duration)}</dd>
                        </div>
                      </dl>

                      <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                        <span className="font-semibold text-ink">{t.medical.fields.purpose}: </span>
                        {pick(med.purposeNote)}
                      </p>

                      {med.uncertaintyReason ? (
                        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
                          <span className="font-bold">{t.medical.fields.uncertaintyReason}: </span>
                          {pick(med.uncertaintyReason)}
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </div>

              {/* Unclear + Questions */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50 to-orange-50 p-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-rose-900">
                    <AlertTriangle className="h-4 w-4 text-rose-600" aria-hidden="true" />
                    <h3>{t.medical.unclearHeading}</h3>
                  </div>
                  <ul className="mt-3 space-y-2 text-sm text-rose-900/90">
                    {activeSample.unclearSegments.map((item) => (
                      <li key={item.en} className="flex items-start gap-2">
                        <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                        <span>{pick(item)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-cyan-50 p-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-blue-900">
                    <HelpCircle className="h-4 w-4 text-blue-600" aria-hidden="true" />
                    <h3>{t.medical.pharmacistHeading}</h3>
                  </div>
                  <ul className="mt-3 space-y-2 text-sm text-blue-900">
                    {activeSample.pharmacistQuestions.map((q) => (
                      <li key={q.en} className="flex items-start gap-2">
                        <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                        <span>{pick(q)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
      <MedicineReminderManager />
    </div>
    </div>
  );
}
