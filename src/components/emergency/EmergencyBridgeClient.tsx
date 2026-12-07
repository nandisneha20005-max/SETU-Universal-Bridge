"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  FlaskConical,
  MapPin,
  PhoneCall,
  ShieldAlert,
} from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageProvider";
import { ModuleHeader } from "@/components/shared/ModuleHeader";
import { SafetyDisclaimer } from "@/components/shared/SafetyDisclaimer";
import { UncertaintyBadge } from "@/components/shared/UncertaintyBadge";
import { EmergencySosActions } from "@/components/emergency/EmergencySosActions";
import { VoiceInput } from "@/components/voice/VoiceInput";
import { VoiceOutput } from "@/components/voice/VoiceOutput";
import { EMERGENCY_SAMPLES } from "@/data/emergencySamples";
import { containsFalseEmergencyActionClaim } from "@/lib/ai/emergencyResponseSafety";
import { getEmergencyContactNumber } from "@/lib/emergencyContacts";
import type { EmergencyAnalysis, EmergencyAnalyzeResponse } from "@/lib/ai/types";
import type { EmergencySample, UrgencyLevel } from "@/types/bridge";

const URGENCY_STYLES: Record<UrgencyLevel, { pill: string; ring: string; label: string }> = {
  critical: {
    pill: "bg-emergency-gradient text-white",
    ring: "ring-rose-500",
    label: "text-rose-700",
  },
  urgent: {
    pill: "bg-gradient-to-r from-orange-500 to-amber-400 text-white",
    ring: "ring-orange-400",
    label: "text-orange-700",
  },
  moderate: {
    pill: "bg-gradient-to-r from-blue-600 to-indigo-600 text-white",
    ring: "ring-blue-400",
    label: "text-blue-700",
  },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isEmergencyAnalysis(value: unknown): value is EmergencyAnalysis {
  if (!(
    isRecord(value) &&
    typeof value.situationSummary === "string" &&
    (value.urgency === "critical" || value.urgency === "urgent" || value.urgency === "moderate") &&
    Array.isArray(value.immediateSteps) &&
    value.immediateSteps.every((item) => typeof item === "string") &&
    Array.isArray(value.actionsToAvoid) &&
    value.actionsToAvoid.every((item) => typeof item === "string") &&
    Array.isArray(value.missingOrUncertainInformation) &&
    value.missingOrUncertainInformation.every((item) => typeof item === "string") &&
    typeof value.responderMessage === "string"
  )) {
    return false;
  }

  return [
    value.situationSummary,
    ...value.immediateSteps,
    ...value.actionsToAvoid,
    ...value.missingOrUncertainInformation,
    value.responderMessage,
  ].every((item) => !containsFalseEmergencyActionClaim(item));
}

function isEmergencySample(value: unknown): value is EmergencySample {
  return (
    isRecord(value) &&
    value.isFictionalSample === true &&
    typeof value.urgency === "string" &&
    (value.urgency === "critical" || value.urgency === "urgent" || value.urgency === "moderate") &&
    isRecord(value.detectedSituation) &&
    isRecord(value.locationClue) &&
    Array.isArray(value.immediateSteps) &&
    Array.isArray(value.doNotDo) &&
    Array.isArray(value.uncertaintyNotes)
  );
}

export function EmergencyBridgeClient() {
  const { language, t, pick } = useLanguage();
  const [jurisdiction, setJurisdiction] = useState<"unknown" | "IN" | "BD">("unknown");
  const [selectedId, setSelectedId] = useState<string>(EMERGENCY_SAMPLES[0].id);
  const [messageInput, setMessageInput] = useState<string>(EMERGENCY_SAMPLES[0].rawMessage);
  const [activeSample, setActiveSample] = useState<EmergencySample | null>(
    EMERGENCY_SAMPLES[0]
  );
  const [analysis, setAnalysis] = useState<EmergencyAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [statusKey, setStatusKey] = useState<"default" | "api" | "error">("default");
  const [statusMessage, setStatusMessage] = useState("");
  const [analysisNotice, setAnalysisNotice] = useState("");
  const [isOnline, setIsOnline] = useState<boolean | null>(null);
  const analysisVersionRef = useRef(0);

  useEffect(() => {
    const updateOnlineStatus = () => setIsOnline(navigator.onLine);
    const requestWorkerStatus = () => {
      const controller = navigator.serviceWorker?.controller;
      if (!controller || typeof MessageChannel === "undefined") return;

      const channel = new MessageChannel();
      const timeout = window.setTimeout(() => channel.port1.close(), 1500);
      channel.port1.onmessage = (event: MessageEvent<{ state?: string }>) => {
        window.clearTimeout(timeout);
        if (event.data.state === "offline") setIsOnline(false);
        if (event.data.state === "online") setIsOnline(true);
        channel.port1.close();
      };
      controller.postMessage({ type: "SETU_GET_NETWORK_STATUS" }, [channel.port2]);
    };

    updateOnlineStatus();
    window.addEventListener("online", updateOnlineStatus);
    window.addEventListener("offline", updateOnlineStatus);
    navigator.serviceWorker?.addEventListener("controllerchange", requestWorkerStatus);
    requestWorkerStatus();
    return () => {
      window.removeEventListener("online", updateOnlineStatus);
      window.removeEventListener("offline", updateOnlineStatus);
      navigator.serviceWorker?.removeEventListener("controllerchange", requestWorkerStatus);
    };
  }, []);

  const handleMessageChange = (value: string) => {
    if (value === messageInput) return;
    analysisVersionRef.current += 1;
    setMessageInput(value);
    setSelectedId("");
    setActiveSample(null);
    setAnalysis(null);
    setStatusKey("default");
    setStatusMessage("");
    setAnalysisNotice("");
  };

  const handleSelectSample = (sample: EmergencySample) => {
    analysisVersionRef.current += 1;
    setSelectedId(sample.id);
    setMessageInput(sample.rawMessage);
    setActiveSample(sample);
    setAnalysis(null);
    setStatusKey("default");
    setStatusMessage("");
    setAnalysisNotice("");
  };

  const handleClearResults = () => {
    analysisVersionRef.current += 1;
    setSelectedId("");
    setMessageInput("");
    setActiveSample(null);
    setAnalysis(null);
    setStatusKey("default");
    setStatusMessage("");
    setAnalysisNotice("");
  };

  const handleAnalyzePreview = async () => {
    const analysisVersion = analysisVersionRef.current + 1;
    analysisVersionRef.current = analysisVersion;
    setIsLoading(true);
    setStatusKey("default");
    setStatusMessage("");
    setActiveSample(null);
    setAnalysis(null);
    setAnalysisNotice("");
    try {
      const res = await fetch("/api/emergency", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sampleId: selectedId || undefined,
          message: messageInput,
          language,
          jurisdiction,
        }),
      });

      const payload: unknown = await res.json().catch(() => null);
      if (analysisVersion !== analysisVersionRef.current) return;
      if (!res.ok) {
        const errorMessage =
          typeof payload === "object" &&
          payload !== null &&
          "error" in payload &&
          typeof payload.error === "string"
            ? payload.error
            : t.emergency.analysisFailed;
        setStatusMessage(errorMessage);
        setStatusKey("error");
        return;
      }

      if (!isRecord(payload) || payload.module !== "emergency" || typeof payload.notice !== "string") {
        throw new Error("Invalid Emergency API response");
      }

      const result = payload as EmergencyAnalyzeResponse;
      if (result.mode === "demo") {
        if (!isEmergencySample(result.data)) throw new Error("Invalid demo Emergency API response");
        setActiveSample(result.data);
        setAnalysis(null);
      } else if (result.mode === "live") {
        if (!isEmergencyAnalysis(result.data)) throw new Error("Invalid live Emergency API response");
        setActiveSample(null);
        setAnalysis(result.data);
      } else {
        throw new Error("Invalid Emergency API response mode");
      }
      setAnalysisNotice(result.notice);
      setStatusKey("api");
    } catch {
      if (analysisVersion === analysisVersionRef.current) {
        setStatusMessage(t.emergency.analysisFailed);
        setStatusKey("error");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const statusText =
    statusKey === "error"
      ? statusMessage || t.emergency.analysisFailed
      : statusKey === "api"
        ? analysisNotice
        : t.emergency.demoNote;

  const activeUrgency = analysis?.urgency ?? activeSample?.urgency ?? "moderate";
  const urgencyStyle = URGENCY_STYLES[activeUrgency];
  const jurisdictionInstruction =
    jurisdiction === "IN"
      ? t.emergency.indiaEmergencyInstruction
      : jurisdiction === "BD"
        ? t.emergency.bangladeshEmergencyInstruction
        : t.emergency.unknownCountryInstruction;
  const primaryEmergencyNumber = getEmergencyContactNumber(jurisdiction);
  const spokenEmergencyText = useMemo(() => {
    if (!activeSample && !analysis) return "";

    const immediateSteps = analysis
      ? analysis.immediateSteps
      : activeSample?.immediateSteps.map((step) => pick(step)) ?? [];
    const warnings = analysis
      ? analysis.actionsToAvoid
      : activeSample?.doNotDo.map((item) => pick(item)) ?? [];
    const uncertainty = analysis
      ? analysis.missingOrUncertainInformation
      : activeSample?.uncertaintyNotes.map((note) => pick(note)) ?? [];

    return [
      analysis ? t.emergency.aiNotVerifiedNotice : t.emergency.demoWarning,
      jurisdictionInstruction,
      t.emergency.urgencyLevels[activeUrgency],
      `${analysis ? t.emergency.aiSummaryLabel : t.emergency.situationLabel}: ${
        analysis ? analysis.situationSummary : pick(activeSample!.detectedSituation)
      }`,
      `${analysis ? t.emergency.aiImmediateStepsTitle : t.emergency.immediateStepsTitle}. ${immediateSteps.join(". ")}`,
      `${t.emergency.doNotDoTitle}. ${warnings.join(". ")}`,
      `${t.emergency.uncertainTitle}. ${uncertainty.join(". ")}`,
      analysis
        ? `${t.emergency.responderMessageLabel}: ${analysis.responderMessage}`
        : t.emergency.responderInstruction,
    ].join(". ");
  }, [activeSample, activeUrgency, analysis, jurisdictionInstruction, pick, t]);

  const activeSituation = analysis?.situationSummary ??
    (activeSample ? pick(activeSample.detectedSituation) : "");
  const activeLocation = activeSample ? pick(activeSample.locationClue) : null;
  const activeImmediateSteps = analysis?.immediateSteps ??
    activeSample?.immediateSteps.map((step) => pick(step)) ?? [];
  const activeActionsToAvoid = analysis?.actionsToAvoid ??
    activeSample?.doNotDo.map((item) => pick(item)) ?? [];
  const activeUncertainties = analysis?.missingOrUncertainInformation ??
    activeSample?.uncertaintyNotes.map((note) => pick(note)) ?? [];

  return (
    <div className="relative min-h-[calc(100vh-8rem)] overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-0 h-96 w-96 rounded-full bg-rose-300/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-32 h-96 w-96 rounded-full bg-orange-300/25 blur-3xl"
      />
      <div className="relative mx-auto max-w-7xl space-y-7 px-4 py-8 sm:px-6 sm:py-10">
        <ModuleHeader
          title={t.emergency.title}
          subtitle={t.emergency.subtitle}
          icon={ShieldAlert}
          accentClass=""
          gradientClass="from-red-600 via-rose-500 to-orange-500"
        />

      <SafetyDisclaimer
        title={t.emergency.disclaimerTitle}
        body={t.emergency.disclaimerBody}
        variant="crimson"
      />

      <p
        id="emergency-network-status"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={`mx-auto w-full max-w-7xl rounded-xl border px-4 py-3 text-sm leading-relaxed ${
          isOnline === false
            ? "border-amber-300 bg-amber-50 font-semibold text-amber-950"
            : "border-slate-200 bg-white/80 text-ink-muted"
        }`}
      >
        {isOnline === null
          ? t.pwa.connectionChecking
          : isOnline
            ? t.pwa.onlineNotice
            : t.pwa.offlineNotice}
      </p>

      <EmergencySosActions jurisdiction={jurisdiction} />

      <div className="grid gap-8 lg:grid-cols-12">
        {/* ── Left: Input + Helplines ── */}
        <section className="space-y-5 lg:col-span-5">
          <div className="card-vibrant border border-rose-200 p-5 sm:p-6">
            <label htmlFor="emergency-jurisdiction" className="text-sm font-bold text-ink">
              {t.emergency.countrySelectorLabel}
            </label>
            <select
              id="emergency-jurisdiction"
              value={jurisdiction}
              onChange={(event) => {
                const value = event.currentTarget.value;
                const nextJurisdiction =
                  value === "IN" || value === "BD" ? value : "unknown";
                analysisVersionRef.current += 1;
                setJurisdiction(nextJurisdiction);
                if (analysis) {
                  setAnalysis(null);
                  setAnalysisNotice("");
                  setStatusKey("default");
                }
              }}
              className="mt-2 min-h-[48px] w-full rounded-xl border border-rose-200 bg-white px-3 py-2 text-base text-ink focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-400/20"
            >
              <option value="unknown">{t.emergency.countryUnknownOption}</option>
              <option value="IN">{t.emergency.countryIndiaOption}</option>
              <option value="BD">{t.emergency.countryBangladeshOption}</option>
            </select>
            <p className="mt-2 text-xs leading-relaxed text-ink-muted">
              {t.emergency.countrySelectorHint}
            </p>
          </div>

          {/* Scenario selector */}
          <div className="card-vibrant border border-rose-100 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-rose-500">
                {t.emergency.sampleSelectorLabel}
              </h2>
              {activeSample ? (
                <button
                  type="button"
                  onClick={handleClearResults}
                  className="text-xs font-semibold text-ink-subtle transition hover:text-rose-600"
                >
                  {t.medical.uploadClearText}
                </button>
              ) : null}
            </div>
            <div className="mt-3 flex flex-col gap-2.5">
              {EMERGENCY_SAMPLES.map((sample) => {
                const isSelected = sample.id === selectedId;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSelectSample(sample)}
                    className={`w-full rounded-2xl border p-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 transition duration-150 ${
                      isSelected
                        ? "border-rose-500 bg-gradient-to-br from-rose-50 to-orange-50 ring-1 ring-rose-400/30"
                        : "border-slate-200 bg-slate-50/50 hover:border-rose-300 hover:bg-rose-50/30"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-ink">{pick(sample.title)}</span>
                      <span className="shrink-0 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-bold text-ink-muted">
                        {pick(sample.inputLanguageLabel)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 space-y-2">
              <label htmlFor="emergency-message-input" className="text-sm font-bold text-ink">
                {t.emergency.inputLabel}
              </label>
              <textarea
                id="emergency-message-input"
                rows={5}
                value={messageInput}
                onChange={(e) => handleMessageChange(e.target.value)}
                placeholder={t.emergency.inputPlaceholder}
                className="w-full rounded-2xl border border-rose-200 bg-white p-4 text-base leading-relaxed text-ink focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-400/20"
              />
              <VoiceInput
                language={language}
                value={messageInput}
                transcriptMode="append"
                onTranscript={handleMessageChange}
                disabled={isLoading}
                accentClass="bg-emergency-gradient"
              />
            </div>

            <button
              type="button"
              onClick={handleAnalyzePreview}
              disabled={isLoading || isOnline === false}
              className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-emergency-gradient px-4 py-3 text-sm font-bold text-white shadow-md transition hover:opacity-90 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FlaskConical className="h-4 w-4" aria-hidden="true" />
              <span>
                {isOnline === false
                  ? t.pwa.offlineAnalysisUnavailable
                  : isLoading
                    ? t.emergency.analyzingButton
                    : t.emergency.analyzeButton}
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

          {/* Country-specific emergency contact */}
          <div className="card-vibrant border border-rose-200 p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emergency-gradient text-white shadow-md">
                <PhoneCall className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-ink">
                  {t.emergency.primaryEmergencyContactLabel}
                </h2>
                <p className="text-xs text-ink-muted">{jurisdictionInstruction}</p>
              </div>
            </div>

            {primaryEmergencyNumber ? (
              <p
                aria-live="polite"
                className="mt-4 rounded-2xl border border-rose-100 bg-gradient-to-r from-rose-50 to-orange-50 px-4 py-3 font-mono text-2xl font-extrabold text-rose-800"
              >
                {primaryEmergencyNumber}
              </p>
            ) : null}
          </div>
        </section>

        {/* ── Right: Results or Empty State ── */}
        <section aria-live="polite" className="space-y-5 lg:col-span-7">
          {!activeSample && !analysis ? (
            <div className="card-vibrant flex flex-col items-center justify-center border border-dashed border-rose-200 bg-gradient-to-br from-rose-50/70 via-white to-orange-50/70 p-10 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-emergency-gradient text-white shadow-lg">
                <ShieldAlert className="h-8 w-8" aria-hidden="true" />
              </div>
              <h2 className="mt-5 text-xl font-extrabold text-ink">
                {t.emergency.title}
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
                {t.emergency.demoNote}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                {EMERGENCY_SAMPLES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSelectSample(sample)}
                    className="rounded-xl border border-rose-200 bg-white px-4 py-2 text-xs font-bold text-rose-700 shadow-sm transition hover:-translate-y-0.5 hover:border-rose-400 hover:bg-rose-50"
                  >
                    {pick(sample.title)}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="card-vibrant border border-rose-200 p-4 sm:p-5">
                <h2 className="text-base font-extrabold text-ink">
                  {t.emergency.voiceOutputTitle}
                </h2>
                <p className="mt-2 text-sm font-semibold leading-relaxed text-rose-800" role="note">
                  {analysis ? analysisNotice || t.emergency.aiNotVerifiedNotice : t.emergency.demoWarning}
                </p>
                <div className="mt-3">
                  <VoiceOutput
                    language={language}
                    text={spokenEmergencyText}
                    accentClass="bg-emergency-gradient"
                  />
                </div>
              </div>

              {/* Urgency badge + situation */}
              <p
                className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm font-semibold leading-relaxed text-amber-950"
                role="note"
              >
                {analysis ? analysisNotice || t.emergency.aiNotVerifiedNotice : t.emergency.demoWarning}
              </p>
              <div className="card-vibrant border border-rose-100 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-ink-subtle">
                      {analysis
                        ? t.emergency.urgencyLiveLabel
                        : t.emergency.urgencyDemoLabel}
                    </span>
                    <div className="mt-2">
                      <span
                        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold shadow-sm ring-2 ${urgencyStyle.ring} ${urgencyStyle.pill}`}
                      >
                        <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                        {t.emergency.urgencyLevels[activeUrgency]}
                      </span>
                    </div>
                  </div>
                  {activeSample ? <UncertaintyBadge level={activeSample.confidence} /> : null}
                </div>

                <div
                  className={`mt-5 grid gap-4 border-t border-slate-100 pt-4 ${
                    activeLocation ? "sm:grid-cols-2" : ""
                  }`}
                >
                  <div className="rounded-2xl border border-rose-100 bg-gradient-to-br from-rose-50 to-orange-50 p-3.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-ink-subtle">
                      {analysis
                        ? t.emergency.aiSummaryLabel
                        : t.emergency.situationLabel}
                    </p>
                    <p className="mt-1 text-sm font-semibold leading-relaxed text-ink">
                      {activeSituation}
                    </p>
                  </div>
                  {activeLocation ? (
                    <div className="rounded-2xl border border-rose-100 bg-gradient-to-br from-rose-50 to-orange-50 p-3.5">
                      <p className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-ink-subtle">
                        <MapPin className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
                        {t.emergency.locationLabel}
                      </p>
                      <p className="mt-1 text-sm font-semibold leading-relaxed text-ink">
                        {activeLocation}
                      </p>
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Immediate Actions — prominent green box */}
              <div className="relative overflow-hidden rounded-3xl border-2 border-emerald-300 bg-gradient-to-br from-emerald-50 to-teal-50 p-5 shadow-sm sm:p-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-emerald-400/20 blur-2xl"
                />
                <div className="relative flex items-center gap-2 text-lg font-extrabold text-emerald-900">
                  <CheckCircle2 className="h-6 w-6 text-emerald-600" aria-hidden="true" />
                  <h3>
                    {analysis
                      ? t.emergency.aiImmediateStepsTitle
                      : t.emergency.immediateStepsTitle}
                  </h3>
                </div>
                <ol className="relative mt-4 space-y-3">
                  {activeImmediateSteps.map((step, index) => (
                    <li
                      key={`${index}-${step}`}
                      className="flex items-start gap-3 rounded-2xl bg-white/70 p-3.5 text-sm backdrop-blur-sm sm:text-base"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 font-mono text-xs font-bold text-white shadow-sm">
                        {index + 1}
                      </span>
                      <span className="font-medium leading-relaxed text-ink">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Do Not + Uncertainty grid */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50 to-red-50 p-5">
                  <div className="flex items-center gap-2 text-base font-bold text-rose-900">
                    <Ban className="h-5 w-5 text-rose-600" aria-hidden="true" />
                    <h3>{t.emergency.doNotDoTitle}</h3>
                  </div>
                  <ul className="mt-3.5 space-y-2.5">
                    {activeActionsToAvoid.map((item, index) => (
                      <li key={`${index}-${item}`} className="flex items-start gap-2.5 text-sm text-rose-900">
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-rose-500" aria-hidden="true" />
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 p-5">
                  <div className="flex items-center gap-2 text-base font-bold text-amber-900">
                    <AlertTriangle className="h-5 w-5 text-amber-600" aria-hidden="true" />
                    <h3>{t.emergency.uncertainTitle}</h3>
                  </div>
                  <ul className="mt-3.5 space-y-2.5 text-sm text-amber-900/90">
                    {activeUncertainties.map((note, index) => (
                      <li key={`${index}-${note}`} className="flex items-start gap-2">
                        <span aria-hidden="true">•</span>
                        <span className="leading-relaxed">{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {analysis ? (
                <div className="card-vibrant border border-rose-200 p-5 sm:p-6">
                  <h3 className="text-base font-extrabold text-ink">
                    {t.emergency.responderMessageLabel}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink">
                    {analysis.responderMessage}
                  </p>
                </div>
              ) : null}
            </>
          )}
        </section>
      </div>
    </div>
    </div>
  );
}
