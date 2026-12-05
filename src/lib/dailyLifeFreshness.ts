import type { DailyLifeDataStatus } from "@/types/bridge";

export const DAILY_LIFE_WEATHER_STALE_AFTER_MS = 6 * 60 * 60 * 1000;
export const DAILY_LIFE_AIR_QUALITY_STALE_AFTER_MS = 36 * 60 * 60 * 1000;

const PROVIDER_TIMESTAMP_PATTERN =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|([+-])(\d{2}):?(\d{2}))?$/i;

export function parseDailyLifeProviderTimestamp(
  time: string | null,
  utcOffsetSeconds: number | null,
): number | null {
  if (!time) return null;
  const parts = time.match(PROVIDER_TIMESTAMP_PATTERN);
  if (!parts) return null;

  const year = Number(parts[1]);
  const month = Number(parts[2]);
  const day = Number(parts[3]);
  const hour = Number(parts[4]);
  const minute = Number(parts[5]);
  const second = parts[6] ? Number(parts[6]) : 0;
  const daysInMonth = [
    31,
    year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ][month - 1];
  if (
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > (daysInMonth ?? 0) ||
    hour > 23 ||
    minute > 59 ||
    second > 59 ||
    (parts[9] && Number(parts[9]) > 23) ||
    (parts[10] && Number(parts[10]) > 59)
  ) {
    return null;
  }

  const hasExplicitOffset = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(time);
  const timestamp = hasExplicitOffset
    ? Date.parse(time)
    : utcOffsetSeconds !== null &&
        Number.isInteger(utcOffsetSeconds) &&
        Math.abs(utcOffsetSeconds) <= 24 * 60 * 60
      ? Date.parse(`${time}Z`) - utcOffsetSeconds * 1000
      : Number.NaN;

  return Number.isFinite(timestamp) ? timestamp : null;
}

export function calculateDailyLifeDataStatus(
  time: string | null,
  hasValues: boolean,
  staleAfterMs: number,
  utcOffsetSeconds: number | null,
  now = Date.now()
): DailyLifeDataStatus {
  if (!time || !hasValues) return "unavailable";
  const timestamp = parseDailyLifeProviderTimestamp(time, utcOffsetSeconds);
  if (timestamp === null) return "unavailable";

  const age = now - timestamp;
  return age > staleAfterMs || age < -60 * 60 * 1000
    ? "stale"
    : "available";
}
