import type { Language } from "@/types/bridge";

export type SpeechRecognitionStatus =
  | "idle"
  | "requesting_permission"
  | "listening"
  | "processing"
  | "completed"
  | "stopped"
  | "unsupported"
  | "permission_denied"
  | "error";

export type SpeechRecognitionErrorCode =
  | "not-supported"
  | "permission-denied"
  | "no-speech"
  | "audio-capture"
  | "network"
  | "aborted"
  | "unknown";

export type VoiceTranscriptMode = "append" | "replace";

export interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence?: number;
}

export interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

export interface SpeechRecognitionResultListLike {
  readonly length: number;
  [index: number]: SpeechRecognitionResultLike;
}

export interface SpeechRecognitionEventLike extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultListLike;
}

export interface SpeechRecognitionErrorEventLike extends Event {
  readonly error: string;
  readonly message?: string;
}

export interface SpeechRecognitionLike extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  processLocally?: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  onspeechstart: (() => void) | null;
  onspeechend: (() => void) | null;
}

export interface SpeechRecognitionConstructorLike {
  new (): SpeechRecognitionLike;
  available?: (options?: { langs?: string[]; processLocally?: boolean }) => Promise<boolean>;
  install?: (options?: { langs?: string[] }) => Promise<boolean>;
}

export type SpeechSynthesisStatus =
  | "idle"
  | "playing"
  | "paused"
  | "completed"
  | "unsupported"
  | "error";

export const SPEECH_LANGUAGE_TAGS: Record<Language, string> = {
  en: "en-IN",
  bn: "bn-IN",
  hi: "hi-IN",
};
