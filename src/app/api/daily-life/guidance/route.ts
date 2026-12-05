import { NextResponse } from "next/server";
import {
  DailyLifeGuidanceGenerationError,
  generateDailyLifeGuidance,
  getGeminiServerStatus,
} from "@/lib/ai/geminiClient";
import {
  calculateDailyLifeDataStatus,
  DAILY_LIFE_AIR_QUALITY_STALE_AFTER_MS,
  DAILY_LIFE_WEATHER_STALE_AFTER_MS,
  parseDailyLifeProviderTimestamp,
} from "@/lib/dailyLifeFreshness";
import type {
  DailyLifeGuidanceResponse,
} from "@/lib/ai/types";
import type {
  DailyLifeDataStatus,
  DailyLifeGuidanceDataState,
  DailyLifeLiveData,
  Language,
} from "@/types/bridge";

export const dynamic = "force-dynamic";

const MAX_REQUEST_BYTES = 48_000;
const MAX_SYMPTOM_LENGTH = 1_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseLanguage(value: unknown): Language | null {
  return value === "en" || value === "bn" || value === "hi" ? value : null;
}

function parseNullableString(
  value: unknown,
  maxLength: number,
  allowEmpty = false
): string | null | undefined {
  if (value === null) return null;
  if (
    typeof value !== "string" ||
    value.length > maxLength ||
    /[\u0000-\u001f\u007f]/.test(value) ||
    (!allowEmpty && value.trim().length === 0)
  ) {
    return undefined;
  }
  return value;
}

function parseNullableNumber(
  value: unknown,
  min: number,
  max: number,
  integer = false
): number | null | undefined {
  if (value === null) return null;
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < min ||
    value > max ||
    (integer && !Number.isInteger(value))
  ) {
    return undefined;
  }
  return value;
}

function parseProviderTimestamp(value: unknown): string | null {
  if (
    typeof value !== "string" ||
    value.length > 32 ||
    /[\u0000-\u001f\u007f]/.test(value) ||
    value.trim().length === 0
  ) {
    return null;
  }
  return value;
}

function parseUtcOffsetSeconds(value: unknown): number | null {
  const offset = parseNullableNumber(value, -24 * 60 * 60, 24 * 60 * 60, true);
  return offset === undefined ? null : offset;
}

function parseStatusAndTimestamp(
  timeValue: unknown,
  hasValues: boolean,
  utcOffsetSeconds: number | null,
  staleAfterMs: number,
  hasValidFetchedAt: boolean
): { status: DailyLifeDataStatus; time: string | null } | null {
  const candidateTime = parseProviderTimestamp(timeValue);
  const time =
    parseDailyLifeProviderTimestamp(candidateTime, utcOffsetSeconds) === null
      ? null
      : candidateTime;
  return {
    status: calculateDailyLifeDataStatus(
      time,
      hasValues && hasValidFetchedAt,
      staleAfterMs,
      utcOffsetSeconds
    ),
    time,
  };
}

function parseLiveData(value: unknown): DailyLifeLiveData | null {
  if (!isRecord(value) || !isRecord(value.weather) || !isRecord(value.airQuality)) {
    return null;
  }

  const locationLabel = parseNullableString(value.locationLabel, 180);
  const timezone = parseNullableString(value.timezone, 80);
  const fetchedAt =
    typeof value.fetchedAt === "string" &&
    value.fetchedAt.length <= 40 &&
    !/[\u0000-\u001f\u007f]/.test(value.fetchedAt) &&
    /(?:Z|[+-]\d{2}:?\d{2})$/i.test(value.fetchedAt) &&
    Number.isFinite(Date.parse(value.fetchedAt))
      ? value.fetchedAt
      : null;
  if (
    !locationLabel ||
    locationLabel === undefined ||
    timezone === undefined
  ) {
    return null;
  }

  const rawWeather = value.weather;
  const rawForecast = rawWeather.forecast;
  const rawAir = value.airQuality;
  if (!isRecord(rawForecast)) return null;

  const temperatureC = parseNullableNumber(rawWeather.temperatureC, -100, 70);
  const feelsLikeC = parseNullableNumber(rawWeather.feelsLikeC, -100, 70);
  const humidityPercent = parseNullableNumber(rawWeather.humidityPercent, 0, 100);
  const windSpeedKmh = parseNullableNumber(rawWeather.windSpeedKmh, 0, 400);
  const weatherCode = parseNullableNumber(rawWeather.weatherCode, 0, 99, true);
  const weatherUtcOffsetSeconds = parseUtcOffsetSeconds(
    rawWeather.utcOffsetSeconds
  );
  const forecastDate = parseNullableString(rawForecast.date, 32);
  const forecastWeatherCode = parseNullableNumber(
    rawForecast.weatherCode,
    0,
    99,
    true
  );
  const maximumTemperatureC = parseNullableNumber(
    rawForecast.maximumTemperatureC,
    -100,
    70
  );
  const minimumTemperatureC = parseNullableNumber(
    rawForecast.minimumTemperatureC,
    -100,
    70
  );
  const precipitationProbabilityPercent = parseNullableNumber(
    rawForecast.precipitationProbabilityPercent,
    0,
    100
  );
  const europeanAqi = parseNullableNumber(rawAir.europeanAqi, 0, 1_000);
  const airUtcOffsetSeconds = parseUtcOffsetSeconds(rawAir.utcOffsetSeconds);
  const usAqi = parseNullableNumber(rawAir.usAqi, 0, 1_000);
  const pm25 = parseNullableNumber(rawAir.pm25, 0, 1_000_000);
  const pm10 = parseNullableNumber(rawAir.pm10, 0, 1_000_000);
  const carbonMonoxide = parseNullableNumber(
    rawAir.carbonMonoxide,
    0,
    1_000_000
  );
  const nitrogenDioxide = parseNullableNumber(
    rawAir.nitrogenDioxide,
    0,
    1_000_000
  );
  const sulphurDioxide = parseNullableNumber(
    rawAir.sulphurDioxide,
    0,
    1_000_000
  );
  const ozone = parseNullableNumber(rawAir.ozone, 0, 1_000_000);

  const nullableNumbers = [
    temperatureC,
    feelsLikeC,
    humidityPercent,
    windSpeedKmh,
    weatherCode,
    forecastWeatherCode,
    maximumTemperatureC,
    minimumTemperatureC,
    precipitationProbabilityPercent,
    europeanAqi,
    usAqi,
    pm25,
    pm10,
    carbonMonoxide,
    nitrogenDioxide,
    sulphurDioxide,
    ozone,
  ];
  if (
    nullableNumbers.some((number) => number === undefined) ||
    forecastDate === undefined
  ) {
    return null;
  }

  const weatherStatus = parseStatusAndTimestamp(
    rawWeather.time,
    [temperatureC, feelsLikeC, humidityPercent, windSpeedKmh, weatherCode].some(
      (number) => number !== null
    ),
    weatherUtcOffsetSeconds,
    DAILY_LIFE_WEATHER_STALE_AFTER_MS,
    fetchedAt !== null
  );
  const airStatus = parseStatusAndTimestamp(
    rawAir.time,
    [
      europeanAqi,
      usAqi,
      pm25,
      pm10,
      carbonMonoxide,
      nitrogenDioxide,
      sulphurDioxide,
      ozone,
    ].some((number) => number !== null),
    airUtcOffsetSeconds,
    DAILY_LIFE_AIR_QUALITY_STALE_AFTER_MS,
    fetchedAt !== null
  );
  if (!weatherStatus || !airStatus) return null;

  return {
    locationLabel,
    timezone,
    fetchedAt,
    weather: {
      ...weatherStatus,
      utcOffsetSeconds: weatherUtcOffsetSeconds,
      temperatureC: temperatureC ?? null,
      feelsLikeC: feelsLikeC ?? null,
      humidityPercent: humidityPercent ?? null,
      windSpeedKmh: windSpeedKmh ?? null,
      weatherCode: weatherCode ?? null,
      forecast: {
        date: forecastDate,
        weatherCode: forecastWeatherCode ?? null,
        maximumTemperatureC: maximumTemperatureC ?? null,
        minimumTemperatureC: minimumTemperatureC ?? null,
        precipitationProbabilityPercent:
          precipitationProbabilityPercent ?? null,
      },
    },
    airQuality: {
      ...airStatus,
      utcOffsetSeconds: airUtcOffsetSeconds,
      europeanAqi: europeanAqi ?? null,
      usAqi: usAqi ?? null,
      pm25: pm25 ?? null,
      pm10: pm10 ?? null,
      carbonMonoxide: carbonMonoxide ?? null,
      nitrogenDioxide: nitrogenDioxide ?? null,
      sulphurDioxide: sulphurDioxide ?? null,
      ozone: ozone ?? null,
    },
  };
}

function dataState(data: DailyLifeLiveData): Exclude<DailyLifeGuidanceDataState, "demo"> {
  const statuses = [data.weather.status, data.airQuality.status];
  if (statuses.every((status) => status === "unavailable")) return "unavailable";
  if (statuses.includes("stale")) return "stale";
  if (statuses.includes("unavailable")) return "partial";
  return "complete";
}

function errorResponse(
  errorCode:
    | "invalidRequest"
    | "liveUnavailableInDemo"
    | "geminiNotConfigured"
    | "providerUnavailable"
    | "malformedResponse"
    | "guidanceUnavailable",
  status: number
) {
  const response: DailyLifeGuidanceResponse = {
    mode: "error",
    module: "daily-life",
    data: null,
    errorCode,
  };
  return NextResponse.json(response, { status });
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
    return errorResponse("invalidRequest", 413);
  }

  let serializedBody: string;
  try {
    serializedBody = await request.text();
  } catch {
    return errorResponse("invalidRequest", 400);
  }
  if (new TextEncoder().encode(serializedBody).byteLength > MAX_REQUEST_BYTES) {
    return errorResponse("invalidRequest", 413);
  }

  let body: unknown;
  try {
    body = JSON.parse(serializedBody);
  } catch {
    return errorResponse("invalidRequest", 400);
  }
  if (!isRecord(body)) return errorResponse("invalidRequest", 400);

  const language = parseLanguage(body.language);
  const symptoms = parseNullableString(body.symptoms, MAX_SYMPTOM_LENGTH, true);
  const data = parseLiveData(body.data);
  if (
    !language ||
    symptoms === undefined ||
    symptoms === null ||
    /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(symptoms) ||
    !data
  ) {
    return errorResponse("invalidRequest", 400);
  }

  const serverStatus = getGeminiServerStatus();
  if (serverStatus.demoMode) {
    return errorResponse("liveUnavailableInDemo", 503);
  }
  if (!serverStatus.apiKeyPresent) {
    return errorResponse("geminiNotConfigured", 503);
  }

  try {
    const guidance = await generateDailyLifeGuidance(data, symptoms, language);
    const response: DailyLifeGuidanceResponse = {
      mode: "live",
      module: "daily-life",
      language,
      data: guidance,
      dataState: dataState(data),
      notice: "aiGenerated",
    };
    return NextResponse.json(response);
  } catch (error) {
    if (error instanceof DailyLifeGuidanceGenerationError) {
      console.error("Daily Life guidance generation failed", error.kind, error.stage);
      return errorResponse(error.kind, 502);
    }
    return errorResponse("guidanceUnavailable", 502);
  }
}
