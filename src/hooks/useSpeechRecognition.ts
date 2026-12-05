"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Language } from "@/types/bridge";
import type {
  SpeechRecognitionErrorCode,
  SpeechRecognitionErrorEventLike,
  SpeechRecognitionEventLike,
  SpeechRecognitionConstructorLike,
  SpeechRecognitionLike,
  SpeechRecognitionStatus,
} from "@/types/webSpeech";
import { SPEECH_LANGUAGE_TAGS } from "@/types/webSpeech";

interface UseSpeechRecognitionOptions {
  language: Language;
  onTranscript: (text: string, isFinal: boolean) => void;
  onError?: (code: SpeechRecognitionErrorCode, message: string) => void;
}

interface UseSpeechRecognitionResult {
  status: SpeechRecognitionStatus;
  interimTranscript: string;
  finalTranscript: string;
  errorCode: SpeechRecognitionErrorCode | null;
  errorMessage: string;
  supported: boolean;
  localProcessingAvailable: boolean;
  localProcessingVerified: boolean;
  start: (allowExternalProcessing: boolean) => void;
  stop: () => void;
  retry: (allowExternalProcessing: boolean) => void;
  abort: () => void;
  reset: () => void;
}

function getRecognitionConstructor(): SpeechRecognitionConstructorLike | null {
  if (typeof window === "undefined") return null;

  const browserWindow = window as Window & {
    SpeechRecognition?: SpeechRecognitionConstructorLike;
    webkitSpeechRecognition?: SpeechRecognitionConstructorLike;
  };

  return (
    browserWindow.SpeechRecognition ??
    browserWindow.webkitSpeechRecognition ??
    null
  );
}

function mapRecognitionError(error: string): SpeechRecognitionErrorCode {
  switch (error) {
    case "not-allowed":
    case "service-not-allowed":
      return "permission-denied";
    case "no-speech":
      return "no-speech";
    case "audio-capture":
      return "audio-capture";
    case "network":
      return "network";
    case "aborted":
      return "aborted";
    default:
      return "unknown";
  }
}

export function useSpeechRecognition({
  language,
  onTranscript,
  onError,
}: UseSpeechRecognitionOptions): UseSpeechRecognitionResult {
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const onTranscriptRef = useRef(onTranscript);
  const onErrorRef = useRef(onError);
  const [status, setStatus] = useState<SpeechRecognitionStatus>("idle");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [finalTranscript, setFinalTranscript] = useState("");
  const [errorCode, setErrorCode] = useState<SpeechRecognitionErrorCode | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [supported, setSupported] = useState(false);
  const [localProcessingAvailable, setLocalProcessingAvailable] = useState(false);
  const [localProcessingVerified, setLocalProcessingVerified] = useState(false);
  const sessionFinalTranscriptRef = useRef("");

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  useEffect(() => {
    const constructor = getRecognitionConstructor();
    setSupported(Boolean(constructor));
    setStatus(constructor ? "idle" : "unsupported");

    if (!constructor) return;

    const recognition = new constructor();
    recognitionRef.current = recognition;
    sessionFinalTranscriptRef.current = "";
    setLocalProcessingVerified(false);
    setLocalProcessingAvailable(false);
    let verificationCancelled = false;

    const verifyLocalProcessing = async () => {
      if (
        typeof recognition.processLocally !== "boolean" ||
        typeof constructor.available !== "function"
      ) {
        if (verificationCancelled) return;
        setLocalProcessingVerified(true);
        setLocalProcessingAvailable(false);
        return;
      }

      try {
        const available = await constructor.available({
          langs: [SPEECH_LANGUAGE_TAGS[language]],
          processLocally: true,
        });
        if (verificationCancelled) return;
        setLocalProcessingVerified(true);
        setLocalProcessingAvailable(available);
      } catch {
        if (verificationCancelled) return;
        setLocalProcessingVerified(true);
        setLocalProcessingAvailable(false);
      }
    };

    void verifyLocalProcessing();

    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = SPEECH_LANGUAGE_TAGS[language];
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setStatus("listening");
      setErrorCode(null);
      setErrorMessage("");
    };

    recognition.onspeechstart = () => setStatus("listening");
    recognition.onspeechend = () => setStatus("processing");

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let interim = "";
      const finalParts: string[] = [];

      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        const transcript = result[0]?.transcript.trim() ?? "";
        if (!transcript) continue;

        if (result.isFinal) finalParts.push(transcript);
        else interim += `${interim ? " " : ""}${transcript}`;
      }

      setInterimTranscript(interim);

      if (finalParts.length > 0) {
        const finalText = finalParts.join(" ").trim();
        const nextSessionText = [sessionFinalTranscriptRef.current, finalText]
          .filter(Boolean)
          .join(" ")
          .trim();

        if (nextSessionText !== sessionFinalTranscriptRef.current) {
          sessionFinalTranscriptRef.current = nextSessionText;
          setFinalTranscript(nextSessionText);
          onTranscriptRef.current(finalText, true);
        }
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
      const code = mapRecognitionError(event.error);
      const message =
        event.message ??
        (code === "permission-denied"
          ? "Microphone permission was denied."
          : code === "network"
            ? "The browser could not reach its speech recognition service."
            : "Speech recognition stopped unexpectedly.");

      setErrorCode(code);
      setErrorMessage(message);
      setStatus(code === "permission-denied" ? "permission_denied" : "error");
      onErrorRef.current?.(code, message);
    };

    recognition.onend = () => {
      setInterimTranscript("");
      sessionFinalTranscriptRef.current = "";
      setStatus((current) =>
        current === "permission_denied" || current === "error" ? current : "completed"
      );
    };

    return () => {
      verificationCancelled = true;
      recognition.onstart = null;
      recognition.onspeechstart = null;
      recognition.onspeechend = null;
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      recognition.abort();
      recognitionRef.current = null;
    };
  }, [language]);

  const start = useCallback(
    (allowExternalProcessing: boolean) => {
      const recognition = recognitionRef.current;
      if (!recognition) {
        setStatus("unsupported");
        return;
      }

      if (!localProcessingAvailable && !allowExternalProcessing) {
        setStatus("idle");
        setErrorCode(null);
        setErrorMessage("");
        return;
      }

      if (localProcessingAvailable) {
        recognition.processLocally = true;
      } else {
        delete recognition.processLocally;
      }

      setInterimTranscript("");
      setFinalTranscript("");
      setErrorCode(null);
      setErrorMessage("");
      setStatus("requesting_permission");

      try {
        recognition.start();
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Could not start the microphone.";
        setErrorCode("unknown");
        setErrorMessage(message);
        setStatus("error");
        onErrorRef.current?.("unknown", message);
      }
    },
    [localProcessingAvailable]
  );

  const stop = useCallback(() => {
    try {
      recognitionRef.current?.stop();
      setStatus("processing");
    } catch {
      setStatus("stopped");
    }
  }, []);

  const retry = useCallback(
    (allowExternalProcessing: boolean) => {
      recognitionRef.current?.abort();
      setInterimTranscript("");
      setFinalTranscript("");
      setErrorCode(null);
      setErrorMessage("");
      start(allowExternalProcessing);
    },
    [start]
  );

  const abort = useCallback(() => {
    recognitionRef.current?.abort();
    setStatus("stopped");
  }, []);

  const reset = useCallback(() => {
    setInterimTranscript("");
    setFinalTranscript("");
    setErrorCode(null);
    setErrorMessage("");
    setStatus(supported ? "idle" : "unsupported");
  }, [supported]);

  return {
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
    abort,
    reset,
  };
}
