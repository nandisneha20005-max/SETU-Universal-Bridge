import { NextResponse } from "next/server";
import { DAILY_LIFE_SAMPLES } from "@/data/dailyLifeSamples";
import type { DailyLifeAnalyzeResponse } from "@/lib/ai/types";
import {
  calculateDailyLifeDataStatus,
  DAILY_LIFE_AIR_QUALITY_STALE_AFTER_MS,
  DAILY_LIFE_WEATHER_STALE_AFTER_MS,
} from "@/lib/dailyLifeFreshness";
import type {
  DailyLifeCoordinates,
  DailyLifeLiveData,
  DailyLifeLocationOption,
  Language,
} from "@/types/bridge";

export const dynamic = "force-dynamic";

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";
const AIR_QUALITY_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";
const PROVIDER_TIMEOUT_MS = 10_000;

interface GeocodingResult extends DailyLifeLocationOption {
  latitude: number;
  longitude: number;
}

interface ParsedRequest {
  language: Language;
  sampleId?: string;
  location?: string;
  locationId?: number;
  coordinates?: DailyLifeCoordinates;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isLanguage(value: unknown): value is Language {
  return value === "en" || value === "bn" || value === "hi";
}

function parseCoordinates(value: unknown): DailyLifeCoordinates | null {
  if (!isRecord(value)) return null;

  const { latitude, longitude } = value;
  if (
    typeof latitude !== "number" ||
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90 ||
    typeof longitude !== "number" ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }

  return { latitude, longitude };
}

function parseRequest(value: unknown): ParsedRequest | null {
  if (!isRecord(value) || !isLanguage(value.language)) return null;

  const sampleId =
    typeof value.sampleId === "string" && value.sampleId.trim()
      ? value.sampleId.trim()
      : undefined;
  const location =
    typeof value.location === "string" && value.location.trim()
      ? value.location.trim()
      : undefined;
  const locationId = value.locationId;
  const parsedCoordinates =
    value.coordinates === undefined ? undefined : parseCoordinates(value.coordinates);
  const coordinates = parsedCoordinates ?? undefined;

  if (
    (value.sampleId !== undefined && value.sampleId !== "" && !sampleId) ||
    (value.location !== undefined &&
      value.location !== "" &&
      (!location || location.length > 120 || /[\u0000-\u001f\u007f]/.test(location))) ||
    (value.locationId !== undefined &&
      (typeof locationId !== "number" ||
        !Number.isSafeInteger(locationId) ||
        locationId <= 0)) ||
    (value.coordinates !== undefined && !parsedCoordinates)
  ) {
    return null;
  }

  if (sampleId && !DAILY_LIFE_SAMPLES.some((sample) => sample.id === sampleId)) {
    return null;
  }

  const inputCount = [sampleId, location, locationId, coordinates].filter(
    (input) => input !== undefined
  ).length;
  if (inputCount !== 1) return null;

  return {
    language: value.language,
    sampleId,
    location,
    locationId: typeof locationId === "number" ? locationId : undefined,
    coordinates,
  };
}

function errorResponse(
  errorCode:
    | "invalidRequest"
    | "locationNotFound"
    | "providerUnavailable"
    | "dataUnavailable"
    | "liveUnavailableInDemo",
  status: number
) {
  const response: DailyLifeAnalyzeResponse = {
    mode: "error",
    module: "daily-life",
    data: null,
    errorCode,
  };
  return NextResponse.json(response, { status });
}

function finiteNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function firstString(value: unknown): string | null {
  return Array.isArray(value) && typeof value[0] === "string" ? value[0] : null;
}

function firstNumber(value: unknown): number | null {
  return Array.isArray(value) ? finiteNumber(value[0]) : null;
}

function parseWeatherData(value: unknown): DailyLifeLiveData["weather"] {
  const utcOffsetSeconds =
    isRecord(value) && Number.isInteger(value.utc_offset_seconds)
      ? finiteNumber(value.utc_offset_seconds)
      : null;
  const current = isRecord(value) && isRecord(value.current) ? value.current : {};
  const daily = isRecord(value) && isRecord(value.daily) ? value.daily : {};
  const temperatureC = finiteNumber(current.temperature_2m);
  const feelsLikeC = finiteNumber(current.apparent_temperature);
  const humidityPercent = finiteNumber(current.relative_humidity_2m);
  const windSpeedKmh = finiteNumber(current.wind_speed_10m);
  const weatherCode = finiteNumber(current.weather_code);
  const time = typeof current.time === "string" ? current.time : null;
  const hasCurrentValues = [
    temperatureC,
    feelsLikeC,
    humidityPercent,
    windSpeedKmh,
    weatherCode,
  ].some((entry) => entry !== null);

  return {
    status: calculateDailyLifeDataStatus(
      time,
      hasCurrentValues,
      DAILY_LIFE_WEATHER_STALE_AFTER_MS,
      utcOffsetSeconds
    ),
    time,
    utcOffsetSeconds,
    temperatureC,
    feelsLikeC,
    humidityPercent,
    windSpeedKmh,
    weatherCode,
    forecast: {
      date: firstString(daily.time),
      weatherCode: firstNumber(daily.weather_code),
      maximumTemperatureC: firstNumber(daily.temperature_2m_max),
      minimumTemperatureC: firstNumber(daily.temperature_2m_min),
      precipitationProbabilityPercent: firstNumber(
        daily.precipitation_probability_max
      ),
    },
  };
}

function parseAirQualityData(value: unknown): DailyLifeLiveData["airQuality"] {
  const utcOffsetSeconds =
    isRecord(value) && Number.isInteger(value.utc_offset_seconds)
      ? finiteNumber(value.utc_offset_seconds)
      : null;
  const current = isRecord(value) && isRecord(value.current) ? value.current : {};
  const time = typeof current.time === "string" ? current.time : null;
  const europeanAqi = finiteNumber(current.european_aqi);
  const usAqi = finiteNumber(current.us_aqi);
  const pm25 = finiteNumber(current.pm2_5);
  const pm10 = finiteNumber(current.pm10);
  const carbonMonoxide = finiteNumber(current.carbon_monoxide);
  const nitrogenDioxide = finiteNumber(current.nitrogen_dioxide);
  const sulphurDioxide = finiteNumber(current.sulphur_dioxide);
  const ozone = finiteNumber(current.ozone);
  const hasValues = [
    europeanAqi,
    usAqi,
    pm25,
    pm10,
    carbonMonoxide,
    nitrogenDioxide,
    sulphurDioxide,
    ozone,
  ].some((entry) => entry !== null);

  return {
    status: calculateDailyLifeDataStatus(
      time,
      hasValues,
      DAILY_LIFE_AIR_QUALITY_STALE_AFTER_MS,
      utcOffsetSeconds
    ),
    time,
    utcOffsetSeconds,
    europeanAqi,
    usAqi,
    pm25,
    pm10,
    carbonMonoxide,
    nitrogenDioxide,
    sulphurDioxide,
    ozone,
  };
}

async function fetchProviderJson(url: URL): Promise<unknown | null> {
  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
  });
  if (!response.ok) return null;
  try {
    return (await response.json()) as unknown;
  } catch {
    return null;
  }
}

function parseGeocodingResult(value: unknown): GeocodingResult | null {
  if (!isRecord(value)) return null;

  const id = value.id;
  const latitude = finiteNumber(value.latitude);
  const longitude = finiteNumber(value.longitude);
  const name = value.name;
  const country = value.country;
  const countryCode = value.country_code;

  if (
    typeof id !== "number" ||
    !Number.isSafeInteger(id) ||
    typeof name !== "string" ||
    typeof country !== "string" ||
    typeof countryCode !== "string" ||
    latitude === null ||
    longitude === null
  ) {
    return null;
  }

  return {
    id,
    name,
    admin1: typeof value.admin1 === "string" ? value.admin1 : null,
    country,
    countryCode,
    latitude,
    longitude,
  };
}

function geocodingLanguage(language: Language): string {
  return language === "bn" ? "bn" : language === "hi" ? "hi" : "en";
}

async function resolveLocation(
  request: ParsedRequest
): Promise<
  | { kind: "resolved"; result: GeocodingResult }
  | { kind: "options"; options: DailyLifeLocationOption[] }
  | { kind: "not-found" }
  | { kind: "provider-error" }
> {
  const url =
    request.locationId !== undefined
      ? new URL(`${GEOCODING_URL}/get`)
      : new URL(`${GEOCODING_URL}/search`);
  url.searchParams.set("language", geocodingLanguage(request.language));

  if (request.locationId !== undefined) {
    url.searchParams.set("id", String(request.locationId));
    let payload: unknown | null;
    try {
      payload = await fetchProviderJson(url);
    } catch {
      return { kind: "provider-error" };
    }

    const result = parseGeocodingResult(payload);
    return result ? { kind: "resolved", result } : { kind: "not-found" };
  }

  url.searchParams.set("name", request.location ?? "");
  url.searchParams.set("count", "10");
  url.searchParams.set("format", "json");

  let payload: unknown | null;
  try {
    payload = await fetchProviderJson(url);
  } catch {
    return { kind: "provider-error" };
  }

  if (!isRecord(payload) || payload.error === true) {
    return { kind: "provider-error" };
  }
  const rawResults = Array.isArray(payload.results) ? payload.results : [];
  const results = rawResults
    .map(parseGeocodingResult)
    .filter((result): result is GeocodingResult => result !== null);
  if (rawResults.length > 0 && results.length === 0) {
    return { kind: "provider-error" };
  }
  if (results.length === 0) return { kind: "not-found" };
  if (results.length > 1) {
    return {
      kind: "options",
      options: results.map(({ id, name, admin1, country, countryCode }) => ({
        id,
        name,
        admin1,
        country,
        countryCode,
      })),
    };
  }

  return { kind: "resolved", result: results[0] };
}

function makeWeatherUrl(latitude: number, longitude: number): URL {
  const url = new URL(WEATHER_URL);
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set(
    "current",
    "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m"
  );
  url.searchParams.set(
    "daily",
    "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max"
  );
  url.searchParams.set("forecast_days", "1");
  url.searchParams.set("timezone", "auto");
  return url;
}

function makeAirQualityUrl(latitude: number, longitude: number): URL {
  const url = new URL(AIR_QUALITY_URL);
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set(
    "current",
    "european_aqi,us_aqi,pm2_5,pm10,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone"
  );
  url.searchParams.set("timezone", "auto");
  return url;
}

async function loadWeather(
  latitude: number,
  longitude: number
): Promise<{ data: DailyLifeLiveData["weather"]; timezone: string | null }> {
  try {
    const payload = await fetchProviderJson(makeWeatherUrl(latitude, longitude));
    return {
      data: parseWeatherData(payload),
      timezone:
        isRecord(payload) && typeof payload.timezone === "string"
          ? payload.timezone
          : null,
    };
  } catch {
    return { data: parseWeatherData(null), timezone: null };
  }
}

async function loadAirQuality(
  latitude: number,
  longitude: number
): Promise<{
  data: DailyLifeLiveData["airQuality"];
  timezone: string | null;
}> {
  try {
    const payload = await fetchProviderJson(
      makeAirQualityUrl(latitude, longitude)
    );
    return {
      data: parseAirQualityData(payload),
      timezone:
        isRecord(payload) && typeof payload.timezone === "string"
          ? payload.timezone
          : null,
    };
  } catch {
    return { data: parseAirQualityData(null), timezone: null };
  }
}

function resultHasData(data: DailyLifeLiveData): boolean {
  return (
    data.weather.status !== "unavailable" ||
    data.airQuality.status !== "unavailable" ||
    data.weather.forecast.date !== null ||
    data.weather.forecast.weatherCode !== null ||
    data.weather.forecast.maximumTemperatureC !== null ||
    data.weather.forecast.minimumTemperatureC !== null ||
    data.weather.forecast.precipitationProbabilityPercent !== null
  );
}

export async function POST(request: Request) {
  let requestBody: unknown;
  try {
    requestBody = await request.json();
  } catch {
    return errorResponse("invalidRequest", 400);
  }

  const parsed = parseRequest(requestBody);
  if (!parsed) return errorResponse("invalidRequest", 400);

  if (parsed.sampleId) {
    const sample = DAILY_LIFE_SAMPLES.find(
      (candidate) => candidate.id === parsed.sampleId
    );
    if (!sample) return errorResponse("invalidRequest", 400);

    const response: DailyLifeAnalyzeResponse = {
      mode: "demo",
      module: "daily-life",
      data: sample,
      notice: "demo",
    };
    return NextResponse.json(response);
  }

  if (process.env.SETU_DEMO_MODE !== "false") {
    return errorResponse("liveUnavailableInDemo", 503);
  }

  let locationLabel: string;
  let latitude: number;
  let longitude: number;

  if (parsed.coordinates) {
    ({ latitude, longitude } = parsed.coordinates);
    locationLabel = `Coordinates ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
  } else {
    const resolution = await resolveLocation(parsed);
    if (resolution.kind === "provider-error") {
      return errorResponse("providerUnavailable", 502);
    }
    if (resolution.kind === "not-found") {
      return errorResponse("locationNotFound", 404);
    }
    if (resolution.kind === "options") {
      const response: DailyLifeAnalyzeResponse = {
        mode: "live",
        module: "daily-life",
        data: null,
        notice: "chooseLocation",
        locationOptions: resolution.options,
      };
      return NextResponse.json(response);
    }

    ({ latitude, longitude } = resolution.result);
    locationLabel = [
      resolution.result.name,
      resolution.result.admin1,
      resolution.result.country,
    ]
      .filter(Boolean)
      .join(", ");
  }

  const [weatherResult, airQualityResult] = await Promise.all([
    loadWeather(latitude, longitude),
    loadAirQuality(latitude, longitude),
  ]);
  const { data: weather } = weatherResult;
  const { data: airQuality } = airQualityResult;
  const data: DailyLifeLiveData = {
    locationLabel,
    timezone: weatherResult.timezone ?? airQualityResult.timezone,
    fetchedAt: new Date().toISOString(),
    weather,
    airQuality,
  };

  if (!resultHasData(data)) return errorResponse("dataUnavailable", 502);

  const notice: "live" | "partial" =
    weather.status === "unavailable" || airQuality.status === "unavailable"
      ? "partial"
      : "live";
  const liveResponse: DailyLifeAnalyzeResponse = {
    mode: "live",
    module: "daily-life",
    data,
    notice,
  };
  return NextResponse.json(liveResponse);
}
