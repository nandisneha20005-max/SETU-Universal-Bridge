"use client";

import { useEffect, useState } from "react";
import { Mic, RotateCcw, Square } from "lucide-react";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import type { Language } from "@/types/bridge";
import type { VoiceTranscriptMode } from "@/types/webSpeech";

interface VoiceInputProps {
  language: Language;
  value?: string;
  transcriptMode?: VoiceTranscriptMode;
  onTranscript: (text: string) => void;
  disabled?: boolean;
  compact?: boolean;
  accentClass?: string;
}

const COPY = {
  en: {
    start: "Start voice input",
    stop: "Stop listening",
    retry: "Retry",
    listening: "Listening...",
    processing: "Processing speech...",
    completed: "Voice text is ready",
    stopped: "Listening stopped",
    unsupported: "Voice input is not available in this browser.",
    permission: "Microphone permission was denied. Allow it in browser settings and retry.",
    error: "Voice input could not be used.",
    noSpeech: "No speech was detected. Retry or type instead.",
    network: "The browser speech service could not be reached.",
    privacy:
      "This browser may process audio externally when on-device recognition is unavailable. Audio is not sent to SETU servers.",
    consent: "Continue with browser speech processing",
  },
  bn: {
    start: "কণ্ঠস্বর দিয়ে লেখা শুরু করুন",
    stop: "শোনা বন্ধ করুন",
    retry: "আবার চেষ্টা করুন",
    listening: "শুনছি...",
    processing: "কণ্ঠস্বর প্রক্রিয়া করা হচ্ছে...",
    completed: "কণ্ঠস্বর থেকে লেখা প্রস্তুত",
    stopped: "শোনা বন্ধ হয়েছে",
    unsupported: "এই ব্রাউজারে কণ্ঠস্বর ইনপুট নেই।",
    permission: "মাইক্রোফোন অনুমতি দেওয়া হয়নি। ব্রাউজার সেটিংসে অনুমতি দিয়ে আবার চেষ্টা করুন।",
    error: "কণ্ঠস্বর ইনপুট ব্যবহার করা যায়নি।",
    noSpeech: "কণ্ঠস্বর শনাক্ত হয়নি। আবার চেষ্টা করুন অথবা লিখুন।",
    network: "ব্রাউজারের কণ্ঠস্বর সেবা পাওয়া যায়নি।",
    privacy:
      "ডিভাইসের নিজের কণ্ঠস্বর সেবা না থাকলে এই ব্রাউজার বাইরের সেবায় অডিও প্রক্রিয়া করতে পারে। অডিও SETU সার্ভারে পাঠানো হয় না।",
    consent: "ব্রাউজারের কণ্ঠস্বর সেবা চালিয়ে যান",
  },
  hi: {
    start: "आवाज़ से लिखना शुरू करें",
    stop: "सुनना बंद करें",
    retry: "दोबारा कोशिश करें",
    listening: "सुन रहा हूँ...",
    processing: "आवाज़ को संसाधित किया जा रहा है...",
    completed: "आवाज़ से पाठ तैयार है",
    stopped: "सुनना बंद हुआ",
    unsupported: "इस ब्राउज़र में आवाज़ इनपुट उपलब्ध नहीं है।",
    permission: "माइक्रोफ़ोन अनुमति नहीं मिली। ब्राउज़र सेटिंग में अनुमति देकर फिर कोशिश करें।",
    error: "आवाज़ इनपुट का उपयोग नहीं हो सका।",
    noSpeech: "कोई आवाज़ नहीं मिली। फिर कोशिश करें या लिखें।",
    network: "ब्राउज़र की आवाज़ पहचान सेवा उपलब्ध नहीं हुई।",
    privacy:
      "डिवाइस पर स्थानीय पहचान उपलब्ध नहीं होने पर यह ब्राउज़र बाहरी सेवा में ऑडियो संसाधित कर सकता है। ऑडियो SETU सर्वर को नहीं भेजा जाता।",
    consent: "ब्राउज़र की आवाज़ सेवा जारी रखें",
  },
} as const;

export function VoiceInput({
  language,
  value = "",
  transcriptMode = "append",
  onTranscript,
  disabled = false,
  compact = false,
  accentClass = "bg-blue-600",
}: VoiceInputProps) {
  const copy = COPY[language];
  const [remoteConsent, setRemoteConsent] = useState(false);
  const [recognitionAttempt, setRecognitionAttempt] = useState(0);

  useEffect(() => {
    setRemoteConsent(false);
    setRecognitionAttempt(0);
  }, [language]);

  const applyTranscript = (text: string) => {
    const nextText =
      transcriptMode === "replace"
        ? text
        : [value.trim(), text.trim()].filter(Boolean).join(" ").trim();

    onTranscript(nextText);
  };

  const {
    status,
    interimTranscript,
    finalTranscript,
    errorCode,
    errorMessage,
    supported,
    localProcessingAvailable,
    localProcessingVerified,
    start,
    stop,
    retry,
  } = useSpeechRecognition({
    language,
    onTranscript: (text, isFinal) => {
      if (isFinal) applyTranscript(text);
    },
  });

  const showRemoteConsent =
    supported &&
    localProcessingVerified &&
    !localProcessingAvailable &&
    (status === "idle" ||
      status === "completed" ||
      status === "stopped" ||
      status === "error" ||
      status === "permission_denied") &&
    !remoteConsent &&
    recognitionAttempt === 0;

  const statusText =
    status === "listening"
      ? copy.listening
      : status === "processing"
        ? copy.processing
        : status === "completed"
          ? copy.completed
          : status === "stopped"
            ? copy.stopped
            : status === "unsupported"
              ? copy.unsupported
              : status === "permission_denied"
                ? copy.permission
                : status === "error"
                  ? errorCode === "no-speech"
                    ? copy.noSpeech
                    : errorCode === "network"
                      ? copy.network
                      : errorMessage || copy.error
                  : "";

  const begin = () => {
    if (!supported || disabled) return;

    if (!localProcessingAvailable && !remoteConsent) {
      setRecognitionAttempt((attempt) => attempt + 1);
      return;
    }

    start(localProcessingAvailable || remoteConsent);
  };

  const confirmRemoteAndStart = () => {
    setRemoteConsent(true);
    setRecognitionAttempt(1);
    start(true);
  };

  const handleRetry = () => {
    if (!localProcessingAvailable && !remoteConsent) {
      setRecognitionAttempt((attempt) => attempt + 1);
      return;
    }
    retry(localProcessingAvailable || remoteConsent);
  };

  const active =
    status === "listening" ||
    status === "processing" ||
    status === "requesting_permission";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={begin}
          disabled={disabled || !supported || active}
          aria-pressed={active}
          className={`inline-flex ${compact ? "min-h-12" : "min-h-14"} min-w-14 items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-white shadow-md transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300 disabled:cursor-not-allowed disabled:opacity-60 ${accentClass}`}
        >
          <Mic className="h-5 w-5" aria-hidden="true" />
          <span>{copy.start}</span>
        </button>

        {active ? (
          <button
            type="button"
            onClick={stop}
            disabled={disabled}
            className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-rose-300 bg-white px-4 py-3 text-sm font-bold text-rose-700 shadow-sm transition hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-200"
          >
            <Square className="h-4 w-4" aria-hidden="true" />
            <span>{copy.stop}</span>
          </button>
        ) : null}

        {(status === "completed" ||
          status === "stopped" ||
          status === "error" ||
          status === "permission_denied") &&
        supported ? (
          <button
            type="button"
            onClick={handleRetry}
            disabled={disabled}
            className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-ink shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-200"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{copy.retry}</span>
          </button>
        ) : null}
      </div>

      {showRemoteConsent && recognitionAttempt > 0 ? (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <p className="leading-relaxed">{copy.privacy}</p>
          <button
            type="button"
            onClick={confirmRemoteAndStart}
            className="mt-3 min-h-12 rounded-xl bg-amber-700 px-4 py-2 font-bold text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
          >
            {copy.consent}
          </button>
        </div>
      ) : (
        <p className="text-xs leading-relaxed text-ink-muted">{copy.privacy}</p>
      )}

      {statusText ? (
        <p
          role="status"
          aria-live="polite"
          className={`text-sm font-semibold ${
            status === "permission_denied" || status === "error" || status === "unsupported"
              ? "text-rose-700"
              : "text-ink"
          }`}
        >
          {statusText}
        </p>
      ) : null}

      {status === "listening" && interimTranscript ? (
        <p className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-sm text-blue-950">
          {interimTranscript}
        </p>
      ) : null}

      {status === "completed" && finalTranscript ? (
        <p className="sr-only">{finalTranscript}</p>
      ) : null}
    </div>
  );
}
