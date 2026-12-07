"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  CloudSun,
  Droplets,
  FlaskConical,
  HeartPulse,
  MapPin,
  Thermometer,
  Wind,
} from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageProvider";
import { ModuleHeader } from "@/components/shared/ModuleHeader";
import { SafetyDisclaimer } from "@/components/shared/SafetyDisclaimer";
import { UncertaintyBadge } from "@/components/shared/UncertaintyBadge";
import { VoiceInput } from "@/components/voice/VoiceInput";
import { VoiceOutput } from "@/components/voice/VoiceOutput";
import { DAILY_LIFE_SAMPLES } from "@/data/dailyLifeSamples";
import {
  hasDailyLifeDigits,
  hasDailyLifeMedicationInstruction,
} from "@/lib/ai/dailyLifeSafety";
import type {
  DailyLifeAnalyzeRequest,
  DailyLifeAnalyzeResponse,
  DailyLifeGuidanceResponse,
} from "@/lib/ai/types";
import type {
  AirQualityCategory,
  DailyLifeErrorCode,
  DailyLifeGuidance,
  DailyLifeGuidanceDataState,
  DailyLifeGuidanceErrorCode,
  DailyLifeGuidanceSignal,
  DailyLifeLiveData,
  DailyLifeLocationOption,
  DailyLifeNoticeCode,
  Language,
  DailyLifeSample,
} from "@/types/bridge";

type DailyLifeStatus =
  | { kind: "notice"; code: DailyLifeNoticeCode }
  | {
      kind: "error";
      code:
        | DailyLifeErrorCode
        | "requestFailed"
        | "locationPermissionError";
    }
  | null;

interface GuidanceResult {
  data: DailyLifeGuidance;
  mode: "demo" | "live";
  dataState: DailyLifeGuidanceDataState;
  language: Language;
}

type WeatherConditionKey =
  | "clear"
  | "mainlyClear"
  | "partlyCloudy"
  | "overcast"
  | "fog"
  | "drizzle"
  | "freezingDrizzle"
  | "rain"
  | "freezingRain"
  | "snow"
  | "rainShowers"
  | "snowShowers"
  | "thunderstorm"
  | "thunderstormHail";

function getWeatherConditionKey(code: number | null): WeatherConditionKey | null {
  if (code === null || !Number.isInteger(code)) return null;
  if (code === 0) return "clear";
  if (code === 1) return "mainlyClear";
  if (code === 2) return "partlyCloudy";
  if (code === 3) return "overcast";
  if (code === 45 || code === 48) return "fog";
  if ([51, 53, 55].includes(code)) return "drizzle";
  if ([56, 57].includes(code)) return "freezingDrizzle";
  if ([61, 63, 65].includes(code)) return "rain";
  if ([66, 67].includes(code)) return "freezingRain";
  if ([71, 73, 75, 77].includes(code)) return "snow";
  if ([80, 81, 82].includes(code)) return "rainShowers";
  if ([85, 86].includes(code)) return "snowShowers";
  if (code === 95) return "thunderstorm";
  if (code === 96 || code === 99) return "thunderstormHail";
  return null;
}

function formatLocationOption(option: DailyLifeLocationOption): string {
  return [option.name, option.admin1, option.country]
    .filter(Boolean)
    .join(", ");
}

function formatValue(
  value: number | null,
  unit: string,
  language: Language,
  unavailable: string
): string {
  return value === null
    ? unavailable
    : `${new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(value)}${unit}`;
}

function createDemoGuidance(
  sample: DailyLifeSample,
  language: Language,
  copy: {
    morning: string;
    afternoon: string;
    evening: string;
    outdoorActivity: string;
    temperaturePrecautions: string;
    airQualityPrecautions: string;
    symptomPrecautions: string;
    dataExplanation: string;
  },
  urgentNotice: string
): DailyLifeGuidance {
  const isSafeDemoAdvice = (value: string) =>
    !hasDailyLifeMedicationInstruction(value) && !hasDailyLifeDigits(value);
  const safePrecautions = sample.precautions.filter((item) =>
    isSafeDemoAdvice(
      `${item.title[language]} ${item.action[language]} ${item.note?.[language] ?? ""}`
    )
  );
  const categoriesFor = (...categories: DailyLifeSample["precautions"][number]["category"][]) =>
    safePrecautions
      .filter((item) => categories.includes(item.category))
      .map((item) => item.action[language])
      .slice(0, 3);
  const safeSeekTriggers = sample.seekCareTriggers
    .map((trigger) => trigger[language])
    .filter(isSafeDemoAdvice);
  const temperaturePrecautions = categoriesFor("heat", "hydration");
  const airQualityPrecautions = categoriesFor("respiratory", "commute");
  const outdoorActions = categoriesFor("heat", "respiratory", "commute");

  return {
    summary: sample.weatherSummary[language],
    morning: copy.morning,
    afternoon: copy.afternoon,
    evening: copy.evening,
    outdoorActivity: outdoorActions.length
      ? `${copy.outdoorActivity} ${outdoorActions.join(" ")}`
      : copy.outdoorActivity,
    temperaturePrecautions: temperaturePrecautions.length
      ? temperaturePrecautions
      : [copy.temperaturePrecautions],
    airQualityPrecautions: airQualityPrecautions.length
      ? airQualityPrecautions
      : [copy.airQualityPrecautions],
    symptomPrecautions: [copy.symptomPrecautions],
    seekMedicalCare: safeSeekTriggers.length
      ? safeSeekTriggers
      : [urgentNotice],
    dataExplanation: copy.dataExplanation,
    dataInfluences: [
      "temperature",
      "feelsLikeTemperature",
      "humidity",
      "usAqi",
      "reportedSymptoms",
    ],
  };
}

const AQI_STYLES: Record<
  AirQualityCategory,
  { badge: string; bar: string; barBg: string; width: string; ring: string }
> = {
  good: {
    badge: "bg-gradient-to-r from-emerald-500 to-teal-500 text-white",
    bar: "bg-gradient-to-r from-emerald-400 to-teal-400",
    barBg: "bg-emerald-100",
    width: "w-1/5",
    ring: "ring-emerald-300",
  },
  moderate: {
    badge: "bg-gradient-to-r from-amber-400 to-yellow-400 text-white",
    bar: "bg-gradient-to-r from-amber-400 to-yellow-400",
    barBg: "bg-amber-100",
    width: "w-2/5",
    ring: "ring-amber-300",
  },
  unhealthy_sensitive: {
    badge: "bg-gradient-to-r from-orange-500 to-amber-500 text-white",
    bar: "bg-gradient-to-r from-orange-400 to-amber-400",
    barBg: "bg-orange-100",
    width: "w-3/5",
    ring: "ring-orange-300",
  },
  unhealthy: {
    badge: "bg-gradient-to-r from-rose-500 to-red-500 text-white",
    bar: "bg-gradient-to-r from-rose-500 to-red-500",
    barBg: "bg-rose-100",
    width: "w-4/5",
    ring: "ring-rose-300",
  },
  very_unhealthy: {
    badge: "bg-gradient-to-r from-purple-600 to-violet-700 text-white",
    bar: "bg-gradient-to-r from-purple-600 to-violet-700",
    barBg: "bg-purple-100",
    width: "w-full",
    ring: "ring-purple-300",
  },
};

export function DailyLifeBridgeClient() {
  const { language, t, pick } = useLanguage();
  const [selectedId, setSelectedId] = useState<string>(DAILY_LIFE_SAMPLES[0].id);
  const [symptomNote, setSymptomNote] = useState<string>(
    DAILY_LIFE_SAMPLES[0].reportedSymptoms.en
  );
  const [activeSample, setActiveSample] = useState<DailyLifeSample | null>(
    DAILY_LIFE_SAMPLES[0]
  );
  const [activeLiveData, setActiveLiveData] = useState<DailyLifeLiveData | null>(
    null
  );
  const [locationQuery, setLocationQuery] = useState("");
  const [locationOptions, setLocationOptions] = useState<
    DailyLifeLocationOption[]
  >([]);
  const [selectedLocationId, setSelectedLocationId] = useState<number | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [guidanceResult, setGuidanceResult] = useState<GuidanceResult | null>(
    null
  );
  const [isGuidanceLoading, setIsGuidanceLoading] = useState(false);
  const [guidanceError, setGuidanceError] =
    useState<DailyLifeGuidanceErrorCode | null>(null);
  const [status, setStatus] = useState<DailyLifeStatus>({
    kind: "notice",
    code: "demo",
  });

  useEffect(() => {
    setGuidanceResult(null);
    setGuidanceError(null);
  }, [language]);

  const handleSelectScenario = (sample: DailyLifeSample) => {
    setSelectedId(sample.id);
    setLocationQuery("");
    setLocationOptions([]);
    setSelectedLocationId(null);
    setSymptomNote(sample.reportedSymptoms[language]);
    setActiveSample(sample);
    setActiveLiveData(null);
    setGuidanceResult(null);
    setGuidanceError(null);
    setStatus({ kind: "notice", code: "demo" });
  };

  const handleClearResults = () => {
    setSelectedId("");
    setLocationQuery("");
    setLocationOptions([]);
    setSelectedLocationId(null);
    setSymptomNote("");
    setActiveSample(null);
    setActiveLiveData(null);
    setGuidanceResult(null);
    setGuidanceError(null);
    setStatus({ kind: "notice", code: "demo" });
  };

  const submitRequest = async (selection: Omit<DailyLifeAnalyzeRequest, "language">) => {
    setStatus(null);
    setLocationOptions([]);
    setGuidanceResult(null);
    setGuidanceError(null);
    setIsLoading(true);
    try {
      const res = await fetch("/api/daily-life", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...selection, language }),
      });

      const payload = (await res.json()) as DailyLifeAnalyzeResponse;
      if (payload.mode === "error") {
        setStatus({ kind: "error", code: payload.errorCode });
        return;
      }

      if (!res.ok) {
        setStatus({ kind: "error", code: "requestFailed" });
        return;
      }

      if (payload.mode === "live" && payload.notice === "chooseLocation") {
        setActiveSample(null);
        setActiveLiveData(null);
        setLocationOptions(payload.locationOptions);
        setSelectedLocationId(null);
        setStatus({ kind: "notice", code: "chooseLocation" });
        return;
      }

      if (payload.mode === "demo") {
        setActiveSample(payload.data);
        setActiveLiveData(null);
        setStatus({ kind: "notice", code: "demo" });
        return;
      }

      setActiveSample(null);
      setActiveLiveData(payload.data);
      setStatus({ kind: "notice", code: payload.notice });
    } catch {
      setStatus({ kind: "error", code: "requestFailed" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdatePreview = () => {
    if (locationQuery.trim()) {
      setActiveSample(null);
      setActiveLiveData(null);
      setSelectedId("");
      void submitRequest(
        selectedLocationId === null
          ? { location: locationQuery.trim() }
          : { locationId: selectedLocationId }
      );
      return;
    }

    if (selectedId) {
      void submitRequest({ sampleId: selectedId });
      return;
    }

    setStatus({ kind: "error", code: "invalidRequest" });
  };

  const handleLocationChange = (value: string) => {
    setLocationQuery(value);
    setSelectedId("");
    setSelectedLocationId(null);
    setLocationOptions([]);
    setActiveSample(null);
    setActiveLiveData(null);
    setGuidanceResult(null);
    setGuidanceError(null);
    setStatus(null);
  };

  const handleGenerateGuidance = async () => {
    setGuidanceError(null);
    setGuidanceResult(null);
    setIsGuidanceLoading(true);

    try {
      if (activeSample) {
        setGuidanceResult({
          data: createDemoGuidance(
            activeSample,
            language,
            t.dailyLife.guidance.demo,
            t.dailyLife.guidance.urgentNotice
          ),
          mode: "demo",
          dataState: "demo",
          language,
        });
        return;
      }

      if (!activeLiveData) {
        setGuidanceError("invalidRequest");
        return;
      }

      const response = await fetch("/api/daily-life/guidance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          data: activeLiveData,
          symptoms: symptomNote,
          language,
        }),
      });
      const payload = (await response.json()) as DailyLifeGuidanceResponse;

      if (payload.mode === "error") {
        setGuidanceError(payload.errorCode);
        return;
      }
      if (!response.ok) {
        setGuidanceError("guidanceUnavailable");
        return;
      }

      setGuidanceResult({
        data: payload.data,
        mode: "live",
        dataState: payload.dataState,
        language: payload.language,
      });
    } catch {
      setGuidanceError("guidanceUnavailable");
    } finally {
      setIsGuidanceLoading(false);
    }
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setStatus({ kind: "error", code: "locationPermissionError" });
      return;
    }

    setStatus(null);
    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocationQuery("");
        setSelectedId("");
        setLocationOptions([]);
        setSelectedLocationId(null);
        setActiveSample(null);
        setActiveLiveData(null);
        void submitRequest({
          coordinates: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          },
        });
      },
      () => {
        setStatus({ kind: "error", code: "locationPermissionError" });
        setIsLoading(false);
      },
      { enableHighAccuracy: false, maximumAge: 60_000, timeout: 10_000 }
    );
  };

  const sortedPrecautions = useMemo(
    () =>
      activeSample
        ? [...activeSample.precautions].sort((a, b) =>
            a.priority === b.priority ? 0 : a.priority === "high" ? -1 : 1
          )
        : [],
    [activeSample]
  );

  const aqiVisual = activeSample
    ? AQI_STYLES[activeSample.aqiCategory]
    : AQI_STYLES.good;
  const liveWeatherConditionKey = getWeatherConditionKey(
    activeLiveData?.weather.weatherCode ?? null
  );
  const liveDataIsCurrent =
    activeLiveData !== null &&
    activeLiveData.fetchedAt !== null &&
    activeLiveData.weather.status === "available" &&
    activeLiveData.airQuality.status === "available";

  const spokenDailyLifeText = useMemo(() => {
    if (!activeSample) return "";

    const precautions = sortedPrecautions.map((item, index) =>
      [
        `${index + 1}.`,
        item.priority === "high"
          ? t.dailyLife.priorityHighLabel
          : t.dailyLife.priorityStandardLabel,
        pick(item.title),
        pick(item.action),
        item.note ? pick(item.note) : "",
      ]
        .filter(Boolean)
        .join(". ")
    );

    return [
      t.dailyLife.metrics.fictionalBanner,
      t.dailyLife.disclaimerBody,
      pick(activeSample.locationLabel),
      `${t.dailyLife.metrics.temperature}: ${activeSample.temperatureC}°C`,
      `${t.dailyLife.metrics.feelsLike}: ${activeSample.feelsLikeC}°C`,
      `${t.dailyLife.metrics.humidity}: ${activeSample.humidityPercent}%`,
      `${t.dailyLife.metrics.aqi}: ${activeSample.aqiValue}, ${t.dailyLife.aqiLabels[activeSample.aqiCategory]}`,
      pick(activeSample.weatherSummary),
      `${t.dailyLife.reportedSymptomsLabel}: ${pick(activeSample.reportedSymptoms)}`,
      `${t.dailyLife.precautionsTitle}: ${precautions.join(". ")}`,
      `${t.dailyLife.seekCareTitle}: ${activeSample.seekCareTriggers.map(pick).join(". ")}`,
      pick(activeSample.uncertaintyNote),
    ].join(". ");
  }, [activeSample, pick, sortedPrecautions, t]);

  const spokenLiveDailyLifeText = useMemo(() => {
    if (!activeLiveData) return "";
    const weather = activeLiveData.weather;
    const air = activeLiveData.airQuality;
    const currentConditionKey = getWeatherConditionKey(weather.weatherCode);
    const forecastConditionKey = getWeatherConditionKey(
      weather.forecast.weatherCode
    );

    return [
      t.dailyLife.liveDisclaimer,
      `${t.dailyLife.retrievedAtLabel}: ${activeLiveData.fetchedAt ?? t.dailyLife.notProvided}`,
      activeLiveData.locationLabel,
      `${t.dailyLife.currentConditionsTitle}. ${t.dailyLife.timestampLabel}: ${weather.time ?? t.dailyLife.notProvided}. ${t.dailyLife.timezoneLabel}: ${activeLiveData.timezone ?? t.dailyLife.notProvided}.`,
      `${t.dailyLife.metrics.temperature}: ${formatValue(weather.temperatureC, " °C", language, t.dailyLife.notProvided)}`,
      `${t.dailyLife.metrics.feelsLike}: ${formatValue(weather.feelsLikeC, " °C", language, t.dailyLife.notProvided)}`,
      `${t.dailyLife.metrics.humidity}: ${formatValue(weather.humidityPercent, "%", language, t.dailyLife.notProvided)}`,
      `${t.dailyLife.metrics.windSpeed}: ${formatValue(weather.windSpeedKmh, " km/h", language, t.dailyLife.notProvided)}`,
      currentConditionKey
        ? t.dailyLife.weatherConditions[currentConditionKey]
        : t.dailyLife.weatherConditionUnknown.replace(
            "{code}",
            weather.weatherCode === null ? t.dailyLife.notProvided : String(weather.weatherCode)
          ),
      `${t.dailyLife.forecastTitle}. ${weather.forecast.date ?? t.dailyLife.notProvided}. ${forecastConditionKey ? t.dailyLife.weatherConditions[forecastConditionKey] : ""}. ${t.dailyLife.metrics.maximumTemperature}: ${formatValue(weather.forecast.maximumTemperatureC, " °C", language, t.dailyLife.notProvided)}. ${t.dailyLife.metrics.minimumTemperature}: ${formatValue(weather.forecast.minimumTemperatureC, " °C", language, t.dailyLife.notProvided)}. ${t.dailyLife.metrics.precipitationChance}: ${formatValue(weather.forecast.precipitationProbabilityPercent, "%", language, t.dailyLife.notProvided)}.`,
      `${t.dailyLife.airQualityTitle}. ${t.dailyLife.timestampLabel}: ${air.time ?? t.dailyLife.notProvided}.`,
      `${t.dailyLife.metrics.europeanAqi}: ${formatValue(air.europeanAqi, "", language, t.dailyLife.notProvided)}`,
      `${t.dailyLife.metrics.usAqi}: ${formatValue(air.usAqi, "", language, t.dailyLife.notProvided)}`,
      `${t.dailyLife.metrics.pm25}: ${formatValue(air.pm25, " μg/m³", language, t.dailyLife.notProvided)}`,
      `${t.dailyLife.metrics.pm10}: ${formatValue(air.pm10, " μg/m³", language, t.dailyLife.notProvided)}`,
      `${t.dailyLife.metrics.carbonMonoxide}: ${formatValue(air.carbonMonoxide, " μg/m³", language, t.dailyLife.notProvided)}`,
      `${t.dailyLife.metrics.nitrogenDioxide}: ${formatValue(air.nitrogenDioxide, " μg/m³", language, t.dailyLife.notProvided)}`,
      `${t.dailyLife.metrics.sulphurDioxide}: ${formatValue(air.sulphurDioxide, " μg/m³", language, t.dailyLife.notProvided)}`,
      `${t.dailyLife.metrics.ozone}: ${formatValue(air.ozone, " μg/m³", language, t.dailyLife.notProvided)}`,
      `${t.dailyLife.reportedSymptomsLabel}: ${symptomNote.trim() || t.dailyLife.notProvided}`,
      weather.status === "stale" || air.status === "stale"
        ? t.dailyLife.staleDataWarning
        : "",
      weather.status === "unavailable" || air.status === "unavailable"
        ? t.dailyLife.partialDataNotice
        : "",
      liveDataIsCurrent ? "" : t.dailyLife.nonCurrentDataBadge,
      t.dailyLife.locationGridNote,
    ]
      .filter(Boolean)
      .join(". ");
  }, [activeLiveData, language, liveDataIsCurrent, symptomNote, t]);

  const visibleGuidanceResult =
    guidanceResult?.language === language ? guidanceResult : null;
  const guidanceSignalLabels: Record<DailyLifeGuidanceSignal, string> =
    t.dailyLife.guidance.dataSignals;

  const spokenGuidanceText = useMemo(() => {
    if (!visibleGuidanceResult) return "";
    const guidance = visibleGuidanceResult.data;
    const guidanceCopy = t.dailyLife.guidance;
    const listText = (items: string[], emptyText: string) =>
      items.length > 0 ? items.join(". ") : emptyText;

    return [
      visibleGuidanceResult.mode === "demo"
        ? guidanceCopy.demoNotice
        : guidanceCopy.liveNotice,
      guidanceCopy.urgentNotice,
      `${guidanceCopy.summaryTitle}: ${guidance.summary}`,
      `${guidanceCopy.morningTitle}: ${guidance.morning}`,
      `${guidanceCopy.afternoonTitle}: ${guidance.afternoon}`,
      `${guidanceCopy.eveningTitle}: ${guidance.evening}`,
      `${guidanceCopy.outdoorActivityTitle}: ${guidance.outdoorActivity}`,
      `${guidanceCopy.temperaturePrecautionsTitle}: ${listText(guidance.temperaturePrecautions, guidanceCopy.noAdditionalPrecautions)}`,
      `${guidanceCopy.airQualityPrecautionsTitle}: ${listText(guidance.airQualityPrecautions, guidanceCopy.noAdditionalPrecautions)}`,
      `${guidanceCopy.symptomPrecautionsTitle}: ${listText(guidance.symptomPrecautions, guidanceCopy.noSymptomsProvided)}`,
      `${guidanceCopy.seekMedicalCareTitle}: ${guidance.seekMedicalCare.join(". ")}`,
      `${guidanceCopy.dataExplanationTitle}: ${guidance.dataExplanation}`,
      `${guidanceCopy.dataInfluencesTitle}: ${guidance.dataInfluences.map((signal) => guidanceSignalLabels[signal]).join(", ")}`,
    ].join(". ");
  }, [guidanceSignalLabels, t, visibleGuidanceResult]);

  const guidancePanel = visibleGuidanceResult ? (
    <section
      aria-labelledby="daily-guidance-title"
      className="card-vibrant space-y-4 border border-emerald-200 bg-gradient-to-br from-white via-emerald-50/40 to-teal-50/50 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="daily-guidance-title" className="text-lg font-extrabold text-ink">
            {t.dailyLife.guidance.title}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            {t.dailyLife.guidance.dataStates[visibleGuidanceResult.dataState]}
          </p>
        </div>
        <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-[10px] font-bold uppercase text-amber-900">
          {visibleGuidanceResult.mode === "demo"
            ? t.dailyLife.guidance.demoBadge
            : t.dailyLife.guidance.liveBadge}
        </span>
      </div>

      <p className="rounded-xl border border-sky-200 bg-sky-50 p-3 text-xs leading-relaxed text-sky-950">
        {visibleGuidanceResult.mode === "demo"
          ? t.dailyLife.guidance.demoNotice
          : t.dailyLife.guidance.liveNotice}
      </p>
      <p
        role="note"
        className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold leading-relaxed text-rose-950"
      >
        {t.dailyLife.guidance.urgentNotice}
      </p>

      <VoiceOutput
        language={language}
        text={spokenGuidanceText}
        accentClass="bg-daily-gradient"
      />

      <article className="rounded-xl border border-white bg-white p-4">
        <h3 className="font-bold text-ink">{t.dailyLife.guidance.summaryTitle}</h3>
        <p className="mt-1 text-sm leading-relaxed text-ink-muted">
          {visibleGuidanceResult.data.summary}
        </p>
      </article>

      <div className="grid gap-3 md:grid-cols-3">
        {[
          [t.dailyLife.guidance.morningTitle, visibleGuidanceResult.data.morning],
          [t.dailyLife.guidance.afternoonTitle, visibleGuidanceResult.data.afternoon],
          [t.dailyLife.guidance.eveningTitle, visibleGuidanceResult.data.evening],
        ].map(([title, text]) => (
          <article key={title} className="rounded-xl border border-white bg-white p-4">
            <h3 className="font-bold text-ink">{title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">{text}</p>
          </article>
        ))}
      </div>

      <article className="rounded-xl border border-white bg-white p-4">
        <h3 className="font-bold text-ink">{t.dailyLife.guidance.outdoorActivityTitle}</h3>
        <p className="mt-1 text-sm leading-relaxed text-ink-muted">
          {visibleGuidanceResult.data.outdoorActivity}
        </p>
      </article>

      <div className="grid gap-3 md:grid-cols-2">
        {[
          {
            title: t.dailyLife.guidance.temperaturePrecautionsTitle,
            items: visibleGuidanceResult.data.temperaturePrecautions,
            empty: t.dailyLife.guidance.noAdditionalPrecautions,
          },
          {
            title: t.dailyLife.guidance.airQualityPrecautionsTitle,
            items: visibleGuidanceResult.data.airQualityPrecautions,
            empty: t.dailyLife.guidance.noAdditionalPrecautions,
          },
          {
            title: t.dailyLife.guidance.symptomPrecautionsTitle,
            items: visibleGuidanceResult.data.symptomPrecautions,
            empty: symptomNote.trim()
              ? t.dailyLife.guidance.noAdditionalPrecautions
              : t.dailyLife.guidance.noSymptomsProvided,
          },
          {
            title: t.dailyLife.guidance.seekMedicalCareTitle,
            items: visibleGuidanceResult.data.seekMedicalCare,
            empty: t.dailyLife.guidance.urgentNotice,
          },
        ].map(({ title, items, empty }) => (
          <article key={title} className="rounded-xl border border-white bg-white p-4">
            <h3 className="font-bold text-ink">{title}</h3>
            {items.length > 0 ? (
              <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-ink-muted">
                {items.map((item, index) => (
                  <li key={`${title}-${index}`} className="flex items-start gap-2">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">{empty}</p>
            )}
          </article>
        ))}
      </div>

      <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <h3 className="font-bold text-ink">{t.dailyLife.guidance.dataExplanationTitle}</h3>
        <p className="mt-1 text-sm leading-relaxed text-ink-muted">
          {visibleGuidanceResult.data.dataExplanation}
        </p>
        {visibleGuidanceResult.data.dataInfluences.length > 0 ? (
          <>
            <h4 className="mt-3 text-xs font-bold uppercase tracking-wide text-ink-subtle">
              {t.dailyLife.guidance.dataInfluencesTitle}
            </h4>
            <ul className="mt-2 flex flex-wrap gap-2">
              {visibleGuidanceResult.data.dataInfluences.map((signal) => (
                <li
                  key={signal}
                  className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-ink-muted"
                >
                  {guidanceSignalLabels[signal]}
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </article>
    </section>
  ) : null;

  const statusText =
    status?.kind === "error"
      ? status.code === "requestFailed"
        ? t.errors.requestFailed
        : status.code === "locationPermissionError"
          ? t.dailyLife.locationPermissionError
          : t.dailyLife.errors[status.code]
      : status?.code === "chooseLocation"
        ? t.dailyLife.chooseLocationNotice
        : status?.code === "partial"
          ? t.dailyLife.partialDataNotice
          : status?.code === "live"
            ? t.dailyLife.liveDisclaimer
            : t.dailyLife.demoNote;
  const statusIsError = status?.kind === "error";

  return (
    <div className="relative min-h-[calc(100vh-8rem)] overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-0 h-96 w-96 rounded-full bg-emerald-300/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-32 h-96 w-96 rounded-full bg-teal-300/25 blur-3xl"
      />
      <div className="relative mx-auto max-w-7xl space-y-7 px-4 py-8 sm:px-6 sm:py-10">
        <ModuleHeader
          title={t.dailyLife.title}
          subtitle={t.dailyLife.subtitle}
          icon={CloudSun}
          accentClass=""
          gradientClass="from-emerald-600 via-green-500 to-teal-500"
        />

      <SafetyDisclaimer
        title={t.dailyLife.disclaimerTitle}
        body={t.dailyLife.disclaimerBody}
        variant="amber"
      />

      <div className="grid gap-8 lg:grid-cols-12">
        {/* ── Left: Scenario selector + symptom input ── */}
        <section className="space-y-5 lg:col-span-5">
          <div className="card-vibrant border border-emerald-100 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                {t.dailyLife.sampleSelectorLabel}
              </h2>
              {activeSample || activeLiveData ? (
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
              {DAILY_LIFE_SAMPLES.map((sample) => {
                const isSelected = sample.id === selectedId;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSelectScenario(sample)}
                    className={`w-full rounded-2xl border p-3.5 text-left transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                      isSelected
                        ? "border-emerald-500 bg-gradient-to-br from-emerald-50 to-teal-50 ring-1 ring-emerald-400/30"
                        : "border-slate-200 bg-slate-50/50 hover:border-emerald-300 hover:bg-emerald-50/30"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-ink">{pick(sample.title)}</span>
                      <span className="shrink-0 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-800">
                        {t.dailyLife.metrics.fictionalSnapshot}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">{pick(sample.locationLabel)}</p>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 space-y-2">
              <label htmlFor="daily-location-query" className="text-sm font-bold text-ink">
                {t.dailyLife.locationInputLabel}
              </label>
              <input
                id="daily-location-query"
                type="text"
                maxLength={120}
                value={locationQuery}
                onChange={(event) => handleLocationChange(event.target.value)}
                placeholder={t.dailyLife.locationInputPlaceholder}
                autoComplete="address-level2"
                className="w-full rounded-2xl border border-emerald-200 bg-white p-3.5 text-sm text-ink focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/20"
              />
              <p className="text-xs leading-relaxed text-ink-subtle">
                {t.dailyLife.locationPrivacyNote}
              </p>
              <button
                type="button"
                onClick={handleUseMyLocation}
                disabled={isLoading}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-white px-3 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50 disabled:opacity-60"
              >
                <MapPin className="h-4 w-4" aria-hidden="true" />
                <span>{t.dailyLife.useMyLocationButton}</span>
              </button>
            </div>

            <div className="mt-6 space-y-2">
              <label htmlFor="daily-symptom-note" className="text-sm font-bold text-ink">
                {t.dailyLife.symptomInputLabel}
              </label>
              <textarea
                id="daily-symptom-note"
                rows={3}
                value={symptomNote}
                onChange={(e) => {
                  setSymptomNote(e.target.value);
                  setGuidanceResult(null);
                  setGuidanceError(null);
                }}
                placeholder={t.dailyLife.symptomInputPlaceholder}
                className="w-full rounded-2xl border border-emerald-200 bg-white p-3.5 text-sm leading-relaxed text-ink focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/20"
              />
              <VoiceInput
                language={language}
                value={symptomNote}
                transcriptMode="append"
                onTranscript={setSymptomNote}
                disabled={isLoading}
                accentClass="bg-daily-gradient"
              />
            </div>

            <button
              type="button"
              onClick={handleUpdatePreview}
              disabled={isLoading || (!selectedId && !locationQuery.trim())}
              className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-daily-gradient px-4 py-3 text-sm font-bold text-white shadow-md transition hover:opacity-90 hover:-translate-y-0.5 disabled:opacity-60"
            >
              <FlaskConical className="h-4 w-4" aria-hidden="true" />
              <span>
                {isLoading
                  ? t.dailyLife.updatingButton
                  : locationQuery.trim()
                    ? t.dailyLife.getWeatherButton
                    : t.dailyLife.updatePreviewButton}
              </span>
            </button>

            <button
            type="button"
            onClick={() => void handleGenerateGuidance()}
            disabled={
              isLoading ||
              isGuidanceLoading ||
              (!activeSample && !activeLiveData)
            }
            className="mt-3 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-emerald-300 bg-white px-4 py-3 text-sm font-bold text-emerald-900 shadow-sm transition hover:bg-emerald-50 disabled:opacity-60"
            >
            <HeartPulse className="h-4 w-4" aria-hidden="true" />
            <span>
              {isGuidanceLoading
                ? t.dailyLife.guidance.generatingButton
                : guidanceResult?.language === language
                  ? t.dailyLife.guidance.refreshButton
                  : t.dailyLife.guidance.generateButton}
            </span>
            </button>
            {isGuidanceLoading ? (
            <p role="status" className="text-xs text-ink-subtle">
              {t.dailyLife.guidance.loadingMessage}
            </p>
            ) : null}
            {guidanceError ? (
            <p role="alert" className="text-xs font-semibold text-rose-700">
              {t.dailyLife.guidance.errors[guidanceError]}
            </p>
            ) : null}

            <p
              className={`mt-3 text-xs leading-relaxed ${
                statusIsError ? "font-semibold text-rose-700" : "text-ink-subtle"
              }`}
            >
              {statusText}
            </p>
          </div>
        </section>

        {/* ── Right: Weather + precautions or Empty State ── */}
        <section aria-live="polite" className="space-y-6 lg:col-span-7">
          {locationOptions.length > 0 ? (
            <div className="card-vibrant space-y-3 border border-emerald-100 p-5 sm:p-6">
              <h2 className="text-lg font-extrabold text-ink">
                {t.dailyLife.locationOptionsTitle}
              </h2>
              <ul className="space-y-2">
                {locationOptions.map((option) => (
                  <li key={option.id}>
                    <button
                      type="button"
                      aria-pressed={selectedLocationId === option.id}
                      aria-label={`${t.dailyLife.chooseLocationButton}: ${formatLocationOption(option)}`}
                      onClick={() => setSelectedLocationId(option.id)}
                      className={`w-full rounded-xl border p-3 text-left text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                        selectedLocationId === option.id
                          ? "border-emerald-500 bg-emerald-50"
                          : "border-slate-200 bg-white hover:border-emerald-300"
                      }`}
                    >
                      <span className="block font-semibold text-ink">
                        {formatLocationOption(option)}
                      </span>
                      <span className="mt-1 block text-xs text-ink-subtle">
                        {t.dailyLife.chooseLocationButton}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {locationOptions.length > 0 ? null : !activeSample && !activeLiveData ? (
            <div className="card-vibrant flex flex-col items-center justify-center border border-dashed border-emerald-200 bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/70 p-10 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-daily-gradient text-white shadow-lg">
                <CloudSun className="h-8 w-8" aria-hidden="true" />
              </div>
              <h2 className="mt-5 text-xl font-extrabold text-ink">
                {t.dailyLife.title}
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
                {t.dailyLife.demoNote}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                {DAILY_LIFE_SAMPLES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSelectScenario(sample)}
                    className="rounded-xl border border-emerald-200 bg-white px-4 py-2 text-xs font-bold text-emerald-700 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-emerald-50"
                  >
                    {pick(sample.title)}
                  </button>
                ))}
              </div>
            </div>
          ) : activeLiveData ? (
            <div className="space-y-5">
              <div className="card-vibrant border border-emerald-100 p-5 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-semibold text-sky-900">
                  <span>
                    {liveDataIsCurrent
                      ? t.dailyLife.liveDataBadge
                      : t.dailyLife.nonCurrentDataBadge}
                  </span>
                </div>

                <VoiceOutput
                  language={language}
                  text={spokenLiveDailyLifeText}
                  accentClass="bg-daily-gradient"
                />

                <div className="mt-4">
                  <h2 className="text-lg font-extrabold text-ink">
                    {activeLiveData.locationLabel}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                    {t.dailyLife.liveDisclaimer}
                  </p>
                  {activeLiveData.timezone ? (
                    <p className="mt-1 text-xs text-ink-subtle">
                      {t.dailyLife.timezoneLabel}: {activeLiveData.timezone}
                    </p>
                  ) : null}
                  <p className="mt-1 text-xs text-ink-subtle">
                    {t.dailyLife.retrievedAtLabel}:{" "}
                    {activeLiveData.fetchedAt ?? t.dailyLife.notProvided}
                  </p>
                </div>

                {status?.kind === "notice" && status.code === "partial" ? (
                  <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                    {t.dailyLife.partialDataNotice}
                  </p>
                ) : null}

                <div className="mt-5 grid gap-4 xl:grid-cols-2">
                  <section className="rounded-2xl border border-sky-100 bg-sky-50/40 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-ink">
                          {t.dailyLife.currentConditionsTitle}
                        </h3>
                        <p className="mt-1 text-xs text-ink-subtle">
                          {t.dailyLife.currentModelEstimate}
                        </p>
                      </div>
                      <CloudSun className="h-5 w-5 shrink-0 text-sky-600" aria-hidden="true" />
                    </div>
                    <p className="mt-3 text-xs text-ink-subtle">
                      {t.dailyLife.timestampLabel}:{" "}
                      {activeLiveData.weather.time ?? t.dailyLife.notProvided}
                    </p>
                    {activeLiveData.weather.status === "stale" ? (
                      <p className="mt-2 text-xs font-semibold text-amber-800">
                        {t.dailyLife.staleDataWarning}
                      </p>
                    ) : null}
                    {activeLiveData.weather.status === "unavailable" ? (
                      <p className="mt-2 text-xs font-semibold text-amber-800">
                        {t.dailyLife.dataUnavailable}
                      </p>
                    ) : null}
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {[
                        {
                          Icon: Thermometer,
                          label: t.dailyLife.metrics.temperature,
                          value: formatValue(
                            activeLiveData.weather.temperatureC,
                            " °C",
                            language,
                            t.dailyLife.notProvided
                          ),
                        },
                        {
                          Icon: Activity,
                          label: t.dailyLife.metrics.feelsLike,
                          value: formatValue(
                            activeLiveData.weather.feelsLikeC,
                            " °C",
                            language,
                            t.dailyLife.notProvided
                          ),
                        },
                        {
                          Icon: Droplets,
                          label: t.dailyLife.metrics.humidity,
                          value: formatValue(
                            activeLiveData.weather.humidityPercent,
                            "%",
                            language,
                            t.dailyLife.notProvided
                          ),
                        },
                        {
                          Icon: Wind,
                          label: t.dailyLife.metrics.windSpeed,
                          value: formatValue(
                            activeLiveData.weather.windSpeedKmh,
                            " km/h",
                            language,
                            t.dailyLife.notProvided
                          ),
                        },
                      ].map(({ Icon, label, value }) => (
                        <div key={label} className="rounded-xl border border-white bg-white p-3">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-subtle">
                            <Icon className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                            <span>{label}</span>
                          </div>
                          <p className="mt-1 font-mono text-lg font-bold text-ink">{value}</p>
                        </div>
                      ))}
                    </div>
                    <p className="mt-3 text-sm font-semibold text-ink">
                      {liveWeatherConditionKey
                        ? t.dailyLife.weatherConditions[liveWeatherConditionKey]
                        : t.dailyLife.weatherConditionUnknown.replace(
                            "{code}",
                            activeLiveData.weather.weatherCode === null
                              ? t.dailyLife.notProvided
                              : String(activeLiveData.weather.weatherCode)
                          )}
                    </p>
                  </section>

                  <section className="rounded-2xl border border-violet-100 bg-violet-50/40 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-ink">
                          {t.dailyLife.airQualityTitle}
                        </h3>
                        <p className="mt-1 text-xs text-ink-subtle">
                          {t.dailyLife.currentModelEstimate}
                        </p>
                      </div>
                      <Wind className="h-5 w-5 shrink-0 text-violet-600" aria-hidden="true" />
                    </div>
                    <p className="mt-3 text-xs text-ink-subtle">
                      {t.dailyLife.timestampLabel}:{" "}
                      {activeLiveData.airQuality.time ?? t.dailyLife.notProvided}
                    </p>
                    {activeLiveData.airQuality.status === "stale" ? (
                      <p className="mt-2 text-xs font-semibold text-amber-800">
                        {t.dailyLife.staleDataWarning}
                      </p>
                    ) : null}
                    {activeLiveData.airQuality.status === "unavailable" ? (
                      <p className="mt-2 text-xs font-semibold text-amber-800">
                        {t.dailyLife.dataUnavailable}
                      </p>
                    ) : null}
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {[
                        [t.dailyLife.metrics.europeanAqi, formatValue(activeLiveData.airQuality.europeanAqi, "", language, t.dailyLife.notProvided)],
                        [t.dailyLife.metrics.usAqi, formatValue(activeLiveData.airQuality.usAqi, "", language, t.dailyLife.notProvided)],
                        [t.dailyLife.metrics.pm25, formatValue(activeLiveData.airQuality.pm25, " μg/m³", language, t.dailyLife.notProvided)],
                        [t.dailyLife.metrics.pm10, formatValue(activeLiveData.airQuality.pm10, " μg/m³", language, t.dailyLife.notProvided)],
                        [t.dailyLife.metrics.carbonMonoxide, formatValue(activeLiveData.airQuality.carbonMonoxide, " μg/m³", language, t.dailyLife.notProvided)],
                        [t.dailyLife.metrics.nitrogenDioxide, formatValue(activeLiveData.airQuality.nitrogenDioxide, " μg/m³", language, t.dailyLife.notProvided)],
                        [t.dailyLife.metrics.sulphurDioxide, formatValue(activeLiveData.airQuality.sulphurDioxide, " μg/m³", language, t.dailyLife.notProvided)],
                        [t.dailyLife.metrics.ozone, formatValue(activeLiveData.airQuality.ozone, " μg/m³", language, t.dailyLife.notProvided)],
                      ].map(([label, value]) => (
                        <div key={label} className="rounded-xl border border-white bg-white p-3">
                          <p className="text-xs font-semibold text-ink-subtle">{label}</p>
                          <p className="mt-1 font-mono text-lg font-bold text-ink">{value}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                <section className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-ink">
                    <CloudSun className="h-4 w-4 text-sky-600" aria-hidden="true" />
                    <h3>{t.dailyLife.forecastTitle}</h3>
                  </div>
                  <p className="mt-1 text-xs text-ink-subtle">
                    {t.dailyLife.forecastModelEstimate}
                    {activeLiveData.weather.forecast.date
                      ? ` · ${activeLiveData.weather.forecast.date}`
                      : ""}
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {[
                      [t.dailyLife.metrics.maximumTemperature, formatValue(activeLiveData.weather.forecast.maximumTemperatureC, " °C", language, t.dailyLife.notProvided)],
                      [t.dailyLife.metrics.minimumTemperature, formatValue(activeLiveData.weather.forecast.minimumTemperatureC, " °C", language, t.dailyLife.notProvided)],
                      [t.dailyLife.metrics.precipitationChance, formatValue(activeLiveData.weather.forecast.precipitationProbabilityPercent, "%", language, t.dailyLife.notProvided)],
                      [
                        t.dailyLife.forecastTitle,
                        (() => {
                          const code = activeLiveData.weather.forecast.weatherCode;
                          const key = getWeatherConditionKey(code);
                          return key
                            ? t.dailyLife.weatherConditions[key]
                            : code === null
                              ? t.dailyLife.notProvided
                              : t.dailyLife.weatherConditionUnknown.replace("{code}", String(code));
                        })(),
                      ],
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-xl border border-white bg-white p-3">
                        <p className="text-xs font-semibold text-ink-subtle">{label}</p>
                        <p className="mt-1 font-mono text-sm font-bold text-ink">{value}</p>
                      </div>
                    ))}
                  </div>
                </section>

                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                  <p>{t.dailyLife.locationGridNote}</p>
                  <p className="mt-2 font-semibold">{t.dailyLife.reportedSymptomsLabel}:</p>
                  <p>{symptomNote.trim() || t.dailyLife.notProvided}</p>
                </div>

                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs">
                  <span className="font-semibold text-ink">{t.dailyLife.sourceAttribution}</span>
                  <a
                    href="https://open-meteo.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-emerald-800 underline"
                  >
                    {t.dailyLife.openMeteoAttribution}
                  </a>
                  <a
                    href="https://creativecommons.org/licenses/by/4.0/"
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-emerald-800 underline"
                  >
                    {t.dailyLife.licenseAttribution}
                  </a>
                  <a
                    href="https://ads.atmosphere.copernicus.eu/"
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-emerald-800 underline"
                  >
                    {t.dailyLife.camsAttribution}
                  </a>
                  <a
                    href="https://www.geonames.org/"
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-emerald-800 underline"
                  >
                    {t.dailyLife.geoNamesAttribution}
                  </a>
                </div>
              </div>
              {guidancePanel}
            </div>
          ) : !activeSample ? (
            <div className="card-vibrant flex flex-col items-center justify-center border border-dashed border-emerald-200 bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/70 p-10 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-daily-gradient text-white shadow-lg">
                <CloudSun className="h-8 w-8" aria-hidden="true" />
              </div>
              <h2 className="mt-5 text-xl font-extrabold text-ink">
                {t.dailyLife.title}
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
                {t.dailyLife.demoNote}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                {DAILY_LIFE_SAMPLES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSelectScenario(sample)}
                    className="rounded-xl border border-emerald-200 bg-white px-4 py-2 text-xs font-bold text-emerald-700 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-emerald-50"
                  >
                    {pick(sample.title)}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Weather card */}
          <div className="card-vibrant border border-emerald-100 p-5 sm:p-6">
            {/* Fictional banner */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 px-3.5 py-2 text-xs font-semibold text-amber-900">
              <span className="inline-flex items-center gap-1.5">
                <FlaskConical className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                {t.dailyLife.metrics.fictionalBanner}
              </span>
              <span className="font-mono text-[10px] font-bold uppercase">{t.demo.badge}</span>
            </div>

            <div className="mb-4">
              <VoiceOutput
                language={language}
                text={spokenDailyLifeText}
                accentClass="bg-daily-gradient"
              />
            </div>

            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-ink">{pick(activeSample.locationLabel)}</h2>
                <p className="mt-0.5 text-sm leading-relaxed text-ink-muted">{pick(activeSample.weatherSummary)}</p>
              </div>
              <UncertaintyBadge level={activeSample.confidence} />
            </div>

            {/* Metric cards */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                {
                  Icon: Thermometer,
                  label: t.dailyLife.metrics.temperature,
                  value: `${activeSample.temperatureC}°C`,
                  color: "text-orange-500",
                  bg: "from-orange-50 to-amber-50",
                  border: "border-orange-100",
                },
                {
                  Icon: Activity,
                  label: t.dailyLife.metrics.feelsLike,
                  value: `${activeSample.feelsLikeC}°C`,
                  color: "text-blue-500",
                  bg: "from-blue-50 to-cyan-50",
                  border: "border-blue-100",
                },
                {
                  Icon: Droplets,
                  label: t.dailyLife.metrics.humidity,
                  value: `${activeSample.humidityPercent}%`,
                  color: "text-cyan-500",
                  bg: "from-cyan-50 to-teal-50",
                  border: "border-cyan-100",
                },
                {
                  Icon: Wind,
                  label: t.dailyLife.metrics.aqi,
                  value: `${activeSample.aqiValue}`,
                  color: "text-purple-500",
                  bg: "from-purple-50 to-violet-50",
                  border: "border-purple-100",
                  extra: (
                    <span className={`mt-1 inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold ${aqiVisual.badge} ring-1 ${aqiVisual.ring}`}>
                      {t.dailyLife.aqiLabels[activeSample.aqiCategory]}
                    </span>
                  ),
                },
              ].map(({ Icon, label, value, color, bg, border, extra }) => (
                <div
                  key={label}
                  className={`rounded-2xl border ${border} bg-gradient-to-b ${bg} p-3.5`}
                >
                  <div className={`flex items-center gap-1.5 text-xs font-semibold text-ink-subtle`}>
                    <Icon className={`h-3.5 w-3.5 ${color}`} aria-hidden="true" />
                    <span>{label}</span>
                  </div>
                  <p className="mt-1.5 font-mono text-2xl font-extrabold text-ink">{value}</p>
                  {extra ?? (
                    <span className="text-[10px] font-semibold text-amber-700">
                      {t.dailyLife.metrics.fictionalSnapshot}
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* AQI visual bar */}
            <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 p-3">
              <div className={`h-3 w-full overflow-hidden rounded-full ${aqiVisual.barBg}`}>
                <div
                  className={`h-full rounded-full transition-all duration-700 ${aqiVisual.bar} ${aqiVisual.width}`}
                />
              </div>
            </div>

            {/* Symptoms + uncertainty note */}
            <div className="mt-4 rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50/60 to-teal-50/40 p-3.5 text-sm">
              <span className="font-bold text-ink">{t.dailyLife.reportedSymptomsLabel}: </span>
              <span className="text-ink-muted">{pick(activeSample.reportedSymptoms)}</span>
            </div>
            <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
              {pick(activeSample.uncertaintyNote)}
            </p>
          </div>

          {/* Precautions */}
          <div className="space-y-3">
            <h3 className="text-lg font-extrabold text-ink">{t.dailyLife.precautionsTitle}</h3>
            {sortedPrecautions.map((item) => {
              const isHigh = item.priority === "high";
              return (
                <article
                  key={item.id}
                  className={`card-vibrant border p-4 sm:p-5 ${
                    isHigh
                      ? "border-emerald-200 border-l-4 border-l-emerald-500 bg-gradient-to-br from-emerald-50/40 to-teal-50/30"
                      : "border-slate-200"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          isHigh
                            ? "bg-daily-gradient text-white shadow-sm"
                            : "bg-slate-100 text-ink-muted"
                        }`}
                      >
                        {isHigh ? t.dailyLife.priorityHighLabel : t.dailyLife.priorityStandardLabel}
                      </span>
                      <h4 className="text-base font-bold text-ink">{pick(item.title)}</h4>
                    </div>
                    <UncertaintyBadge level={item.confidence} />
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">{pick(item.action)}</p>
                  {item.note ? (
                    <p className="mt-2 text-xs font-medium text-amber-800">{pick(item.note)}</p>
                  ) : null}
                </article>
              );
            })}
          </div>

          {/* Seek care */}
          <div className="relative overflow-hidden rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50 to-orange-50 p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-rose-900">
              <HeartPulse className="h-4 w-4 text-rose-600" aria-hidden="true" />
              <h3>{t.dailyLife.seekCareTitle}</h3>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-sm text-rose-900/90">
              {activeSample.seekCareTriggers.map((trigger) => (
                <li key={trigger.en} className="flex items-start gap-2">
                  <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  <span>{pick(trigger)}</span>
                </li>
              ))}
            </ul>
          </div>
          {guidancePanel}
            </>
          )}
        </section>
      </div>
    </div>
    </div>
  );
}
