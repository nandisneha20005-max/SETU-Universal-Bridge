"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin, MessageCircle, PhoneCall, RefreshCw } from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageProvider";
import { getEmergencyContactNumber } from "@/lib/emergencyContacts";

type Jurisdiction = "unknown" | "IN" | "BD";
type LocationState =
  | "idle"
  | "requesting"
  | "ready"
  | "denied"
  | "unavailable"
  | "timeout"
  | "unsupported";
type SosActivation = { kind: "dialer" | "local"; vibrated: boolean } | null;

function getMapsUrl(latitude: number, longitude: number) {
  const coordinates = `${latitude.toFixed(6)},${longitude.toFixed(6)}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(coordinates)}`;
}

function vibrateForSos() {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") {
    return false;
  }

  try {
    if (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return false;
    }
    return navigator.vibrate([160, 80, 160]);
  } catch {
    return false;
  }
}

export function EmergencySosActions({
  jurisdiction,
}: {
  jurisdiction: Jurisdiction;
}) {
  const { t } = useLanguage();
  const [activation, setActivation] = useState<SosActivation>(null);
  const activationLocked = useRef(false);
  const [locationState, setLocationState] = useState<LocationState>("idle");
  const [locationUrl, setLocationUrl] = useState<string | null>(null);
  const [messageDraft, setMessageDraft] = useState<string | null>(null);

  useEffect(() => {
    activationLocked.current = false;
    setActivation(null);
  }, [jurisdiction]);

  const emergencyNumber = getEmergencyContactNumber(jurisdiction);
  const jurisdictionInstruction =
    jurisdiction === "IN"
      ? t.emergency.indiaEmergencyInstruction
      : jurisdiction === "BD"
        ? t.emergency.bangladeshEmergencyInstruction
        : null;
  const emergencyDialerUrl = emergencyNumber ? `tel:${emergencyNumber}` : null;
  const currentDraft = messageDraft ?? t.emergency.sosWhatsAppDefaultMessage;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(currentDraft)}`;

  const activateSos = (kind: "dialer" | "local") => {
    if (activationLocked.current) return;
    activationLocked.current = true;
    setActivation({ kind, vibrated: vibrateForSos() });
  };

  const allowAnotherAttempt = () => {
    activationLocked.current = false;
    setActivation(null);
  };

  const requestLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocationState("unsupported");
      return;
    }

    setLocationState("requesting");
    try {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          if (
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude) ||
            latitude < -90 ||
            latitude > 90 ||
            longitude < -180 ||
            longitude > 180
          ) {
            setLocationState("unavailable");
            return;
          }

          const mapsUrl = getMapsUrl(latitude, longitude);
          setLocationUrl(mapsUrl);
          setLocationState("ready");
          setMessageDraft((current) => {
            const locationPrefix = `${t.emergency.sosWhatsAppLocationLine} `;
            const base = (current ?? t.emergency.sosWhatsAppDefaultMessage)
              .split("\n")
              .filter((line) => !line.startsWith(locationPrefix))
              .join("\n")
              .trimEnd();
            return `${base}${base ? "\n" : ""}${locationPrefix}${mapsUrl}`;
          });
        },
        (error) => {
          if (error.code === error.PERMISSION_DENIED) {
            setLocationState("denied");
          } else if (error.code === error.TIMEOUT) {
            setLocationState("timeout");
          } else {
            setLocationState("unavailable");
          }
        },
        { enableHighAccuracy: false, maximumAge: 0, timeout: 10000 }
      );
    } catch {
      setLocationState("unavailable");
    }
  };

  const locationMessage = {
    idle: "",
    requesting: t.emergency.sosLocationRequesting,
    ready: t.emergency.sosLocationReady,
    denied: t.emergency.sosLocationDenied,
    unavailable: t.emergency.sosLocationUnavailable,
    timeout: t.emergency.sosLocationTimeout,
    unsupported: t.emergency.sosLocationUnsupported,
  }[locationState];

  return (
    <section
      aria-labelledby="emergency-sos-title"
      className="card-vibrant mx-auto w-full max-w-7xl border-2 border-rose-300 bg-gradient-to-br from-rose-50 via-white to-orange-50 p-5 shadow-lg sm:p-6"
    >
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <div>
          <h2 id="emergency-sos-title" className="text-xl font-extrabold text-rose-900">
            {t.emergency.sosTitle}
          </h2>
          <p id="emergency-sos-description" className="mt-2 text-sm leading-relaxed text-ink">
            {t.emergency.sosDescription}
          </p>
          {jurisdictionInstruction ? (
            <p className="mt-2 text-xs leading-relaxed text-rose-900">
              {jurisdictionInstruction}
            </p>
          ) : null}
          {jurisdiction === "IN" ? (
            <a
              href="https://www.mha.gov.in/en/commoncontent/emergency-response-support-system-erss"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex min-h-10 items-center text-xs font-semibold text-rose-800 underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              {t.emergency.indiaEmergencySourceLabel}
            </a>
          ) : null}
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            {emergencyDialerUrl ? (
              activation?.kind === "dialer" ? (
                <button
                  type="button"
                  disabled
                  aria-describedby="emergency-sos-description"
                  className="inline-flex min-h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-emergency-gradient px-5 py-3 text-base font-extrabold text-white shadow-md opacity-90"
                >
                  <PhoneCall className="h-5 w-5" aria-hidden="true" />
                  {t.emergency.sosCallButton} ({emergencyNumber})
                </button>
              ) : (
                <a
                  href={emergencyDialerUrl}
                  onClick={(event) => {
                    if (activationLocked.current) {
                      event.preventDefault();
                      return;
                    }
                    activateSos("dialer");
                  }}
                  aria-describedby="emergency-sos-description"
                  className="inline-flex min-h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-emergency-gradient px-5 py-3 text-base font-extrabold text-white shadow-md transition hover:-translate-y-0.5 hover:opacity-90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-300 motion-reduce:transition-none"
                >
                  <PhoneCall className="h-5 w-5" aria-hidden="true" />
                  {t.emergency.sosCallButton} ({emergencyNumber})
                </a>
              )
            ) : (
              <button
                type="button"
                onClick={() => activateSos("local")}
                disabled={activation?.kind === "local"}
                aria-describedby="emergency-sos-description"
                className="inline-flex min-h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-emergency-gradient px-5 py-3 text-base font-extrabold text-white shadow-md transition hover:-translate-y-0.5 hover:opacity-90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-300 disabled:cursor-not-allowed disabled:opacity-80 motion-reduce:transition-none"
              >
                <PhoneCall className="h-5 w-5" aria-hidden="true" />
                {t.emergency.sosLocalButton}
              </button>
            )}
            {activation ? (
              <button
                type="button"
                onClick={allowAnotherAttempt}
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-rose-300 bg-white px-4 py-3 text-sm font-bold text-rose-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                {t.emergency.sosRetryButton}
              </button>
            ) : null}
          </div>
          {activation ? (
            <div role="status" aria-live="polite" className="mt-3 space-y-1 text-sm font-semibold text-rose-900">
              <p>
                {activation.kind === "dialer"
                  ? t.emergency.sosDialerRequested
                  : t.emergency.sosUnknownActivated}
              </p>
              {!activation.vibrated ? <p>{t.emergency.sosVibrationFallback}</p> : null}
            </div>
          ) : null}
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl border border-rose-100 bg-white/90 p-4">
            <h3 className="flex items-center gap-2 text-base font-bold text-ink">
              <MapPin className="h-5 w-5 text-rose-700" aria-hidden="true" />
              {t.emergency.sosLocationTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              {t.emergency.sosLocationPrivacy}
            </p>
            <button
              type="button"
              onClick={requestLocation}
              disabled={locationState === "requesting"}
              className="mt-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-rose-300 bg-white px-4 py-2 text-sm font-bold text-rose-900 hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 disabled:cursor-wait disabled:opacity-60"
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              {t.emergency.sosLocationButton}
            </button>
            {locationMessage ? (
              <p
                role="status"
                aria-live="polite"
                className={`mt-2 text-sm ${
                  locationState === "ready" ? "font-semibold text-emerald-800" : "text-ink-muted"
                }`}
              >
                {locationMessage}
              </p>
            ) : null}
            {locationUrl ? (
              <a
                href={locationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex min-h-11 items-center font-semibold text-rose-800 underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              >
                {t.emergency.sosLocationLinkLabel}
              </a>
            ) : null}
          </div>

          <div className="rounded-2xl border border-rose-100 bg-white/90 p-4">
            <h3 className="flex items-center gap-2 text-base font-bold text-ink">
              <MessageCircle className="h-5 w-5 text-rose-700" aria-hidden="true" />
              {t.emergency.sosWhatsAppTitle}
            </h3>
            <label
              htmlFor="emergency-sos-whatsapp-message"
              className="mt-3 block text-sm font-semibold text-ink"
            >
              {t.emergency.sosWhatsAppMessageLabel}
            </label>
            <textarea
              id="emergency-sos-whatsapp-message"
              rows={3}
              value={currentDraft}
              onChange={(event) => setMessageDraft(event.currentTarget.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-3 text-sm leading-relaxed text-ink focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-400/30"
            />
            <p className="mt-2 text-xs leading-relaxed text-ink-muted">
              {t.emergency.sosWhatsAppReviewNotice}
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-green-700 bg-green-700 px-4 py-2 text-sm font-bold text-white hover:bg-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {t.emergency.sosWhatsAppOpenButton}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
