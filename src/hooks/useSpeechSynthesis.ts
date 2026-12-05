"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Language } from "@/types/bridge";
import type { SpeechSynthesisStatus } from "@/types/webSpeech";
import { SPEECH_LANGUAGE_TAGS } from "@/types/webSpeech";

interface UseSpeechSynthesisResult {
  status: SpeechSynthesisStatus;
  supported: boolean;
  voicesLoaded: boolean;
  voices: SpeechSynthesisVoice[];
  selectedVoice: SpeechSynthesisVoice | null;
  play: (text: string) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  replay: () => void;
}

function voiceMatchesLanguage(voice: SpeechSynthesisVoice, language: Language): boolean {
  const expected = SPEECH_LANGUAGE_TAGS[language].toLowerCase();
  const languageTag = voice.lang.toLowerCase();
  const baseTag = expected.split("-")[0];

  return languageTag === expected || languageTag.startsWith(`${baseTag}-`);
}

export function useSpeechSynthesis(language: Language): UseSpeechSynthesisResult {
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const lastTextRef = useRef("");
  const [status, setStatus] = useState<SpeechSynthesisStatus>("idle");
  const [supported, setSupported] = useState(false);
  const [voicesLoaded, setVoicesLoaded] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSupported(false);
      setStatus("unsupported");
      return;
    }

    setSupported(true);
    setVoicesLoaded(false);
    setSelectedVoice(null);
    const updateVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
      const matchingVoice =
        availableVoices.find((voice) => voiceMatchesLanguage(voice, language)) ?? null;
      setSelectedVoice(matchingVoice);
      setVoicesLoaded(availableVoices.length > 0);
    };

    updateVoices();
    window.speechSynthesis.addEventListener("voiceschanged", updateVoices);
    const fallbackTimer = window.setTimeout(() => {
      updateVoices();
      setVoicesLoaded(true);
    }, 1000);

    return () => {
      window.clearTimeout(fallbackTimer);
      window.speechSynthesis.removeEventListener("voiceschanged", updateVoices);
      window.speechSynthesis.cancel();
    };
  }, [language]);

  const stop = useCallback(() => {
    if (!supported || typeof window === "undefined") return;
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setStatus("idle");
  }, [supported]);

  const play = useCallback(
    (text: string) => {
      if (!supported || typeof window === "undefined") {
        setStatus("unsupported");
        return;
      }

      const normalizedText = text.trim();
      if (!normalizedText) {
        setStatus("idle");
        return;
      }

      if (
        (language === "bn" || language === "hi") &&
        !selectedVoice
      ) {
        setStatus("error");
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(normalizedText);
      utterance.lang = SPEECH_LANGUAGE_TAGS[language];
      utterance.rate = 0.95;

      if (selectedVoice) utterance.voice = selectedVoice;

      utterance.onstart = () => setStatus("playing");
      utterance.onpause = () => setStatus("paused");
      utterance.onresume = () => setStatus("playing");
      utterance.onend = () => setStatus("completed");
      utterance.onerror = () => setStatus("error");

      lastTextRef.current = normalizedText;
      utteranceRef.current = utterance;
      setStatus("playing");
      window.speechSynthesis.speak(utterance);
    },
    [language, selectedVoice, supported]
  );

  const pause = useCallback(() => {
    if (!supported || typeof window === "undefined") return;
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      setStatus("paused");
    }
  }, [supported]);

  const resume = useCallback(() => {
    if (!supported || typeof window === "undefined") return;
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setStatus("playing");
    }
  }, [supported]);

  const replay = useCallback(() => {
    if (lastTextRef.current) play(lastTextRef.current);
  }, [play]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return {
    status,
    supported,
    voicesLoaded,
    voices,
    selectedVoice,
    play,
    pause,
    resume,
    stop,
    replay,
  };
}
