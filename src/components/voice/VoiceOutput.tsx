"use client";

import { useEffect } from "react";
import { Pause, Play, RotateCcw, Square } from "lucide-react";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import type { Language } from "@/types/bridge";

interface VoiceOutputProps {
  language: Language;
  text: string;
  disabled?: boolean;
  compact?: boolean;
  accentClass?: string;
}

const COPY = {
  en: {
    play: "Play",
    pause: "Pause",
    resume: "Resume",
    stop: "Stop",
    replay: "Replay",
    unsupported: "Spoken responses are not available in this browser.",
    playing: "Speaking...",
    paused: "Speech paused",
    completed: "Playback finished",
    error: "Spoken response could not play.",
    missingVoice: "No matching English voice was found. Text remains available.",
  },
  bn: {
    play: "শুনুন",
    pause: "থামান",
    resume: "চালিয়ে যান",
    stop: "বন্ধ করুন",
    replay: "আবার শুনুন",
    unsupported: "এই ব্রাউজারে কথিত উত্তর নেই।",
    playing: "বলছি...",
    paused: "কথন থেমেছে",
    completed: "প্লেব্যাক শেষ",
    error: "কথিত উত্তর চালানো যায়নি।",
    missingVoice: "কোনো উপযুক্ত বাংলা কণ্ঠস্বর নেই। লেখা উত্তরে পড়তে পারবেন।",
  },
  hi: {
    play: "सुनें",
    pause: "रोकें",
    resume: "जारी रखें",
    stop: "बंद करें",
    replay: "दोबारा सुनें",
    unsupported: "इस ब्राउज़र में बोलकर उत्तर उपलब्ध नहीं है।",
    playing: "बोला जा रहा है...",
    paused: "बोलना रुका है",
    completed: "प्लेबैक पूरा हुआ",
    error: "बोला गया उत्तर नहीं चल सका।",
    missingVoice: "कोई उपयुक्त हिन्दी आवाज़ उपलब्ध नहीं है। पाठ उत्तर उपलब्ध रहेगा।",
  },
} as const;

export function VoiceOutput({
  language,
  text,
  disabled = false,
  compact = false,
  accentClass = "bg-blue-600",
}: VoiceOutputProps) {
  const copy = COPY[language];
  const {
    status,
    supported,
    voicesLoaded,
    selectedVoice,
    play,
    pause,
    resume,
    stop,
    replay,
  } = useSpeechSynthesis(language);

  useEffect(() => {
    stop();
  }, [text, stop]);

  const statusText =
    (language === "bn" || language === "hi") &&
    voicesLoaded &&
    !selectedVoice
      ? copy.missingVoice
      : status === "playing"
        ? copy.playing
        : status === "paused"
          ? copy.paused
          : status === "completed"
            ? copy.completed
            : status === "unsupported"
              ? copy.unsupported
              : status === "error"
                ? copy.error
                : "";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {status === "idle" || status === "completed" || status === "error" ? (
          <button
            type="button"
            onClick={() => play(text)}
            disabled={
              disabled ||
              !supported ||
              !text.trim() ||
              ((language === "bn" || language === "hi") &&
                (!voicesLoaded || !selectedVoice))
            }
            className={`inline-flex ${compact ? "min-h-11" : "min-h-14"} items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-white shadow-md transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300 disabled:cursor-not-allowed disabled:opacity-60 ${accentClass}`}
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>{copy.play}</span>
          </button>
        ) : null}

        {status === "playing" ? (
          <button
            type="button"
            onClick={pause}
            className={`inline-flex ${compact ? "min-h-11" : "min-h-14"} items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-ink shadow-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-200`}
          >
            <Pause className="h-4 w-4" aria-hidden="true" />
            <span>{copy.pause}</span>
          </button>
        ) : null}

        {status === "paused" ? (
          <button
            type="button"
            onClick={resume}
            className={`inline-flex ${compact ? "min-h-11" : "min-h-14"} items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-ink shadow-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-200`}
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>{copy.resume}</span>
          </button>
        ) : null}

        {status === "playing" || status === "paused" ? (
          <button
            type="button"
            onClick={stop}
            className={`inline-flex ${compact ? "min-h-11" : "min-h-14"} items-center justify-center gap-2 rounded-2xl border border-rose-300 bg-white px-4 py-3 text-sm font-bold text-rose-700 shadow-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-200`}
          >
            <Square className="h-4 w-4" aria-hidden="true" />
            <span>{copy.stop}</span>
          </button>
        ) : null}

        {status === "completed" ? (
          <button
            type="button"
            onClick={replay}
            disabled={
              disabled ||
              !supported ||
              !text.trim() ||
              ((language === "bn" || language === "hi") &&
                (!voicesLoaded || !selectedVoice))
            }
            className={`inline-flex ${compact ? "min-h-11" : "min-h-14"} items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-ink shadow-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-200 disabled:cursor-not-allowed disabled:opacity-60`}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{copy.replay}</span>
          </button>
        ) : null}
      </div>

      {statusText ? (
        <p role="status" aria-live="polite" className="text-sm font-semibold text-ink">
          {statusText}
        </p>
      ) : null}

    </div>
  );
}
